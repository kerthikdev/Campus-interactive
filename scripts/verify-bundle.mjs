import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const manifest=JSON.parse(readFileSync('dist/.vite/manifest.json','utf8'));
const entry=Object.keys(manifest).find(key=>manifest[key].isEntry);
assert.ok(entry,'Production entry exists');
const seen=new Set();
function visit(key){if(seen.has(key))return;seen.add(key);for(const child of manifest[key].imports||[])visit(child);}
visit(entry);
let raw=0,gzip=0;
for(const key of seen){const row=manifest[key];assert.doesNotMatch(row.file,/mockData|CourseDetail|excalidraw|ClassroomPage/,'Heavy learning/classroom code must load on demand');const bytes=readFileSync('dist/'+row.file);raw+=bytes.length;gzip+=gzipSync(bytes).length;}
assert.ok(raw<350000,`Startup JS exceeds 350 KB: ${raw}`);
assert.ok(gzip<120000,`Startup JS exceeds 120 KB gzip: ${gzip}`);
console.log(`PASS startup JavaScript: ${raw} bytes; ${gzip} gzip bytes across ${seen.size} static chunks.`);
