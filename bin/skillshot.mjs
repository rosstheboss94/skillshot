#!/usr/bin/env node
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyUpdate, findEntry, manifest, updateFile } from '../scripts/lib/files.mjs';
import { discoverSkills, hostFiles } from '../scripts/lib/skills.mjs';
import { agentFiles, definitionHeader } from '../scripts/lib/agents.mjs';
import {
  compareVersion, encodeState, fingerprint, normalize, portable, readState, statePath, updateGuidance, version,
} from '../scripts/lib/workspace.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const usage = [
  'Usage: npx skillshot init <workspace>',
  '       npx skillshot update <workspace> [--dry-run]',
  '       npx skillshot version [workspace]',
  '       npx skillshot sync-agents <workspace>',
].join('\n');

function workspaceFiles() {
  const files = new Map();
  files.set('docs/guides/home-repo.md', readFileSync(join(root, 'docs/guides/home-repo.md')));
  files.set('docs/skillshot-NOTICE', readFileSync(join(root, 'NOTICE')));
  for (const name of readdirSync(join(root, 'combos'))) {
    if (name.endsWith('.md')) files.set(join('combos', name), readFileSync(join(root, 'combos', name)));
  }

  for (const [name, category] of discoverSkills(join(root, 'skills'))) {
    const directory = `skills/${category}/${name}`;
    const contents = manifest(join(root, directory));
    for (const [path, data] of contents) files.set(join(directory, path), data);

    // Keep the editable instructions in one place and expose the same trigger to both hosts.
    const header = contents.get('SKILL.md').toString().match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/);
    if (!header) throw new Error(`Invalid skill metadata: ${name}`);
    const entry = Buffer.from(`${header[0]}\nRead and follow [${name}](../../../${directory}/SKILL.md) from this workspace.\n`);
    for (const [platform, host] of [['codex', '.agents'], ['claude', '.claude']]) {
      const native = hostFiles(platform, category, new Map([['SKILL.md', entry]]));
      for (const [path, data] of native) files.set(join(host, 'skills', name, path), data);
    }
  }
  return files;
}

function writeChanges(destination, changes) {
  if (!changes.size) return;
  const backup = applyUpdate(destination, changes, destination);
  if (backup) console.log(`Original files backed up in ${backup}`);
}

function workspace(destination, command, dryRun) {
  const syncOnly = command === 'sync-agents';
  const updating = command === 'update';
  const directory = findEntry(destination);
  if (directory && !directory.isDirectory()) throw new Error('Expected an unlinked directory: ' + destination);
  const read = path => updateFile(join(destination, path), destination);
  const metadata = read(statePath);
  const installed = metadata || updating || command === 'version' ? readState(destination, metadata) : undefined;
  if (command === 'version') {
    console.log('Skillshot CLI ' + version);
    if (!installed) return console.log('Workspace not installed at ' + destination);
    const comparison = compareVersion(installed.version);
    const status = comparison < 0 ? 'update available' : comparison > 0 ? 'newer than CLI' : 'current';
    return console.log(`Workspace ${installed.version} (${status})`);
  }
  if (updating && !installed) throw new Error('No Skillshot workspace found. Run init first.');
  if (installed && compareVersion(installed.version) > 0) {
    throw new Error('Workspace is newer than this CLI. Use npx skillshot@latest.');
  }
  if (updating && !read('skillshot.json')) throw new Error('Missing skillshot.json. Restore your settings first.');
  const repos = join(destination, 'repos');
  if (command === 'init') {
    const entry = findEntry(repos);
    if (entry && !entry.isDirectory()) throw new Error('Expected an unlinked directory: ' + repos);
  }

  const changes = new Map();
  const preserved = [];
  const guidance = normalize(readFileSync(join(root, 'templates', 'AGENTS.md'))).trim();
  const state = syncOnly ? installed : { version, guidance, files: {} };
  const files = syncOnly ? new Map() : workspaceFiles();
  for (const [path, data] of agentFiles(destination, syncOnly ? undefined : root)) files.set(path, data);
  // Only paths from the package are writable. Metadata is used for comparisons only.
  for (const [path, after] of files) {
    const before = read(path);
    const header = definitionHeader(path);
    const key = portable(path);
    if (state && (header || (key !== 'skillshot.json' && !key.startsWith('agents/')))) {
      state.files[key] = fingerprint(after);
    }
    if (before && normalize(before) === normalize(after)) continue;
    if (before && updating && installed.files[key] !== fingerprint(before)) {
      preserved.push(key);
      continue;
    }
    if (before && !updating && !(syncOnly && header && normalize(before).startsWith(header + '\n'))) {
      throw new Error(`Existing file differs: ${path}. Review it before proceeding.`);
    }
    changes.set(path, { before, after });
  }

  if (!syncOnly) {
    const before = read('AGENTS.md');
    const current = before?.toString('utf8') ?? '';
    const next = updateGuidance(current, updating && installed.guidance, guidance);
    if (next === undefined) preserved.push('AGENTS.md');
    else if (next !== current) changes.set('AGENTS.md', { before, after: Buffer.from(next) });
    ensureImports(read, changes);
  }
  const definitions = changes.size;
  if (state) {
    const after = encodeState(state);
    if (!metadata || normalize(metadata) !== after.toString()) changes.set(statePath, { before: metadata, after });
  }

  if (updating) {
    console.log(`${dryRun ? 'Dry run' : 'Update'}: Skillshot ${installed.version} -> ${version}`);
    for (const [path, { before }] of changes) console.log((before ? 'Update ' : 'Add ') + portable(path));
    for (const path of preserved) console.log('Preserve local edits: ' + path);
    if (!changes.size) console.log('Workspace is up to date.');
    if (dryRun || !changes.size) return;
    writeChanges(destination, changes);
    console.log(`Updated ${changes.size} files. Restart your agent session to load changes.`);
  } else if (syncOnly) {
    writeChanges(destination, changes);
    console.log(`Updated ${definitions} subagent definitions`);
  } else {
    mkdirSync(repos, { recursive: true });
    writeChanges(destination, changes);
    console.log(`Skillshot workspace ready at ${destination}`);
    console.log('Place independent checkouts in repos/ and start Codex, Grok Build or Claude Code at the workspace root.');
  }
}

function ensureImports(read, changes) {
  function appendMissing(path, entries) {
    const before = read(path);
    const current = before?.toString('utf8') ?? '';
    const missing = entries.filter(([pattern]) => !pattern.test(current));
    if (!missing.length) return;
    const newline = current.includes('\r\n') ? '\r\n' : '\n';
    const separator = current && !current.endsWith('\n') ? newline : '';
    const addition = missing.map(([, text]) => text.trim().replace(/\r?\n/g, newline)).join(newline);
    const after = Buffer.concat([before ?? Buffer.alloc(0), Buffer.from(separator + addition + newline)]);
    changes.set(path, { before, after });
  }

  appendMissing('CLAUDE.md', [[/^@(?:\.\/)?AGENTS\.md\s*$/m, '@AGENTS.md']]);
  appendMissing('.gitignore', [
    [/^\/repos\/\r?$/m, '/repos/'],
    [/^\/skillshot-backup-\*\/\r?$/m, '/skillshot-backup-*/'],
  ]);
}

function main(args) {
  if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Skillshot requires Node.js 22 or later.');
  const [command, ...options] = args;
  if (args.length === 1 && ['--version', '-v'].includes(command)) return console.log(version);
  if (args.length === 1 && ['--help', '-h'].includes(command)) return console.log(usage);
  if (!['init', 'update', 'version', 'sync-agents'].includes(command)) throw new Error(usage);
  if (options.length === 1 && ['--help', '-h'].includes(options[0])) return console.log(usage);
  const dryRun = command === 'update' && options.includes('--dry-run');
  if (dryRun) options.splice(options.indexOf('--dry-run'), 1);
  if (command === 'version' && !options.length) options.push('.');
  if (options.length !== 1 || !options[0].trim() || options[0].startsWith('-')) throw new Error(usage);
  workspace(resolve(options[0]), command, dryRun);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
