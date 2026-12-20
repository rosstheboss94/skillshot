import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { updateFile } from './files.mjs';

export const version = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url))).version;
export const statePath = join('.skillshot', 'workspace.json');
export const portable = path => path.split(sep).join('/');
export const normalize = data => data.toString('utf8').replaceAll('\r\n', '\n');
export const fingerprint = data => createHash('sha256').update(normalize(data)).digest('hex');

export function compareVersion(installed) {
  return installed.localeCompare(version, 'en', { numeric: true });
}

export function readState(destination, before) {
  if (before) {
    const state = JSON.parse(before.toString('utf8'));
    if (typeof state?.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(state.version) ||
        typeof state.guidance !== 'string' || !state.guidance.startsWith('## Skillshot workspace\n') ||
        !state.files || typeof state.files !== 'object' || Array.isArray(state.files) ||
        !Object.keys(state.files).length ||
        !Object.values(state.files).every(hash => typeof hash === 'string' && /^[a-f0-9]{64}$/.test(hash))) {
      throw new Error('Invalid workspace metadata: ' + statePath);
    }
    return state;
  }

  // 0.1.0 shipped without metadata. Identify a Home Repo by its installed notice
  // and layout, then compare against the original npm package's clean output.
  const legacy = JSON.parse(readFileSync(new URL('./workspace-0.1.0.json', import.meta.url)));
  const notice = updateFile(join(destination, 'docs', 'skillshot-NOTICE'), destination);
  if (notice && fingerprint(notice) === legacy.files['docs/skillshot-NOTICE'] &&
      updateFile(join(destination, 'skillshot.json'), destination)) return legacy;
}

export function encodeState(state) {
  const files = Object.fromEntries(Object.keys(state.files).sort().map(path => [path, state.files[path]]));
  return Buffer.from(JSON.stringify({ ...state, files }, null, 2) + '\n');
}

// Replace only complete lines of the original guidance, leaving personal text
// on either side (including line endings) unchanged.
export function updateGuidance(current, previous, guidance) {
  const newline = current.includes('\r\n') ? '\r\n' : '\n';
  const next = guidance.replaceAll('\n', newline);
  if (!/^## Skillshot workspace\s*$/m.test(current)) {
    const separator = current && !current.endsWith('\n') ? newline : '';
    return current + separator + next + newline;
  }
  if (!previous || normalize(current).includes(guidance)) return current;
  for (const eol of ['\r\n', '\n']) {
    const block = previous.replaceAll('\n', eol);
    const start = current.indexOf(block);
    if (start < 0 || (start && current[start - 1] !== '\n')) continue;
    const rest = current.slice(start + block.length);
    if (rest && !/^\r?\n/.test(rest)) continue;
    return current.slice(0, start) + guidance.replaceAll('\n', eol) + rest;
  }
  return undefined;
}
