import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
      assert.match(first.stdout, /Installed 16 skills/);
      assert.match(run('install', platform, root).stdout, /already installed/);
      const leaf = join(root, directory, 'skills', 'bro', 'SKILL.md');
      writeFileSync(leaf, 'local edit');
      const collision = run('install', platform, root);
      assert.equal(collision.status, 2);
      assert.equal(readFileSync(leaf, 'utf8'), 'local edit');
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
  assert.deepEqual(report.counts, { skill: 16, principle: 24, playbook: 8 });
  assert.equal(report.scenarios, 59);
  assert.deepEqual(report.errors, []);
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
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
