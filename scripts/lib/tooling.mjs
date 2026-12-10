import { execFileSync, spawn } from 'node:child_process';
import {
  existsSync, linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  realpathSync, renameSync, rmSync, rmdirSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { validate } from './validate.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const source = join(root, 'skills');
const platforms = new Map([
  ['codex', '.agents'],
  ['cursor', '.cursor'],
  ['claude', '.claude'],
]);
const usage = {
  install: 'install <codex|cursor|claude> <project directory | --user> [--update]',
  validate: 'validate',
  'verify-codex': 'verify-codex',
};

function findEntry(path) {
  try {
    return lstatSync(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return undefined;
  }
}

function skillNames() {
  return readdirSync(source).filter(name => existsSync(join(source, name, 'SKILL.md'))).sort();
}

function manifest(base, path = base, files = new Map()) {
  if (basename(base) === 'skillshot-mode' && path === join(base, 'references', 'abilities', 'custom')) {
    return files;
  }
  const entry = lstatSync(path);
  if (entry.isSymbolicLink()) throw new Error(`Linked package entry: ${path}`);
  if (entry.isDirectory()) {
    for (const name of readdirSync(path)) {
      if (name !== '__pycache__' && !name.endsWith('.pyc')) manifest(base, join(path, name), files);
    }
  } else if (entry.isFile()) {
    files.set(relative(base, path), readFileSync(path));
  } else {
    throw new Error(`Unsupported package entry: ${path}`);
  }
  return files;
}

function updateFile(path, destination) {
  for (let directory = dirname(path); directory !== destination; directory = dirname(directory)) {
    const entry = findEntry(directory);
    if (entry && !entry.isDirectory()) throw new Error(`Expected an unlinked directory: ${directory}`);
  }
  const entry = findEntry(path);
  if (entry && !entry.isFile()) throw new Error(`Expected an unlinked file: ${path}`);
  return entry ? readFileSync(path) : undefined;
}

function applyUpdate(destination, changes) {
  const parent = dirname(destination);
  mkdirSync(destination, { recursive: true });
  const staging = mkdtempSync(join(parent, 'skillshot-'));
  const applied = [];
  const created = new Set();
  let backup;
  try {
    if ([...changes.values()].some(({ before }) => before !== undefined)) {
      backup = mkdtempSync(join(parent, 'skillshot-backup-'));
    }
    for (const [path, { before, after }] of changes) {
      const staged = join(staging, path);
      mkdirSync(dirname(staged), { recursive: true });
      writeFileSync(staged, after);
      if (before !== undefined) {
        const saved = join(backup, path);
        mkdirSync(dirname(saved), { recursive: true });
        writeFileSync(saved, before);
      }
    }
    for (const [path, { before }] of changes) {
      const target = join(destination, path);
      const actual = updateFile(target, destination);
      if (!(before === undefined ? actual === undefined : actual?.equals(before))) {
        throw new Error(`Installed file changed during update: ${target}`);
      }
      const missing = [];
      for (let directory = dirname(target); directory !== destination && !findEntry(directory);
        directory = dirname(directory)) {
        missing.push(directory);
      }
      for (const directory of missing.reverse()) {
        mkdirSync(directory);
        created.add(directory);
      }
      const staged = join(staging, path);
      if (before === undefined) linkSync(staged, target);
      else renameSync(staged, target);
      applied.push(path);
    }
    return backup;
  } catch (error) {
    try {
      for (const path of applied.reverse()) {
        const target = join(destination, path);
        const { before, after } = changes.get(path);
        if (!updateFile(target, destination)?.equals(after)) continue;
        if (before === undefined) unlinkSync(target);
        else {
          const restore = join(staging, path);
          writeFileSync(restore, before);
          renameSync(restore, target);
        }
      }
      for (const directory of [...created].sort((a, b) => b.length - a.length)) {
        if (readdirSync(directory).length === 0) rmdirSync(directory);
      }
    } catch (rollbackError) {
      throw new Error(`${error.message}. Rollback failed: ${rollbackError.message}. Backups: ${backup ?? 'none'}`);
    }
    throw new Error(backup ? `${error.message}. Backups: ${backup}` : error.message);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

function install(platform, scopeRoot, update = false) {
  const scope = realpathSync(scopeRoot);
  if (!lstatSync(scope).isDirectory()) throw new Error(`Expected a scope directory: ${scope}`);
  const parent = join(scope, platforms.get(platform));
  const destination = join(parent, 'skills');
  for (const directory of [parent, destination]) {
    const entry = findEntry(directory);
    if (entry && !entry.isDirectory()) throw new Error(`Expected an unlinked directory: ${directory}`);
  }

  const names = skillNames();
  if (!names.length) throw new Error('The skill library is empty');
  const pending = new Map();
  const changes = new Map();
  const updated = new Set();
  for (const name of names) {
    const target = join(destination, name);
    const entry = findEntry(target);
    const input = join(source, name);
    const files = manifest(input);
    if (entry && !entry.isDirectory()) throw new Error(`Expected an unlinked skill directory: ${target}`);
    if (update) {
      for (const [path, after] of files) {
        const relativePath = join(name, path);
        const before = updateFile(join(destination, relativePath), destination);
        if (!before?.equals(after)) {
          changes.set(relativePath, { before, after });
          updated.add(name);
        }
      }
      continue;
    }
    if (!entry) {
      pending.set(name, files);
      continue;
    }
    const installed = manifest(target);
    if (installed.size !== files.size ||
        [...files].some(([path, contents]) => !installed.get(path)?.equals(contents))) {
      throw new Error(`Skill differs at ${target}; review it before replacing`);
    }
  }
  if (update) return { count: updated.size, backup: changes.size ? applyUpdate(destination, changes) : undefined };
  if (!pending.size) return { count: 0 };

  mkdirSync(destination, { recursive: true });
  const staging = mkdtempSync(join(parent, 'skillshot-'));
  try {
    for (const [name, files] of pending) {
      for (const [relativePath, contents] of files) {
        const path = join(staging, name, relativePath);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, contents);
      }
    }
    for (const name of pending.keys()) {
      const target = join(destination, name);
      if (findEntry(target)) throw new Error(`Concurrent installation at ${target}; inspect and rerun`);
      renameSync(join(staging, name), target);
    }
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
  return { count: pending.size };
}

function discover(cwd, configHome) {
  return new Promise((resolveDiscovery, reject) => {
    const server = spawn('codex', ['app-server', '--listen', 'stdio://'], {
      cwd, env: { ...process.env, CODEX_HOME: configHome }, stdio: ['pipe', 'pipe', 'ignore'],
    });
    let result;
    let failure;
    const stop = error => {
      failure ??= error;
      server.kill();
    };
    const timer = setTimeout(() => stop(new Error('Codex discovery timed out')), 20000);
    server.once('error', stop);
    server.stdin.on('error', stop);
    server.once('close', () => {
      clearTimeout(timer);
      if (failure) reject(failure);
      else if (result) resolveDiscovery(result);
      else reject(new Error('Codex app-server closed before returning skills'));
    });
    const send = (method, params, id) => {
      server.stdin.write(JSON.stringify({ method, params, id }) + '\n');
    };
    const lines = createInterface({ input: server.stdout });
    lines.on('line', line => {
      try {
        const message = JSON.parse(line);
        if (message.id !== 1 && message.id !== 2) return;
        if (message.error) throw new Error(message.error.message ?? 'Codex app-server rejected discovery');
        if (message.id === 1) {
          send('initialized');
          send('skills/list', { cwds: [cwd], forceReload: true }, 2);
        } else {
          result = message.result.data[0];
          server.kill();
        }
      } catch (error) {
        stop(error);
      }
    });
    send('initialize', { clientInfo: { name: 'skillshot-check', version: '1' } }, 1);
  });
}

async function verifyCodex() {
  const version = execFileSync('codex', ['--version'], { encoding: 'utf8' }).trim();
  const temp = mkdtempSync(join(realpathSync(tmpdir()), 'skillshot-codex-'));
  try {
    const project = join(temp, 'project');
    const config = join(temp, 'codex-state');
    mkdirSync(project);
    mkdirSync(config);
    execFileSync('git', ['init', '-q'], { cwd: project });
    install('codex', project);
    const { skills, errors } = await discover(project, config);
    const directory = join(project, '.agents', 'skills');
    const discovered = new Map();
    for (const skill of skills) {
      const path = relative(directory, resolve(skill.path));
      if (path === '..' || path.startsWith('..' + sep) || isAbsolute(path)) continue;
      discovered.set(skill.name, skill.enabled && findEntry(skill.path)?.isFile());
    }
    const report = {
      mode: 'native-discovery', version, discovered: [...discovered.keys()].sort(),
      loader_errors: errors.length,
    };
    console.log(JSON.stringify(report, null, 2));
    const expected = skillNames();
    return Number(errors.length > 0 || discovered.size !== expected.length ||
      expected.some(name => !discovered.get(name)));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

async function main([command, ...args]) {
  if (Number(process.versions.node.split('.')[0]) < 22) {
    throw new Error('Skillshot shell tools require Node.js 22 or later');
  }
  const syntax = Object.hasOwn(usage, command) ? usage[command] : Object.values(usage).join(' | ');
  if (args.length === 1 && ['-h', '--help'].includes(args[0])) {
    console.log(`Usage: ${syntax}`);
    return 0;
  }
  if (command === 'install' && platforms.has(args[0])) {
    const [platform, ...options] = args;
    const targets = options.filter(option => option !== '--update');
    const update = targets.length !== options.length;
    if (targets.length === 1 && options.length <= 2 &&
        (targets[0] === '--user' || !targets[0].startsWith('--'))) {
      const [target] = targets;
      const { count, backup } = install(platform, target === '--user' ? homedir() : target, update);
      console.log(count ? `${update ? 'Updated' : 'Installed'} ${count} skills` : 'Skillshot is already installed');
      if (backup) console.log(`Backed up replaced files to ${backup}`);
      return 0;
    }
  }
  if (command === 'validate' && !args.length) {
    const report = validate(root, skillNames());
    console.log(JSON.stringify(report, null, 2));
    return Number(report.errors.length > 0);
  }
  if (command === 'verify-codex' && !args.length) return verifyCodex();
  throw new Error(`Usage: ${syntax}`);
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
