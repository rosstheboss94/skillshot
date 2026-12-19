import {
  linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync,
  rmSync, rmdirSync, unlinkSync, writeFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';

export function findEntry(path) {
  try {
    return lstatSync(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return undefined;
  }
}

export function manifest(base, path = base, files = new Map()) {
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

export function updateFile(path, destination) {
  for (let directory = dirname(path); directory !== destination; directory = dirname(directory)) {
    const entry = findEntry(directory);
    if (entry && !entry.isDirectory()) throw new Error(`Expected an unlinked directory: ${directory}`);
  }
  const entry = findEntry(path);
  if (entry && !entry.isFile()) throw new Error(`Expected an unlinked file: ${path}`);
  return entry ? readFileSync(path) : undefined;
}

export function applyUpdate(destination, changes, parent = dirname(destination)) {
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
