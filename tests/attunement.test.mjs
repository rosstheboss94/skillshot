import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const init = fileURLToPath(new URL('../bin/skillshot.mjs', import.meta.url));
const resolver = 'skills/passives/attunement/scripts/resolve.mjs';

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'skillshot home-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  execFileSync(process.execPath, [init, 'init', '.'], { cwd });
  const git = (repo, ...args) => execFileSync('git', ['-C', repo, ...args], { cwd, encoding: 'utf8' });
  const put = (path, data) => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), data);
  };
  for (const repo of ['.', 'repos/web', 'repos/api']) git('.', 'init', '-q', repo);
  const resolve = (targets, status = 0) => {
    const run = spawnSync(process.execPath, [resolver, ...targets], { cwd, encoding: 'utf8' });
    assert.equal(run.status, status, run.stderr || run.stdout);
    return JSON.parse(run.stdout);
  };
  return { cwd, git, put, resolve };
}

test('workspace resolver keeps same-name skills and nested instructions scoped to each target', t => {
  const { git, put, resolve } = fixture(t);
  put('repos/web/AGENTS.md', 'Use pnpm');
  put('repos/web/CLAUDE.md', '@AGENTS.md');
  put('repos/web/ui/AGENTS.md', 'Use bun here');
  put('repos/web/other/CLAUDE.md', 'Unrelated');
  put('repos/api/CLAUDE.md', 'Use pytest');
  for (const path of ['web/.agents', 'web/ui/.agents', 'web/ui/.claude', 'api/.claude']) {
    put('repos/' + path + '/skills/deploy/SKILL.md', '---\nname: deploy\n---\nDo not execute.');
  }
  const repos = ['repos/web', 'repos/api'];
  for (const repo of repos) git(repo, 'add', '.');
  const status = () => repos.map(repo => git(repo, 'status', '--porcelain', '-uall'));
  const before = status();
  const [ui, api] = resolve(['repos/web/ui', 'repos/api']);
  assert.deepEqual(ui, {
    target: 'repos/web/ui', root: 'repos/web',
    instructions: ['repos/web/AGENTS.md', 'repos/web/CLAUDE.md', 'repos/web/ui/AGENTS.md'],
    skills: [{
      name: 'deploy', agents: 'repos/web/ui/.agents/skills/deploy/SKILL.md',
      claude: 'repos/web/ui/.claude/skills/deploy/SKILL.md',
    }],
  });
  assert.deepEqual(api, {
    target: 'repos/api', root: 'repos/api', instructions: ['repos/api/CLAUDE.md'],
    skills: [{ name: 'deploy', claude: 'repos/api/.claude/skills/deploy/SKILL.md' }],
  });
  const [web] = resolve(['repos/web']);
  assert.deepEqual(web.skills, [{ name: 'deploy', agents: 'repos/web/.agents/skills/deploy/SKILL.md' }]);
  assert.deepEqual(web.instructions, ui.instructions.slice(0, 2));
  assert.deepEqual(resolve(['repos/api']), [api]);
  assert.deepEqual(status(), before);
});

test('discovery refreshes changed guidance and keeps distinct parent skills', t => {
  const { put, resolve } = fixture(t);
  put('repos/web/.agents/skills/test/SKILL.md', 'Parent tests');
  put('repos/web/.agents/skills/review/SKILL.md', 'Parent review');
  put('repos/web/ui/AGENTS.override.md', 'Use a directory-specific check');
  const [before] = resolve(['repos/web/ui']);
  assert.equal(before.skills.length, 2);
  put('repos/web/ui/.claude/CLAUDE.md', 'Read the review checklist');
  put('repos/web/ui/.claude/skills/review/SKILL.md', 'Local review');
  const [after] = resolve(['repos/web/ui']);
  assert.deepEqual(after.instructions, ['repos/web/ui/AGENTS.override.md', 'repos/web/ui/.claude/CLAUDE.md']);
  assert.deepEqual(after.skills, [
    { name: 'review', claude: 'repos/web/ui/.claude/skills/review/SKILL.md' },
    { name: 'test', agents: 'repos/web/.agents/skills/test/SKILL.md' },
  ]);
});

test('invalid targets never inherit the workspace, cross Git roots or hide valid results', t => {
  const { cwd, git, resolve } = fixture(t);
  mkdirSync(join(cwd, 'repos', 'archive'));
  git('.', 'init', '-q', 'repos/web/vendor');
  symlinkSync(join(cwd, 'repos/api'), join(cwd, 'repos/web/link'), 'junction');
  const targets = ['repos/archive', 'repos/web/../api', 'repos/web/link', 'repos/web/vendor', 'repos/missing', 'repos/api'];
  const results = resolve(targets, 1);
  assert.deepEqual(results.map(result => result.target), targets);
  for (const result of results.slice(0, -1)) {
    assert.ok(result.error);
    assert.ok(!result.instructions && !result.skills);
  }
  assert.deepEqual(results.at(-1), { target: 'repos/api', root: 'repos/api', instructions: [], skills: [] });
});

test('linked discovery directories cannot import a sibling project’s skills', t => {
  const { cwd, put, resolve } = fixture(t);
  put('repos/api/.agents/skills/deploy/SKILL.md', 'Private to api');
  symlinkSync(join(cwd, 'repos/api/.agents'), join(cwd, 'repos/web/.agents'), 'junction');
  const [web] = resolve(['repos/web']);
  assert.deepEqual(web.skills, []);
  assert.deepEqual(web.skippedLinks, ['repos/web/.agents']);
});
