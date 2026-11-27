import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lessonById } from '../../interactive/cicd/src/course.js';

const id = process.argv[2];
const lesson = lessonById(id);
const { rows, errors } = JSON.parse(readFileSync(new URL('after/' + id + '-extended.json', import.meta.url)));
assert.equal(rows.length, lesson.steps.length * 6 * 6);
const limits = {1440:12,1280:11,390:10};
const problems = rows.filter(r => r.pageOverflow || r.problems.length || r.omittedLabels.length || r.minText < limits[r.width]);
const widths = rows.filter(r=>r.width===1440).map(r=>r.typicalNodeWidth).sort((a,b)=>a-b);
const typical = widths[Math.floor(widths.length/2)];
console.log(rows.length, 'views;', 'minima', Object.keys(limits).map(w=>[w,Math.min(...rows.filter(r=>r.width===+w).map(r=>r.minText)).toFixed(2)]), 'typical width at 1440', typical.toFixed(2));
for (const r of problems.slice(0,32)) console.log(r.step, r.beat, r.width, r.theme, r.problems, r.omittedLabels, r.minText.toFixed(2));
assert.deepEqual(errors, []);
assert.ok(typical>=140);
assert.equal(problems.length,0,'visual problems');
