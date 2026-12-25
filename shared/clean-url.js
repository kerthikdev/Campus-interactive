// Clean URLs for every app in the campus: /linux/practice/home instead of /linux/#/practice/home.
//
// Each app was written against hash routes (#/lesson/2). Rather than rewrite every router, the
// apps read and write `__route.hash` (a drop-in for `location.hash`) and this module maps that
// route to and from a real path under the app's folder:
//
//   /linux/#/practice/home   ↔  /linux/practice/home
//   /ot/#/ot-intro/3         ↔  /ot/ot-intro/3
//   /#/devops  (dashboard)   ↔  /tracks/devops      (/ot/ is the OT lesson app, so the
//   /#/tracks                ↔  /tracks              dashboard's own routes live under /tracks)
//
// It also: turns old #/ links and bookmarks into clean paths on arrival, makes link clicks and
// Back/Forward work without reloads (by firing the same `hashchange` the apps already listen
// for), makes history.pushState/replaceState accept '#/…' URLs, and rewrites links so hovering,
// copying or opening in a new tab shows the clean address. The server must answer any path
// under an app's folder with that app's index.html (vercel.json rewrites, vite middleware).

const DASHBOARD = '/';
const TRACKS = 'tracks';
const ROOT_PAGES = new Set(['login', 'coursework', 'portals']); // pages at the root that are not app folders

// The app that owns a path: '/linux/x/y' → '/linux/', '/', '/tracks…' → '/', '/login' → null.
export function appBase(pathname) {
  if (pathname === '/' || pathname === '/index.html' || pathname === `/${TRACKS}` || pathname.startsWith(`/${TRACKS}/`)) return DASHBOARD;
  const m = /^\/([^/.]+)(\/|$)/.exec(pathname);
  if (!m || (!m[2] && ROOT_PAGES.has(m[1]))) return null;
  return `/${m[1]}/`; // '/ot' and '/ot/' are the same app
}

// '#/practice/home?x=1' → '/linux/practice/home?x=1' for base '/linux/'.
export function toClean(base, hash) {
  let rest = String(hash || '').replace(/^#\/?/, '');
  if (base === DASHBOARD) {
    if (!rest) return '/';
    if (rest === TRACKS || rest.startsWith(`${TRACKS}?`) || rest.startsWith(`${TRACKS}/`)) return `/${rest}`;
    return `/${TRACKS}/${rest}`;
  }
  return base + rest;
}

// '/linux/practice/home' + '?x=1' → '#/practice/home?x=1'. The app home has no route ('').
export function toHash(base, pathname, search = '') {
  let rest = pathname.startsWith(base) ? pathname.slice(base.length) : '';
  rest = rest.replace(/(^|\/)index\.html$/, '');
  if (base === DASHBOARD) {
    if (rest === TRACKS) return `#/${TRACKS}${search}`;
    rest = rest.startsWith(`${TRACKS}/`) ? rest.slice(TRACKS.length + 1) : rest === '' ? '' : null;
    if (rest === null) return '';
  }
  return rest ? `#/${rest}${search}` : '';
}

// Where this document lives. Falls back to the dashboard for root pages.
const BASE = (typeof location !== 'undefined' && appBase(location.pathname)) || DASHBOARD;

const isHashRoute = (u) => typeof u === 'string' && (u === '#' || u.startsWith('#/'));
const here = () => location.pathname + location.search;

function fireRouteChange(oldURL) {
  // Same event the browser fires for a hash change, so the apps' existing listeners run.
  setTimeout(() => window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href })), 0);
}

function go(value, { replace = false } = {}) {
  let h = String(value ?? '');
  if (!h.startsWith('#')) h = `#${h}`;
  // An in-page anchor (#apply, #roles) keeps the browser's own behaviour.
  if (!isHashRoute(h)) { location.hash = h; return; }
  const url = toClean(BASE, h);
  if (url === here() && !location.hash) return; // like setting the same hash: no event
  const oldURL = location.href;
  history[replace ? 'replaceState' : 'pushState'](history.state, '', url);
  fireRouteChange(oldURL);
}

export const route = {
  get hash() { return toHash(BASE, location.pathname, location.search); },
  set hash(v) { go(v); },
  go,
  replace: (v) => go(v, { replace: true }),
  // A clean href for a '#/…' route in this app.
  href: (h) => toClean(BASE, h),
  base: BASE,
};

// Resolve any href the apps write (relative to their own folder, possibly with a #/ route)
// into a clean absolute path. Returns null for links we should leave alone.
export function cleanHref(raw, base = BASE) {
  if (!raw || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw) && !raw.startsWith(location.origin)) return null;
  if (raw.startsWith('#') && !isHashRoute(raw)) return null; // in-page anchor
  let url;
  try { url = new URL(isHashRoute(raw) ? base + raw : raw, location.origin + base); } catch { return null; }
  if (url.origin !== location.origin) return null;
  if (isHashRoute(url.hash)) {
    const target = appBase(url.pathname) || DASHBOARD;
    return toClean(target, url.hash);
  }
  return url.pathname + url.search + url.hash;
}

if (typeof window !== 'undefined' && !window.__route) {
  window.__route = route;

  // 1 · Old bookmarks and links (#/…) become clean paths before the app reads its route.
  if (isHashRoute(location.hash)) history.replaceState(history.state, '', toClean(BASE, location.hash));

  // 2 · history.pushState / replaceState('#/…') write a clean path instead.
  for (const name of ['pushState', 'replaceState']) {
    const native = history[name].bind(history);
    history[name] = (state, title, url) => native(state, title, isHashRoute(url) ? toClean(BASE, url) : url);
  }

  // 3 · Back / Forward between clean paths: tell the app, as a hash change would have.
  let last = location.href;
  window.addEventListener('popstate', () => {
    // A fragment navigation already emits a native hashchange.
    if (new URL(last).hash !== location.hash) return;
    const old = last;
    last = location.href;
    fireRouteChange(old);
  });
  window.addEventListener('hashchange', () => {
    // Old controls can still set location.hash after the app has loaded.
    if (isHashRoute(location.hash)) history.replaceState(history.state, '', toClean(BASE, location.hash));
    last = location.href;
  });

  // 4 · Links: show clean addresses, and follow in-app ones without a reload.
  const fix = (a) => {
    const raw = a.getAttribute('href');
    if (!raw || a.dataset.cleanHref === raw) return;
    const clean = cleanHref(raw);
    if (clean === null || clean === raw) return;
    if (isHashRoute(raw)) a.dataset.hash = raw; // code that read link.hash can use this
    a.dataset.cleanHref = clean;
    a.setAttribute('href', clean);
  };
  const scan = (root) => {
    if (root.nodeType !== 1) return;
    if (root.matches?.('a[href]')) fix(root);
    root.querySelectorAll?.('a[href]').forEach(fix);
  };
  const start = () => {
    scan(document.documentElement);
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'attributes') fix(r.target);
        else r.addedNodes.forEach(scan);
      }
    }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
  };
  if (document.documentElement) start(); else document.addEventListener('DOMContentLoaded', start);

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const clean = cleanHref(a.dataset.hash || a.getAttribute('href'));
    if (clean === null) return;
    const url = new URL(clean, location.origin);
    if (appBase(url.pathname) !== BASE || url.hash) return; // another app, or an in-page anchor: let it load
    e.preventDefault();
    const h = toHash(BASE, url.pathname, url.search);
    if (h) go(h); else if (here() !== url.pathname + url.search) { const old = location.href; history.pushState(history.state, '', url.pathname + url.search); fireRouteChange(old); }
  });
}
