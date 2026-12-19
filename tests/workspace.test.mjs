import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { discoverSkills } from '../scripts/lib/skills.mjs';

const cli = fileURLToPath(new URL('../bin/skillshot.mjs', import.meta.url));

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'skillshot-init-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  return { cwd, run };
}

test('discovery rejects ambiguous names and uncategorized skills', t => {
  const { cwd } = fixture(t);
  for (const category of ['passives', 'macros', 'abilities']) mkdirSync(join(cwd, category));
  function createSkill(path) {
    mkdirSync(path);
    writeFileSync(join(path, 'SKILL.md'), 'example');
  }
  createSkill(join(cwd, 'macros', 'example'));
  createSkill(join(cwd, 'abilities', 'example'));
  assert.throws(() => discoverSkills(cwd), /Duplicate skill ID: example/);
  createSkill(join(cwd, 'legacy'));
  assert.throws(() => discoverSkills(cwd), /Unexpected skill category: legacy/);
});

test('init builds a shared workspace and exposes each skill to both hosts', t => {
  const { cwd, run } = fixture(t);
  const result = run('init', 'my workspace');
  assert.equal(result.status, 0, result.stderr);
  const root = join(cwd, 'my workspace');
  const read = path => readFileSync(join(root, path), 'utf8');
  assert.match(read('AGENTS.md'), /skills\/passives\/using-skillshot\/SKILL.md/);
  assert.match(read('AGENTS.md'), /skills\/passives\/quickshot\/SKILL.md/);
  assert.match(read('AGENTS.md'), /combos\/INDEX.md/);
  assert.match(read('CLAUDE.md'), /^@AGENTS.md/m);
  assert.match(read('.gitignore'), /^\/repos\/$/m);
  assert.deepEqual(readdirSync(join(root, 'repos')), []);
  assert.match(read('docs/guides/home-repo.md'), /repos\//);
  assert.match(read('combos/bug-fix.md'), /skills\/macros\/systematic-debugging/);
  assert.ok(!existsSync(join(root, 'abilities')));
  const categories = readdirSync(join(root, 'skills')).sort();
  assert.deepEqual(categories, ['abilities', 'macros', 'passives']);
  const members = category => readdirSync(join(root, 'skills', category)).sort();
  assert.deepEqual(members('passives'), ['quickshot', 'using-skillshot']);
  assert.deepEqual(members('abilities'), ['diagnose', 'levelup', 'phd']);
  assert.equal(members('macros').length, 12);
  for (const host of ['.agents', '.claude']) {
    assert.deepEqual(readdirSync(join(root, host, 'skills')).sort(), categories.flatMap(members).sort());
    for (const category of categories) {
      for (const name of members(category)) {
        const entry = read(`${host}/skills/${name}/SKILL.md`);
        assert.match(entry, new RegExp(`^name: ${name}$`, 'm'));
        assert.ok(entry.includes(`../../../skills/${category}/${name}/SKILL.md`));
        const policy = `${host}/skills/${name}/agents/openai.yaml`;
        if (host === '.agents' && category === 'abilities') {
          assert.match(read(policy), /allow_implicit_invocation: false/);
        } else {
          assert.ok(!existsSync(join(root, policy)));
        }
        assert.equal(entry.includes('disable-model-invocation: true'),
          host === '.claude' && category === 'abilities');
      }
    }
  }
});

test('init preserves personal instructions and child repos on repeat runs', t => {
  const { cwd, run } = fixture(t);
  const child = join(cwd, 'repos', 'app');
  mkdirSync(child, { recursive: true });
  for (const file of ['AGENTS.md', 'CLAUDE.md', '.gitignore', 'repos/app/AGENTS.md']) {
    writeFileSync(join(cwd, file), 'custom rules');
  }
  const first = run('init', '.');
  assert.equal(first.status, 0, first.stderr);
  const read = file => readFileSync(join(cwd, file), 'utf8');
  const files = ['AGENTS.md', 'CLAUDE.md', '.gitignore'];
  const before = files.map(read);
  assert.ok(before.every(file => file.startsWith('custom rules')));
  assert.match(before[0], /skills\/passives\/using-skillshot/);
  assert.match(before[1], /@AGENTS.md/);
  assert.match(before[2], /\/skillshot-backup-\*\//);
  const backups = () => readdirSync(cwd).filter(name => name.startsWith('skillshot-backup-'));
  assert.equal(backups().length, 1);
  for (const file of files) assert.equal(read(join(backups()[0], file)), 'custom rules');
  const again = run('init', '.');
  assert.equal(again.status, 0, again.stderr);
  assert.deepEqual(files.map(read), before);
  assert.equal(backups().length, 1);
  assert.deepEqual(readdirSync(child), ['AGENTS.md']);
  assert.equal(read('repos/app/AGENTS.md'), 'custom rules');
});

test('init rejects missing arguments, linked directories and skill collisions before writing', t => {
  const { cwd, run } = fixture(t);
  assert.match(run('init').stderr, /init <workspace>/);
  assert.notEqual(run('init', 'one', 'two').status, 0);
  const other = join(cwd, 'other');
  mkdirSync(other);
  symlinkSync(other, join(cwd, '.claude'), 'junction');
  assert.notEqual(run('init', '.').status, 0);
  assert.deepEqual(readdirSync(other), []);
  assert.ok(!existsSync(join(cwd, 'AGENTS.md')));
  const path = join(other, 'skills', 'macros', 'brainstorming');
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, 'SKILL.md'), 'mine');
  const collision = run('init', other);
  assert.notEqual(collision.status, 0);
  assert.match(collision.stderr, /brainstorming/);
  assert.equal(readFileSync(join(path, 'SKILL.md'), 'utf8'), 'mine');
  assert.deepEqual(readdirSync(other), ['skills']);
});
