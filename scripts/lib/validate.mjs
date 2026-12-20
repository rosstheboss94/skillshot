import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { scenarios } from '../../eval/scripts/evaluate.mjs';
import { categories } from './skills.mjs';
import { agentFiles, definitionHeader } from './agents.mjs';

const identifier = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');

function markdown(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return markdown(path);
    return entry.isFile() && entry.name.endsWith('.md') ? [path] : [];
  });
}

function inside(path, parent) {
  const local = relative(parent, path);
  return !isAbsolute(local) && local !== '..' && !local.startsWith('..' + sep);
}

function checkLinks(root, skills, discovered, errors) {
  function packaged(path) {
    const [category, name] = relative(skills, path).split(sep);
    return discovered.get(name) === category;
  }
  const sources = ['README.md', 'AGENTS.md', 'CLAUDE.md'].map(name => join(root, name));
  for (const folder of ['docs', 'skills', 'eval', 'combos']) sources.push(...markdown(join(root, folder)));
  for (const path of sources) {
    for (const [, link] of read(path).matchAll(/\[[^\]\n]+\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|mailto:|#)/.test(link)) continue;
      const target = resolve(dirname(path), link.split('#')[0]);
      const actual = existsSync(target) && realpathSync(target);
      if (!actual || !inside(actual, root) ||
          (packaged(path) && !packaged(actual))) {
        errors.push(relative(root, path) + ': unresolved or unpackaged link ' + link);
      }
    }
  }
}

function checkLoadout(skills, discovered, errors) {
  const catalog = read(join(skills, 'passives/using-skillshot/references/catalog.md'));
  const commands = new Set(['help']);
  const entries = new Set();
  let section;
  for (const line of catalog.split('\n')) {
    if (line.startsWith('## ')) section = line.slice(3).toLowerCase();
    if (!line.startsWith('| `')) continue;
    const match = /^\| `([^`]+)` \| \[([^\]]+)\]\(\.\.\/\.\.\/\.\.\/([^/]+)\/([^/]+)\/SKILL\.md\) \| .+ \|$/.exec(line);
    if (!match) {
      errors.push('Invalid catalog row: ' + line);
      continue;
    }
    const [, command, name, category, path] = match;
    if (category === 'macros' && command !== name) {
      errors.push('Macro command must match its skill ID: ' + name);
    }
    if (!identifier.test(command) || commands.has(command) || (discovered.has(command) && command !== name)) {
      errors.push('Invalid or ambiguous command: ' + command);
    }
    if (category !== section || discovered.get(name) !== category || name !== path || entries.has(name)) {
      errors.push('Invalid skill or category: ' + name);
    }
    commands.add(command);
    entries.add(name);
  }
  for (const name of discovered.keys()) {
    if (!entries.has(name)) errors.push('Missing from loadout: ' + name);
  }
  return commands;
}

export function checkComboSteps(name, source) {
  const errors = [];
  const steps = source.split(/\r?\n/).filter(line => /^\d+\. /.test(line));
  const required = [];
  for (const [index, line] of steps.entries()) {
    const step = /^(\d+)\. \*\*(Required|Conditional|Optional)\*\* \[[^\]]+\]\(\.\.\/skills\/[^/]+\/([^/]+)\/SKILL\.md\)/.exec(line);
    if (!step || Number(step[1]) !== index + 1) {
      errors.push(name + ': expected numbered and classified skill at step ' + (index + 1));
    } else if (step[2] === 'Required') required.push(step[3]);
  }
  const implementation = ['feature', 'bug-fix', 'refactor'].includes(name);
  const gates = implementation
    ? ['sandbox', 'proving-grounds', 'solo', 'replay', 'checkpoint', 'endgame']
    : ['checkpoint'];
  let previous = -1;
  for (const gate of gates) {
    const position = required.indexOf(gate);
    if (position <= previous) errors.push(name + ': missing or out-of-order required step ' + gate);
    else previous = position;
  }
  return errors;
}

function checkCombos(directory, names, commands, errors) {
  const index = read(join(directory, 'INDEX.md'));
  const combos = new Set();
  for (const path of markdown(directory)) {
    const name = relative(directory, path).slice(0, -3);
    if (name === 'INDEX') continue;
    if (!identifier.test(name) || names.has(name) || commands.has(name)) {
      errors.push('Invalid or ambiguous combo: ' + name);
    }
    if (!index.includes(`[${name}](${name}.md)`)) errors.push('Missing from combo index: ' + name);
    const source = read(path);
    errors.push(...checkComboSteps(name, source));
    const links = source.matchAll(/\(\.\.\/skills\/[^/]+\/([^/]+)\/SKILL\.md\)/g);
    const used = new Set(Array.from(links, match => match[1]));
    if (used.size < 2 || [...used].some(id => !names.has(id))) {
      errors.push('Combo must combine registered skills: ' + name);
    }
    combos.add(name);
  }
  return combos;
}

export function validate(checkout, discovered) {
  const root = realpathSync(checkout);
  const skills = join(root, 'skills');
  const names = new Set(discovered.keys());
  const counts = Object.fromEntries(categories.map(category => [category, 0]));
  const errors = [];
  const descriptions = new Set();
  for (const name of names) {
    const category = discovered.get(name);
    counts[category]++;
    const source = read(join(skills, category, name, 'SKILL.md'));
    const header = /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(source);
    try {
      const description = header && JSON.parse(header[2]);
      if (header?.[1] !== name || !identifier.test(name) || name.length > 64 ||
          typeof description !== 'string' || !description.trim() || description.length > 1024 ||
          descriptions.has(description) || !source.slice(header[0].length).trim()) {
        throw new Error('Invalid or duplicate metadata or empty instructions');
      }
      descriptions.add(description);
    } catch (error) {
      errors.push(name + ': ' + error.message);
    }
    if (source.trimEnd().split('\n').length > 100) errors.push(name + ': split long instructions into references');
  }

  let count = 0;
  let subagents = 0;
  let combos = new Set();
  try {
    for (const [path, expected] of agentFiles(root)) {
      if (!definitionHeader(path)) continue;
      subagents++;
      const file = join(root, path);
      if (!existsSync(file) || read(file) !== expected.toString()) {
        errors.push('Missing or stale ' + path + '. Run sync-agents .');
      }
    }
    const commands = checkLoadout(skills, discovered, errors);
    combos = checkCombos(join(root, 'combos'), names, commands, errors);
    checkLinks(root, skills, discovered, errors);
    const cases = scenarios();
    count = cases.length;
    const targets = new Set(cases.map(entry => entry.target));
    const expected = new Set([
      ...Array.from(names, name => 'skill:' + name),
      ...Array.from(combos, name => 'combo:' + name),
    ]);
    for (const target of expected) {
      if (!targets.has(target)) errors.push('Missing scenarios for ' + target);
    }
    for (const target of targets) {
      if (!expected.has(target)) errors.push('Unknown scenario target: ' + target);
    }
  } catch (error) {
    errors.push(error.message);
  }
  return { mode: 'static', skills: names.size, categories: counts, combos: combos.size, subagents, scenarios: count, errors };
}
