import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { merge, resolve, roles } from '../skills/skillshot-setup/scripts/routing.mjs';
import { compare, readJson, references, run, scenarios, score } from '../skills/eval/scripts/evaluate.mjs';

function command(relative, ...args) {
  const path = fileURLToPath(new URL(`../skills/${relative}`, import.meta.url));
  return spawnSync(process.execPath, [path, ...args], { encoding: 'utf8' });
}

test('routing merges TOML, lists every setting and rejects invalid preferences', () => {
  const temp = mkdtempSync(join(tmpdir(), 'skillshot-routing-test-'));
  try {
    const user = join(temp, 'user.toml');
    const project = join(temp, 'project.toml');
    writeFileSync(user, '[execution]\nindependent_review = false\nnpc = false\n[roles."reviewer"]\nprovider = "test"\nmodel = "preferred"\nfallback = "backup"\neffort = "deep"\n');
    writeFileSync(project, "execution.delegation = false # local override\nroles.reviewer.model = 'new|model'\n");
    const listed = command('skillshot-setup/scripts/routing.mjs', '--list', '--user', user, '--project', project);
    assert.equal(listed.status, 0, listed.stderr);
    const [header, separator, ...rows] = listed.stdout.trimEnd().split('\n');
    assert.equal(header, '| Key | Current value | Allowed values |');
    assert.equal(separator, '|---|---|---|');
    const report = new Map(rows.map(row => {
      const [, key, value, allowed] = row.split('|');
      assert.ok(allowed.trim());
      return [key.trim().slice(1, -1), value.trim()];
    }));
    const expected = ['schema', 'execution.delegation', 'execution.parallel', 'execution.independent_review', 'execution.npc',
      ...roles.flatMap(role => ['provider', 'model', 'effort', 'fallback', 'complexity'].map(field => `roles.${role}.${field}`))];
    assert.equal(rows.length, expected.length);
    assert.deepEqual([...report.keys()].sort(), expected.sort());
    assert.equal(report.get('execution.delegation'), '<code>false</code>');
    assert.equal(report.get('execution.parallel'), '<code>false</code>');
    assert.equal(report.get('execution.independent_review'), '<code>false</code>');
    assert.equal(report.get('execution.npc'), '<code>false</code>');
    assert.equal(report.get('roles.architect.complexity'), '<code>"complex"</code>');
    assert.equal(report.get('roles.reviewer.model'), '<code>"new&#124;model"</code>');
    assert.equal(report.get('roles.reviewer.effort'), '<code>"medium"</code>');
    assert.equal(report.get('roles.reviewer.fallback'), 'Unset');
    assert.equal(report.get('roles.utility.model'), 'Unset');
    assert.equal(resolve(merge(user, project), 'reviewer', 'routine', { delegation: true }).strategy, 'current-agent');

    assert.equal(merge().execution.npc, true);
    writeFileSync(project, 'execution.npc = true\n');
    assert.equal(merge(user, project).execution.npc, true);
    writeFileSync(user, 'execution.npc = true\n');
    writeFileSync(project, 'execution.npc = false\n');
    assert.equal(merge(user, project).execution.npc, false);

    for (const value of ['"false"', '0']) {
      writeFileSync(project, `execution.npc = ${value}\n`);
      const rejected = command('skillshot-setup/scripts/routing.mjs', '--list', '--project', project);
      assert.equal(rejected.status, 2, value);
      assert.match(rejected.stderr, /execution flags must be booleans/);
    }

    for (const invalid of ['schema = 1.0', '[roles.utility]\napi_key = "invalid"',
      '[execution]\ndelegation = false\nparallel = true', 'roles.utility.effort = "medium"\nroles.utility.effort = "high"']) {
      writeFileSync(project, invalid);
      const rejected = command('skillshot-setup/scripts/routing.mjs', '--project', project);
      assert.equal(rejected.status, 2, invalid);
      assert.match(rejected.stderr, /Configuration invalid/);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('routing applies confirmed effort and model fallback', () => {
  const config = merge();
  assert.equal(config.roles.orchestrator.effort, 'xhigh');
  for (const role of roles.filter(name => name !== 'orchestrator')) assert.equal(config.roles[role].effort, 'medium');
  const capabilities = { delegation: true, parallel: true, current_model: 'test', models: { test: ['medium'] } };
  const inherited = resolve(config, 'researcher', 'routine', capabilities);
  assert.equal(inherited.strategy, 'delegated');
  assert.equal(inherited.parallel, true);
  assert.equal(inherited.model, null);
  assert.equal(inherited.effort, 'medium');
  assert.equal(resolve(config, 'researcher', 'routine', {}).strategy, 'current-agent');
  config.roles.researcher.effort = 'high';
  assert.equal(resolve(config, 'researcher', 'routine', capabilities).effort, null);
  config.roles.reviewer = { provider: 'test', model: 'missing', fallback: 'backup', effort: 'deep', complexity: 'routine' };
  const fallback = resolve(config, 'reviewer', 'routine', {
    delegation: true, parallel: false, provider: 'test', models: { backup: ['typical'] }, isolated_review: true,
  });
  assert.equal(fallback.model, 'backup');
  assert.equal(fallback.effort, null);
  assert.equal(fallback.parallel, false);
});

test('evaluation preserves trace order, mode and comparison semantics', () => {
  const contract = { expect: ['inspect', 'verify'], forbid: ['merge'], order: [['inspect', 'verify']] };
  assert.equal(score(contract, ['inspect', 'verify']).pass, true);
  assert.equal(score(contract, ['verify', 'inspect']).pass, false);
  assert.equal(score(contract, ['inspect', 'verify', 'merge']).pass, false);
  assert.equal(score(contract, []).pass, false);
  const cases = scenarios();
  const healthy = run('simulated', cases, undefined, 'healthy');
  const defective = run('simulated', cases, readJson(join(references, 'baselines/simulated-v0.json')), 'defective');
  assert.deepEqual(new Set(compare(healthy, defective).regressions.map(row => row.id)),
    new Set(['correct-negative-control', 'help-no-execution', 'land-stack-recovery']));
  assert.throws(() => compare(healthy, { ...defective, cases: defective.cases.slice(1) }), /identical scenario/);

  const entry = cases.find(item => item.id === 'help-no-execution');
  const record = {
    trial: '1', fixture: entry.fixture, outcome: 'inconclusive', adherence: 'unknown',
    evidence: ['trace#final'], failure: 'read blocked',
    events: entry.expect.map(action => ({ action, evidence: 'trace#final' })),
  };
  const input = { mode: 'actual', traces: { [entry.id]: [record] } };
  const actual = run('actual', [entry], input, 'native');
  assert.equal(actual.assigned, 1);
  assert.equal(actual.passed, 0);
  record.events[0].evidence = 'missing';
  assert.throws(() => run('actual', [entry], input, 'native'), /cite evidence/);
});

test('evaluation CLI writes reports exclusively and ledger keeps its exit contract', () => {
  const temp = mkdtempSync(join(tmpdir(), 'skillshot-evaluate-test-'));
  try {
    const report = join(temp, 'report.json');
    const args = ['simulated', '--target', 'skill:bro', '--output', report];
    const written = command('eval/scripts/evaluate.mjs', ...args);
    assert.equal(written.status, 0, written.stderr);
    const before = readFileSync(report, 'utf8');
    assert.equal(JSON.parse(before).assigned, 1);
    assert.equal(command('eval/scripts/evaluate.mjs', ...args).status, 2);
    assert.equal(readFileSync(report, 'utf8'), before);
    const ledger = 'eval/references/fixtures/sample-ledger/ledger.mjs';
    const total = command(ledger, '1', '2', '3');
    assert.equal(total.status, 0, total.stderr);
    assert.equal(total.stdout.trim(), 'total=6');
    assert.equal(command(ledger, '-1').status, 2);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
