import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {lessonById} from '../../interactive/cicd/src/course.js';
const root = new URL('./after/', import.meta.url);
const lesson = lessonById('git-for-cicd');
const read = name => JSON.parse(readFileSync(new URL(name, root),'utf8'));
const git = read('git-for-cicd-extended.json');
const key = row => [row.width, row.theme, row.lesson, row.step, row.beat].join('/');
const next = new Map(git.rows.map(row=>[key(row),row]));
assert.equal(git.rows.length, lesson.steps.reduce((sum, step)=>sum+step.reveal.length+1,0)*6);
assert.deepEqual(git.errors,[]);
for (const file of ['all.json', 'all-extended.json']) {
  const report = read(file);
  report.rows = report.rows.map(row => {
    if (row.lesson !== 'git-for-cicd') return row;
    return next.get(key(row)) ?? assert.fail('Missing ' + key(row));
  });
  writeFileSync(new URL(file,root), JSON.stringify(report,null,2));
}
