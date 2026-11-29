import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { buildMasterclass } from './linux-theory/masterclass.mjs';

const masterclass = await readFile(new URL('./linux-theory/scheduling-masterclass.md', import.meta.url), 'utf8');
const output = process.argv[2] ? resolve(process.argv[2]) : new URL('../linux/src/theory-data/scheduling.json', import.meta.url);
const pages = {};
const parts = [buildMasterclass('scheduling', masterclass, pages)];
await writeFile(output, JSON.stringify({ parts, pages }, null, 2) + '\n');
