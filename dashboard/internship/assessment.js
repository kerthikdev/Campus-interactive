import { escapeHtml as esc } from './helpers.js';

const url = (referenceId) => `/api/internship/assessment/${encodeURIComponent(referenceId)}`;
const store = {
  key: (id) => `internship:answers:${id}`,
  read(id) { try { return JSON.parse(sessionStorage.getItem(this.key(id)) || '{}') || {}; } catch { return {}; } },
  write(id, value) { try { sessionStorage.setItem(this.key(id), JSON.stringify(value)); } catch {} },
  clear(id) { try { sessionStorage.removeItem(this.key(id)); } catch {} },
};

export async function renderAssessment(referenceId) {
  const host = document.querySelector('#internship-assessment');
  if (!host) return;
  host.innerHTML = '<p class="ws-loading" role="status">Loading your screening test…</p>';
  let data;
  try {
    const response = await fetch(url(referenceId), { cache: 'no-store', headers: { accept: 'application/json' } }).catch(() => { throw new Error('We could not reach the internship service. Check your connection.'); });
    data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || 'The screening test is unavailable. Please try again shortly.');
    if (data.closed) throw new Error('This application is closed, so the screening test is no longer available.');
  } catch (error) {
    if (!host.isConnected) return;
    host.innerHTML = `<section class="card internship-assessment-card"><h1>We could not open this test</h1><p role="alert">${esc(error.message)}</p><div class="result-actions"><button class="btn btn--primary" type="button">Try again</button><a class="btn" href="./?view=status">My application</a></div></section>`;
    host.querySelector('button').addEventListener('click', () => renderAssessment(referenceId));
    return;
  }
  if (!host.isConnected) return;
  if (data.submitted) { renderResult(host, data); return; }

  const kept = store.read(data.referenceId), total = data.questions.length;
  host.innerHTML = `<section class="card internship-assessment-card"><h1 tabindex="-1">Screening test</h1><p>${total} questions. You need ${Number(data.passMark)}% to pass, and you can submit once. There is no time limit.</p>
    <form id="internship-assessment-form" novalidate><div class="assessment-question-list">${data.questions.map((question, index) => `<fieldset class="assessment-question"><legend><span>${index + 1}</span>${esc(question.prompt)}</legend>${question.choices.map((choice, i) => `<label><input type="radio" name="${esc(question.id)}" value="${i}"${kept[question.id] === i ? ' checked' : ''}><span>${esc(choice)}</span></label>`).join('')}</fieldset>`).join('')}</div>
    <p id="internship-assessment-error" class="form-error" role="alert"></p><div class="assessment-submit"><span id="assessment-count" role="status"></span><button class="btn btn--primary" type="submit">Submit answers <span aria-hidden="true">→</span></button></div></form></section>`;
  const form = host.querySelector('form'), error = host.querySelector('#internship-assessment-error'), count = host.querySelector('#assessment-count');
  const answers = () => Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, Number(value)]));
  const update = () => { count.textContent = `${Object.keys(answers()).length} of ${total} answered`; };
  update();
  form.addEventListener('change', (event) => {
    store.write(data.referenceId, answers()); update();
    event.target.closest('fieldset').classList.remove('is-missing'); error.textContent = '';
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const given = answers();
    const missing = [...form.querySelectorAll('fieldset')].filter((node) => !node.querySelector(':checked'));
    form.querySelectorAll('fieldset').forEach((node) => node.classList.toggle('is-missing', missing.includes(node)));
    if (missing.length) { error.textContent = `${missing.length === 1 ? '1 question is' : `${missing.length} questions are`} not answered yet.`; missing[0].querySelector('input').focus(); return; }
    const button = form.querySelector('[type="submit"]');
    button.disabled = true; error.textContent = '';
    try {
      const response = await fetch(url(referenceId), { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ answers: given }) }).catch(() => { throw new Error('We could not reach the internship service. Your answers are kept; try again.'); });
      const result = await response.json().catch(() => ({}));
      if (response.status === 409) { store.clear(data.referenceId); await renderAssessment(referenceId); return; } // already submitted, e.g. in another tab: show that result
      if (!response.ok) throw new Error(result.detail || 'Your answers could not be submitted. They are kept on this page; try again.');
      store.clear(data.referenceId);
      renderResult(host, result);
      host.querySelector('h1').focus(); window.scrollTo(0, 0);
    } catch (failure) { error.textContent = failure.message; button.disabled = false; }
  });
}

function renderResult(host, result) {
  const passed = result.result === 'passed';
  host.innerHTML = `<section class="card internship-assessment-card internship-assessment-result"><p class="assessment-result-mark ${passed ? 'is-pass' : 'is-fail'}" aria-hidden="true">${passed ? '✓' : '×'}</p><h1 tabindex="-1">${passed ? 'You passed' : 'You did not pass'}</h1><strong class="assessment-score">${Number(result.score)}%</strong><p>${passed ? 'The internship team will now review your application.' : `The pass mark is ${Number(result.passMark)}%. If the team offers a next step, it will appear in My application.`}</p><div class="result-actions"><a class="btn btn--primary" href="./?view=status">Open my application <span aria-hidden="true">→</span></a></div></section>`;
}
