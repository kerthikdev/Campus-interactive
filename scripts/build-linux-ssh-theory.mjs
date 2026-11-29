import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildMasterclass } from './linux-theory/masterclass.mjs';
import { renderTheory } from './theory-markdown.mjs';

const source = await readFile(new URL('./linux-theory/ssh.md', import.meta.url), 'utf8');
const masterclass = await readFile(new URL('./linux-theory/ssh-masterclass.md', import.meta.url), 'utf8');
const output = process.argv[2] ? resolve(process.argv[2]) : new URL('../linux/src/theory-data/ssh.json', import.meta.url);
const pages = {};
const parts = source.trim().split(/(?=^# )/m).map(chapter => {
  const [, id, title, body] = /^# ([\w-]+) \| ([^\n]+)\n([\s\S]+)$/.exec(chapter);
  const topics = body.trim().split(/(?=^## )/m).map((markdown, index) => {
    const heading = /^## (.+)$/m.exec(markdown)[1];
    const route = 'ssh/' + id + '/part-' + (index + 1);
    pages[route] = { markdown, ...renderTheory(markdown) };
    return { route, title: heading, minutes: Math.max(1, Math.ceil(markdown.split(/\s+/).length / 180)) };
  });
  return { id: 'ssh-' + id, title, topics };
});
parts.push(buildMasterclass('ssh', masterclass, pages));
await writeFile(output, JSON.stringify({ parts, pages }, null, 2) + '\n');
