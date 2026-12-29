// Keep a learner’s response while moving between parts in this page session.
const responses = new WeakMap();

export function mountDecision(box, task) {
  const heading = document.createElement('span');
  heading.className = 'eyebrow';
  heading.textContent = 'Check your understanding';
  const prompt = document.createElement('p');
  prompt.id = 'part-task-prompt';
  prompt.textContent = task.prompt;
  const options = document.createElement('div');
  options.setAttribute('role', 'group');
  options.setAttribute('aria-labelledby', prompt.id);
  const feedback = document.createElement('p');
  feedback.setAttribute('role', 'status');
  box.append(heading, prompt, options, feedback);

  const choices = [...task.choices];
  // Keep the order stable on return visits without always putting the answer first.
  if (task.prompt.length % 2) choices.reverse();
  function select(choice) {
    responses.set(task, choice);
    box.dataset.result = choice.label === task.answer ? 'right' : 'wrong';
    [...options.children].forEach((button, i) => button.setAttribute('aria-pressed', String(choices[i] === choice)));
    feedback.textContent = (box.dataset.result === 'right' ? 'Correct. ' : 'Try again. ') + choice.feedback;
  }
  for (const choice of choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = choice.label;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => select(choice);
    options.append(button);
  }
  if (responses.has(task)) select(responses.get(task));
}
