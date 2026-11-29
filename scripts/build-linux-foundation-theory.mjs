import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { renderTheory } from './theory-markdown.mjs';

const sourcePath = process.argv[3] ?? fileURLToPath(new URL('../src/data/', import.meta.url));
const source = pathToFileURL(realpathSync(sourcePath) + '/');
const output = process.argv[2]
  ? pathToFileURL(resolve(process.argv[2]))
  : new URL('../linux/src/theory-data/foundations.json', import.meta.url);
const hook = registerHooks({
  load(url, context, next) {
    if (!url.startsWith(source.href) || !url.endsWith('.ts')) return next(url, context);
    const code = readFileSync(new URL(url), 'utf8');
    const { outputText } = ts.transpileModule(code, { compilerOptions: {
      target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, verbatimModuleSyntax: false,
    } });
    return { source: outputText, format: 'module', shortCircuit: true };
  },
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith(source.href)) {
      const candidate = new URL(specifier + '.ts', context.parentURL);
      if (existsSync(candidate)) return next(candidate.href, context);
    }
    return next(specifier, context);
  },
});
const [{ topic01Subtopics }, { whyLinuxMarkdown }] = await Promise.all([
  import(new URL('linuxBasics/index.ts', source)),
  import(new URL('whyLinuxMarkdown.ts', source)),
]);
hook.deregister();

const pages = {};
const list = items => items.map(item => '- ' + item).join('\n');
const block = (language, text) => '\x60\x60\x60' + language + '\n' + text + '\n\x60\x60\x60';
function page(route, title, markdown) {
  pages[route] = { markdown, ...renderTheory(markdown) };
  const words = markdown.trim().split(/\s+/).length;
  return { title, route, minutes: Math.max(1, Math.ceil(words / 180)) };
}

const parts = topic01Subtopics.map(topic => ({
  id: topic.id,
  title: topic.title,
  topics: [
    page(topic.id + '/overview', 'Overview', topic.tagline + '\n\n## Learning objectives\n\n' + list(topic.learningObjectives)),
    ...topic.scenes.map(scene => page(topic.id + '/' + scene.id, scene.title, [
      scene.subtitle,
      ...scene.steps.flatMap(step => [
        '## ' + step.title,
        step.explanation,
        '**In practice**\n\n' + step.realWorldExample,
        list(step.technicalDetails),
        ...(step.commands ?? []).flatMap(({ cmd, explanation, output }) => [
          explanation, block('bash', cmd), ...(output ? ['**Example output**', block('text', output)] : []),
        ]),
      ]),
    ].join('\n\n'))),
    page(topic.id + '/review', 'Common mistakes and knowledge check', [
      '## Common mistakes',
      ...topic.commonMistakes.map(({ mistake, correction, why }) => '### ' + mistake + '\n\n' + correction + '\n\n' + why),
      '## Knowledge check',
      ...topic.knowledgeCheck.map(({ question, options, correctIndex, explanation }) =>
        '### ' + question + '\n\n' + list(options) + '\n\n**Answer**\n\n' + options[correctIndex] + '\n\n' + explanation),
      '## ' + topic.practicalAssignment.title,
      topic.practicalAssignment.scenario,
      list(topic.practicalAssignment.tasks),
      topic.practicalAssignment.deliverable,
      block('bash', topic.practicalAssignment.expectedCommand),
    ].join('\n\n')),
  ],
}));
parts.push({
  id: 'why-linux',
  title: 'Why Linux',
  topics: whyLinuxMarkdown.split(/(?=^## )/m).map((markdown, i) => {
    const title = markdown.match(/^#{1,2} (.+)$/m)?.[1] ?? 'Roadmap overview';
    return page('why-linux/part-' + (i + 1), title, markdown);
  }),
});
await writeFile(output, JSON.stringify({ parts, pages }, null, 2) + '\n');
