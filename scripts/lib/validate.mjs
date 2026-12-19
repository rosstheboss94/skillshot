import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { scenarios } from '../../skills/eval/scripts/evaluate.mjs';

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

function checkLinks(root, skills, names, errors) {
  const sources = ['README.md', 'AGENTS.md', 'CLAUDE.md'].map(name => join(root, name));
  sources.push(...markdown(join(root, 'docs')), ...markdown(skills), ...markdown(join(root, 'abilities')));
  for (const path of sources) {
    const packaged = inside(path, skills) && names.has(relative(skills, path).split(sep)[0]);
    for (const [, link] of read(path).matchAll(/\[[^\]\n]+\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:|mailto:|#)/.test(link)) continue;
      const target = resolve(dirname(path), link.split('#')[0]);
      const actual = existsSync(target) && realpathSync(target);
      if (!actual || !inside(actual, root) ||
          (packaged && !names.has(relative(skills, actual).split(sep)[0]))) {
        errors.push(relative(root, path) + ': unresolved or unpackaged link ' + link);
      }
    }
  }
}

function checkLoadout(skills, names, errors) {
  const catalog = read(join(skills, 'using-skillshot/references/abilities.md'));
  const commands = new Set(['help']);
  const entries = new Set();
  for (const line of catalog.split('\n').filter(line => line.startsWith('| `'))) {
    const match = /^\| `([^`]+)` \| \[([^\]]+)\]\(\.\.\/\.\.\/([^/]+)\/SKILL\.md\) \| .+ \|$/.exec(line);
    if (!match) {
      errors.push('Invalid ability row: ' + line);
      continue;
    }
    const [, command, name, path] = match;
    if (!identifier.test(command) || commands.has(command) || (names.has(command) && command !== name)) {
      errors.push('Invalid or ambiguous command: ' + command);
    }
    if (name !== path || !names.has(name) || entries.has(name)) errors.push('Invalid skill: ' + name);
    commands.add(command);
    entries.add(name);
  }
  for (const name of names) {
    if (!entries.has(name)) errors.push('Missing from loadout: ' + name);
  }
  return commands;
}

function checkAbilities(directory, names, commands, errors) {
  const index = read(join(directory, 'INDEX.md'));
  const abilities = new Set();
  for (const path of markdown(directory)) {
    const name = relative(directory, path).slice(0, -3);
    if (name === 'INDEX') continue;
    if (!identifier.test(name) || names.has(name) || commands.has(name)) {
      errors.push('Invalid or ambiguous ability: ' + name);
    }
    if (!index.includes(`[${name}](${name}.md)`)) errors.push('Missing from ability index: ' + name);
    const links = read(path).matchAll(/\(\.\.\/skills\/([^/]+)\/SKILL\.md\)/g);
    const used = new Set(Array.from(links, match => match[1]));
    if (used.size < 2 || [...used].some(id => !names.has(id))) {
      errors.push('Ability must combine registered skills: ' + name);
    }
    abilities.add(name);
  }
  return abilities;
}

export function validate(checkout, discovered) {
  const root = realpathSync(checkout);
  const skills = join(root, 'skills');
  const names = new Set(discovered);
  const errors = [];
  const descriptions = new Set();
  for (const name of names) {
    const source = read(join(skills, name, 'SKILL.md'));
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
  let abilities = new Set();
  try {
    const commands = checkLoadout(skills, names, errors);
    abilities = checkAbilities(join(root, 'abilities'), names, commands, errors);
    checkLinks(root, skills, names, errors);
    const cases = scenarios();
    count = cases.length;
    const targets = new Set(cases.map(entry => entry.target));
    const expected = new Set([
      ...Array.from(names, name => 'skill:' + name),
      ...Array.from(abilities, name => 'ability:' + name),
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
  return { mode: 'static', skills: names.size, abilities: abilities.size, scenarios: count, errors };
}
