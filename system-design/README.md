# System Design — an interactive course (foundation)

A step-through course where every concept is an animated isometric diagram.
Vanilla JS + Vite, no framework.

```bash
npm install
npm run dev      # http://localhost:5173/system-design/
npm run build    # static site in ../../site/system-design/
```

From the LearnHub root, run `npm run build:v2` followed by `npm run dev:v2` to open the dashboard and all three courses at `http://localhost:4170/`.

## Structure

```
index.html            page shell, theme applied before first paint
src/main.js           app: layout, routing (#/lesson-id/step), sidebar, guide, stepper, search, keyboard
src/stage.js          isometric SVG engine: nodes, edges, animated packets, HUD pills, camera
src/course.js         chapters → lessons catalog, stub lessons, step resolver (carry-forward)
src/lessons/*.js      authored lessons (data only)
src/icons.js          inline icon set
src/store.js          localStorage helpers (theme, progress, open chapters)
src/styles.css        design tokens (light + dark), layout, diagram styles, responsive rules
```

## Writing a lesson

Create `src/lessons/<id>.js` and register it in `AUTHORED` in `src/course.js`.

```js
export default {
  subtitle, minutes, level,
  metrics: [{ id: 'rps', label: 'Requests / s', icon: 'activity' }],
  legend:  [{ kind: 'request', label: 'request' }],          // request | response | handshake | heavy | fail
  nodes:   { users: { kind: 'users', x: 0, y: 0, label: 'users' },
             api:   { kind: 'server', x: 6, y: 0, label: 'API' } },   // server dns db cache lb cdn queue client users
  learn:   [{ text: 'What you will learn', at: 2 }],         // ticked once the reader reaches step `at`
  steps: [{
    short: 'Label', tag: 'problem', title: 'Step title',     // setup problem solution technique tradeoff insight recap
    body: ['Paragraph with <b>bold</b> and <code>code</code>'],
    callout: { type: 'key', text: '…' },                     // key | tip | warn
    changes: [{ op: '+', text: 'Added a cache' }],           // + - ~ ! =
    show:   ['users', 'api'],
    edges:  [['users', 'api']],                              // optional 3rd item: hot | dead | long
    flows:  [{ path: ['users', 'api', 'users'], kinds: ['request', 'response'], count: 2, label: 'GET /' }],
    states: { api: 'hot' },                                  // dim | hot | down | ok
    stats:  { api: { cpu: 80 } },
    badges: { api: '12 queued' },                            // or { text, tone: bad | warn | ok }
    tags:   { users: 'https://example.com' },
    metrics: { rps: '1,200' },                               // or { v, tone: good | warn | bad }
  }],
};
```

Anything a step leaves out carries over from the previous step, so later steps only describe what changes.

## Keyboard

`←` / `→` step · `R` replay · `Space` pause · `Ctrl K` search · `Esc` close. Add `?theme=dark` to a link to open in dark mode.

## What's in it

- **Learn** — 40 animated lessons (264 steps) across 9 chapters, in `src/lessons/*.js`
- **Practice** — 45 scenario questions with explanations and per-chapter filters (`src/practice.js`)
- **Design Lab** — build an architecture from components, drive traffic with a slider and watch CPU,
  latency, errors, cost and a design review update live (`src/lab.js`)
- **Cheatsheets** — latency numbers, napkin math, availability, tool picker, databases, consistency,
  resilience patterns, HTTP codes (`CHEATS` in `src/main.js`)

Lesson node kinds: `server dns db cache lb cdn queue worker gateway auth storage monitor client users`.
`src/lessons/_helpers.js` has `rt()` (round trip), `go()` (one-way) and `bad/warn/good()` metric helpers.
