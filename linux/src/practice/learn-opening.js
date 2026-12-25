import { term, warn } from '../lessons/_kit.js';

// These previews reuse complete successful frames from the existing lessons.
// A preview may also list `build` stages. The stages draw the picture in steps before the
// full success frame appears, so the opening never shows the whole diagram at once.
const previews = {
  commands: [5, 'The prompt identifies your session. <code>whoami</code> confirms that you are <code>alex</code>.', {
    label: 'Who am I',
    build: [
      {
        label: 'Terminal', show: ['you'], layer: 'Terminal',
        caption: 'You work in a <b>terminal</b>. The prompt shows who you are and where you are.',
      },
      {
        label: 'Shell', show: ['you', 'shell'], layer: 'Shell',
        caption: 'The <b>shell</b>, Bash, reads each line you type and runs it.',
        edges: [{ from: 'you', to: 'shell' }],
        flows: [{ path: ['you', 'shell'], kind: 'request' }],
      },
    ],
  }],
  files: [7, 'A project directory keeps related files together. Here <code>find</code> locates the project README.', {
    label: 'Find',
    build: [
      {
        label: 'Home', show: ['you', 'shell', 'home'], layer: 'Directory',
        caption: 'Your <b>home directory</b>, <code>~</code>, is where your own files live.',
        edges: [{ from: 'you', to: 'shell' }, { from: 'shell', to: 'home' }],
      },
      {
        label: 'Tree', show: ['you', 'shell', 'home', 'projectEntry', 'treeSrc', 'treeDocs'], layer: 'Directory',
        caption: 'A <b>project directory</b> groups related folders, like <code>src/</code> and <code>docs/</code>.',
        edges: [{ from: 'you', to: 'shell' }, { from: 'shell', to: 'home' }, { from: 'home', to: 'projectEntry' },
          { from: 'projectEntry', to: 'treeSrc' }, { from: 'projectEntry', to: 'treeDocs' }],
      },
    ],
  }],
  groups: [1, 'Linux groups let you grant access to several users. <code>id</code> shows the groups associated with an account.', {
    label: 'Groups',
    build: [
      {
        label: 'User', show: ['alice'], layer: 'Account',
        caption: 'Every person or service on Linux uses an <b>account</b>, like <code>alice</code>.',
      },
      {
        label: 'Group file', show: ['gfile', 'alice'], layer: 'Groups',
        caption: '<code>/etc/group</code> lists each <b>group</b> and the users that belong to it.',
        edges: [{ from: 'gfile', to: 'alice' }],
        flows: [{ path: ['gfile', 'alice'], kind: 'request' }],
      },
    ],
  }],
  permissions: [1, 'Linux file permissions describe which actions each class can perform. <code>ls -l</code> shows those permissions.', {
    label: 'Classes',
    build: [
      {
        label: 'File', show: ['report'], layer: 'File',
        caption: 'Every file has an <b>owner</b>, a <b>group</b> and permission bits.',
      },
      {
        label: 'Who asks', show: ['alice', 'bob', 'carol', 'report'], layer: 'Classes',
        caption: 'Linux puts each user in one class: <b>owner</b> (alice), <b>group</b> (bob) or <b>others</b> (carol).',
        edges: [{ from: 'alice', to: 'report' }, { from: 'bob', to: 'report' }, { from: 'carol', to: 'report' }],
      },
    ],
  }],
};

const BUILD_GAP = 2400;

function buildFrame(stage, preview) {
  return {
    ...preview,
    caption: stage.caption,
    show: stage.show,
    edges: stage.edges ?? [],
    flows: stage.flows ?? [],
    badges: {}, tags: {}, labels: {}, states: {}, nodeCues: {},
    panels: [term(['# The command comes next'])],
    metrics: { ...preview.metrics, layer: stage.layer, result: warn('—') },
  };
}

export function withConceptOpening(step, section, index) {
  if (index !== 0 || !Object.hasOwn(previews, section)) return step;
  const [successBeat, caption, { build = [], label = 'Concept' } = {}] = previews[section];
  const { reveal, beatLabels, ...original } = step;
  const { after, ...preview } = reveal[successBeat - 1];
  const full = { ...preview, caption };
  if (!build.length) {
    const delay = 2800;
    return {
      ...original, openingPreview: full,
      beatLabels: ['Concept', 'Common mistake', ...beatLabels.slice(1)],
      reveal: [
        { ...original, after: delay, caption: '<strong>Common mistake.</strong> ' + original.caption },
        ...reveal.map(beat => ({ ...beat, after: beat.after + delay })),
      ],
    };
  }
  // Staged concept: build stages one by one, then the full success frame, then the story.
  const [first, ...rest] = build.map(stage => buildFrame(stage, preview));
  const conceptBeats = [...rest, full].map((frame, i) => ({ ...frame, after: (i + 1) * BUILD_GAP }));
  const delay = (conceptBeats.length + 1) * BUILD_GAP + 800;
  return {
    ...original, openingPreview: first, conceptSummary: caption,
    beatLabels: [...build.map(stage => stage.label), label, 'Common mistake', ...beatLabels.slice(1)],
    reveal: [
      ...conceptBeats,
      { ...original, after: delay, caption: '<strong>Common mistake.</strong> ' + original.caption },
      ...reveal.map(beat => ({ ...beat, after: beat.after + delay })),
    ],
  };
}
