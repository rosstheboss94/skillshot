import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { manifest } from '../scripts/lib/files.mjs';

const cli = fileURLToPath(new URL('../bin/skillshot.mjs', import.meta.url));
const state = '.skillshot/workspace.json';
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'skillshot upgrade '));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  function ok(...args) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  }
  const read = file => readFileSync(join(cwd, file), 'utf8');
  function put(file, text) {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), text);
  }
  return { cwd, run, ok, read, put };
}

test('version compares CLI and workspace without initializing or touching a project', t => {
  const { cwd, run, ok } = fixture(t);
  assert.match(ok('version'), /not installed/i);
  for (const args of [['update', '.'], ['update', '.', '--dry-run'], ['update', 'absent'],
    ['update', '.', '--force'], ['update', '.', '--dry-run', '--dry-run'], ['version', '.', 'other']]) {
    assert.notEqual(run(...args).status, 0);
  }
  assert.deepEqual(readdirSync(cwd), []);
  ok('init', 'my workspace');
  assert.equal(ok('version', 'my workspace').trim(), 'Skillshot CLI ' + version + '\nWorkspace ' + version + ' (current)');
  assert.match(ok('update', 'my workspace'), /up to date/i);
  assert.equal(ok('--version').trim(), version);
});

test('0.1.0 migration previews the same files, backs up originals and preserves local edits', t => {
  const { cwd, ok, read, put } = fixture(t);
  ok('init', '.');
  rmSync(join(cwd, state));
  const entry = '.agents/skills/sandbox/SKILL.md';
  const original = read(entry);
  const old = original.replace(/description: .+/, 'description: "Use before executing a plan or when work needs an isolated branch and checkout."');
  put(entry, old.replace(/\r?\n/g, '\r\n'));
  const guidance = read('AGENTS.md').replace(/^For implementation of any size,.*\n\n/m, '');
  put('AGENTS.md', 'My rules\r\n' + guidance.replaceAll('\n', '\r\n') + 'More rules\r\n');
  put('CLAUDE.md', 'Personal\n@AGENTS.md\n');
  put('repos/shop/skills/example.md', 'local project');
  put('skills/macros/replay/SKILL.md', 'personal review');
  put('combos/audit.md', 'my audit');
  put('custom.md', 'mine');
  rmSync(join(cwd, 'combos/feature.md'));
  const settings = JSON.parse(read('skillshot.json'));
  settings.agents.tester.grok.effort = 'low';
  settings.agents.tester.codex.model = 'custom-model';
  put('skillshot.json', JSON.stringify(settings));
  put('agents/tester/AGENT.md', 'Local tester\n\nUse local fixtures.\n');
  const before = manifest(cwd);
  assert.match(ok('version'), /0\.1\.0.*update available/i);
  const preview = ok('update', '.', '--dry-run');
  assert.match(preview, /dry run/i);
  assert.match(preview, /sandbox\/SKILL.md/);
  assert.match(preview, /preserv.*replay\/SKILL.md/i);
  assert.deepEqual(manifest(cwd), before);
  const applied = ok('update', '.');
  const files = output => output.split(/\r?\n/).filter(line => /^(Add|Update|Preserve) /.test(line));
  assert.ok(files(preview).length > 5);
  assert.deepEqual(files(applied), files(preview));
  const backup = readdirSync(cwd).find(path => path.startsWith('skillshot-backup-'));
  assert.ok(backup);
  for (const path of [entry, 'AGENTS.md', '.codex/agents/tester.toml']) {
    assert.deepEqual(readFileSync(join(cwd, backup, path)), before.get(join(path)));
  }
  assert.equal(read(entry), original);
  assert.match(read('AGENTS.md'), /^My rules\r\n[\s\S]*combo checklist[\s\S]*\r\nMore rules\r\n$/);
  assert.match(read('combos/feature.md'), /Endgame/);
  for (const path of ['skillshot.json', 'agents/tester/AGENT.md', 'custom.md', 'CLAUDE.md',
    'repos/shop/skills/example.md', 'skills/macros/replay/SKILL.md', 'combos/audit.md']) {
    assert.deepEqual(readFileSync(join(cwd, path)), before.get(join(path)));
  }
  assert.match(read('.codex/agents/tester.toml'), /custom-model/);
  assert.match(read('.grok/agents/tester.md'), /effort: low/);
  assert.match(read('.claude/agents/tester.md'), /Use local fixtures/);
  assert.ok(ok('version').includes('Workspace ' + version + ' (current)'));
  const after = manifest(cwd);
  assert.match(ok('update', '.'), /up to date/i);
  assert.deepEqual(manifest(cwd), after);
});

test('tracked upgrade rolls back on metadata write failure and retries from the old version', t => {
  const { cwd, ok, read, put } = fixture(t);
  ok('init', '.');
  const path = 'combos/feature.md';
  const current = read(path);
  const previous = 'Older release\n';
  const installed = JSON.parse(read(state));
  installed.version = '0.1.9';
  installed.files[path] = createHash('sha256').update(previous).digest('hex');
  installed.files['repos/shop/private.md'] = installed.files[path];
  put('repos/shop/private.md', previous);
  put(path, previous);
  put(state, JSON.stringify(installed));
  const fail = encodeURIComponent(`
    import fs from 'node:fs';
    import { syncBuiltinESMExports } from 'node:module';
    const original = fs.renameSync;
    fs.renameSync = (a, b) => {
      if (b.endsWith('workspace.json')) throw new Error('simulated metadata failure');
      original(a, b);
    };
    syncBuiltinESMExports();
  `);
  const failed = spawnSync(process.execPath, ['--import', 'data:text/javascript,' + fail, cli, 'update', '.'],
    { cwd, encoding: 'utf8' });
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /simulated metadata failure/);
  assert.equal(read(state), JSON.stringify(installed));
  assert.equal(read(path), previous);
  ok('update', '.');
  assert.equal(read(path), current);
  assert.equal(read('repos/shop/private.md'), previous);
  assert.equal(JSON.parse(read(state)).version, version);
});

test('update rejects corrupt state, downgrades and linked managed directories before writing', t => {
  const { cwd, ok, read, put, run } = fixture(t);
  ok('init', '.');
  const metadata = read(state);
  for (const bad of ['{', '{}', JSON.stringify({ ...JSON.parse(metadata), version: '9.0.0' })]) {
    put(state, bad);
    const before = manifest(cwd);
    assert.notEqual(run('update', '.').status, 0);
    assert.deepEqual(manifest(cwd), before);
  }
  put(state, metadata);
  rmSync(join(cwd, 'combos/feature.md'));
  const other = join(cwd, 'personal');
  mkdirSync(other);
  rmSync(join(cwd, '.grok/agents'), { recursive: true });
  symlinkSync(other, join(cwd, '.grok/agents'), 'junction');
  assert.match(run('update', '.').stderr, /unlinked/);
  assert.deepEqual(readdirSync(other), []);
  assert.ok(!readdirSync(join(cwd, 'combos')).includes('feature.md'));
});

test('update respects edited guidance and generated files, even after an explicit agent sync', t => {
  const { ok, read, put } = fixture(t);
  ok('init', '.');
  const file = '.claude/agents/architect.md';
  const config = JSON.parse(read('skillshot.json'));
  config.agents.architect.claude.effort = 'medium';
  put('skillshot.json', JSON.stringify(config));
  ok('sync-agents', '.');
  config.agents.architect.claude.effort = 'low';
  put('skillshot.json', JSON.stringify(config));
  ok('update', '.');
  assert.match(read(file), /effort: low/);
  const edited = read(file) + 'Custom note\n';
  put(file, edited);
  put('AGENTS.md', '## Skillshot workspace\nMy customized guidance\n');
  const result = ok('update', '.');
  assert.match(result, /preserv.*architect.md/i);
  assert.match(result, /preserv.*AGENTS.md/i);
  assert.equal(read(file), edited);
  assert.equal(read('AGENTS.md'), '## Skillshot workspace\nMy customized guidance\n');
});
