import { execFileSync } from 'node:child_process';
import { lstatSync, readdirSync, realpathSync } from 'node:fs';
import { relative } from 'node:path';

function checkRoot(directory, root) {
  const top = execFileSync('git', ['-C', directory, 'rev-parse', '--show-toplevel'], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }).trimEnd();
  if (relative(realpathSync(root), realpathSync(top))) {
    throw new Error('Expected an independent checkout rooted at ' + root);
  }
}

function discover(input) {
  const target = input.replaceAll('\\', '/').replace(/\/$/, '');
  const parts = target.split('/');
  if (parts[0] !== 'repos' || parts.length < 2 ||
      parts.some(part => !part || /[:\x00-\x1f]|[. ]$/.test(part) || part.toLowerCase() === '.git')) {
    throw new Error('Expected repos/<project>[/subdirectory] relative to the workspace');
  }
  const directories = [];
  let path = '';
  for (const part of parts) {
    path = path ? path + '/' + part : part;
    if (!lstatSync(path, { throwIfNoEntry: false })?.isDirectory()) {
      throw new Error('Missing or linked directory: ' + path);
    }
    if (path !== 'repos') directories.push(path);
  }
  const root = directories[0];
  checkRoot(root, root);
  if (target !== root) checkRoot(target, root);

  const instructions = [];
  const skills = new Map();
  const skippedLinks = [];
  function entry(path) {
    const stat = lstatSync(path, { throwIfNoEntry: false });
    if (!stat?.isSymbolicLink()) return stat;
    skippedLinks.push(path);
  }

  for (const directory of directories) {
    for (const file of ['AGENTS.md', 'AGENTS.override.md', 'CLAUDE.md']) {
      const path = directory + '/' + file;
      if (entry(path)?.isFile()) instructions.push(path);
    }
    // Keep both host variants at the closest scope, never a variant from a parent.
    const local = new Map();
    for (const host of ['agents', 'claude']) {
      const base = directory + '/.' + host;
      if (!entry(base)?.isDirectory()) continue;
      const guidance = base + '/CLAUDE.md';
      if (host === 'claude' && entry(guidance)?.isFile()) instructions.push(guidance);
      const library = base + '/skills';
      if (!entry(library)?.isDirectory()) continue;
      for (const name of readdirSync(library).sort()) {
        const folder = library + '/' + name;
        const skill = folder + '/SKILL.md';
        if (!entry(folder)?.isDirectory() || !entry(skill)?.isFile()) continue;
        const variants = local.get(name) ?? { name };
        variants[host] = skill;
        local.set(name, variants);
      }
    }
    for (const [name, variants] of local) skills.set(name, variants);
  }
  const result = { target, root, instructions, skills: [...skills.values()] };
  if (skippedLinks.length) result.skippedLinks = skippedLinks;
  return result;
}

const targets = process.argv.slice(2);
if (!targets.length || targets[0] === '--help') {
  console.log('Usage: resolve repos/<project>[/subdirectory] [...]');
  process.exitCode = targets.length ? 0 : 2;
} else {
  const results = targets.map(target => {
    try {
      return discover(target);
    } catch (error) {
      process.exitCode = 1;
      return { target, error: error.message };
    }
  });
  console.log(JSON.stringify(results, null, 2));
}
