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
  assert.match(read('AGENTS.md'), /skills\/passives\/attunement\/SKILL.md/);
  for (const ext of ['mjs', 'sh', 'ps1']) {
    assert.ok(existsSync(join(root, 'skills/passives/attunement/scripts/resolve.' + ext)));
  }
  assert.match(read('AGENTS.md'), /combos\/INDEX.md/);
  assert.match(read('AGENTS.md'), /checklist/i);
  assert.match(read('CLAUDE.md'), /^@AGENTS.md/m);
  assert.match(read('.gitignore'), /^\/repos\/$/m);
  assert.deepEqual(readdirSync(join(root, 'repos')), []);
  assert.match(read('docs/guides/home-repo.md'), /repos\//);
  assert.match(read('combos/bug-fix.md'), /skills\/macros\/hunt/);
  assert.ok(!existsSync(join(root, 'abilities')));
  const categories = readdirSync(join(root, 'skills')).sort();
  assert.deepEqual(categories, ['abilities', 'macros', 'passives']);
  const members = category => readdirSync(join(root, 'skills', category)).sort();
  assert.deepEqual(members('passives'), ['attunement', 'quickshot', 'using-skillshot']);
  assert.deepEqual(members('abilities'), ['diagnose', 'levelup', 'phd']);
  assert.deepEqual(members('macros'), [
    'checkpoint', 'debrief', 'endgame', 'gameplan', 'hunt', 'proving-grounds',
    'replay', 'sandbox', 'scout', 'solo', 'splitpush', 'squad',
  ]);
  const catalog = read('skills/passives/using-skillshot/references/catalog.md');
  for (const name of members('macros')) {
    assert.ok(catalog.includes('| `' + name + '` | [' + name + '](../../../macros/' + name + '/SKILL.md)'));
  }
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

test('init ships five combos with working links to their supporting skills', t => {
  const { cwd, run } = fixture(t);
  const result = run('init', '.');
  assert.equal(result.status, 0, result.stderr);
  const combos = join(cwd, 'combos');
  const index = readFileSync(join(combos, 'INDEX.md'), 'utf8');
  const workflows = {
    feature: ['scout', 'gameplan', 'sandbox', 'proving-grounds', 'solo', 'squad', 'replay', 'checkpoint', 'endgame'],
    'bug-fix': ['hunt', 'gameplan', 'sandbox', 'proving-grounds', 'solo', 'replay', 'checkpoint', 'endgame'],
    refactor: ['scout', 'gameplan', 'sandbox', 'proving-grounds', 'solo', 'squad', 'replay', 'checkpoint', 'endgame'],
    audit: ['scout', 'splitpush', 'replay', 'checkpoint'],
    onboard: ['attunement', 'scout', 'checkpoint'],
  };
  for (const [name, expected] of Object.entries(workflows)) {
    assert.ok(index.includes('[' + name + '](' + name + '.md)'));
    const body = readFileSync(join(combos, name + '.md'), 'utf8');
    const linked = new Set();
    for (const [, path, id] of body.matchAll(/\]\((\.\.\/skills\/[^/]+\/([^/]+)\/SKILL\.md)\)/g)) {
      assert.ok(existsSync(join(combos, path)), name + ' -> ' + path);
      linked.add(id);
    }
    assert.deepEqual([...linked], expected, name);
    const steps = body.split(/\r?\n/).filter(line => /^\d+\. /.test(line));
    assert.ok(steps.length > 0);
    for (const step of steps) assert.match(step, /^\d+\. \*\*(Required|Conditional|Optional)\*\* /);
    for (const id of expected.filter(id => !['gameplan', 'squad', 'splitpush'].includes(id))) {
      assert.ok(steps.some(line => line.includes('**Required**') && line.includes('/' + id + '/SKILL.md')),
        name + ' must require ' + id);
    }
  }
});

test('init pins six shared roles for all three hosts without changing parent settings', t => {
  const { cwd, run } = fixture(t);
  mkdirSync(join(cwd, '.codex'));
  mkdirSync(join(cwd, '.grok'));
  mkdirSync(join(cwd, '.claude'));
  const claudeConfig = join(cwd, '.claude', 'settings.json');
  writeFileSync(claudeConfig, '{"model":"sonnet"}\n');
  const grokConfig = join(cwd, '.grok', 'config.toml');
  writeFileSync(grokConfig, 'model = "my-grok-model"\n');
  const main = join(cwd, '.codex', 'config.toml');
  writeFileSync(main, 'model = "my-parent-model"\n');
  const init = run('init', '.');
  assert.equal(init.status, 0, init.stderr);
  const { agents } = JSON.parse(readFileSync(join(cwd, 'skillshot.json'), 'utf8'));
  const efforts = {
    architect: 'xhigh', implementer: 'high', researcher: 'medium',
    tester: 'medium', reviewer: 'high', security: 'high',
  };
  const directory = join(cwd, '.codex', 'agents');
  for (const host of ['.grok', '.claude']) {
    assert.deepEqual(readdirSync(join(cwd, host, 'agents')).sort(), Object.keys(efforts).map(id => id + '.md').sort());
  }
  assert.deepEqual(readdirSync(directory).sort(), Object.keys(efforts).map(id => id + '.toml').sort());
  for (const [id, effort] of Object.entries(efforts)) {
    const model = id === 'architect' ? 'gpt-6.2-sol' : 'gpt-6-luna';
    const claude = id === 'architect' ? 'claude-opus-5-5' : 'claude-sonnet-5-5';
    assert.deepEqual(agents[id], {
      codex: { model, effort }, grok: { model: 'grok-4.7', effort }, claude: { model: claude, effort },
    });
    const toml = readFileSync(join(directory, id + '.toml'), 'utf8');
    assert.ok(toml.includes('name = "' + id + '"'));
    assert.ok(toml.includes('model = "' + model + '"'));
    assert.ok(toml.includes('model_reasoning_effort = "' + effort + '"'));
    assert.match(toml, /^description = ".+"/m);
    assert.match(toml, /^developer_instructions = ".+"/m);
    for (const host of ['grok', 'claude']) {
      const md = readFileSync(join(cwd, '.' + host, 'agents', id + '.md'), 'utf8');
      const [start, metadata, body] = md.split(/^---\n/m);
      assert.equal(start, '');
      assert.ok(metadata.includes('name: ' + id + '\n'));
      assert.ok(metadata.includes('model: "' + agents[id][host].model + '"\n'));
      assert.ok(metadata.includes('effort: ' + effort + '\n'));
      assert.ok(metadata.includes('description: ' + toml.match(/^description = (.+)$/m)[1]));
      assert.equal(body.trim(), JSON.parse(toml.match(/^developer_instructions = (.+)$/m)[1]));
    }
    assert.ok(existsSync(join(cwd, 'agents', id, 'AGENT.md')));
  }
  assert.equal(readFileSync(grokConfig, 'utf8'), 'model = "my-grok-model"\n');
  assert.equal(readFileSync(main, 'utf8'), 'model = "my-parent-model"\n');
  assert.equal(readFileSync(claudeConfig, 'utf8'), '{"model":"sonnet"}\n');
});

test('sync-agents applies explicit edits and refuses incomplete settings or foreign definitions', t => {
  const { cwd, run } = fixture(t);
  assert.equal(run('init', '.').status, 0);
  const path = join(cwd, 'skillshot.json');
  const config = JSON.parse(readFileSync(path, 'utf8'));
  const file = id => join(cwd, '.codex', 'agents', id + '.toml');
  const read = id => readFileSync(file(id), 'utf8');
  const original = read('architect');
  config.agents.architect.codex.effort = 'high';
  delete config.agents.tester.codex.model;
  writeFileSync(path, JSON.stringify(config));
  assert.match(run('sync-agents', '.').stderr, /tester/);
  assert.equal(read('architect'), original);
  config.agents.tester.codex.model = 'gpt-6-luna';
  writeFileSync(path, JSON.stringify(config));
  const synced = run('sync-agents', '.');
  assert.equal(synced.status, 0, synced.stderr);
  assert.match(read('architect'), /model_reasoning_effort = "high"/);
  assert.equal(run('init', '.').status, 0);
  assert.equal(readFileSync(path, 'utf8'), JSON.stringify(config));
  writeFileSync(file('tester'), '# personal role');
  assert.match(run('sync-agents', '.').stderr, /tester/);
  assert.equal(read('tester'), '# personal role');
});

test('sync-agents updates Grok independently, backs up managed files and shares role edits', t => {
  const { cwd, run } = fixture(t);
  assert.equal(run('init', '.').status, 0);
  const read = path => readFileSync(join(cwd, path), 'utf8');
  const codex = '.codex/agents/tester.toml';
  const grok = '.grok/agents/tester.md';
  const before = [read(codex), read(grok)];
  const config = JSON.parse(read('skillshot.json'));
  config.agents.tester.grok = { model: 'grok-4.6', effort: 'low' };
  writeFileSync(join(cwd, 'skillshot.json'), JSON.stringify(config));
  const result = run('sync-agents', '.');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(read(codex), before[0]);
  assert.match(read(grok), /model: "grok-4.6"\neffort: low\n/);
  const backup = readdirSync(cwd).find(name => name.startsWith('skillshot-backup-'));
  assert.equal(read(join(backup, grok)), before[1]);
  assert.match(run('sync-agents', '.').stdout, /Updated 0 /);
  writeFileSync(join(cwd, 'agents/tester/AGENT.md'), 'Test: "quoted" # label\r\n\r\nCheck the boundary.\r\n');
  assert.equal(run('sync-agents', '.').status, 0);
  assert.ok(read(grok).includes('description: ' + JSON.stringify('Test: "quoted" # label') + '\n'));
  for (const file of [codex, grok, '.claude/agents/tester.md']) assert.match(read(file), /Check the boundary\./);
  assert.equal(run('init', '.').status, 0);
});

test('Grok errors prevent partial writes across hosts and protect unmanaged Markdown', t => {
  const { cwd, run } = fixture(t);
  assert.equal(run('init', '.').status, 0);
  const configPath = join(cwd, 'skillshot.json');
  const config = JSON.parse(readFileSync(configPath, 'utf8'));
  const codex = join(cwd, '.codex/agents/architect.toml');
  const original = readFileSync(codex, 'utf8');
  config.agents.architect.codex.effort = 'medium';
  const valid = config.agents.security.grok;
  for (const invalid of [undefined, { ...valid, effort: 'ultra' }, { ...valid, model: 'bad\nmodel' }]) {
    config.agents.security.grok = invalid;
    writeFileSync(configPath, JSON.stringify(config));
    const result = run('sync-agents', '.');
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /grok.*security/i);
    assert.equal(readFileSync(codex, 'utf8'), original);
  }
  config.agents.security.grok = valid;
  writeFileSync(configPath, JSON.stringify(config));
  const file = join(cwd, '.grok/agents/security.md');
  writeFileSync(file, '---\nname: security\n---\nPersonal role');
  assert.match(run('sync-agents', '.').stderr, /security\.md/);
  assert.equal(readFileSync(codex, 'utf8'), original);
  assert.match(readFileSync(file, 'utf8'), /Personal role/);
});

test('existing Codex-only workspaces can opt into Grok without replacing Codex settings', t => {
  const { cwd, run } = fixture(t);
  const config = JSON.parse(readFileSync(new URL('../skillshot.json', import.meta.url), 'utf8'));
  const path = join(cwd, 'skillshot.json');
  config.agents.tester.codex.model = 'custom-model';
  const legacy = structuredClone(config);
  for (const role of Object.values(legacy.agents)) {
    delete role.grok;
    delete role.claude;
  }
  writeFileSync(path, JSON.stringify(legacy));
  assert.equal(run('init', '.').status, 0);
  assert.equal(run('sync-agents', '.').status, 0);
  assert.ok(!existsSync(join(cwd, '.grok')));
  for (const role of Object.values(config.agents)) delete role.claude;
  writeFileSync(path, JSON.stringify(config));
  assert.equal(run('sync-agents', '.').status, 0);
  assert.equal(readdirSync(join(cwd, '.grok/agents')).length, 6);
  assert.ok(!existsSync(join(cwd, '.claude/agents')));
  assert.match(readFileSync(join(cwd, '.codex/agents/tester.toml'), 'utf8'), /custom-model/);
});

test('Claude sync validates all roles, protects personal files and preserves other hosts', t => {
  const { cwd, run } = fixture(t);
  assert.equal(run('init', '.').status, 0);
  const read = path => readFileSync(join(cwd, path), 'utf8');
  const save = () => writeFileSync(join(cwd, 'skillshot.json'), JSON.stringify(config));
  const config = JSON.parse(read('skillshot.json'));
  const otherHosts = () => [read('.codex/agents/tester.toml'), read('.grok/agents/tester.md')];
  const before = otherHosts();
  const tester = '.claude/agents/tester.md';
  const original = read(tester);
  config.agents.tester.claude = { model: 'claude-haiku-5-5', effort: 'low' };
  const valid = config.agents.security.claude;
  for (const invalid of [undefined, { ...valid, effort: 'ultra' }, { ...valid, model: 'bad\nmodel' }]) {
    config.agents.security.claude = invalid;
    save();
    assert.match(run('sync-agents', '.').stderr, /claude.*security/i);
    assert.equal(read(tester), original);
  }
  config.agents.security.claude = valid;
  save();
  assert.equal(run('sync-agents', '.').status, 0);
  assert.match(read(tester), /model: "claude-haiku-5-5"\neffort: low\n/);
  assert.deepEqual(otherHosts(), before);
  const backup = readdirSync(cwd).find(name => name.startsWith('skillshot-backup-'));
  assert.equal(read(join(backup, tester)), original);
  writeFileSync(join(cwd, tester), 'Personal Claude role');
  config.agents.tester.grok.effort = 'low';
  save();
  assert.match(run('sync-agents', '.').stderr, /tester\.md/);
  assert.equal(read(tester), 'Personal Claude role');
  assert.deepEqual(otherHosts(), before);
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
  const path = join(other, 'skills', 'macros', 'scout');
  mkdirSync(path, { recursive: true });
  writeFileSync(join(path, 'SKILL.md'), 'mine');
  const collision = run('init', other);
  assert.notEqual(collision.status, 0);
  assert.match(collision.stderr, /scout/);
  assert.equal(readFileSync(join(path, 'SKILL.md'), 'utf8'), 'mine');
  assert.deepEqual(readdirSync(other), ['skills']);
});
