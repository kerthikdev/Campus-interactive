import { esc, gradeQuestion, scoreQuiz, selectQuestions, shuffle } from './model.js';

const labelFor = {
  'single-choice': 'Choose one answer', 'multi-select': 'Choose all that apply',
  'command-output': 'Predict the output', 'fix-config': 'Choose the correct configuration',
};

export function questionMarkup(question, order) {
  const multi = question.type === 'multi-select';
  return `<form class="practice-question">
    <fieldset><legend><small>${labelFor[question.type]}</small>${esc(question.q)}</legend>
      ${question.code ? `<pre><code>${esc(question.code)}</code></pre>` : ''}
      <div class="practice-options">${order.map((index, position) => `<label>
        <input type="${multi ? 'checkbox' : 'radio'}" name="option" value="${position}">
        <span>${esc(question.options[index])}</span>
      </label>`).join('')}</div>
    </fieldset>
    <button class="btn btn--primary" type="submit">Check answer</button>
    <p class="practice-feedback" id="practice-quiz-feedback" role="status" hidden></p>
  </form>`;
}

export function mountQuiz(box, { id, title, banks, progress }) {
  const original = selectQuestions(banks, id === 'all' ? 12 : 15);
  const results = new Map();
  let queue = original;
  let cursor = 0;

  function showQuestion(focus = false) {
    const question = queue[cursor];
    const order = shuffle(question.options.map((_, i) => i));
    box.innerHTML = `<article class="card practice-sheet">
      <a href="#/practice/quiz">← All quizzes</a>
      <header class="practice-sheet__heading"><h2>${esc(title)}</h2>
        <span class="practice-meta">Question ${cursor + 1} / ${queue.length}</span></header>
      ${questionMarkup(question, order)}
    </article>`;
    const form = box.querySelector('form');
    const feedback = box.querySelector('.practice-feedback');
    if (focus) form.querySelector('input')?.focus();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      if (submit.disabled) return;
      const chosen = new FormData(form).getAll('option').map((position) => order[Number(position)]);
      feedback.hidden = false;
      if (!chosen.length) {
        feedback.textContent = 'Select an answer to continue.';
        return;
      }
      const correct = gradeQuestion(question, chosen);
      results.set(question.id, correct);
      const expected = [].concat(question.answer).map((i) => question.options[i]).join(' · ');
      feedback.className = 'practice-feedback ' + (correct ? 'practice-feedback--correct' : 'practice-feedback--incorrect');
      feedback.textContent = correct ? 'Correct. ' + question.why : 'Correct answer: ' + expected + '. ' + question.why;
      form.querySelector('fieldset').disabled = true;
      submit.disabled = true;
      const next = document.createElement('button');
      next.className = 'btn btn--primary';
      next.type = 'button';
      next.textContent = cursor + 1 === queue.length ? 'See score' : 'Next question';
      form.append(next);
      next.focus();
      next.onclick = () => {
        cursor++;
        if (cursor === queue.length) showScore();
        else showQuestion(true);
      };
    });
  }

  function showScore() {
    const score = scoreQuiz(original, results);
    progress.saveQuiz(id, score);
    const best = progress.quiz()[id] ?? score;
    queue = original.filter(({ id: question }) => !results.get(question));
    box.innerHTML = `<article class="card practice-sheet">
      <a href="#/practice/quiz">← All quizzes</a>
      <h2 tabindex="-1">${esc(title)}</h2>
      <p class="practice-score">${score.correct} / ${score.total} · ${score.percent}%</p>
      <p>${score.passed ? 'Passed' : 'Pass mark: 70%'} · Best: ${Math.round(100 * best.correct / best.total)}%</p>
      <div class="practice-actions">${queue.length ? `<button class="btn btn--primary" data-retry>Retry ${queue.length} missed</button>` : ''}
        <button class="btn" data-restart>New attempt</button></div>
    </article>`;
    box.querySelector('h2').focus();
    const retry = box.querySelector('[data-retry]');
    if (retry) retry.onclick = () => { cursor = 0; showQuestion(true); };
    box.querySelector('[data-restart]').onclick = () => mountQuiz(box, { id, title, banks, progress });
  }

  showQuestion();
}
