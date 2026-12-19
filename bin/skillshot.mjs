#!/usr/bin/env node
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyUpdate, findEntry, manifest, updateFile } from '../scripts/lib/files.mjs';
import { discoverSkills, hostFiles } from '../scripts/lib/skills.mjs';
import { agentFiles, definitionHeader } from '../scripts/lib/agents.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const usage = 'Usage: npx skillshot init <workspace> | npx skillshot sync-agents <workspace>';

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

function initialize(destination, syncOnly) {
  const repos = join(destination, 'repos');
  for (const path of syncOnly ? [destination] : [destination, repos]) {
    const entry = findEntry(path);
    if (entry && !entry.isDirectory()) throw new Error(`Expected an unlinked directory: ${path}`);
  }

  const changes = new Map();
  const files = syncOnly ? new Map() : workspaceFiles();
  for (const [path, data] of agentFiles(destination, syncOnly ? undefined : root)) files.set(path, data);
  for (const [path, after] of files) {
    const before = updateFile(join(destination, path), destination);
    if (before?.equals(after)) continue;
    const header = definitionHeader(path);
    if (before && !(syncOnly && header && before.toString().replaceAll('\r\n', '\n').startsWith(header + '\n'))) {
      throw new Error(`Existing file differs: ${path}. Review it before proceeding.`);
    }
    changes.set(path, { before, after });
  }

  if (syncOnly) {
    writeChanges(destination, changes);
    console.log(`Updated ${changes.size} subagent definitions`);
    return;
  }

  function appendMissing(path, entries) {
    const before = updateFile(join(destination, path), destination);
    const current = before?.toString('utf8') ?? '';
    const missing = entries.filter(([pattern]) => !pattern.test(current));
    if (!missing.length) return;
    const newline = current.includes('\r\n') ? '\r\n' : '\n';
    const separator = current && !current.endsWith('\n') ? newline : '';
    const addition = missing.map(([, text]) => text.trim().replace(/\r?\n/g, newline)).join(newline);
    const after = Buffer.concat([before ?? Buffer.alloc(0), Buffer.from(separator + addition + newline)]);
    changes.set(path, { before, after });
  }

  const guidance = readFileSync(join(root, 'templates', 'AGENTS.md'), 'utf8');
  appendMissing('AGENTS.md', [[/^## Skillshot workspace\s*$/m, guidance]]);
  appendMissing('CLAUDE.md', [[/^@(?:\.\/)?AGENTS\.md\s*$/m, '@AGENTS.md']]);
  appendMissing('.gitignore', [
    [/^\/repos\/\r?$/m, '/repos/'],
    [/^\/skillshot-backup-\*\/\r?$/m, '/skillshot-backup-*/'],
  ]);
  mkdirSync(repos, { recursive: true });
  writeChanges(destination, changes);
  console.log(`Skillshot workspace ready at ${destination}`);
  console.log('Place independent checkouts in repos/ and start Codex, Grok Build or Claude Code at the workspace root.');
}

function main(args) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) return console.log(usage);
  const [command, workspace] = args;
  if (!['init', 'sync-agents'].includes(command)) throw new Error(usage);
  if (['--help', '-h'].includes(workspace)) return console.log(usage);
  if (args.length !== 2 || !workspace.trim() || workspace.startsWith('-')) {
    throw new Error(usage);
  }
  if (Number(process.versions.node.split('.')[0]) < 22) throw new Error('Skillshot requires Node.js 22 or later.');
  initialize(resolve(workspace), command === 'sync-agents');
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
