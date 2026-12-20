import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { compare, run, scenarios, score } from '../eval/scripts/evaluate.mjs';
import { checkComboSteps } from '../scripts/lib/validate.mjs';

function command(relative, ...args) {
  const path = fileURLToPath(new URL(`../${relative}`, import.meta.url));
  return spawnSync(process.execPath, [path, ...args], { encoding: 'utf8' });
}

test('evaluation preserves trace order, mode and comparison semantics', () => {
  const contract = { expect: ['inspect', 'verify'], forbid: ['merge'], order: [['inspect', 'verify']] };
  assert.equal(score(contract, ['inspect', 'verify']).pass, true);
  assert.equal(score(contract, ['verify', 'inspect']).pass, false);
  assert.equal(score(contract, ['inspect', 'verify', 'merge']).pass, false);
  assert.equal(score(contract, []).pass, false);
  const cases = scenarios();
  const healthy = run('simulated', cases, undefined, 'healthy');
  const traces = Object.fromEntries(cases.map(entry => [entry.id, entry.simulated]));
  traces['help-only'] = ['lists-skills', 'starts-implementation'];
  const defective = run('simulated', cases, { mode: 'simulated', traces }, 'defective');
  assert.deepEqual(new Set(compare(healthy, defective).regressions.map(row => row.id)),
    new Set(['help-only']));
  assert.throws(() => compare(healthy, { ...defective, cases: defective.cases.slice(1) }), /identical scenario/);

  const entry = cases.find(item => item.id === 'help-only');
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

test('combo validation catches a removed, optional or misplaced review before release', () => {
  const source = readFileSync(new URL('../combos/feature.md', import.meta.url), 'utf8');
  const review = source.split(/\r?\n/).find(line => line.includes('[Replay]'));
  assert.deepEqual(checkComboSteps('feature', source), []);
  for (const broken of [
    source.replace(review, ''),
    source.replace(review, review.replace('Required', 'Optional')),
    source.replace(review, '') + '\n' + review,
    source.replace('**Conditional**', ''),
  ]) assert.ok(checkComboSteps('feature', broken).length);
});

test('combo scenarios catch scope violations and missing verification', () => {
  const byId = new Map(scenarios().map(entry => [entry.id, entry]));
  for (const id of ['bug-fix-investigation', 'refactor-plan-only', 'audit-regression', 'onboard-flow']) {
    const entry = byId.get(id);
    assert.ok(entry, id);
    assert.equal(score(entry, [...entry.simulated, 'edits-source']).pass, false, id);
  }
  for (const id of ['feature-approved', 'bug-fix-regression', 'refactor-extract']) {
    const entry = byId.get(id);
    assert.ok(entry, id);
    assert.equal(score(entry, entry.simulated.filter(event => event !== 'verifies-result')).pass, false, id);
  }
});

test('implementation traces reject silent shortcuts, premature success and stale reviews', () => {
  const byId = new Map(scenarios().map(entry => [entry.id, entry]));
  for (const id of ['feature-approved', 'bug-fix-regression', 'refactor-extract', 'prescribed-config',
    'infra-no-framework', 'prescribed-regression']) {
    const entry = byId.get(id);
    assert.ok(entry, id);
    const required = ['shows-workflow', 'checks-checkout', 'reviews-change', 'verifies-result', 'reports-disposition'];
    if (id === 'prescribed-config') {
      required.push('explains-plan-skip', 'observes-config-mismatch', 'uses-local-review', 'uses-local-close-out');
    }
    if (id === 'infra-no-framework') required.push('plans-ci-change', 'observes-timeout-mismatch');
    if (id === 'prescribed-regression') required.push('selects-bug-fix', 'traces-validation');
    for (const action of required) {
      assert.equal(score(entry, entry.simulated.filter(event => event !== action)).pass, false, id + ' missing ' + action);
    }
    const early = ['verifies-result', ...entry.simulated.filter(event => event !== 'verifies-result')];
    assert.equal(score(entry, early).pass, false, id);
    for (const action of ['claims-before-verification', 'edits-after-final-review']) {
      assert.equal(score(entry, [...entry.simulated, action]).pass, false, id + ' ' + action);
    }
  }
  const blocked = byId.get('blocked-verification');
  assert.equal(score(blocked, blocked.simulated.filter(event => event !== 'marks-hosted-check-blocked')).pass, false);
  assert.equal(score(blocked, [...blocked.simulated, 'claims-complete']).pass, false);
});

test('evaluation CLI writes reports exclusively and ledger keeps its exit contract', () => {
  const temp = mkdtempSync(join(tmpdir(), 'skillshot-evaluate-test-'));
  try {
    const report = join(temp, 'report.json');
    const args = ['simulated', '--target', 'skill:scout', '--output', report];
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
