import { readFileSync } from 'node:fs';
import { basename, resolve as absolutePath } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, TextDecoder } from 'node:util';
import toml from './lib/smol-toml/index.cjs';

export const defaultsPath = fileURLToPath(new URL('../references/defaults.toml', import.meta.url));
export const roles = ['orchestrator', 'architect', 'implementer', 'reviewer', 'verifier', 'researcher', 'utility'];
const executionValues = {
  delegation: '`true`, `false`',
  parallel: '`true`, `false`. `true` requires delegation.',
  independent_review: '`true`, `false`',
  npc: '`true`, `false`',
};
const complexities = ['any', 'routine', 'complex'];
const roleValues = {
  provider: 'Host provider ID. Requires a model.',
  model: 'Host model ID',
  effort: 'Reasoning effort supported by the selected or inherited model.',
  fallback: 'Model ID on the same provider. Requires a model.',
  complexity: complexities.map(value => `\`"${value}"\``).join(', '),
};

function object(value) {
  return value !== null && typeof value === 'object' &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value));
}

function onlyKeys(value, allowed) {
  return object(value) && Object.keys(value).every(key => allowed.includes(key));
}

export function readConfig(path) {
  const source = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(readFileSync(path));
  const data = toml.parse(source, { integersAsBigInt: true });
  const name = basename(path);
  if (!onlyKeys(data, ['schema', 'execution', 'roles'])) throw new Error(`${name}: unknown top-level field`);
  const { schema = 1n, execution = {}, roles: preferences = {} } = data;
  if (schema !== 1n) throw new Error(`${name}: expected schema 1`);
  if (!onlyKeys(execution, Object.keys(executionValues))) throw new Error(`${name}: invalid execution keys`);
  if (Object.values(execution).some(value => typeof value !== 'boolean')) {
    throw new Error(`${name}: execution flags must be booleans`);
  }
  if (!onlyKeys(preferences, roles)) throw new Error(`${name}: invalid role`);
  for (const [role, fields] of Object.entries(preferences)) {
    if (!onlyKeys(fields, Object.keys(roleValues))) throw new Error(`${name}: unknown field for role ${role}`);
    if (Object.values(fields).some(value => typeof value !== 'string' || !value.trim() || /[\x00-\x1f]/.test(value))) {
      throw new Error(`${name}: role ${role} requires nonempty strings`);
    }
    if (!complexities.includes(fields.complexity ?? 'any')) throw new Error(`${name}: invalid complexity for ${role}`);
  }
  return { execution, roles: preferences };
}

export function merge(user, project) {
  const defaults = readConfig(defaultsPath);
  const preferences = Object.fromEntries(roles.map(name => [name, { ...defaults.roles[name] }]));
  const executionOverrides = {};
  for (const path of [user, project]) {
    if (path === undefined) continue;
    const config = readConfig(path);
    Object.assign(executionOverrides, config.execution);
    for (const [name, override] of Object.entries(config.roles)) {
      const previous = preferences[name];
      const role = Object.hasOwn(override, 'provider') && override.provider !== previous.provider ? {} : previous;
      if (Object.hasOwn(override, 'model') && override.model !== role.model) {
        delete role.effort;
        delete role.fallback;
      }
      preferences[name] = { ...role, ...override };
    }
  }
  const execution = { ...defaults.execution, ...executionOverrides };
  if (!execution.delegation && !Object.hasOwn(executionOverrides, 'parallel')) execution.parallel = false;
  if (execution.parallel && !execution.delegation) {
    throw new Error('parallel execution requires delegation in effective preferences');
  }
  for (const [name, role] of Object.entries(preferences)) {
    if ((role.provider !== undefined || role.fallback !== undefined) && role.model === undefined) {
      throw new Error(`role ${name} requires a model`);
    }
    const defaultEffort = defaults.roles[name]?.effort;
    if (defaultEffort !== undefined) role.effort ??= defaultEffort;
  }
  return { schema: 1, execution, roles: preferences };
}

function configTable(config) {
  const rows = [['schema', config.schema, '`1`']];
  for (const [key, allowed] of Object.entries(executionValues)) {
    rows.push([`execution.${key}`, config.execution[key], allowed]);
  }
  for (const [name, role] of Object.entries(config.roles)) {
    for (const [key, allowed] of Object.entries(roleValues)) rows.push([`roles.${name}.${key}`, role[key], allowed]);
  }
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '|': '&#124;', '`': '&#96;' };
  const lines = rows.map(([key, value, allowed]) => {
    const current = value === undefined ? 'Unset' : `<code>${JSON.stringify(value).replace(/[&<>|`]/g, char => entities[char])}</code>`;
    return `| \`${key}\` | ${current} | ${allowed} |`;
  });
  return ['| Key | Current value | Allowed values |', '|---|---|---|', ...lines].join('\n');
}

export function resolve(config, role, complexity, capabilities) {
  const flags = config.execution;
  const preference = config.roles[role];
  const delegated = role !== 'orchestrator' && flags.delegation && capabilities.delegation === true &&
    (role !== 'reviewer' || !flags.independent_review || capabilities.isolated_review === true);
  const result = {
    role, status: 'preference', strategy: delegated ? 'delegated' : 'current-agent',
    provider: null, model: null, effort: null, parallel: false, reason: 'Host choice is inherited',
  };
  if (!delegated) return { ...result, reason: 'Current-agent execution applies' };
  result.parallel = flags.parallel && capabilities.parallel === true;
  if (!['any', complexity].includes(preference.complexity ?? 'any')) {
    return { ...result, reason: 'Work complexity does not match the model preference' };
  }
  const { provider, models = {}, current_model: currentModel } = capabilities;
  if ((preference.provider ?? provider) !== provider) return { ...result, reason: 'Configured provider is unavailable' };
  const { effort } = preference;
  for (const model of [preference.model, preference.fallback]) {
    if (model !== undefined && Object.hasOwn(models, model)) {
      return { ...result, provider: provider ?? null, model, effort: models[model].includes(effort) ? effort : null,
        reason: 'Model available in the supplied capability snapshot' };
    }
  }
  if (currentModel !== undefined && Object.hasOwn(models, currentModel) && models[currentModel].includes(effort)) {
    result.effort = effort;
  }
  return result;
}

function readCapabilities(path) {
  const snapshot = path === undefined ? {} : JSON.parse(readFileSync(path, 'utf8'));
  const flags = ['delegation', 'parallel', 'isolated_review'];
  const strings = ['provider', 'current_model'];
  if (!onlyKeys(snapshot, [...flags, ...strings, 'models'])) throw new Error('invalid capability snapshot');
  const { models = {} } = snapshot;
  if (strings.some(key => Object.hasOwn(snapshot, key) && typeof snapshot[key] !== 'string') ||
      flags.some(key => Object.hasOwn(snapshot, key) && typeof snapshot[key] !== 'boolean') || !object(models) ||
      Object.values(models).some(efforts => !Array.isArray(efforts) || efforts.some(effort => typeof effort !== 'string'))) {
    throw new Error('invalid capability snapshot types');
  }
  return snapshot;
}

function main(args) {
  const options = Object.fromEntries(['user', 'project', 'role', 'complexity', 'capabilities'].map(key => [key, { type: 'string' }]));
  Object.assign(options, { list: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } });
  const { values } = parseArgs({ args, options });
  if (values.help) {
    console.log('Usage: routing [--user FILE] [--project FILE] [--list | --role ROLE] [--complexity routine|complex] [--capabilities FILE]');
    return;
  }
  const { user, project, role, complexity = 'routine', capabilities } = values;
  if (role !== undefined && (values.list || !roles.includes(role))) throw new Error('select a valid role or --list');
  if (!['routine', 'complex'].includes(complexity)) throw new Error('expected routine or complex complexity');
  const config = merge(user, project);
  if (values.list) console.log(configTable(config));
  else {
    const report = role ? resolve(config, role, complexity, readCapabilities(capabilities)) : { status: 'valid', roles };
    console.log(JSON.stringify(report, null, 2));
  }
}

if (process.argv[1] && absolutePath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) {
    console.error(`Configuration invalid: ${error.message}`);
    process.exitCode = 2;
  }
}
