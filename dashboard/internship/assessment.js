const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export async function renderAssessment(referenceId) {
  const host = document.querySelector('#internship-assessment');
  if (!host) return;
  host.innerHTML = '<p role="status">Loading your screening test…</p>';
  try {
    const response = await fetch(`/api/internship/assessment/${encodeURIComponent(referenceId)}`, { headers: { accept: 'application/json' } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || 'We could not find this screening test. Check your reference ID.');
    if (data.submitted) {
      renderResult(host, data);
      return;
    }
    host.innerHTML = `<section class="card internship-assessment-card"><p class="eyebrow">Internship selection · Screening</p><h1>Knowledge check</h1><p>Application <code>${esc(data.referenceId)}</code> · ${data.questions.length} questions · ${data.passMark}% required to pass. You can submit once.</p><form id="internship-assessment-form"><div class="assessment-question-list">${data.questions.map((question, index) => `<fieldset class="assessment-question"><legend><span>${String(index + 1).padStart(2, '0')}</span>${esc(question.prompt)}</legend>${question.choices.map((choice, choiceIndex) => `<label><input required type="radio" name="${esc(question.id)}" value="${choiceIndex}"><span>${esc(choice)}</span></label>`).join('')}</fieldset>`).join('')}</div><p id="internship-assessment-error" role="alert"></p><button class="btn btn--primary" type="submit">Submit screening test →</button></form></section>`;
    const form = host.querySelector('#internship-assessment-form');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const button = form.querySelector('[type="submit"]');
      const error = host.querySelector('#internship-assessment-error');
      const answers = Object.fromEntries(new FormData(form).entries());
      if (Object.keys(answers).length !== data.questions.length) {
        error.textContent = 'Answer every question before submitting.';
        return;
      }
      button.disabled = true;
      button.textContent = 'Submitting…';
      error.textContent = '';
      try {
        const resultResponse = await fetch(`/api/internship/assessment/${encodeURIComponent(referenceId)}`, {
          method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({ answers: Object.fromEntries(Object.entries(answers).map(([key, value]) => [key, Number(value)])) }),
        });
        const result = await resultResponse.json().catch(() => ({}));
        if (!resultResponse.ok) throw new Error(result.detail || 'Your test could not be submitted.');
        renderResult(host, result);
      } catch (submissionError) {
        error.textContent = submissionError.message || 'The test could not be submitted. Your answers are still on this page; try again.';
        button.disabled = false;
        button.textContent = 'Submit screening test →';
      }
    });
  } catch (error) {
    host.innerHTML = `<section class="card internship-assessment-card"><p class="eyebrow">Screening test</p><h1>We could not open this test</h1><p role="alert">${esc(error.message)}</p><p>Use the application reference you received, then try again.</p><a class="btn" href="./#apply">Back to internship</a></section>`;
  }
}

function renderResult(host, result) {
  const passed = result.result === 'passed';
  host.innerHTML = `<section class="card internship-assessment-card internship-assessment-result"><p class="eyebrow">Application ${esc(result.referenceId)}</p><p class="assessment-result-mark ${passed ? 'is-pass' : 'is-fail'}">${passed ? '✓' : '×'}</p><h1>${passed ? 'Screening passed' : 'Screening not passed'}</h1><p>Your score</p><strong class="assessment-score">${Number(result.score)}%</strong><p>${passed ? `You met the ${Number(result.passMark)}% pass mark. The internship team will review your application.` : `The pass mark is ${Number(result.passMark)}%. The internship team will contact you about next steps.`}</p><p class="field-hint">Keep your application reference: <code>${esc(result.referenceId)}</code></p><a class="btn" href="./#apply">Return to internship</a></section>`;
}
