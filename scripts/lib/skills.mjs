import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { findEntry, manifest } from './files.mjs';

export const categories = ['passives', 'macros', 'abilities'];

// Each host has one flat namespace, so IDs must be unique across categories.
export function discoverSkills(source) {
  const skills = new Map();
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    if (!entry.isFile() && (!entry.isDirectory() || !categories.includes(entry.name))) {
      throw new Error('Unexpected skill category: ' + entry.name);
    }
  }
  for (const category of categories) {
    const directory = join(source, category);
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (entry.isFile()) continue;
      const name = entry.name;
      if (!entry.isDirectory() || !findEntry(join(directory, name, 'SKILL.md'))?.isFile()) {
        throw new Error('Invalid skill directory: ' + join(directory, name));
      }
      if (skills.has(name)) throw new Error('Duplicate skill ID: ' + name);
      skills.set(name, category);
    }
  }
  return skills;
}

export function hostFiles(platform, category, files) {
  if (category !== 'abilities') return files;
  if (platform === 'codex') {
    files.set(join('agents', 'openai.yaml'), Buffer.from('policy:\n  allow_implicit_invocation: false\n'));
  } else {
    const skill = files.get('SKILL.md').toString();
    const header = /^(---\r?\n[\s\S]*?\r?\n)---\r?\n/;
    if (!header.test(skill)) throw new Error('Invalid ability metadata');
    files.set('SKILL.md', Buffer.from(skill.replace(header, '$1disable-model-invocation: true\n---\n')));
  }
  return files;
}

export function standaloneFiles(source, category, name, platform) {
  const files = manifest(join(source, category, name));
  // Cross-category links lose one parent traversal and the category in flat installs.
  const crossCategory = new RegExp(String.raw`(\]\((?:\.\./)+)\.\./(?:` + categories.join('|') + ')/', 'g');
  for (const [path, contents] of files) {
    if (path.endsWith('.md')) files.set(path, Buffer.from(contents.toString().replace(crossCategory, '$1')));
  }
  return hostFiles(platform, category, files);
}
