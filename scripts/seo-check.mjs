import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const site = resolve(process.argv[2] ?? 'site');
const origin = 'https://campus.orivianlabs.tech';
const read = file => readFile(resolve(site, file), 'utf8');
const sitemap = await read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
assert.ok(urls.length > 2);
assert.equal(new Set(urls.map(url => url.href)).size, urls.length);
assert.ok((await read('robots.txt')).includes('Sitemap: ' + origin + '/sitemap.xml'));
const titles = new Set(), descriptions = new Set();
for (const url of urls) {
  assert.equal(url.origin, origin);
  const html = await read(url.pathname.slice(1) + 'index.html');
  assert.ok(!/name="robots" content="noindex"/.test(html), url.href);
  assert.ok(html.includes('rel="canonical" href="' + url.href + '"'), url.href);
  assert.ok(html.includes('property="og:image"') && /<h1[ >]/.test(html), url.href);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const summary = html.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && summary && !titles.has(title) && !descriptions.has(summary), url.href);
  titles.add(title);
  descriptions.add(summary);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)) {
    const schema = JSON.parse(json);
    assert.equal(schema['@context'], 'https://schema.org');
    assert.ok(schema['@graph'].every(node => node['@type']));
  }
}
const image = await readFile(resolve(site, 'seo-share.png'));
assert.equal(image.readUInt32BE(16), 1200);
assert.equal(image.readUInt32BE(20), 630);
for (const file of await readdir(site, { recursive: true })) {
  assert.doesNotMatch(file, /(?:^|\/)\.env(?:\.|$)|\.(?:pem|key|sqlite3?|db)$/i);
}
console.log(`Verified ${urls.length} sitemap pages, metadata, share image, and sensitive file exclusions.`);
