import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

const identifier = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const roles = new Set(['orchestrator', 'architect', 'implementer', 'reviewer', 'verifier', 'researcher', 'utility']);
const flags = ['delegation', 'parallel', 'independent_review', 'npc'];
const preferences = ['provider', 'model', 'effort', 'fallback', 'complexity'];
const read = path => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');

function markdown(directory, recursive = false) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (recursive && entry.isDirectory()) return markdown(path, true);
    return entry.isFile() && entry.name.endsWith('.md') ? [path] : [];
  });
}

function links(source) {
  return [...source.matchAll(/(?<!!)\[[^\]\n]+\]\(([^)\s]+)\)/g)].map(match => match[1]);
}

function inside(path, directory) {
  const local = relative(directory, path);
  return !isAbsolute(local) && local !== '..' && !local.startsWith('..' + sep);
}

function sameSet(a, b) {
  return a.size === b.size && [...a].every(item => b.has(item));
}

// Bundled routing templates use a small, documented subset of TOML.
function template(path) {
  const sections = new Map([['', new Map()]]);
  let section = '';
  for (const [index, line] of read(path).split('\n').entries()) {
    const value = line.trim();
    if (!value || value.startsWith('#')) continue;
    const header = /^\[([a-z_.]+)\]$/.exec(value);
    const assignment = /^([a-z_]+)\s*=\s*(.+)$/.exec(value);
    const invalid = new Error(basename(path) + ':' + (index + 1) + ': invalid routing template');
    if (header) {
      section = header[1];
      if (sections.has(section) ||
          (section !== 'execution' && (!section.startsWith('roles.') || !roles.has(section.slice(6))))) {
        throw invalid;
      }
      sections.set(section, new Map());
    } else if (assignment) {
      const [, key, raw] = assignment;
      const fields = sections.get(section);
      const parsed = JSON.parse(raw);
      const allowed = section === '' ? key === 'schema' && parsed === 1
        : section === 'execution' ? flags.includes(key) && typeof parsed === 'boolean'
        : preferences.includes(key) && typeof parsed === 'string' && parsed.trim() &&
          !/[\x00-\x1f]/.test(parsed) &&
          (key !== 'complexity' || ['any', 'routine', 'complex'].includes(parsed));
      if (fields.has(key) || !allowed) throw invalid;
      fields.set(key, parsed);
    } else {
      throw invalid;
    }
  }
  return sections;
}

function checkRouting(root) {
  const directory = join(root, 'skills/skillshot-setup/references');
  const defaults = template(join(directory, 'defaults.toml'));
  const sample = template(join(directory, 'models.example.toml'));
  const defaultExecution = defaults.get('execution') ?? new Map();
  const executionOverrides = sample.get('execution') ?? new Map();
  const execution = new Map([...defaultExecution, ...executionOverrides]);
  if (flags.some(flag => !defaultExecution.has(flag)) ||
      (defaultExecution.get('parallel') && !defaultExecution.get('delegation')) ||
      (executionOverrides.get('parallel') && !execution.get('delegation'))) {
    throw new Error('Invalid effective routing flags');
  }
  for (const role of roles) {
    const section = 'roles.' + role;
    if (!defaults.has(section)) throw new Error('Missing routing defaults for ' + role);
    const fields = new Map([...defaults.get(section), ...(sample.get(section) ?? [])]);
    if (!fields.has('model') && ['provider', 'fallback'].some(key => fields.has(key))) {
      throw new Error('Routing role requires a model: ' + role);
    }
  }
}

function caseCoverage(root, units) {
  const directory = join(root, 'skills/eval/references');
  const cases = JSON.parse(read(join(directory, 'scenarios.json')));
  if (!Array.isArray(cases)) throw new Error('Expected scenario list');
  const ids = new Set();
  const coverage = new Map();
  const expectedTargets = new Set(Object.entries(units)
    .flatMap(([kind, names]) => [...names].map(name => kind + ':' + name)));
  const labels = list => Array.isArray(list) && list.every(label => typeof label === 'string' && identifier.test(label));
  for (const item of cases) {
    const { id, target, prompt, expect, forbid, simulated, order, polarity, fixture } = item;
    if (typeof id !== 'string' || !identifier.test(id) || ids.has(id) ||
        !expectedTargets.has(target) || typeof prompt !== 'string' || !prompt.trim() ||
        ![expect, forbid, simulated].every(labels) || !expect.length ||
        expect.some(label => forbid.includes(label)) || !Array.isArray(order) ||
        order.some(group => !labels(group) || group.length < 2 ||
          new Set(group).size !== group.length || group.some(label => !expect.includes(label))) ||
        !['positive', 'negative'].includes(polarity) ||
        typeof fixture !== 'string' || !identifier.test(fixture) ||
        !existsSync(join(directory, 'fixtures', fixture))) {
      throw new Error('Invalid scenario: ' + id);
    }
    ids.add(id);
    if (!coverage.has(target)) coverage.set(target, new Set());
    coverage.get(target).add(polarity);
  }
  if (!sameSet(expectedTargets, new Set(coverage.keys()))) throw new Error('Scenario target coverage differs from catalog');
  return { coverage, count: cases.length };
}

export function validate(checkout, names) {
  const root = realpathSync(checkout);
  const skillRoot = join(root, 'skills');
  const mode = join(skillRoot, 'skillshot-mode', 'references');
  const principles = markdown(join(mode, 'principles')).filter(path => basename(path) !== 'INDEX.md');
  const abilities = markdown(join(mode, 'abilities')).filter(path => basename(path) !== 'INDEX.md');
  const units = {
    skill: new Set(names),
    principle: new Set(principles.map(path => basename(path, '.md'))),
    ability: new Set(abilities.map(path => basename(path, '.md'))),
  };
  const errors = [];
  let coverage = new Map();
  let count = 0;
  let maxLines = 0;
  try {
    checkRouting(root);
  } catch (error) {
    errors.push(error.message);
  }
  try {
    ({ coverage, count } = caseCoverage(root, units));
  } catch (error) {
    errors.push(error.message);
  }

  const descriptions = new Set();
  const paragraphs = new Map();
  for (const name of names) {
    const source = read(join(skillRoot, name, 'SKILL.md'));
    const frontmatter = /^---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n/.exec(source);
    try {
      const description = frontmatter && JSON.parse(frontmatter[2]);
      if (frontmatter?.[1] !== name || !identifier.test(name) || name.length > 64 ||
          typeof description !== 'string' || !description.trim() || description.length > 1024 ||
          descriptions.has(description)) throw new Error('Invalid or duplicate skill metadata');
      descriptions.add(description);
    } catch (error) {
      errors.push(name + ': ' + error.message);
    }
    const lines = source.trimEnd().split('\n').length;
    maxLines = Math.max(maxLines, lines);
    if (lines > 100) errors.push(name + ': skill exceeds local 100-line budget');
    if (frontmatter) {
      for (const block of source.slice(frontmatter[0].length).trim().split(/\n\n+/)) {
        if (block.length < 120) continue;
        if (paragraphs.has(block) && paragraphs.get(block) !== name) {
          errors.push(name + ': duplicated instruction block');
        }
        paragraphs.set(block, name);
      }
    }
  }

  for (const path of [...markdown(root), ...markdown(join(root, 'docs'), true), ...markdown(skillRoot, true)]) {
    for (const link of links(read(path))) {
      if (/^(?:https?:|mailto:|#)/.test(link)) continue;
      const target = resolve(dirname(path), link.split('#', 1)[0]);
      if (!existsSync(target) || !inside(realpathSync(target), inside(path, skillRoot) ? skillRoot : root)) {
        errors.push(relative(root, path) + ': unresolved or unpackaged link ' + link);
      }
    }
  }

  for (const [kind, catalog, pattern, pathFor] of [
    ['skill', join(mode, 'catalog.md'), /^\.\.\/\.\.\/[^/]+\/SKILL\.md$/, name => '../../' + name + '/SKILL.md'],
    ['principle', join(mode, 'principles', 'INDEX.md'), /^[^/]+\.md$/, name => name + '.md'],
    ['ability', join(mode, 'abilities', 'INDEX.md'), /^[^/]+\.md$/, name => name + '.md'],
  ]) {
    const found = new Set(links(read(catalog)).filter(link => pattern.test(link)));
    const expected = new Set([...units[kind]].map(pathFor));
    if (!sameSet(found, expected)) errors.push(relative(root, catalog) + ': catalog differs from discovered inventory');
  }

  for (const path of abilities) {
    const seen = new Set();
    for (const [, step, role, needs] of read(path).matchAll(/^\| ([a-z-]+) \| ([A-Za-z]+) \| ([^|]+?) \| .+ \|$/gm)) {
      if (seen.has(step) || !roles.has(role.toLowerCase()) ||
          (needs !== '—' && needs.split(', ').some(dependency => !seen.has(dependency)))) {
        errors.push(relative(root, path) + ': invalid step ' + step);
      }
      seen.add(step);
    }
    const target = 'ability:' + basename(path, '.md');
    const checked = coverage.get(target) ?? new Set();
    if (!seen.size || !sameSet(checked, new Set(['positive', 'negative']))) {
      errors.push(relative(root, path) + ': missing steps or success/recovery cases');
    }
  }
  const counts = Object.fromEntries(Object.entries(units).map(([kind, items]) => [kind, items.size]));
  return { mode: 'static', counts, scenarios: count, max_skill_lines: maxLines, errors };
}
