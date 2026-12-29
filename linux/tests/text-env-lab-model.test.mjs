import assert from 'node:assert/strict';
import test from 'node:test';
import { LABS } from '../src/parts/extended-workflows.js';

test('text pipelines compute stage outputs, not command-keyed transcripts',()=>{
  const lab=LABS.text(1);
  assert.equal(lab.run("grep '^beta:' records.txt | wc -l").out,'1');
  assert.equal(lab.run("grep '^missing:' records.txt").code,1);
  assert.equal(lab.run("grep '^missing:' records.txt | wc -l").out,'0');
  assert.equal(lab.run('head -n 2 records.txt | tail -n 1').out,'alpha:2');
  assert.equal(lab.run('sort names.txt | uniq -c').out,'      1 alpha\n      2 beta');
  assert.match(lab.status().at(-1),/2 stage/);
  assert.equal(lab.status()[1],'Completed 0/2');
  assert.equal(lab.run('cat records.txt').solved,false);
  assert.equal(lab.run("grep '^alpha:' records.txt | wc -l").solved,true);
});

test('awk projection and sum use input rows; sed preview never overwrites fixture',()=>{
  const lab=LABS.text(6);
  assert.equal(lab.run("awk -F: '$1==\"beta\" {s+=$2} END {print s}' records.txt").out,'4');
  assert.equal(lab.run("grep '^alpha:' records.txt | awk -F: '{print $2}'").out,'2\n3');
  assert.equal(lab.run("sed 's/^beta:/team:/' records.txt").out,'team:4\nalpha:2\nalpha:3');
  assert.equal(lab.run('cat records.txt').out,'beta:4\nalpha:2\nalpha:3');
  assert.equal(lab.status()[1],'Completed 0/2');
  assert.equal(lab.run("sed -i 's/^beta:/team:/' records.txt").code,127);
  assert.equal(lab.run('cat /etc/passwd').code,1);
  assert.equal(lab.run('cat records.txt > names.txt').code,127);
  assert.equal(lab.run('cat names.txt').out,'beta\nalpha\nbeta');
  assert.equal(lab.run('cat records.txt; pwd').code,127);
});

test('local assignments are visible to a shell but not to child environment',()=>{
  const lab=LABS.env(4);
  assert.equal(lab.run('COURSE=linux').code,0);
  assert.equal(lab.run('echo "$COURSE"').out,'linux');
  assert.equal(lab.run("bash -c 'printenv COURSE'").code,1);
  assert.match(lab.status()[3],/local/);
  assert.equal(lab.run('printenv COURSE').code,1);
  assert.equal(lab.run('export COURSE').code,0);
  assert.match(lab.status()[3],/exported/);
  assert.equal(lab.run("bash -c 'export COURSE=temporary; printenv COURSE'").out,'temporary');
  assert.equal(lab.run('echo "$COURSE"').out,'linux');
  assert.equal(lab.run('printenv COURSE').solved,true);
  assert.match(LABS.env(4).status()[3],/unset/);
});

test('startup fixtures distinguish login, interactive and noninteractive children',()=>{
  const lab=LABS.env(6);
  assert.equal(lab.run("env -u COURSE bash -c 'printenv COURSE'").code,1);
  assert.equal(lab.run("env -u COURSE bash -ic 'printenv COURSE'").out,'linux');
  assert.match(lab.status()[4],/\.bashrc/);
  assert.equal(lab.run('echo "$COURSE"').out,'parent');
  assert.equal(lab.run('cat ~/.bash_profile').code,1);
  assert.equal(lab.status()[1],'Completed 0/4');
  assert.equal(lab.run('ls -a ~').code,0);
  assert.match(lab.run('cat ~/.profile').out,/COURSE=linux/);
  assert.equal(lab.run("env -u COURSE bash -lc 'printenv COURSE'").out,'linux');
  assert.match(lab.status()[4],/\.profile/);
  assert.equal(lab.run('printenv COURSE').out,'parent');
});

test('temporary overrides and changed parent state cannot counterfeit completion',()=>{
  const lab=LABS.env(2);
  assert.equal(lab.run('env COURSE=other printenv COURSE').out,'other');
  assert.equal(lab.run('printenv USER').out,'alex');
  assert.equal(lab.run('printenv AWS_SECRET_ACCESS_KEY').code,127);
  assert.equal(lab.run('printenv HOME').code,0);
  assert.equal(lab.run('COURSE=changed').code,0);
  const wrong=lab.run('printenv COURSE');assert.equal(wrong.out,'changed');assert.equal(wrong.solved,false);
  assert.equal(lab.status()[1],'Completed 1/4');
  lab.run('COURSE=linux');
  lab.run('printenv COURSE');
  assert.equal(lab.run('env COURSE=demo printenv COURSE').out,'demo');
  assert.equal(lab.run('printenv COURSE').solved,true);
});

test('completed checkpoints preserve verified parent state and exploratory results do not re-award',()=>{
  const lab=LABS.env(7);
  for(const cmd of lab.commands)lab.run(cmd);
  assert.equal(lab.status()[2],'Verified');
  assert.equal(lab.run('COURSE=other').code,1);
  assert.equal(lab.run('unset COURSE').code,1);
  assert.equal(lab.run('source ~/.bashrc').code,1);
  const read=lab.run('echo "$COURSE"');
  assert.equal(read.out,'lab');
  assert.equal(read.solved,false);
  assert.equal(lab.run('help').solved,false);
  assert.equal(lab.run('curl https://example.invalid').solved,false);
  assert.equal(lab.status()[2],'Verified');
});
