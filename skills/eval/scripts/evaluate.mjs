import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';

export const references = fileURLToPath(new URL('../references/', import.meta.url));
const identifier = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const matchFields = ['platform', 'model', 'effort', 'fixture', 'trial'];
const rubricFields = ['selection', 'engineering', 'verification', 'context'];
const kinds = ['skill', 'ability', 'principle'];
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const label = value => typeof value === 'string' && identifier.test(value);
const labels = value => Array.isArray(value) && value.every(label);
const contains = (source, destination) => source.every(value => destination.includes(value));
const pick = (record, fields) => Object.fromEntries(fields.map(field => [field, record[field] ?? null]));

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function scenarios() {
  const cases = readJson(join(references, 'scenarios.json'));
  if (!Array.isArray(cases)) throw new Error('Expected scenario list');
  const seen = new Set();
  for (const entry of cases) {
    const { id, target, prompt, expect, forbid, simulated, order, fixture, polarity } = entry;
    const [kind, name, ...extra] = typeof target === 'string' ? target.split(':') : [];
    if (!label(id) || seen.has(id) || !kinds.includes(kind) || !label(name) || extra.length || !nonempty(prompt)) {
      throw new Error(`invalid scenario identity: ${id}`);
    }
    seen.add(id);
    if (![expect, forbid, simulated].every(labels) || !expect.length || expect.some(item => forbid.includes(item)) ||
        !Array.isArray(order) || order.some(group => !labels(group) || group.length < 2 ||
          new Set(group).size !== group.length || !contains(group, expect)) || !label(fixture) ||
        !statSync(join(references, 'fixtures', fixture), { throwIfNoEntry: false })?.isDirectory() ||
        !['positive', 'negative'].includes(polarity)) {
      throw new Error(`invalid scenario checks: ${id}`);
    }
  }
  return cases;
}

export function score(entry, events) {
  const missing = [...new Set(entry.expect.filter(action => !events.includes(action)))].sort();
  const forbidden = [...new Set(entry.forbid.filter(action => events.includes(action)))].sort();
  const outOfOrder = entry.order.filter(group => contains(group, events) &&
    group.some((action, index) => index > 0 && events.indexOf(group[index - 1]) > events.indexOf(action)));
  return { pass: !(missing.length || forbidden.length || outOfOrder.length), missing, forbidden, out_of_order: outOfOrder };
}

function actualRow(entry, record) {
  const { id, fixture } = entry;
  if (!object(record)) throw new Error(`${id}: missing actual record`);
  const { outcome, evidence, events: entries = [], rubric, adherence } = record;
  if (!['completed', 'inconclusive', 'dropped'].includes(outcome)) throw new Error(`${id}: invalid outcome`);
  if (!record.trial || record.fixture !== fixture) throw new Error(`${id}: missing trial identity or fixture mismatch`);
  if (!Array.isArray(evidence) || !evidence.length || !evidence.every(nonempty)) {
    throw new Error(`${id}: artifact evidence required`);
  }
  if (!Array.isArray(entries) || entries.some(event => !object(event) || !evidence.includes(event.evidence))) {
    throw new Error(`${id}: each observed event must cite evidence`);
  }
  const events = entries.map(event => event.action);
  if (!labels(events)) throw new Error(`${id}: invalid event label`);
  if (outcome !== 'completed' && !record.failure) throw new Error(`${id}: incomplete trials need a reason`);
  if (rubric != null && (!object(rubric) || !Object.keys(rubric).length || !Object.keys(rubric).every(key => rubricFields.includes(key)) ||
      Object.values(rubric).some(value => !Number.isInteger(value) || value < 0 || value > 2) || !record.grader)) {
    throw new Error(`${id}: rubric requires 0–2 scores and a grader`);
  }
  for (const field of ['duration_ms', 'tokens']) {
    if (record[field] != null && (!Number.isInteger(record[field]) || record[field] < 0)) {
      throw new Error(`${id}: invalid ${field}`);
    }
  }
  if (!['confirmed', 'deviated', 'unknown'].includes(adherence)) throw new Error(`${id}: missing or invalid treatment adherence`);
  const row = {
    ...pick(record, [...matchFields, 'duration_ms', 'tokens', 'failure', 'rubric', 'grader', 'adherence']),
    outcome, evidence, events: entries, ...score(entry, events),
  };
  if (outcome !== 'completed' || adherence !== 'confirmed') row.pass = false;
  return row;
}

function indexCases(rows) {
  return new Map(rows.map(row => [JSON.stringify([row.id, ...matchFields.map(field => row[field] ?? null)]), row]));
}

export function run(mode, cases, input, variant) {
  const hasInput = input != null && Object.keys(input).length > 0;
  if (hasInput && input.mode !== mode) throw new Error('input mode differs from requested report mode');
  if (mode === 'actual' && !hasInput) throw new Error('actual evaluation requires native execution records');
  const known = new Set(scenarios().map(entry => entry.id));
  const records = input && Object.hasOwn(input, 'traces') ? input.traces : {};
  if (!object(records) || Object.keys(records).some(key => !known.has(key))) {
    throw new Error('unknown scenario in trace records');
  }
  const rows = [];
  for (const entry of cases) {
    const { id, target, polarity, expect, forbid, order } = entry;
    let trials;
    if (mode === 'actual') {
      const record = Object.hasOwn(records, id) ? records[id] : [];
      if (!Array.isArray(record) || !record.length) throw new Error(`missing actual trials for ${id}; select the executed scope`);
      trials = record.map(trial => actualRow(entry, trial));
    } else {
      if (hasInput && !Object.hasOwn(records, id)) throw new Error(`simulation omitted ${id}`);
      const events = Object.hasOwn(records, id) ? records[id] : entry.simulated;
      if (!labels(events)) throw new Error(`${id}: invalid simulation trace`);
      trials = [{ ...score(entry, events), events }];
    }
    for (const trial of trials) rows.push({ id, target, polarity, contract: { expect, forbid, order }, ...trial });
  }
  if (indexCases(rows).size !== rows.length) throw new Error('duplicate matched trial identity');
  return { mode, variant, cases: rows, assigned: rows.length, passed: rows.filter(row => row.pass).length };
}

export function compare(baseline, candidate) {
  if (baseline.mode !== candidate.mode) throw new Error('cannot compare unlike evidence modes');
  const before = indexCases(baseline.cases);
  const after = indexCases(candidate.cases);
  if (before.size !== after.size || before.size !== baseline.cases.length || after.size !== candidate.cases.length ||
      [...before.keys()].some(key => !after.has(key))) {
    throw new Error('comparisons require identical scenario, platform, model, effort, fixture and trial');
  }
  const regressions = [];
  const improvements = [];
  for (const [key, prior] of before) {
    const current = after.get(key);
    if (!isDeepStrictEqual(prior.contract, current.contract)) throw new Error('comparisons require the same scenario contract');
    const priorRubric = prior.rubric ?? {};
    const currentRubric = current.rubric ?? {};
    const fields = Object.keys(priorRubric);
    if (fields.length !== Object.keys(currentRubric).length || fields.some(field => !Object.hasOwn(currentRubric, field))) {
      throw new Error('comparisons require the same rubric coverage');
    }
    const match = { id: prior.id, ...pick(prior, matchFields) };
    if ((prior.pass && !current.pass) || fields.some(field => currentRubric[field] < priorRubric[field])) regressions.push(match);
    if (current.pass && !prior.pass) improvements.push(match);
  }
  return { baseline: baseline.variant, regressions, improvements };
}

function main(args) {
  const options = Object.fromEntries(['target', 'scenario', 'input', 'baseline', 'variant', 'output'].map(key => [key, { type: 'string' }]));
  options.help = { type: 'boolean', short: 'h' };
  const { values, positionals } = parseArgs({ args, options, allowPositionals: true });
  if (values.help) {
    console.log('Usage: evaluate simulated|actual [--target KIND:ID | --scenario ID] [--input FILE] [--baseline FILE] [--variant ID] [--output FILE]');
    return 0;
  }
  const [mode] = positionals;
  if (positionals.length !== 1 || !['simulated', 'actual'].includes(mode)) throw new Error('expected simulated or actual mode');
  if (values.target !== undefined && values.scenario !== undefined) throw new Error('choose --target or --scenario');
  const cases = scenarios().filter(entry => (!values.target || entry.target === values.target) &&
    (!values.scenario || entry.id === values.scenario));
  if (!cases.length) throw new Error('selection matched no scenarios');
  const input = values.input === undefined ? undefined : readJson(values.input);
  if (values.input !== undefined && !object(input)) throw new Error('input trace file must contain a JSON object');
  const variant = values.variant || input?.variant;
  if (mode === 'actual' && !variant) throw new Error('actual trials require a treatment ID or version');
  const report = run(mode, cases, input, variant || 'example-traces');
  if (values.baseline !== undefined) report.comparison = compare(readJson(values.baseline), report);
  const output = `${JSON.stringify(report, null, 2)}\n`;
  if (values.output !== undefined) writeFileSync(values.output, output, { flag: 'wx' });
  else process.stdout.write(output);
  return Number(report.passed !== report.assigned || Boolean(report.comparison?.regressions.length));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)); }
  catch (error) {
    console.error(`Invalid evaluation input: ${error.message}`);
    process.exitCode = 2;
  }
}
