import { createServer } from 'vite';
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const origin = 'https://campus.orivianlabs.tech';
const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(process.argv[2] ?? resolve(root, 'site'));
const brand = 'Orivian Campus';
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const plain = text => text.replace(/<[^>]+>/g, '').replace(/&(?:lt|gt|amp|quot|#39);/g, entity => ({ '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"', '&#39;': "'" })[entity]).trim();
const description = text => text.length <= 160 ? text : text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
const shortTitle = name => name.length <= 60 ? name : name.slice(0, 57).replace(/\s+\S*$/, '') + '…';
const urls = [];
async function save(path, html) {
  const file = resolve(output, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}
const link = (url, label) => `<a href="${escape(url)}">${escape(label)}</a>`;
const meta = (title, summary, path) => {
  const url = origin + path;
  return `<title>${escape(title)}</title><meta name="description" content="${escape(summary)}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(summary)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="${brand}"><meta property="og:image" content="${origin}/seo-share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
};
const breadcrumbs = items => ({
  '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: origin + path })),
});
async function page(path, name, summary, content, schema = [], index = true) {
  const title = shortTitle(`${name} | ${brand}`);
  const file = path === '/404.html' ? '404.html' : path.slice(1) + 'index.html';
  if (index) urls.push(path);
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': schema }).replace(/</g, '\\u003c');
  await save(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${meta(title, summary, path)}${index ? '' : '<meta name="robots" content="noindex">'}<link rel="stylesheet" href="/seo.css"><script type="application/ld+json">${json}</script></head><body>
<header><nav aria-label="Main navigation">${link('/', brand)}${link('/courses/', 'Courses')}${link('/dashboard/#/devops', 'Dashboard')}</nav></header>
<main><h1>${escape(name)}</h1><p>${escape(summary)}</p>${content}</main><footer>${link('/courses/', 'Browse courses')} · ${link('/dashboard/#/devops', 'Open dashboard')}</footer></body></html>`);
}

const generated = JSON.parse(await readFile(resolve(root, 'dashboard/generated-courses.json'), 'utf8'));
const ids = ['linux', 'networking', 'system-design', ...generated];
const vite = await createServer({ root, configFile: false, server: { middlewareMode: true, watch: null } });
const catalog = [];
try {
  for (const id of ids) {
    const folder = id === 'cicd' ? 'interactive/cicd' : id;
    const { LESSONS } = await vite.ssrLoadModule(`/${folder}/src/course.js`);
    const name = ({ linux:'Linux', git:'Git & GitHub', cicd:'CI/CD', aws:'AWS', sre:'SRE', ai:'AI', gitops:'GitOps' })[id]
      ?? id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
    const lessons = LESSONS.filter(lesson => !lesson.outline && lesson.steps.length > 1 &&
      lesson.steps.every(step => step.body?.length && !step.body.some(text => /coming soon|full walkthrough for this/i.test(text))));
    catalog.push({ id, name, lessons, total: LESSONS.length });
  }
} finally { await vite.close(); }

for (const { id, name, lessons, total } of catalog) {
  const path = `/learn/${id}/`;
  const topics = lessons.slice(0, 3).map(lesson => lesson.title).join(', ');
  const summary = description(topics
    ? `Explore ${name} on Orivian Campus. Study ${topics} through interactive lessons, then open the course to follow the examples.`
    : `Browse the ${name} course outline on Orivian Campus and open its interactive course to see the topics available to study.`);
  await page(path, name, summary, `<p class="action">${link(`/${id}/`, 'Open interactive course')}</p><h2>Lessons</h2>${lessons.length
    ? `<ul>${lessons.map(lesson => `<li>${link(path + lesson.id + '/', lesson.title)}</li>`).join('')}</ul>`
    : '<p>Open the course to explore its outline.</p>'}`, [
    { '@type': 'Course', name, description: summary, provider: { '@type': 'Organization', name: brand, url: origin }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' } },
    breadcrumbs([['Courses', '/courses/'], [name, path]]),
  ], lessons.length > 0);
  for (const [i, lesson] of lessons.entries()) {
    const url = path + lesson.id + '/';
    const intro = plain(lesson.steps[0].body[0]);
    const synopsis = description(`${lesson.title} in the ${name} course. ${intro}`);
    const adjacent = [lessons[i - 1], lessons[i + 1]].map((item, index) =>
      item ? link(path + item.id + '/', (index === 0 ? 'Previous: ' : 'Next: ') + item.title) : '').join(' ');
    await page(url, lesson.title, synopsis, `<nav aria-label="Breadcrumb">${link('/courses/', 'Courses')} / ${link(path, name)}</nav>
<p class="action">${link(`/${id}/#/${lesson.id}/1`, 'Start this lesson')}</p>
<h2>What you’ll learn</h2><ul>${lesson.steps.map(step => `<li><strong>${escape(step.title)}</strong> <span>${escape(plain(step.body[0]))}</span></li>`).join('')}</ul>
<nav aria-label="Related lessons">${adjacent}</nav>`, [
      { '@type': 'LearningResource', name: lesson.title, description: synopsis, isPartOf: { '@type': 'Course', name, url: origin + path } },
      breadcrumbs([['Courses', '/courses/'], [name, path], [lesson.title, url]]),
    ]);
  }
  const appFile = resolve(output, id, 'index.html');
  try { await access(appFile); } catch { continue; }
  const html = await readFile(appFile, 'utf8');
  await save(id + '/index.html', html.replace(/<title>[^<]*<\/title>/i, meta(shortTitle(`${name} interactive course | ${brand}`), summary, path))
    .replace('</body>', `<noscript><h1>${escape(name)}</h1><p>${escape(summary)}</p>${link(path, 'Read the course guide')}</noscript></body>`));
}
await page('/courses/', 'DevOps and engineering courses', 'Browse interactive courses on Linux, networking, cloud, CI/CD, system design, and more. Choose a course to see its lessons and open the learning app.',
  `<ul class="catalog">${catalog.map(({ id, name, total }) => `<li>${link(`/learn/${id}/`, name)} <span>${total} topics in course outline</span></li>`).join('')}</ul>`,
  [{ '@type': 'CollectionPage', name: 'DevOps and engineering courses', url: origin + '/courses/' }]);
await page('/404.html', 'Page not found', 'This address does not point to a Campus page. Browse the course catalog or return to the dashboard.', '', [], false);
const dashboardFile = resolve(output, 'dashboard/index.html');
const currentHome = await readFile(resolve(output, 'index.html'), 'utf8');
if (!currentHome.includes('/seo-home.js')) {
  const dashboard = currentHome.replace(/<head>/i, '<head><base href="/"><meta name="robots" content="noindex">');
  await save('dashboard/index.html', dashboard);
} else await access(dashboardFile);
await save('seo-home.js', "if (location.hash.startsWith('#/')) location.replace('/dashboard/' + location.search + location.hash);");
await page('/', 'Interactive DevOps courses', 'Learn Linux, networking, CI/CD, and system design through animated lessons and guided practice. Browse the Orivian Campus course catalog to get started.',
  `<p class="action">${link('/courses/', 'Browse courses')}</p><h2>How it works</h2><ol><li>Watch an animated lesson.</li><li>Review the theory.</li><li>Practise with labs where available.</li></ol>
<h2>Explore the courses</h2><ul class="catalog">${catalog.filter(course => course.lessons.length).slice(0, 6).map(course => `<li>${link('/learn/' + course.id + '/', course.name)} <span>${course.lessons.length} lesson guides</span></li>`).join('')}</ul>
<h2>Who it’s for</h2><p>Start with the fundamentals or use the catalog to review a specific DevOps topic.</p>
<script src="/seo-home.js"></script>`, [
    { '@type': 'Organization', name: brand, url: origin + '/' },
    { '@type': 'WebSite', name: brand, url: origin + '/' },
  ]);
await save('seo.css', 'html{color-scheme:light dark}body{margin:0;font:16px/1.65 system-ui;background:#f8f0e4;color:#201b16}main,header nav,footer{max-width:70rem;margin:auto;padding:1rem 1.5rem}main{min-height:70vh}header{border-bottom:1px solid #b9a994}nav{display:flex;flex-wrap:wrap;gap:1rem}a{color:#285d3a;text-underline-offset:.2em}h1{line-height:1.15;font-size:clamp(2rem,5vw,4rem);margin-bottom:.5rem}li{margin:.55rem 0}li span{display:block}.catalog{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(15rem,100%),1fr));list-style:none;padding:0;gap:.8rem}.catalog li{border:1px solid #b9a994;padding:1rem;border-radius:.5rem}.action a{display:inline-block;border:1px solid currentColor;border-radius:.4rem;padding:.4rem .8rem}.action{margin:1.5rem 0}@media(prefers-color-scheme:dark){body{background:#211d18;color:#f4eadb}a{color:#b4d794}}');
await save('seo-share.png', await readFile(resolve(root, 'dashboard/public/seo-share.png')));
await save('robots.txt', `User-agent: *\nDisallow: /login\nDisallow: /admin/\nSitemap: ${origin}/sitemap.xml\n`);
await save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${origin + url}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`SEO generated ${urls.length} indexable URLs and ${catalog.filter(course => !course.lessons.length).length} noindex course guides.`);
