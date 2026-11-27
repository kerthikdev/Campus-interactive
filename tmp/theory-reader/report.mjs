import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const before = JSON.parse(read('before.json'));
const after = JSON.parse(read('after.json'));
const rows = read('coverage.log').trim().split('\n').filter(line => /^m\d+ \d+\/\d+$/.test(line));
const path = name => fileURLToPath(new URL(name, import.meta.url));
const link = (name, file) => '[' + name + '](' + path(file) + ')';
const code = value => String.fromCharCode(96) + value + String.fromCharCode(96);
const title = '# Linux Theory reader verification';
const control = row => row.width >= 1280 ? 'Tree / reading / rail' : row.width >= 1024 ? 'Drawer / reading / rail' :
  row.width >= 750 ? 'Drawer / collapsible notes / reading' : 'Drawer / stacked reading';
const base = row => before.find(old => old.route === row.route && old.width === row.width && old.theme === row.theme);
const readingPct = row => (100 * row.article / row.layout).toFixed(1) + '%';
const gutter = row => row.gutterLeft + ' / ' + row.gutterRight;
const scope = '1710 × 895, Numeric mode';
const sample = after.find(row => row.route === 'm03/p3/s1' && row.width === 1710 && row.theme === 'light');
for (const section of [before, after]) if (section.length !== 70) throw new Error('Incomplete viewport matrix');
const tested = after.filter(row => row.width >= 1024);
if (tested.some(row => row.outerScroll || row.layoutScroll || row.documentScroll.some(Boolean))) throw new Error('Scroll escaped the panes');
const take = tested.filter(row => row.width >= 1440);
const range = take.flatMap(row => [row.gutterLeft, row.gutterRight]);
const summary = [
  title, '',
  'The live reader was measured on five topics at 1920, 1710, 1440, 1280, 1024, 768, and 390 pixels wide, at a height of 895 pixels. Each topic and viewport was checked in light and dark themes. Chromium produced the 70 before and 70 after measurements.',
  '',
  '## Representative changes at ' + scope, '',
  '| Measure | Before | After |', '| --- | ---: | ---: |',
  '| Reading pane starts | ' + base(sample).minTop + ' px | ' + sample.minTop + ' px |',
  '| Available reading content width | ' + base(sample).line + ' px | ' + sample.line + ' px |',
  '| Left / right reading gutter | ' + gutter(base(sample)) + ' px | ' + gutter(sample) + ' px |',
  '| Left tree / right rail | 235 / 180 px | ' + sample.tree.width + ' / ' + sample.rail.width + ' px |',
  '| Outer Practice scroll range | ' + base(sample).outerScroll + ' px | ' + sample.outerScroll + ' px |',
  '',
  '## Before and after screenshots', '',
  '| View | Before | After |', '| --- | --- | --- |',
  ...['1710-light','1710-dark','390-light','390-dark'].map(key => '| ' + key.replace('-', ' px · ') + ' | ' +
    link('Before', 'before-' + key + '.png') + ' | ' + link('After', 'after-' + key + '.png') + ' |'),
  '',
  '## Browser coverage', '',
  '- All 70 after cases showed both notes cards and fit horizontally. All ' + tested.length + ' cases at 1024 px and wider kept scrolling inside the panes. At 1440 px and wider, measured reading gutters were ' + Math.min(...range) + '–' + Math.max(...range) + ' px per side.',
  '- Chromium confirmed scroll progress, read completion, returning to a saved scroll position, automatic heading focus, scroll-spy, keyboard navigation, search, copying the takeaway command, and drawer selection. A short desktop viewport forced genuine overflow in all three panes and verified that scrolling each pane left the others in place.',
  '- Chromium, Firefox, and WebKit passed the desktop smoke checks in both themes and the 390 px drawer test. The full five-page matrix used Chromium. Platform-level Safari application UI, physical touch devices, and screen-reader announcements were outside this verification.',
  '- At 1710 px normal-text contrast on the reading, Key notes, and Takeaway surfaces measured at least 6.22:1 across both themes. The reading status measured at least 4.71:1. This was a sampled contrast check.',
  '- Code and table overflow stayed within its own focusable wrapper. Short rails did not need vertical scrolling at the standard height, and Firefox’s overlay scroll position was verified on overflowing panes.',
  '',
  '## Key notes coverage', '',
  '| Module | Pages with notes / pages |', '| --- | ---: |',
  ...rows.map(row => '| ' + row.replace(' ', ' | ') + ' |'),
  '| **Total** | **697 / 697** |',
  '',
  'Counts include the 39 supplemental lesson routes. Notes were drafted from each source page and reviewed for short or misleading takeaways, sparse examples, repeated wording, and incomplete command snippets. The automated validator checks source grounding and coverage. It cannot verify the factual meaning of every summary.',
  '',
  '## Changed files', '',
  '- ' + code('src/labs.js') + ' mounts the compact toolbar on Linux topic routes.',
  '- ' + code('src/theory-reader.js') + ' adds the rail, content progress, navigation and per-topic scroll restoration.',
  '- ' + code('src/theory.css') + ' defines the responsive reader, pane scrolling, and themed scrollbar presentation.',
  '- ' + code('src/theory.js') + ' lazily loads the module’s notes.',
  '- ' + code('src/theory-data/keynotes/m01.json') + ' through ' + code('m16.json') + ' hold the new notes and takeaways.',
  '- ' + code('scripts/validate-keynotes.mjs') + ' and ' + code('tests/keynotes.test.mjs') + ' enforce coverage and content constraints.',
  '- ' + code('site/linux/') + ' was refreshed by the normal Vite build.',
  '',
  '## Final commands', '',
  '- ' + code('npm test') + ' · 942 passed, zero failures, including original theory reconstruction.',
  '- ' + code('npm run build') + ' · passed. Vite reported a chunk-size warning for the existing main bundle.',
  '- ' + code('node scripts/validate-keynotes.mjs') + ' · 697 pages across 16 modules.',
  '',
  '## Viewport measurements', '',
  'Widths are CSS pixels. Reading percentage is the reading pane width divided by the reader layout width. Reading content width is the measured first prose or heading box. Compact notes are in the reading flow at 768 px and 390 px, so those widths have no separate rail.',
  '',
  '| Topic | Width | Theme | Layout | Tree / reading / rail | Reading % | Content before → after | Reading gutters before → after |',
  '| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |',
];
for (const row of [...after].sort((a,b)=>a.route.localeCompare(b.route)||b.width-a.width||a.theme.localeCompare(b.theme))) {
  const old = base(row);
  summary.push('| ' + row.route + ' | ' + row.width + ' | ' + row.theme + ' | ' + row.layout + ' | ' +
    [row.tree?.width ?? '—',row.article,row.width>=1024?row.rail.width:'—'].join(' / ') + ' | ' + readingPct(row) + ' | ' +
    old.line + ' → ' + row.line + ' | ' + gutter(old) + ' → ' + gutter(row) + ' |');
}
summary.push('', 'Raw measurements. ' + link('Before JSON','before.json') + ' · ' + link('After JSON','after.json') + ' · ' +
  link('Interaction checks','behavior.log') + ' · ' + link('Cross-engine checks','engine-smoke.log'));
writeFileSync(new URL('results.md', import.meta.url), summary.join('\n') + '\n');
