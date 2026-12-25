// "Check yourself" under the notes: one question per row, with the reason after each answer.
const html = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};

function question({ prompt, options, answer, why }) {
  const row = html('div', undefined, 'part-question');
  const label = html('label', prompt);
  const select = html('select');
  select.append(new Option('Choose an answer', ''), ...options.map((option) => new Option(option, option)));
  const status = html('p');
  status.setAttribute('role', 'status');
  select.onchange = () => {
    const right = select.value === answer;
    row.dataset.result = select.value ? (right ? 'right' : 'wrong') : '';
    status.textContent = !select.value ? '' : right ? `✓ Correct. ${why}` : `✗ Not this one. ${why}`;
  };
  label.append(select);
  row.append(label, status);
  return row;
}

export function mountPartPractice(box, questions) {
  box.hidden = !questions?.length;
  box.replaceChildren();
  if (box.hidden) return;
  box.append(html('h3', 'Check yourself'), ...questions.map(question));
}
