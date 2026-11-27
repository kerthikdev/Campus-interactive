import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openLab } from '../interactive/linux/src/shell/checks.js';
import { topicOrder, topicRoute, topicTheoryRoute, migrateLearnLink, migrateLabLink } from '../interactive/linux/src/lesson-order.js';
import { compilePractice } from './build-linux-workplace.mjs';
import { publishTopicTheory } from './build-linux-subtopic-theory.mjs';
import { foundations } from './linux-subtopics/foundations.mjs';
import { administration } from './linux-subtopics/administration.mjs';
import { infrastructure } from './linux-subtopics/infrastructure.mjs';
import { storage } from './linux-subtopics/storage.mjs';
import { legacyPractice } from './linux-subtopics/legacy-practice.mjs';

const root = new URL('../interactive/linux/src/', import.meta.url);
const load = name => JSON.parse(readFileSync(new URL(name + '.json', root), 'utf8'));
const save = (name, data) => writeFileSync(new URL(name + '.json', root), JSON.stringify(data, null, 2) + '\n');
const recipes = new Map([...foundations, ...administration, ...infrastructure, ...storage].map(
  ([id, subject, body, labs, fixtures = {}]) => [id, { subject, body, labs, fixtures }]));
const tracks = ['guided', 'independent', 'troubleshooting'];
const linesOf = (command, { out, err }) => {
  const lines = [...(out ? out.trimEnd().split('\n') : []), ...(err ? err.trimEnd().split('\n').map(line => '! ' + line) : [])];
  return ['$ ' + command, ...lines.slice(0, 5)];
};

export function publishSubtopics() {
  const index = load('practice-data/index');
  const generated = {};
  let changed = 0;

  for (const [section, topics] of Object.entries(topicOrder)) {
    const additions = [];
    for (const [, id, title] of topics) {
      const recipe = recipes.get(id);
      assert.ok(recipe, 'Missing topic recipe ' + id);
      const { subject, body, labs, fixtures } = recipe;
      const learnLink = topicRoute(section, id);
      const initial = openLab({ fixtures: labs[2][5] ?? fixtures });
      const mistake = labs[2][4];
      const initialResult = initial.run(mistake);
      assert.notEqual(initialResult.code, 127, id + ' mistake');
      const frames = [{ label: 'Pitfall', caption: initialResult.code ? 'The command exits before reaching the repair goal.' :
        'The command finishes and the repair goal is still open.', lines: linesOf(mistake, initialResult),
        code: initialResult.code, command: mistake, working: false }];
      for (const [i, [text, nudge, rawCommands, check, mistake, localFixture]] of labs.entries()) {
        const commands = Array.isArray(rawCommands) ? rawCommands : [rawCommands];
        const track = tracks[i];
        const input = localFixture ?? fixtures;
        const lab = compilePractice({ id: 'topic-' + section + '-' + id + '-' + track, section, title: text,
          brief: ['Guided practice', 'Independent practice', 'Troubleshooting'][i] + ' · ' + text,
          goals: [{ text, nudge, commands, check }], fixtures: input, kind: track, track, mistake,
          why: body.join(' ').replace(/<[^>]+>/g, '').replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&'),
          level: i === 0 ? 'Beginner' : 'Intermediate' });
        additions.push({ ...lab, source: 'subtopic', learnLink, learnTopic: id });
        const shell = openLab({ fixtures: input });
        const results = commands.map(command => shell.run(command));
        const command = commands.at(-1), result = results.at(-1);
        const finalLines = linesOf(command, result);
        const setup = commands.slice(0, -1).slice(-Math.max(0, 6 - finalLines.length));
        frames.push({ label: ['Try it', 'Verify', 'Repair'][i], caption: text,
          lines: finalLines.length === 6 ? finalLines : [...setup.map(item => '$ ' + item), ...finalLines],
          code: result.code, command, working: true });
      }
      generated[id] = { title, subject, body, theory: topicTheoryRoute(section, id), frames };
    }
    const bridge = legacyPractice.filter(([id]) => id === section).map(([, step, slug, title, why, commands, check, mistake, fixtures]) => {
      const lab = compilePractice({ id: 'bridge-' + section + '-' + slug, section, step: step + 1, title, brief: title,
        goals: [{ text: title, nudge: why, commands: Array.isArray(commands) ? commands : [commands], check }],
        mistake, fixtures, why, kind: 'independent', track: 'independent' });
      return { ...lab, source: 'subtopic-bridge', learnLink: migrateLearnLink(lab.learnLink) };
    });
    const sectionIndex = index.sections.find(({ id }) => id === section);
    const existing = load('practice-data/' + section).filter(lab => !['subtopic', 'subtopic-bridge'].includes(lab.source));
    for (const lab of existing) {
      const legacy = lab.learnLinkBeforeTopics ?? lab.learnLink;
      const learnLink = migrateLabLink(lab.id, legacy);
      if (learnLink !== legacy || lab.learnLinkBeforeTopics) {
        if (lab.learnLink !== learnLink) changed++;
        lab.learnLinkBeforeTopics = legacy;
        lab.learnLink = learnLink;
      }
    }
    const combined = [...existing, ...additions, ...bridge];
    save('practice-data/' + section, combined);
    sectionIndex.count = combined.filter(lab => lab.mode !== 'brief').length;
    sectionIndex.counts.subtopic = additions.length;
    if (bridge.length) sectionIndex.counts['subtopic-bridge'] = bridge.length;
    for (const kind of tracks) {
      sectionIndex.kinds[kind] = combined.filter(lab => lab.kind === kind).length;
    }
  }

  for (const project of index.projects) {
    for (const stage of project.stages) {
      if (!stage.learnLink) continue;
      stage.learnLinkBeforeTopics ??= stage.learnLink;
      stage.learnLink = migrateLearnLink(stage.learnLinkBeforeTopics);
    }
  }

  save('practice-data/index', index);
  save('lessons/_subtopics-data', generated);
  publishTopicTheory();
  console.log('Published ' + Object.keys(generated).length + ' sub-topics with ' + (3 * Object.keys(generated).length) +
    ' labs and ' + legacyPractice.length + ' additional exercises for existing topics. Updated ' + changed + ' legacy lab links.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) publishSubtopics();
