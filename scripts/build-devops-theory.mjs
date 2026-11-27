import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import interactiveDevOps from './courses/devops-track.mjs';
import { renderTheory, markdownMetrics } from './theory-markdown.mjs';

const src = new URL('../src/', import.meta.url);
const destination = new URL('../interactive/dashboard/devops-theory/data/', import.meta.url);
const linuxPath = new URL('../interactive/linux/src/theory-data/index.json', import.meta.url);
const hook = registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith(src.href)) {
      const candidate = new URL(specifier + '.ts', context.parentURL);
      if (existsSync(candidate)) return next(candidate.href, context);
    }
    return next(specifier, context);
  },
});
const [{ devopsRoadmap }, { devopsCourses }] = await Promise.all([
  import(new URL('data/devopsRoadmap.ts', src)), import(new URL('data/devopsCourses.ts', src)),
]);
hook.deregister();

const { modules: linuxModules } = JSON.parse(await readFile(linuxPath, 'utf8'));
const reference = [{ slug: 'linux' }, { slug: 'networking' }, ...interactiveDevOps];
assert.equal(reference.length, devopsRoadmap.length);
const sources = new Map(devopsCourses.map((course) => [course.id, course]));
const output = (id, value) => writeFile(new URL(id + '.json', destination), JSON.stringify(value, null, 2) + '\n');
const courses = [], parity = [];
await mkdir(destination, { recursive: true });
for (const [index, step] of devopsRoadmap.entries()) {
  const { slug: id } = reference[index];
  const course = { id, number: index + 1, title: step.focus, outcome: step.outcome, phase: step.phase };
  if (id === 'linux') {
    courses.push({ ...course, modules: linuxModules.length, topics: linuxModules.reduce((total, module) => total + module.topics, 0) });
    continue;
  }
  const syllabus = sources.get(step.courseId);
  assert.equal(syllabus.title, step.focus, 'The roadmap and course order must match');
  if (index > 1) assert.equal(reference[index].name, step.focus, 'The roadmap and interactive course order must match');
  const pages = {}, search = [];
  const totals = { characters: 0, headings: 0, code: 0, tables: 0, alerts: 0 };
  const modules = syllabus.modules.map((module) => {
    const moduleId = 'm' + String(module.order).padStart(2, '0');
    const parts = module.lessons.map((lesson) => {
      const partId = 'p' + lesson.order;
      const route = [moduleId, partId, 's1'].join('/');
      const markdown = lesson.content ?? '';
      assert.ok(markdown.trim().length, `${lesson.id} has no theory source`);
      const words = markdown.match(/\S+/g).length;
      const minutes = Math.max(1, Math.ceil(words / 180));
      const rendered = renderTheory(markdown);
      const source = markdownMetrics(markdown);
      const result = {
        characters: markdown.length, headings: rendered.headings.length,
        code: (rendered.html.match(/<figure class="theory-code">/g) ?? []).length,
        tables: (rendered.html.match(/<table>/g) ?? []).length,
        alerts: (rendered.html.match(/<aside class="theory-alert /g) ?? []).length,
      };
      assert.deepEqual(result, source, `${lesson.id} rendered structure drifted`);
      for (const key of Object.keys(totals)) totals[key] += source[key];
      pages[route] = { markdown, ...rendered, sourceId: lesson.id, sourceHash: createHash('sha256').update(markdown).digest('hex') };
      search.push({ route, title: lesson.title, body: markdown.replace(/\s+/g, ' ').trim() });
      return { id: partId, title: lesson.title, topics: [{ route, title: lesson.title, words, minutes }] };
    });
    const words = parts.reduce((sum, part) => sum + part.topics[0].words, 0);
    return { id: moduleId, number: module.order, title: module.title, parts, topics: parts.length, minutes: Math.max(1, Math.ceil(words / 180)) };
  });
  const topics = Object.keys(pages).length;
  courses.push({ ...course, modules: modules.length, topics });
  parity.push({ id, modules: modules.length, topics, ...totals });
  await output(id, { modules, pages, search });
}
await output('index', { courses });
await output('parity', parity);
console.log(`DevOps Theory: ${courses.length} courses, ${courses.reduce((sum, course) => sum + course.topics, 0)} topics.`);
