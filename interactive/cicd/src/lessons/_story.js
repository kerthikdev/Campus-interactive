import { bad, go, good, step, warn } from './_kit.js';

const outcome = { down: bad, hot: warn, ok: good };
const beatInterval = 2600;

// Keep the topology fixed while each beat supplies the visible parts of the scene.
export function story({ commands, command, transcriptContext, links, frames, ...metadata }) {
  const transcript = [];
  const commandGuide = {};
  const timeline = [];
  const beats = frames.map(({ label, caption, show, path, focus = path?.at(-1), role,
    state = 'ok', status, time, output = [], command: next, event, extraEdges = [], states = {} }) => {
    command = next ?? command;
    commandGuide[command] = commands[command];
    transcript.push(...output);
    timeline.push([label, caption, outcome[state](status),
      [`$ ${command}`, `# ${transcriptContext}`, ...transcript.slice(-6)], time, { event }]);

    return {
      show,
      edges: [...links, ...extraEdges],
      flows: path ? [go(path, state === 'down' ? 'fail' : state === 'hot' ? 'request' : 'response',
        { dur: Math.min(1000, 400 + 200 * (path.length - 1)), period: beatInterval / 2 })] : [],
      states: { ...Object.fromEntries(show.map((id) => [id, 'ok'])), ...states, ...(focus ? { [focus]: state } : {}) },
      tags: role && state !== 'down' ? { [focus]: { text: role, tone: state === 'hot' ? 'warn' : 'green' } } : {},
      badges: state === 'down' ? { [focus]: { text: role, tone: 'red', icon: 'alert' } } : {},
    };
  });
  return { ...step({ ...metadata, beats, timeline, beatInterval }), commandGuide };
}
