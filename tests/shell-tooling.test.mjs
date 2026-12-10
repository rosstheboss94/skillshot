import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, rmdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../scripts/lib/tooling.mjs', import.meta.url));

function run(...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
}

test('installer copies the library, preserves existing copies and rejects mismatches', () => {
  const temp = mkdtempSync(join(tmpdir(), 'skillshot-shell-test-'));
  try {
    for (const [platform, directory] of Object.entries({
      codex: '.agents', cursor: '.cursor', claude: '.claude',
    })) {
      const root = join(temp, platform + ' project');
      mkdirSync(root);
      const first = run('install', platform, root);
      assert.equal(first.status, 0, first.stderr);
      assert.match(first.stdout, /Installed 17 skills/);
      const custom = join(root, directory, 'skills', 'skillshot-mode', 'references',
        'abilities', 'custom', 'sample-project');
      mkdirSync(custom, { recursive: true });
      const draft = join(custom, 'my-ability.md');
      writeFileSync(draft, 'local ability');
      assert.match(run('install', platform, root).stdout, /already installed/);
      assert.equal(readFileSync(draft, 'utf8'), 'local ability');
      const leaf = join(root, directory, 'skills', 'bro', 'SKILL.md');
      const bundled = readFileSync(leaf, 'utf8');
      writeFileSync(leaf, 'local edit');
      const collision = run('install', platform, root);
      assert.equal(collision.status, 2);
      assert.equal(readFileSync(leaf, 'utf8'), 'local edit');

      const extra = join(root, directory, 'skills', 'bro', 'notes.md');
      writeFileSync(extra, 'local notes');
      const missing = join(root, directory, 'skills', 'how', 'SKILL.md');
      rmSync(missing);
      mkdirSync(missing);
      const blocked = run('install', platform, root, '--update');
      assert.equal(blocked.status, 2);
      assert.match(blocked.stderr, /Expected an unlinked file/);
      assert.equal(readFileSync(leaf, 'utf8'), 'local edit');
      rmdirSync(missing);
      const libraries = join(root, directory, 'skills', 'skillshot-setup', 'scripts', 'lib');
      renameSync(libraries, join(root, 'old-libraries'));
      const updated = run('install', platform, root, '--update');
      assert.equal(updated.status, 0, updated.stderr);
      assert.match(updated.stdout, /Updated 3 skills/);
      const backup = updated.stdout.match(/Backed up replaced files to (.+)/)[1];
      assert.equal(readFileSync(join(backup, 'bro', 'SKILL.md'), 'utf8'), 'local edit');
      assert.equal(readFileSync(leaf, 'utf8'), bundled);
      assert.ok(existsSync(missing));
      assert.ok(existsSync(join(libraries, 'smol-toml', 'index.cjs')));
      assert.equal(readFileSync(draft, 'utf8'), 'local ability');
      assert.equal(readFileSync(extra, 'utf8'), 'local notes');
      const repeated = run('install', platform, root, '--update');
      assert.equal(repeated.status, 0, repeated.stderr);
      assert.match(repeated.stdout, /already installed/);
      assert.equal(readdirSync(join(root, directory)).filter(name => name.startsWith('skillshot-backup-')).length, 1);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('validator emits the static inventory and reports success', () => {
  const result = run('validate');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.equal(report.mode, 'static');
  assert.deepEqual(report.counts, { skill: 17, principle: 24, ability: 8 });
  assert.equal(report.scenarios, 61);
  assert.deepEqual(report.errors, []);
});

test('update restores an earlier overwrite after a later write fails', () => {
  const root = mkdtempSync(join(tmpdir(), 'skillshot-update-test-'));
  try {
    const initial = run('install', 'codex', root);
    assert.equal(initial.status, 0, initial.stderr);
    const destination = join(root, '.agents', 'skills');
    const changed = join(destination, 'bro', 'SKILL.md');
    const missing = join(destination, 'how', 'SKILL.md');
    const bundled = readFileSync(changed, 'utf8');
    writeFileSync(changed, 'older content');
    rmSync(missing);
    const fault = encodeURIComponent(`
      import fs from 'node:fs';
      import { syncBuiltinESMExports } from 'node:module';
      fs.linkSync = () => { throw new Error('simulated write failure'); };
      syncBuiltinESMExports();
    `);
    const failed = spawnSync(process.execPath, [
      '--import', 'data:text/javascript,' + fault, cli, 'install', 'codex', root, '--update',
    ], { encoding: 'utf8' });
    assert.equal(failed.status, 2);
    assert.match(failed.stderr, /simulated write failure/);
    assert.equal(readFileSync(changed, 'utf8'), 'older content');
    assert.ok(!existsSync(missing));

    const retry = run('install', 'codex', root, '--update');
    assert.equal(retry.status, 0, retry.stderr);
    assert.equal(readFileSync(changed, 'utf8'), bundled);
    assert.ok(existsSync(missing));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('user scope installs in the home directory independently of the working directory', () => {
  const temp = mkdtempSync(join(tmpdir(), 'skillshot-user-test-'));
  try {
    const home = join(temp, 'user home');
    const project = join(temp, 'current project');
    mkdirSync(home);
    mkdirSync(project);
    const env = { ...process.env, HOME: home, USERPROFILE: home };
    for (const [platform, directory] of Object.entries({
      codex: '.agents', cursor: '.cursor', claude: '.claude',
    })) {
      const result = spawnSync(process.execPath, [cli, 'install', platform, '--user'], {
        cwd: project, env, encoding: 'utf8',
      });
      assert.equal(result.status, 0, result.stderr);
      assert.ok(existsSync(join(home, directory, 'skills', 'bro', 'SKILL.md')));
      assert.ok(!existsSync(join(project, directory)));
      const update = spawnSync(process.execPath, [cli, 'install', platform, '--user', '--update'], {
        cwd: project, env, encoding: 'utf8',
      });
      assert.equal(update.status, 0, update.stderr);
      assert.match(update.stdout, /already installed/);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
