// Data shared by the two newsroom labs. The first line of each transcript is a shell prompt.
export function part(scene, label, title, visual, term, explanation, key, example, prompt, answer, alternative, hint) {
  return {
    scene, label, title, visual, term, body: explanation.split('\n'), key, example,
    practice: { prompt, answer, choices: [{ label: answer, feedback: key }, { label: alternative, feedback: hint }] },
  };
}
export const quiz = (prompt, answer, other, why) => ({ prompt, answer, options: [answer, other].sort(), why });
export const step = (title, goal, parts, questions) => ({ title, goal, parts, questions });
export const course = (subtitle, minutes, steps) => ({
  subtitle, minutes, steps, learn: steps.map(({title}, at) => ({ text: title, at })),
});
