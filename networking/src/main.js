import './styles.css';
import '../../shared/course/theme.css';
import { dashboardTab, dashboardUrl } from '../../shared/course/navigation.js';
import { createPractice, renderPlaygroundUnavailable } from '../../shared/practice/shell.js';
import { coursePracticeData, labAddress, practiceRoute } from '../../shared/practice/model.js';
import { icon } from './icons.js';
import { store, progress } from './store.js';
import { CHAPTERS, LESSONS, GROUPS, lessonById, resolveStep } from './course.js';
import { Stage } from './stage.js';

const practiceData = coursePracticeData(import.meta.glob('./practice/{theory,labs,projects,quiz}.json', { eager: true, import: 'default' }));
const renderCoursePractice = createPractice({
  title: "Networking", topics: LESSONS, store, data: practiceData,
});

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const TAGS = {
  setup: 'Setup', problem: 'Problem', solution: 'Solution', technique: 'Technique',
  tradeoff: 'Trade-off', insight: 'Insight', recap: 'Recap',
};
const CALLOUTS = {
  key: { label: 'Key idea', icon: 'sparkles' },
  tip: { label: 'Good to know', icon: 'bulb' },
  warn: { label: 'Watch out', icon: 'alert' },
};

const state = {
  view: 'learn',
  lesson: null,
  step: 0,
  paused: false,
  open: store.get('open', { http: true }), // expanded protocols
  group: store.get('group', 'all'), // sidebar filter
};

const dashboardHref = esc(dashboardUrl());
const networkingTheoryHref = esc(new URL('./devops-theory/#/networking',
  new URL(dashboardUrl(), location.href)).href);

// ---------------------------------------------------------------- shell

$('#app').innerHTML = `
<div class="window">
  <header class="topbar">
    <button class="icon-btn menu-btn" id="menu-btn" aria-label="Sections" aria-controls="sidebar" aria-expanded="false">${icon('menu', 18)}<span>Sections</span></button>
    <a class="brand" href="${dashboardHref}" title="Back to dashboard" aria-label="Back to dashboard">
      <svg class="logo logo--net" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 9v6M7 21v-4h18v4" class="ln-wire"/><circle cx="16" cy="7" r="4.5" class="ln-a"/><circle cx="7" cy="24" r="4.5" class="ln-b"/><circle cx="25" cy="24" r="4.5" class="ln-c"/></svg>
      <span>Learn <mark>Networking</mark></span>
    </a>
    <nav class="tabs" aria-label="Sections">
      ${dashboardTab(icon, dashboardHref)}
      <button class="tab" data-view="learn">${icon('book', 15)}<span>Learn</span></button>
      <button class="tab" data-view="practice">${icon('cog', 15)}<span>Practice</span></button>
      <button class="tab" data-view="classroom">${icon('grid', 15)}<span>Classroom</span></button>
      <button class="tab" data-view="play">${icon('terminal', 15)}<span>Playground</span></button>
      <button class="tab" data-view="cheats">${icon('grid', 15)}<span>Cheatsheets</span></button>
    </nav>
    <div class="topbar__right">
      <button class="search-trigger" id="search-open" aria-label="Search the course">
        ${icon('search', 15)}<span>Search protocols…</span><kbd>Ctrl K</kbd>
      </button>
      <button class="icon-btn search-icon" id="search-open-2" aria-label="Search the course">${icon('search', 17)}</button>
      <a class="icon-btn" href="${dashboardHref}" title="All DevOps courses" aria-label="All courses">${icon('grid', 17)}</a>
      <button class="icon-btn" id="theme-btn" aria-label="Toggle dark mode"></button>
    </div>
  </header>

  <div class="layout" id="layout">
    <div class="scrim" id="scrim"></div>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar__head">
        <span class="sidebar__title">${icon('network', 16)} Protocols</span>
        <span class="muted small">${LESSONS.length} topics</span>
      </div>
      <div class="group-chips" id="group-chips"></div>
      <a class="btn btn--sm" href="${networkingTheoryHref}">${icon('book', 13)} Read theory</a>
      <nav class="tree" id="tree"></nav>
      <button class="progress-box" id="progress-box">
        <span>Progress</span><span id="progress-count"></span>${icon('chevron', 14)}
      </button>
    </aside>

    <main class="main" id="learn-view">
      <section class="lesson-head">
        <div class="lesson-head__text">
          <div class="crumbs" id="crumbs"></div>
          <h1 id="lesson-title"></h1>
          <p class="subtitle" id="lesson-sub"></p>
        </div>
        <div class="badges" id="badges"></div>
      </section>

      <section class="card stage" id="stage-card">
        <div class="stage__top">
          <div class="metrics" id="metrics"></div>
          <div class="stage__controls">
            <button class="btn btn--sm" id="replay-btn">${icon('replay', 14)}<span>Replay</span></button>
            <button class="btn btn--sm" id="pause-btn"></button>
            <button class="btn btn--sm btn--icon" id="full-btn" aria-label="Show the diagram full screen">${icon('maximize', 14)}</button>
          </div>
        </div>
        <svg class="stage__svg" id="stage-svg" role="img" aria-label="Animated system diagram"></svg>
        <div class="term-card" id="term-card" hidden></div>
        <div class="legend" id="legend"></div>
      </section>

      <section class="card stepper">
        <div class="stepper__head"><span class="eyebrow">In this lesson</span><span class="muted small" id="step-count"></span></div>
        <ol class="stepper__list" id="stepper"></ol>
      </section>
    </main>

    <aside class="guide" id="guide">
      <section class="card guide__card">
        <div class="guide__top"><span class="eyebrow" id="g-step"></span><span class="tag" id="g-tag"></span></div>
        <h2 id="g-title"></h2>
        <div class="guide__body" id="g-body"></div>
        <div class="guide__nav">
          <button class="btn" id="back-btn">${icon('left', 15)}<span>Back</span></button>
          <button class="btn btn--primary" id="next-btn"></button>
        </div>
        <div class="hints">${icon('keyboard', 13)} <kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>
      </section>
      <section class="card learn-card">
        <span class="eyebrow">You’ll learn</span>
        <ul class="checklist" id="learn-list"></ul>
            <a class="btn btn--sm learn-practice" id="learn-practice" href="#/practice/lab">Practice this step</a>
      </section>
    </aside>

    <main class="main other-view" id="other-view" hidden></main>
  </div>

  <div class="mobile-nav" id="mobile-nav">
    <button class="btn" id="m-back">${icon('left', 15)}<span>Back</span></button>
    <button class="btn btn--primary" id="m-next"></button>
  </div>
</div>

<div class="modal" id="search-modal" hidden>
  <div class="modal__panel" role="dialog" aria-label="Search">
    <div class="modal__search">${icon('search', 17)}<input id="search-input" placeholder="Search protocols &amp; subtopics…" autocomplete="off" /><kbd>Esc</kbd></div>
    <ul class="results" id="search-results"></ul>
  </div>
</div>`;

const stage = new Stage($('#stage-svg'));

// ---------------------------------------------------------------- theme

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  store.set('theme', t);
  $('#theme-btn').innerHTML = icon(t === 'dark' ? 'sun' : 'moon', 17);
  $('meta[name=theme-color]').setAttribute('content', t === 'dark' ? '#211e1a' : '#f4ebe0');
}
setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
$('#theme-btn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

// ---------------------------------------------------------------- sidebar

function renderTree() {
  const done = progress.all();
  const isDone = (l) => (done[l.id] ?? -1) >= l.steps.length - 1;
  // one folder per section; inside: Overview + the section's "what you learn" items,
  // each linking to the step that covers it
  $('#group-chips').innerHTML = GROUPS.map(([g, label]) => {
    const n = g === 'all' ? CHAPTERS.length : CHAPTERS.filter((c) => c.group === g).length;
    return `<button class="gchip gchip--${g} ${state.group === g ? 'is-active' : ''}" data-group="${g}">${label} <b>${n}</b></button>`;
  }).join('');
  $('#tree').innerHTML = CHAPTERS.filter((ch) => state.group === 'all' || ch.group === state.group).map((ch) => {
    const l = ch.lessonObjs[0];
    const reached = done[l.id] ?? -1;
    const itemsDone = ch.items.filter(([, st]) => reached >= st).length;
    const open = state.open[ch.id];
    const here = state.lesson?.id === l.id;
    return `
      <div class="chapter ${open ? 'is-open' : ''} ${here ? 'is-here' : ''}">
        <button class="chapter__btn" data-chapter="${ch.id}" aria-expanded="${!!open}">
          ${icon('chevron', 14, 'chev')}
          <span class="folder" style="--folder:${ch.color}">${icon('folder', 17)}</span>
          <span class="chapter__name">${esc(ch.title)}<small>${esc(ch.tagline)}</small></span>
          <span class="chapter__count">${isDone(l) ? icon('check', 12) : `${itemsDone}/${ch.items.length}`}</span>
        </button>
        <ul class="chapter__lessons">
          <li><a href="#/${l.id}/1" class="lesson-link ${here && state.step === 0 ? 'is-active' : ''} ${l.outline ? 'is-stub' : ''}">${icon('book', 14)}<span>Overview</span></a></li>
          ${ch.items.map(([label, st]) => `
            <li><a href="#/${l.id}/${st + 1}" class="lesson-link ${here && state.step === st ? 'is-active' : ''} ${reached >= st ? 'is-done' : ''} ${l.outline ? 'is-stub' : ''}">
              ${icon(reached >= st ? 'check' : 'file', 14)}<span>${esc(label)}</span></a></li>`).join('')}
        </ul>
      </div>`;
  }).join('');
  const total = LESSONS.filter(isDone).length;
  $('#progress-count').textContent = `${total} / ${LESSONS.length}`;
  $('#tree .chapter.is-here')?.scrollIntoView({ block: 'nearest' });
}

$('#tree').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-chapter]');
  if (btn) {
    const id = btn.dataset.chapter;
    state.open[id] = !state.open[id];
    store.set('open', state.open);
    renderTree();
  } else if (e.target.closest('.lesson-link')) {
    closeDrawer();
  }
});

$('#group-chips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-group]');
  if (!b) return;
  state.group = b.dataset.group;
  store.set('group', state.group);
  renderTree();
});

$('#progress-box').onclick = () => {
  if (confirm('Reset your course progress?')) {
    progress.reset();
    renderTree();
    renderStep();
  }
};

const menu = $('#menu-btn');
const closeDrawer = () => {
  document.body.classList.remove('drawer-open');
  if (menu.getAttribute('aria-expanded') === 'true') menu.focus();
  menu.setAttribute('aria-expanded', 'false');
};
menu.onclick = () => {
  if (document.body.classList.contains('drawer-open')) return closeDrawer();
  document.body.classList.add('drawer-open');
  menu.setAttribute('aria-expanded', 'true');
  $('#sidebar a')?.focus();
};
$('#scrim').onclick = closeDrawer;

// ---------------------------------------------------------------- lesson

function openLesson(lesson, step) {
  const changed = state.lesson !== lesson;
  state.lesson = lesson;
  state.step = Math.max(0, Math.min(step, lesson.steps.length - 1));
  if (changed) {
    state.open[lesson.chapter.id] = true;
    stage.load(lesson);
    renderLessonHead();
  }
  renderStep(changed);
  renderTree();
}

function renderLessonHead() {
  const l = state.lesson;
  $('#crumbs').innerHTML = `<span>${l.chapter.number}. ${esc(l.chapter.title)}</span><span class="sep">/</span><span>Protocol ${l.topic} of ${LESSONS.length}</span>`;
  $('#lesson-title').textContent = l.title;
  $('#lesson-sub').textContent = l.subtitle;
  $('#badges').innerHTML = `
    <span class="badge badge--orange">${icon('clock', 13)} ${l.minutes} min</span>
    <span class="badge badge--green">${icon('bars', 13)} ${l.level}</span>
    <span class="badge badge--violet">${icon('list', 13)} ${l.steps.length} steps</span>`;
  $('#legend').innerHTML = l.legend.map((g) => `<span class="legend__item"><i class="dot dot--${g.kind}"></i>${esc(g.label)}</span>`).join('');
  document.title = `${l.title} — Learn Networking`;
}

function renderStep(instant = false) {
  const l = state.lesson;
  if (!l) return;
  const i = state.step;
  const s = resolveStep(l, i);
  $('#learn-practice').href = labAddress(null, { topic: l.id, step: i + 1 });
  progress.mark(l.id, i);

  stage.show({ ...s, panels: (s.panels || []).filter((p) => !p.term) }, { instant });

  // terminal output for this step, rendered as a real (always readable) terminal
  const tp = (s.panels || []).find((p) => p.term);
  const tc = $('#term-card');
  tc.hidden = !tp;
  if (tp) {
    tc.innerHTML = '<div class="term-card__bar"><i></i><i></i><i></i><span>' + esc(tp.title || 'bash') + '</span></div><pre class="term-card__body">' +
      tp.lines.map((l) => l.startsWith('$ ') ? '<span class="tp">$ </span><b>' + esc(l.slice(2)) + '</b>'
        : l.startsWith('# ') ? '<span class="tc">' + esc(l) + '</span>'
        : l.startsWith('! ') ? '<span class="te">' + esc(l.slice(2)) + '</span>'
        : esc(l)).join('\n') + '</pre>';
  }

  // metrics row
  $('#metrics').innerHTML = l.metrics.map((m) => {
    const raw = s.metrics[m.id];
    const v = raw == null ? { v: '—' } : typeof raw === 'object' ? raw : { v: raw };
    return `<div class="metric ${v.tone ? 'metric--' + v.tone : ''}"><span class="metric__label">${icon(m.icon, 11)} ${esc(m.label)}</span><span class="metric__value">${esc(v.v)}</span></div>`;
  }).join('');

  // guide
  const n = l.steps.length;
  $('#g-step').textContent = `Step ${i + 1} / ${n}`;
  const tag = $('#g-tag');
  tag.className = `tag tag--${s.tag}`;
  tag.textContent = TAGS[s.tag] || s.tag;
  $('#g-title').textContent = s.title;
  let body = s.body.map((p) => `<p>${p}</p>`).join('');
  if (s.callout) {
    const c = CALLOUTS[s.callout.type] || CALLOUTS.key;
    body += `<div class="callout callout--${s.callout.type}"><span class="callout__icon">${icon(c.icon, 15)}</span><div><span class="eyebrow">${c.label}</span><p>${s.callout.text}</p></div></div>`;
  }
  if (s.changes?.length) {
    body += `<span class="eyebrow changes__title">What changed</span><ul class="changes">${s.changes.map((c) => `<li><b class="op op--${{ '+': 'add', '-': 'rem', '~': 'mod', '!': 'rem', '=': 'add' }[c.op] || 'mod'}">${esc(c.op)}</b>${esc(c.text)}</li>`).join('')}</ul>`;
  }
  const bodyEl = $('#g-body');
  bodyEl.innerHTML = body;
  bodyEl.classList.remove('fade-in');
  void bodyEl.offsetWidth;
  bodyEl.classList.add('fade-in');

  const atEnd = i === n - 1;
  const nextLesson = LESSONS[LESSONS.indexOf(l) + 1];
  const nextLabel = atEnd
    ? nextLesson ? `Next lesson` : 'Finish'
    : `Next: ${l.steps[i + 1].short}`;
  for (const id of ['#next-btn', '#m-next']) $(id).innerHTML = `<span>${esc(nextLabel)}</span>${icon('right', 15)}`;
  for (const id of ['#back-btn', '#m-back']) $(id).disabled = i === 0;

  // stepper
  const reached = progress.reached(l.id);
  $('#step-count').textContent = `Step ${i + 1} of ${n}`;
  $('#stepper').innerHTML = l.steps.map((st, k) => `
    <li class="${k < i ? 'is-past' : ''} ${k === i ? 'is-current' : ''} ${k <= reached ? 'is-seen' : ''}">
      <button data-step="${k}"><span class="num">${k + 1}</span><span class="lbl">${esc(st.short)}</span></button>
    </li>`).join('');
  const list = $('#stepper'), cur = list.querySelector('.is-current');
  if (cur) list.scrollLeft = cur.offsetLeft - list.clientWidth / 2 + cur.offsetWidth / 2;

  // checklist
  $('#learn-list').innerHTML = l.learn.map((it) => `<li class="${i >= it.at || reached >= n - 1 ? 'is-checked' : ''}"><span class="box">${icon('check', 11)}</span>${esc(it.text)}</li>`).join('');
}

function go(delta) {
  const l = state.lesson;
  if (!l) return;
  const target = state.step + delta;
  if (target >= l.steps.length) {
    const next = LESSONS[LESSONS.indexOf(l) + 1];
    if (next) location.hash = `#/${next.id}/1`;
    return;
  }
  if (target < 0) return;
  location.hash = `#/${l.id}/${target + 1}`;
}

$('#next-btn').onclick = $('#m-next').onclick = () => go(1);
$('#back-btn').onclick = $('#m-back').onclick = () => go(-1);
$('#stepper').addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (b) location.hash = `#/${state.lesson.id}/${+b.dataset.step + 1}`;
});

function setPaused(p) {
  state.paused = p;
  stage.setPaused(p);
  $('#pause-btn').innerHTML = p ? `${icon('play', 14)}<span>Play</span>` : `${icon('pause', 14)}<span>Pause</span>`;
}
setPaused(false);
$('#pause-btn').onclick = () => setPaused(!state.paused);
$('#replay-btn').onclick = () => { stage.replay(); setPaused(false); };
$('#full-btn').onclick = () => {
  const card = $('#stage-card');
  if (document.fullscreenElement) document.exitFullscreen();
  else card.requestFullscreen?.();
};

// ---------------------------------------------------------------- other views

const VIEWS = ['play', 'cheats'];

// [title, lesson to link, rows]
const CHEATS = [
  ['Navigation & files', 'commands', [
    ['pwd', 'print working directory'], ['ls -lah', 'list all, long, human sizes'], ['cd - / cd ~', 'previous dir / home'],
    ['mkdir -p a/b/c', 'make nested directories'], ['cp -r src dst', 'copy a directory'], ['mv old new', 'move or rename'],
    ['rm -i file', 'delete, ask first'], ['find . -name "*.log"', 'search by name'],
  ]],
  ['Viewing text', 'text', [
    ['cat / less file', 'print / page through'], ['head -n 20 / tail -f', 'first lines / follow growth'], ['grep -rn "error" .', 'search recursively with line numbers'],
    ['cut -d: -f1 /etc/passwd', 'pick a field'], ['sort | uniq -c', 'count duplicates'], ["awk '{print $1}'", 'print a column'], ["sed -i 's/a/b/g' f", 'replace in place'],
  ]],
  ['Users & permissions', 'permissions', [
    ['sudo useradd -m -s /bin/bash bob', 'create a user'], ['sudo passwd bob', 'set password'], ['sudo usermod -aG docker bob', 'add to a group'],
    ['id bob / groups bob', 'show ids & groups'], ['chmod 640 file', 'rw- r-- ---'], ['chmod u+x script.sh', 'make executable'],
    ['chown alice:dev file', 'change owner & group'], ['umask 022', 'default: files 644, dirs 755'],
  ]],
  ['Permission numbers', 'permissions', [
    ['r / w / x', '4 / 2 / 1'], ['7', 'rwx'], ['6', 'rw-'], ['5', 'r-x'], ['4', 'r--'], ['755', 'rwxr-xr-x (dirs, scripts)'], ['644', 'rw-r--r-- (files)'], ['600', 'rw------- (private keys)'],
  ]],
  ['Processes & services', 'services', [
    ['ps aux | grep nginx', 'find a process'], ['top / htop', 'live view'], ['kill PID / kill -9 PID', 'ask nicely / force'],
    ['nice -n 10 cmd', 'run at lower priority'], ['jobs, bg, fg', 'shell job control'], ['systemctl status nginx', 'service state'],
    ['systemctl enable --now nginx', 'start + start at boot'], ['journalctl -u nginx -f', 'follow service logs'],
  ]],
  ['Packages', 'packages', [
    ['apt update && apt upgrade', 'Debian / Ubuntu'], ['apt install nginx', 'install'], ['apt remove / purge', 'remove (+config)'],
    ['dnf install nginx', 'Fedora / RHEL'], ['dpkg -l | grep ssl', 'installed .deb packages'], ['rpm -qa | grep ssl', 'installed .rpm packages'],
  ]],
  ['Disks & storage', 'filesystems', [
    ['lsblk', 'block devices tree'], ['blkid', 'UUIDs & fs types'], ['df -h', 'free space per filesystem'], ['du -sh *', 'size of each item'],
    ['mount /dev/sdb1 /data', 'attach a filesystem'], ['/etc/fstab', 'mounts at boot'], ['pvcreate · vgcreate · lvcreate', 'LVM setup'],
    ['lvextend -r -L +10G vg/lv', 'grow LV + filesystem'], ['swapon --show', 'active swap'],
  ]],
  ['Networking & SSH', 'networking', [
    ['ip a / ip r', 'addresses / routes'], ['ping -c 4 host', 'reachability'], ['ss -tulpn', 'listening ports'], ['traceroute host', 'path to host'],
    ['dig example.com', 'DNS lookup'], ['curl -I https://site', 'HTTP headers'], ['ssh-keygen -t ed25519', 'make a key pair'],
    ['ssh-copy-id user@host', 'install your key'], ['scp file user@host:/tmp', 'copy over SSH'],
  ]],
  ['Scheduling & logs', 'scheduling', [
    ['crontab -e', 'edit your cron jobs'], ['*/5 * * * *', 'every 5 minutes'], ['0 2 * * 0', '02:00 every Sunday'], ['at now + 1 hour', 'run once later'],
    ['systemctl list-timers', 'systemd timers'], ['/var/log/syslog, auth.log', 'classic logs'], ['journalctl -p err -b', 'errors since boot'],
  ]],
  ['Monitoring & troubleshooting', 'troubleshooting', [
    ['uptime', 'load averages'], ['free -h', 'memory & swap'], ['vmstat 1', 'CPU, memory, IO per second'], ['iostat -x 1', 'disk utilisation'],
    ['df -h / du -sh', 'disk full?'], ['dmesg -T | tail', 'kernel messages'], ['ss -tulpn / ping / dig', 'network checks'], ['systemctl --failed', 'broken services'],
  ]],
];

let disposeClassroom;
let viewRevision = 0;

function renderOther(view) {
  const box = $('#other-view');
  if (view === 'classroom') {
    const revision = viewRevision;
    box.textContent = 'Opening Classroom…';
    import('../../shared/classroom/classroom.js').then(({ mountClassroom }) => {
      if (revision !== viewRevision) return;
      disposeClassroom = mountClassroom(box, {
        courseId: 'networking',
        id: location.hash.split('/')[3],
        openSections: () => menu.click(),
        loadEditor: async () => (await import('../../shared/classroom/editor.js')).mountEditor,
      });
    }).catch(() => {
      if (revision === viewRevision) box.textContent = 'Classroom did not load. Try refreshing this page.';
    });
    return;
  }
  if (view === 'practice') {
    const route = practiceRoute(location.hash);
    if (/^#\/practice(?:\/home)?\/?$/.test(location.hash) && !Object.values(practiceData).some(items => items.length)) {
      box.innerHTML = `<section class="course-practice-home">
        <h1>Networking practice</h1>
        <div class="card"><h2>Theory</h2><a class="btn btn--primary" href="${networkingTheoryHref}">Read networking theory</a></div>
      </section>`;
    } else renderCoursePractice(box, route);
    return;
  }
  if (view === 'play') { renderPlaygroundUnavailable(box); return; }
  if (view === 'cheats') {
    box.innerHTML = `
      <section class="lesson-head"><div class="lesson-head__text"><h1>Cheatsheets</h1><p class="subtitle">The commands worth keeping at your fingertips.</p></div></section>
      <div class="cheats">${CHEATS.map(([t, lesson, rows]) => `
        <section class="card cheat"><div class="cheat__head"><span class="eyebrow">${esc(t)}</span><a class="question__lesson" href="#/${lesson}/1">${icon('book', 12)} lesson</a></div>
          <dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </section>`).join('')}</div>`;
    return;
  }
}

function setView(view) {
  viewRevision++;
  disposeClassroom?.();
  disposeClassroom = undefined;
  document.body.classList.toggle('view-classroom', view === 'classroom');
  document.body.classList.toggle('section-sidebar-overlay', view === 'classroom');
  closeDrawer();
  state.view = view;
  stage.setPaused(view !== 'learn' || state.paused);
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('is-active', t.dataset.view === view));
  const learn = view === 'learn';
  document.body.classList.toggle('view-other', !learn);
  document.body.classList.toggle('view-practice', view === 'practice');
  $('#learn-view').hidden = !learn;
  $('#guide').hidden = !learn;
  $('#other-view').hidden = learn;
  if (!learn) renderOther(view);
}

document.querySelector('.tabs').addEventListener('click', (e) => {
  const t = e.target.closest('.tab[data-view]');
  if (!t) return;
  if (t.dataset.view === 'learn') location.hash = state.lesson ? `#/${state.lesson.id}/${state.step + 1}` : '#/';
  else if (t.dataset.view === 'classroom') location.hash = '#/practice/classroom';
  else location.hash = t.dataset.view === 'practice' ? '#/practice' : `#/${t.dataset.view}`;
});

// ---------------------------------------------------------------- search

const searchIndex = LESSONS.flatMap((l) => [
  { lesson: l, step: 0, title: l.title, meta: `${l.chapter.number}. ${l.chapter.title}`, text: `${l.title} ${l.subtitle}`.toLowerCase(), kind: 'lesson' },
  ...(l.stub ? [] : l.steps.map((s, i) => ({ lesson: l, step: i, title: s.title, meta: `${l.title} · step ${i + 1}`, text: `${s.title} ${s.short} ${s.body.join(' ')}`.toLowerCase().replace(/<[^>]+>/g, ''), kind: 'step' }))),
]);
let results = [];
let sel = 0;

function openSearch() {
  $('#search-modal').hidden = false;
  $('#search-input').value = '';
  runSearch();
  $('#search-input').focus();
}
const closeSearch = () => { $('#search-modal').hidden = true; };

function runSearch() {
  const q = $('#search-input').value.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  results = (words.length ? searchIndex.filter((r) => words.every((w) => r.text.includes(w))) : searchIndex.filter((r) => r.kind === 'lesson')).slice(0, 12);
  sel = 0;
  drawResults();
}
function drawResults() {
  $('#search-results').innerHTML = results.length
    ? results.map((r, k) => `<li class="${k === sel ? 'is-sel' : ''}" data-k="${k}">${icon(r.kind === 'lesson' ? 'book' : 'chevron', 14)}<span class="r__title">${esc(r.title)}</span><span class="r__meta">${esc(r.meta)}</span></li>`).join('')
    : '<li class="empty">No matches</li>';
}
function pick(r) {
  if (!r) return;
  closeSearch();
  location.hash = `#/${r.lesson.id}/${r.step + 1}`;
}
$('#search-open').onclick = $('#search-open-2').onclick = openSearch;
$('#search-input').addEventListener('input', runSearch);
$('#search-results').addEventListener('click', (e) => {
  const li = e.target.closest('[data-k]');
  if (li) pick(results[+li.dataset.k]);
});
$('#search-modal').addEventListener('click', (e) => { if (e.target.id === 'search-modal') closeSearch(); });
$('#search-input').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { sel = Math.min(results.length - 1, sel + 1); drawResults(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); drawResults(); e.preventDefault(); }
  else if (e.key === 'Enter') pick(results[sel]);
});

// ---------------------------------------------------------------- keyboard

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape') { closeSearch(); closeDrawer(); return; }
  if (!$('#search-modal').hidden || e.target.matches('input, textarea') || state.view !== 'learn') return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) { stage.replay(); setPaused(false); }
  else if (e.key === ' ') { e.preventDefault(); setPaused(!state.paused); }
});

// ---------------------------------------------------------------- routing: #/lesson-id/step

function route() {
  if (/^#\/practice\/classroom(?:\/[\w-]+)?\/?$/.test(location.hash)) {
    setView('classroom');
    renderTree();
    return;
  }
  if (practiceRoute(location.hash)) {
    setView('practice');
    renderTree();
    return;
  }
  const m = /^#\/([\w-]+)(?:\/(\d+))?$/.exec(location.hash);
  if (m && VIEWS.includes(m[1])) {
    setView(m[1]);
    renderTree();
    return;
  }
  const lesson = (m && lessonById(m[1])) || lessonById(store.get('last', 'http')) || LESSONS[0];
  const step = m && m[2] ? +m[2] - 1 : 0;
  setView('learn');
  store.set('last', lesson.id);
  openLesson(lesson, step);
}
window.addEventListener('hashchange', route);
route();
