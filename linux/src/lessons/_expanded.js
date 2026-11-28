import { orderedSteps, topicOrder, topicRoute, migrateLearnLink, migrateStep } from '../lesson-order.js';
import { basicsAt, DEVICES, lessonRoundTrip } from './ch01-foundations.js';
import { basicsTopicScenes } from './_basics-topics.js';
import { good, term } from './_kit.js';
import { withAuditNotes } from './_audit-content.js';
import { openLab } from '../shell/checks.js';
import data from './_subtopics-data.json' with { type: 'json' };

const migrateNotes = (notes) => notes?.map(note => note.replaceAll(/href="(#\/[a-z]+\/\d+)"/g,
  (_, link) => 'href="' + migrateLearnLink(link) + '"'));

function promoteProcessBeats(step) {
  const removed = { 'kill & signals': 'Match exactly', 'Jobs: fg & bg': 'Ignore hangup' }[step.short];
  if (!removed) return step;
  const moved = step.short === 'kill & signals' ? 'pids-signals' : 'detach';
  const body = [step.body[0], 'Continue with <a href="' + topicRoute('processes', moved) + '">' +
    (moved === 'detach' ? 'nohup and disown' : 'pgrep and pkill') + '</a> for a separate walkthrough.', ...step.body.slice(2)];
  const reveal = step.reveal.filter(frame => frame.beatLabel !== removed).map((frame, index) => ({
    ...frame, after: 3000 * (index + 1), caption: frame.caption.replace(/^<b>\d+ · /, '<b>' + (index + 1) + ' · '),
  }));
  return { ...step, body, reveal, beatLabels: step.beatLabels.filter(label => label !== removed) };
}

function promoteRedirection(step) {
  if (step.short !== 'cat · echo') return step;
  const shell = openLab({ fixtures: {} });
  const examples = [
    ['Print', 'echo "Deploy"', 'Print the word Deploy to standard output.'],
    ['Quote text', 'echo "Deployment ready"', 'Quotes hold both words together as one argument.'],
    ['Read a file', 'cat notes.txt', 'Read the existing notes in their stored order.'],
    ['Read two files', 'cat notes.txt projects/app.py', 'Read both files in the order given.'],
  ];
  const reveal = examples.map(([beatLabel, command, caption], index) => ({
    ...step.reveal[index >= 2 ? 3 : 0], tags: {}, badges: {}, beatLabel, after: (index + 1) * 3000,
    caption: '<b>' + (index + 1) + ' · ' + beatLabel + '</b> — ' + caption,
    panels: [term(['$ ' + command, ...shell.run(command).out.split('\n')])],
    metrics: { ...step.metrics, cmd: command, exit: good('0') },
  }));
  return { ...step, title: 'Read and print with cat and echo', tags: {},
    body: ['<code>cat</code> prints the contents of files. Give it more than one path to read them in order.',
      '<code>echo</code> prints its arguments. Continue with <a href="' + topicRoute('commands', 'pipes') +
      '">Pipes &amp; redirection</a> to send the output somewhere other than the terminal.'],
    beatLabels: [step.beatLabels[0], ...examples.map(([label]) => label)], reveal,
    commandGuide: { 'cat nofile': step.commandGuide['cat nofile'],
      ...Object.fromEntries(examples.map(([, command, caption]) => [command, caption])) },
    callout: { type: 'key', text: 'These examples read or print text and leave the files unchanged.' },
    changes: [{ op: '=', text: 'The file contents remain unchanged.' }] };
}

function makeStep(id, topic, scene) {
  const target = 'topic-' + id;
  const frames = topic.frames.map((frame, index) => {
    const action = target + '-' + index;
    const show = ['you', 'shell', action, ...(index ? [target] : [])];
    const edges = show.slice(1).map((to, i) => ({ from: show[i], to }));
    const result = frame.code ? 'Exit ' + frame.code : 'Exit 0';
    return {
      show, edges, flows: lessonRoundTrip(show),
      badges: { [show.at(-1)]: { text: frame.working ? 'Checked' : 'Goal open', tone: frame.working ? 'green' : 'red' } },
      tags: {}, states: {}, zones: [], labels: {},
      beatLabel: frame.label,
      caption: '<b>' + (index + 1) + ' · ' + frame.label + '</b> — ' + frame.caption,
      metrics: { cmd: frame.command, layer: topic.subject, result: { v: result, tone: frame.code ? 'bad' : 'good' } },
      panels: [term(frame.lines)],
      ...scene?.frames[index](action),
    };
  });
  const title = topic.title;
  return {
    ...frames[0], short: title, title, subtopic: id, theory: topic.theory, tag: 'technique', body: topic.body,
    beatLabels: topic.frames.map(frame => frame.label), route: 'straight', fixedCamera: true, diagramInset: 36,
    reveal: frames.slice(1).map((frame, index) => ({ ...frame, after: (index + 1) * 3000 })),
    metricDefinitions: [{ id: 'cmd', label: 'Command', icon: 'terminal' }, { id: 'layer', label: 'Focus', icon: 'layers' },
      { id: 'result', label: 'Status', icon: 'check' }],
    callout: { type: 'key', text: 'Use Practice this step to try the same technique in the virtual terminal.' },
    changes: [{ op: '=', text: title }],
    commandGuide: Object.fromEntries(topic.frames.flatMap(({ lines, caption }) =>
      lines.filter(line => line.startsWith('$ ')).map(line => [line.slice(2), caption]))),
  };
}

const extendedShapeSections = new Set(['users', 'groups', 'permissions', 'processes', 'services', 'packages', 'disks']);

export function expandLesson(section, original) {
  const audited = withAuditNotes(section, original);
  const lesson = extendedShapeSections.has(section) ? { ...audited, shapes: true, extendedShapes: true } : audited;
  if (!topicOrder[section]) return lesson;
  const nodes = { ...lesson.nodes };
  const steps = orderedSteps(section).map((id, index, order) => {
    if (typeof id === 'number') {
      const step = lesson.steps[id];
      const legacy = { ...step, short: index === order.length - 1 ? 'Recap' : step.short, body: migrateNotes(step.body) };
      if (section === 'processes') return promoteProcessBeats(legacy);
      if (section === 'commands') return promoteRedirection(legacy);
      return legacy;
    }
    const topic = data[id];
    if (!topic) throw new Error('Missing authored sub-topic ' + id);
    const key = 'topic-' + id;
    const scene = section === 'basics' ? basicsTopicScenes[id] : undefined;
    // The subject node stands for a concept, rather than a file in the example.
    nodes[key] = { kind: 'file', ...(lesson.shapes && { shape: 'box' }),
      ...basicsAt(DEVICES, .15), label: topic.subject, s: 1.85, h: 1.02 };
    for (const [i, frame] of topic.frames.entries()) {
      const command = frame.command.split(/\s+/);
      const name = command[0] === 'sudo' ? command[1] : command[0];
      nodes[key + '-' + i] = { kind: 'proc', ...basicsAt(4, scene ? 1.45 : .15), label: name, s: 1.7, h: 1.02 };
    }
    if (scene) Object.assign(nodes, scene.nodes);
    return makeStep(id, topic, scene);
  });
  const learned = new Map(lesson.learn.map(entry => [migrateStep(section, entry.at), entry.text]));
  const learn = steps.map((step, at) => ({ text: step.subtopic ? step.title : learned.get(at) ?? step.title, at }));
  return { ...lesson, nodes, steps, learn };
}
