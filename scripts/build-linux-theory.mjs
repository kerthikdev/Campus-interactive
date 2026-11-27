import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { renderTheory, markdownMetrics as metrics } from './theory-markdown.mjs';
import { theorySections } from '../interactive/linux/src/theory-map.js';
import { publishTopicTheory } from './build-linux-subtopic-theory.mjs';

const src = new URL('../src/', import.meta.url);
const output = new URL('../interactive/linux/src/theory-data/', import.meta.url);
const practice = new URL('../interactive/linux/src/practice-data/', import.meta.url);
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith(src.href)) {
      const candidate = new URL(specifier + '.ts', context.parentURL);
      if (existsSync(candidate)) return next(candidate.href, context);
    }
    return next(specifier, context);
  },
});
const [{ linuxSyllabusModules }, { splitModule1Parts }] = await Promise.all([
  import(new URL('data/linuxSyllabusData.ts', src)),
  import(new URL('lib/module1Parts.ts', src)),
]);
hook.deregister();

const sumMetrics = (items) => Object.fromEntries(Object.keys(metrics('')).map((key) =>
  [key, items.reduce((sum, item) => sum + item[key], 0)]));
const hash = (markdown) => createHash('sha256').update(markdown).digest('hex');
const minutes = (words) => Math.max(1, Math.ceil(words / 180));
const stringify = (value) => JSON.stringify(value, null, 2) + '\n';
const read = async (dir, name) => JSON.parse(await readFile(new URL(name + '.json', dir), 'utf8'));

const { sections } = await read(practice, 'index');
const modules = [], parity = [], search = [];
await mkdir(output, { recursive: true });
for (const syllabus of linuxSyllabusModules) {
  const { order: number, title, lessons } = syllabus;
  const id = 'm' + String(number).padStart(2, '0');
  const pages = {}, sources = [], parts = [], reconstructed = [];
  const addPart = (partId, title, steps, routes) => {
    const topics = steps.map(({ title, content }, i) => {
      const route = [id, partId, 's' + (i + 1)].join('/');
      const words = content.match(/\S+/g)?.length ?? 0;
      pages[route] = { markdown: content, ...renderTheory(content) };
      search.push({ route, title, part: partId, module: id, body: content.replace(/\s+/g, ' ').trim() });
      routes.push(route);
      return { route, title, words, minutes: minutes(words) };
    });
    parts.push({ id: partId, title, topics });
  };
  for (const [i, lesson] of lessons.entries()) {
    const markdown = lesson.content ?? '';
    const routes = [];
    if (number <= 9) {
      const { introduction, parts: sourceParts } = splitModule1Parts(markdown, number);
      if (introduction) addPart('overview', 'Overview', [{ title: 'Overview', content: introduction }], routes);
      sourceParts.forEach((part, index) => addPart('p' + (index + 1), part.title, part.steps, routes));
    } else addPart('p' + (i + 1), lesson.title, [{ title: lesson.title, content: markdown }], routes);
    const combined = routes.map((route) => pages[route].markdown).join('\n');
    assert.equal(combined, markdown, `${id} ${lesson.id} changed during splitting`);
    const originalCounts = metrics(markdown);
    const pageCounts = routes.map((route) => {
      const page = pages[route];
      return { code: (page.html.match(/<figure class="theory-code">/g) ?? []).length,
        tables: (page.html.match(/<table>/g) ?? []).length,
        alerts: (page.html.match(/<aside class="theory-alert /g) ?? []).length,
        headings: page.headings.length, characters: page.markdown.length };
    });
    const rendered = sumMetrics(pageCounts);
    rendered.characters += Math.max(0, routes.length - 1);
    assert.deepEqual(rendered, originalCounts, `${id} ${lesson.id} rendered structure drifted`);
    sources.push({ id: lesson.id, routes, characters: markdown.length });
    reconstructed.push(rendered);
  }
  const topics = parts.flatMap((part) => part.topics);
  const related = await Promise.all(theorySections[number - 1].map(async (sectionId) => {
    const section = sections.find(({ id }) => id === sectionId);
    const labs = await read(practice, sectionId);
    return { id: sectionId, title: section.title, count: section.count,
      labIds: labs.filter(({ mode }) => mode !== 'brief').map(({ id }) => id) };
  }));
  modules.push({ id, number, title, parts, topics: topics.length, minutes: minutes(topics.reduce((n, t) => n + t.words, 0)), related });
  parity.push({ id, title, parts: parts.filter(({ id }) => id !== 'overview').length, topics: topics.length,
    source: sumMetrics(lessons.map(({ content }) => metrics(content ?? ''))), output: sumMetrics(reconstructed),
    hashes: lessons.map(({ content }) => hash(content ?? '')) });
  await writeFile(new URL(id + '.json', output), stringify({ pages, sources }));
}
await Promise.all([['index', { modules }], ['parity', parity], ['search', search]].map(([name, value]) =>
  writeFile(new URL(name + '.json', output), stringify(value))));
publishTopicTheory();
console.table(parity.map(({ id, parts, topics, output }) => ({ id, parts, topics, ...output })));
