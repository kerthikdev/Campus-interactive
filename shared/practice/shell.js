import { route as __route } from '../clean-url.js';
import { esc, labAddress, practiceProgress, projectStatus, sections } from './model.js';
import { mountQuiz } from './quiz.js';
import './shell.css';

const unavailable = (label) => `<section class="card practice-sheet"><h2>${label}</h2><p>Not available for this course yet.</p></section>`;
const projectLabel = { 'not-started': 'Not started', 'in-progress': 'In progress', done: 'Done' };
const list = (items) => `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
const code = (text) => `<pre><code>${esc(text)}</code></pre>`;
const meta = (value) => value == null ? '' : `<span class="practice-meta">${esc(value)}</span>`;

function cards(items) {
  return `<ul class="practice-list">${items.map(({ title, href, detail, state }) => `<li><a class="card practice-list__row" href="${esc(href)}">
    <div><strong>${esc(title)}</strong>${detail ? `<small>${esc(detail)}</small>` : ''}</div>
    ${state ? meta(state) : ''}<span aria-hidden="true">→</span></a></li>`).join('')}</ul>`;
}

export function copyable(command) {
  return `<div class="practice-code">${code(command)}<button class="btn btn--sm" type="button" data-practice-copy>Copy</button></div>`;
}

export function connectCopy(box) {
  box.querySelectorAll('[data-practice-copy]').forEach((button) => {
    button.onclick = async () => {
      const text = button.parentNode.querySelector('code');
      try {
        await navigator.clipboard.writeText(text.textContent);
        button.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(text);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        button.textContent = 'Text selected';
      }
    };
  });
}

function labView(box, lab, { progress, topic, playground }) {
  const completed = progress.labs()[lab.id]?.completed;
  box.innerHTML = `<article class="card practice-sheet">
    <a href="${labAddress(null, { topic })}">← Labs in this topic</a>
    <header class="practice-sheet__heading"><h2>${esc(lab.title)}</h2>${meta(lab.level + ' · ' + lab.minutes + ' min')}</header>
    <p>${esc(lab.goal)}</p>
    ${lab.environment ? `<p class="practice-env">${esc(lab.environment)}</p>` : ''}
    ${lab.simulated && playground ? `<a class="btn btn--sm" href="${playground}">Open Playground</a>` : ''}
    <h3>Steps</h3><ol class="practice-steps">${lab.steps.map((step) => `<li>
      <p>${esc(step.text)}</p>${step.cmd ? copyable(step.cmd) : ''}${step.expect ? `<div><small>Expected output</small>${code(step.expect)}</div>` : ''}
    </li>`).join('')}</ol>
    <h3>Verify</h3>${lab.checks.map(copyable).join('')}
    <details><summary>Hints</summary>${list(lab.hints)}</details>
    <details><summary>Solution</summary><p>${esc(lab.solution)}</p></details>
    <button class="btn btn--primary" type="button" data-practice-complete ${completed ? 'disabled' : ''}>${completed ? 'Completed' : 'Mark complete'}</button>
    <span role="status" data-lab-result></span>
  </article>`;
  connectCopy(box);
  box.querySelector('[data-practice-complete]').onclick = (event) => {
    progress.completeLab(lab.id, topic);
    event.currentTarget.textContent = 'Completed';
    event.currentTarget.disabled = true;
    box.querySelector('[data-lab-result]').textContent = 'Lab progress saved.';
  };
}

function projectView(box, project, { progress, store, milestone }) {
  const saved = store.get('project-checks', {}) ?? {};
  const checked = new Set(saved[project.id] ?? []);
  const status = projectStatus(project, progress.projects(), progress.labs());
  const guided = Array.isArray(project.guidance);
  const checkedCount = () => project.requirements.filter((_, index) => checked.has(index)).length;
  box.innerHTML = `<article class="card practice-sheet practice-project${guided ? ' practice-project--guided' : ''}">
    <a href="#/practice/projects">← All projects</a>
    <header class="practice-sheet__heading"><h2>${esc(project.title)}</h2>
      ${meta([project.level, project.minutes && project.minutes + ' min'].filter(Boolean).join(' · '))}</header>
    <p>${esc(project.scenario)}</p>
    ${guided ? `<div class="practice-project__rail">
      <div class="practice-project__meter"><progress max="${project.requirements.length}" value="${checkedCount()}" aria-label="Project milestones completed"></progress>
        <span data-milestone-count>${checkedCount()} / ${project.requirements.length} milestones</span></div>
      <button class="btn btn--sm" type="button" data-project-next>Next unfinished milestone</button>
      <nav aria-label="Milestones">${project.requirements.map((text, index) =>
        `<button type="button" class="btn btn--sm" data-project-jump="${index}" aria-label="Milestone ${index + 1}: ${esc(text)}">
          ${checked.has(index) ? '✓ ' : ''}${index + 1}</button>`).join('')}</nav>
    </div>` : ''}
    ${guided ? '<div class="practice-project__main"><div class="practice-project__setup">' : ''}
    ${project.architecture ? `<h3>Architecture</h3>${code(project.architecture)}` : ''}
    ${guided ? `<details><summary>Prepare with guided labs (${project.preparation.length})</summary>
      ${cards(project.preparation.map(({ id, section, title }) => ({
        title, href: labAddress(id, { topic: section }),
      })))}</details>
      <p class="practice-env">Use the browser labs for practice. Complete the project with prepared evidence or a disposable Linux environment you control. Record which evidence you used.</p>
` : ''}
    ${guided ? '</div><div class="practice-project__work">' : ''}
    <h3>${guided ? 'Milestones' : 'Requirements'}</h3><ul class="practice-checklist">${project.requirements.map((text, index) => `<li><label>
      <input type="checkbox" data-requirement="${index}"${checked.has(index) ? ' checked' : ''}><span>${esc(text)}</span>
    </label>${guided ? `<p class="practice-project__instruction">${esc(project.guidance[index])}</p>` : ''}</li>`).join('')}</ul>
    ${project.stages?.length ? `<h3>Related labs</h3>${cards(project.stages.map((stage) => ({
      title: stage.title, href: labAddress(stage.id, { topic: stage.section, goal: stage.goal == null ? undefined : stage.goal + 1 }),
    })))}` : ''}
    ${[['Stretch goals', project.stretch], ['Deliverables', project.deliverables], ['Rubric', project.rubric], ['Common mistakes', project.mistakes]]
      .map(([label, rows]) => rows?.length ? `<h3>${label}</h3>${list(rows)}` : '').join('')}
    ${project.solution ? `<details><summary>Solution outline</summary><p>${esc(project.solution)}</p></details>` : ''}
    ${guided ? '</div></div>' : ''}
    <label class="practice-project__status">Project status
      <select>${Object.entries(projectLabel).map(([id, label]) => `<option value="${id}"${status === id ? ' selected' : ''}>${label}</option>`).join('')}</select>
    </label><p role="status" data-project-result></p>
  </article>`;
  box.querySelectorAll('[data-project-jump]').forEach(button => {
    button.onclick = () => box.querySelector(`[data-requirement="${button.dataset.projectJump}"]`).focus();
  });
  if (guided && /^[1-9]\d*$/.test(milestone ?? '')) {
    box.querySelector(`[data-requirement="${Number(milestone) - 1}"]`)?.focus();
  }
  const nextMilestone = box.querySelector('[data-project-next]');
  if (nextMilestone) {
    nextMilestone.disabled = checkedCount() === project.requirements.length;
    nextMilestone.onclick = () => box.querySelector('[data-requirement]:not(:checked)')?.focus();
  }
  const selector = box.querySelector('select');
  const saveStatus = () => {
    progress.setProject(project.id, selector.value);
    box.querySelector('[data-project-result]').textContent = 'Project status saved.';
  };
  selector.onchange = saveStatus;
  box.querySelectorAll('[data-requirement]').forEach((input) => {
    input.onchange = () => {
      const index = Number(input.dataset.requirement);
      if (input.checked) checked.add(index);
      else checked.delete(index);
      store.set('project-checks', { ...store.get('project-checks', {}), [project.id]: [...checked] });
      if (guided) {
        nextMilestone.disabled = checkedCount() === project.requirements.length;
        box.querySelector(`[data-project-jump="${index}"]`).textContent = (input.checked ? '✓ ' : '') + (index + 1);
        box.querySelector('.practice-project__meter progress').value = checkedCount();
        box.querySelector('[data-milestone-count]').textContent = checkedCount() + ' / ' + project.requirements.length + ' milestones';
      }
      if (selector.value === 'not-started' && input.checked) {
        selector.value = 'in-progress';
        saveStatus();
      }
    };
  });
}

export function createPractice({ title, store, topics, data = {}, legacy = {}, playground, catalogLayout, topicLayout, journeyLayout }) {
  const tabsForCourse = journeyLayout ? [['home', 'Home'], ...sections] : sections;
  const streamlinedHome = route => Boolean(journeyLayout && route.section === 'home');
  const progress = practiceProgress(store);
  const labs = [...(data.labs ?? []), ...(legacy.labs ?? [])];
  const projects = [...(data.projects ?? []), ...(legacy.projects ?? [])];
  const banks = data.quiz ?? [];
  const theory = data.theory ?? [];
  const topicTitles = new Map(topics.map(({ id, title: name }) => [id, name]));
  const labCounts = new Map(topics.map(({ id }) => [id, 0]));
  for (const { topic, brief } of labs) if (!brief) labCounts.set(topic, (labCounts.get(topic) ?? 0) + 1);
  const counts = { theory: journeyLayout ? theory.length : theory.reduce((sum, row) => sum + row.topics.length, 0),
    lab: labs.filter(({ brief }) => !brief).length, projects: projects.length, quiz: banks.length + (banks.length > 0 ? 1 : 0) };
  let renderTheory;

  async function theoryPanel(box, parts) {
    if (!theory.length) { box.innerHTML = unavailable('Theory'); return; }
    const legacyRequested = parts[0] === 'library' || /^m\d\d$/.test(parts[0] ?? '');
    if (legacy.renderTheory && legacyRequested) {
      return legacy.renderTheory(box, parts[0] === 'library' ? [] : parts);
    }
    if (!renderTheory) {
      const { syllabusReader } = await import('./theory.js');
      const guides = await legacy.loadTheoryGuides?.();
      if (guides && !journeyLayout) {
        counts.theory = theory.reduce((sum, module) => sum + module.topics.length +
          guides.partsFor(module.id).reduce((total, part) => total + part.topics.length, 0), 0);
        const badge = box.closest('.practice-shell')?.querySelector('#practice-tab-theory span');
        if (badge) badge.textContent = counts.theory;
      }
      renderTheory ??= syllabusReader({ title, theory, store, labCounts, guides, sectionNavigation: Boolean(journeyLayout), libraryHref: legacy.renderTheory ? '#/practice/theory/library' : undefined });
    }
    if (box.isConnected && !box.closest('[hidden]')) await renderTheory(box, parts);
  }

  function labPanel(box, parts, query) {
    if (!labs.length) { box.innerHTML = unavailable('Lab'); return; }
    const lab = labs.find((entry) => entry.id === parts[0]);
    const topic = query.get('topic');
    if (catalogLayout && lab && !lab.brief) {
      store.set('practice-last-lab', { id: lab.id, topic: lab.topic });
    }
    if (catalogLayout && !parts.length && !topic) {
      return catalogLayout('labs', box, { labs, topicTitles, labCounts, progress, store });
    }
    if (lab?.legacy) return legacy.renderLab(box, lab.topic, lab.id, query);
    if (lab) { labView(box, lab, { topic: lab.topic, progress, playground }); return; }
    const title = topicTitles.get(topic);
    const step = /^[1-9]\d*$/.test(query.get('step') ?? '') ? Number(query.get('step')) : null;
    const records = progress.labs();
    const topicLabs = labs.filter((item) => item.topic === topic);
    const stepLabs = step ? topicLabs.filter((item) => item.step === step) : [];
    const filtered = stepLabs.length ? stepLabs : topicLabs;
    if (!parts.length && title && topicLayout) {
      return topicLayout(box, { topic, labs: topicLabs, step, progress, store });
    }
    box.innerHTML = title ? `<section class="practice-index">
      <a href="#/practice/lab">← All lab topics</a><h2>${esc(title)}</h2>
      ${parts.length ? '<p role="status">That lab could not be found.</p>' : ''}
      ${stepLabs.length ? `<p>Practice linked to step ${step}. <a href="${labAddress(null, { topic })}">Show all labs in this topic</a></p>` : ''}
      ${filtered.length ? cards(filtered.map((item) => ({
        title: item.title, detail: item.brief ? 'Course brief' : [item.level, item.minutes && item.minutes + ' min', item.legacy && 'Simulator'].filter(Boolean).join(' · '),
        href: labAddress(item.id, { topic }), state: records[item.id]?.completed ? 'Done' : records[item.id]?.started ? 'In progress' : '',
      }))) : `<p>No labs match this step. <a href="${labAddress(null, { topic })}">Browse topic labs</a></p>`}
    </section>` : `<section class="practice-index"><div class="practice-sheet__heading"><h2>Lab topics</h2>
      ${meta(progress.summary().labsDone + ' done')}</div>
      ${parts.length ? '<p role="status">That lab could not be found.</p>' : ''}
      ${cards([...topicTitles].filter(([id]) => labCounts.get(id)).map(([id, name]) => ({
        title: name, href: labAddress(null, { topic: id }), detail: labCounts.get(id) + (labCounts.get(id) === 1 ? ' lab' : ' labs'),
        state: Object.values(records).filter((record) => record?.section === id && record.completed).length + ' done',
      })))}</section>`;
  }

  function projectsPanel(box, [id], query) {
    if (!projects.length) { box.innerHTML = unavailable('Projects'); return; }
    const project = projects.find((item) => item.id === id);
    if (project) { projectView(box, project, { progress, store, milestone: journeyLayout ? query.get('milestone') : null }); return; }
    if (catalogLayout && !id) {
      const topic = journeyLayout && query.get('topic');
      const visible = topic ? projects.filter(project => project.sections?.includes(topic) ||
        project.stages?.some(stage => stage.section === topic)) : projects;
      return catalogLayout('projects', box, { projects: visible, progress, store });
    }
    const saved = progress.projects(), completedLabs = progress.labs();
    box.innerHTML = `<section class="practice-index"><h2>Projects</h2>
      ${id ? '<p role="status">That project could not be found.</p>' : ''}
      ${cards(projects.map((item) => ({
        title: item.title, detail: [item.level, item.minutes && item.minutes + ' min'].filter(Boolean).join(' · '),
        href: '#/practice/projects/' + item.id, state: projectLabel[projectStatus(item, saved, completedLabs)],
      })))}</section>`;
  }

  function quizPanel(box, [id]) {
    const bank = banks.find(({ topic }) => topic === id);
    if (id === 'previous' && legacy.renderQuiz) return legacy.renderQuiz(box);
    if (banks.length && (bank || id === 'all')) {
      mountQuiz(box, { id, title: bank ? topicTitles.get(id) : 'Whole course quiz', banks: bank ? [bank] : banks, progress, topicTitles: journeyLayout ? topicTitles : undefined, attemptStore: journeyLayout ? store : undefined });
      return;
    }
    if (catalogLayout && journeyLayout && !id) return catalogLayout('quiz', box, { banks, topicTitles, progress });
    if (!banks.length && !legacy.renderQuiz) { box.innerHTML = unavailable('Quiz'); return; }
    const scores = progress.quiz();
    const items = [ ...(banks.length ? [{ id: 'all', title: 'Whole course quiz', count: Math.min(12, banks.reduce((n, bank) => n + bank.questions.length, 0)) },
      ...banks.map((item) => ({ id: item.topic, title: topicTitles.get(item.topic), count: item.questions.length }))] : []),
      ...(legacy.renderQuiz ? [{ id: 'previous', title: 'Previous quizzes' }] : []) ];
    box.innerHTML = `<section class="practice-index"><div class="practice-sheet__heading"><h2>Quizzes</h2>${meta('70% to pass')}</div>
      ${id ? '<p role="status">That quiz could not be found.</p>' : ''}
      ${cards(items.map((item) => ({
        ...item, href: '#/practice/quiz/' + item.id, detail: item.count ? item.count + ' questions' : 'Saved answers',
        state: scores[item.id] ? 'Best ' + Math.round(100 * scores[item.id].correct / scores[item.id].total) + '%' : '',
      })))}</section>`;
  }

  function journeyPanel(box, [topic]) {
    return journeyLayout(box, { topic, topics, labs, projects, banks, progress, store });
  }

  return (box, route) => {
    const { section, parts, query } = route;
    const compactHome = streamlinedHome(route);
    if (section !== 'home') store.set('practice-section', section);
    const focusedTab = box.contains(document.activeElement) && document.activeElement.matches('[role="tab"]');
    box.innerHTML = `<div class="labs practice-shell${section === 'theory' && parts.length ? ' labs--theory-topic' : ''}">
      <div class="theory-toolbar"${compactHome ? ' hidden' : ''}>
        <div class="practice-toolbar">${compactHome ? '' : '<h1>Practice</h1>'}<div class="practice-tabs" role="tablist" aria-label="Practice sections">
          ${tabsForCourse.map(([id, label]) => `<button type="button" id="practice-tab-${id}" data-section="${id}" role="tab"
            aria-controls="practice-panel" aria-selected="${id === section}" tabindex="${id === section ? 0 : -1}">
            ${compactHome && id === 'lab' ? 'Labs' : label} ${!compactHome && counts[id] ? `<span${id === 'theory' && journeyLayout ? ' aria-label="sections"' : ''}>${counts[id]}</span>` : ''}</button>`).join('')}
        </div></div>
        <div class="theory-toolbar__tools"></div>
      </div>
      <div class="lab-content" id="practice-panel" role="tabpanel" aria-labelledby="practice-tab-${section}" tabindex="0"></div>
    </div>`;
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const current = tabs.find((tab) => tab.dataset.section === section);
    current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focusedTab) current.focus({ preventScroll: true });
    const selectTab = (tab) => {
      if (tab !== current || parts.length || query.size) __route.hash = '#/practice/' + tab.dataset.section;
    };
    for (const [index, tab] of tabs.entries()) {
      tab.onclick = () => selectTab(tab);
      tab.onkeydown = (event) => {
        const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : null;
        const next = offset !== null ? (index + offset + tabs.length) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
        if (next === null) return;
        event.preventDefault();
        selectTab(tabs[next]);
      };
    }
    const panel = box.querySelector('#practice-panel');
    const render = { home: journeyPanel, theory: theoryPanel, lab: labPanel, projects: projectsPanel, quiz: quizPanel };
    Promise.resolve().then(() => {
      if (panel.isConnected && !panel.closest('[hidden]')) return render[section](panel, parts, query);
    }).catch(() => {
      if (panel.isConnected) panel.innerHTML = '<p role="alert">Practice could not be loaded. Reload to try again.</p>';
    });
  };
}

export function renderPlaygroundUnavailable(box) {
  box.innerHTML = unavailable('Playground');
}
