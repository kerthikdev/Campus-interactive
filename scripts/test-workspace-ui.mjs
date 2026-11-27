import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test, { after } from 'node:test';
import { createServer as createHttpServer } from 'node:http';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.js';
import { Route, Routes } from 'react-router-dom';
import { createServer } from 'vite';
import theme from '../tailwind.config.js';

const memory = new Map();
globalThis.localStorage = {getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, String(value)), removeItem: key => memory.delete(key)};
// Attach Vite's transport to an unbound HTTP server: these SSR tests open no ports.
const transport = createHttpServer();
const server = await createServer({server: {middlewareMode: true, watch: null, hmr: {server: transport}}, appType: 'custom'});
after(() => server.close());
const load = path => server.ssrLoadModule(`/src/${path}`);
const {filterCourses} = await load('lib/courseDiscovery.ts');
const {mockCourses} = await load('data/mockData.ts');
const {Button} = await load('components/ui/Button.tsx');
const {Progress} = await load('components/ui/Progress.tsx');
const {AuthProvider} = await load('context/AuthContext.tsx');
const {FocusTimerProvider} = await load('context/FocusTimerContext.tsx');
const h = React.createElement;
function renderPage(Page, url, path = '*') {
  return renderToStaticMarkup(h(StaticRouter,{location:url},h(AuthProvider,null,h(FocusTimerProvider,null,h(Routes,null,h(Route,{path,element:h(Page)}))))));
}

test('course discovery combines words, level, subject, enrollment and publication', () => {
  assert.equal(filterCourses(mockCourses, {query:'  KUBERNETES  '}).some(c=>c.title==='Kubernetes'), true);
  assert.equal(filterCourses(mockCourses, {query:'unlikely-no-such-track'}).length, 0);
  const result = filterCourses(mockCourses, {query:'Docker', enrolledOnly:true, enrolledIds:new Set(['c7']), level:mockCourses[6].level, category:mockCourses[6].category});
  assert.deepEqual(result.map(c=>c.id), ['c7']);
  assert.equal(filterCourses(mockCourses, {enrolledOnly:true, enrolledIds:new Set()}).length, 0);
  assert.equal(filterCourses(mockCourses).length, 20);
  assert.equal(filterCourses([{...mockCourses[0],isPublished:false}], {publishedOnly:true}).length, 0);
});
test('buttons preserve submit behavior and expose loading state', () => {
  assert.match(renderToStaticMarkup(h(Button,null,'Open')), /type="button"/);
  assert.match(renderToStaticMarkup(h(Button,{type:'submit'},'Save')), /type="submit"/);
  const loading = renderToStaticMarkup(h(Button,{isLoading:true},'Saving'));
  assert.match(loading,/aria-busy="true"/); assert.match(loading,/disabled=""/);
});
test('progress reports bounded, finite values to assistive technology', () => {
  for(const [value,max,expected] of [[5,10,50],[-1,100,0],[150,100,100],[3,0,0],[NaN,100,0]]) {
    const html = renderToStaticMarkup(h(Progress,{value,max}));
    assert.match(html,new RegExp(`aria-valuenow="${expected}"`));
    assert.doesNotMatch(html,/NaN|Infinity/);
  }
});
function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
}
function contrast(a,b) { const values=[luminance(a),luminance(b)].sort((a,b)=>b-a); return (values[0]+.05)/(values[1]+.05); }
test('core text and primary actions meet 4.5:1 contrast; focus meets 3:1', () => {
  const {primary,gray}=theme.theme.extend.colors;
  for(const [foreground,background] of [[primary[600],'#ffffff'],[gray[500],'#ffffff'],[gray[500],gray[50]],[gray[600],gray[100]],[gray[400],gray[800]],[gray[100],gray[900]]]) assert.ok(contrast(foreground,background)>=4.5, `${foreground} on ${background}`);
  assert.ok(contrast(primary[500],'#ffffff')>=3);
  assert.ok(contrast(primary[300],gray[900])>=3);
});
test('authentication pages render associated labels and correct password autocomplete', async () => {
  const {LoginPage}=await load('pages/LoginPage.tsx');
  const {SignupPage}=await load('pages/SignupPage.tsx');
  const login=renderPage(LoginPage,'/login');
  assert.match(login,/Orivian/); assert.match(login,/Campus/); assert.match(login,/by OrivianLabs/);
  assert.doesNotMatch(login,/orivian\./);
  assert.match(login,/for="login-email"/); assert.match(login,/id="login-email"/);
  assert.match(login,/autoComplete="current-password"/i);
  assert.doesNotMatch(login,/sarah@|mark@|admin@/);
  const signup=renderPage(SignupPage,'/signup');
  assert.match(signup,/autoComplete="new-password"/i); assert.match(signup,/minLength="8"/i);
  assert.match(signup,/<details/); assert.match(signup,/for="signup-password"/);
});
test('library search and every course render their own curriculum without runtime errors', async () => {
  const {CoursesPage}=await load('pages/CoursesPage.tsx');
  const {CourseDetailPage}=await load('pages/CourseDetailPage.tsx');
  const {StudentHome}=await load('pages/StudentHome.tsx');
  const library=renderPage(CoursesPage,'/courses?q=unlikely-no-such-track');
  assert.match(library,/No matching course or track/);
  const dashboard = renderPage(StudentHome,'/dashboard');
  for (const label of ['Welcome back', 'Learning streak', 'Study time today', 'Personal best', 'Your last 7 days', 'Your next step', 'Today’s learning goal']) assert.ok(dashboard.includes(label), label);
  assert.match(dashboard,/0m 00s/);
  assert.match(dashboard,/Your learning rhythm/); assert.match(dashboard,/Needs your attention/);

  for(const course of mockCourses) {
    const page=renderPage(CourseDetailPage,`/courses/${course.id}`,'/courses/:id');
    assert.ok(page.includes(course.modules[0].title.replaceAll('&','&amp;')));
    assert.match(page,/aria-valuenow="0"/);
    assert.match(page,/Your learning path/);
  }
  assert.match(renderPage(CourseDetailPage,'/courses/missing','/courses/:id'),/Course not found/);
});

test('learning streaks use dated activity and keep separate account histories', async () => {
  const {calculateStreak,getLocalDateString,getUserStudyHistory} = await load('lib/userProgress.ts');
  const history = {};
  for(let offset = 0; offset < 3; offset++) { const date = new Date(); date.setDate(date.getDate()-offset); history[getLocalDateString(date)] = 20; }
  assert.equal(calculateStreak(history).currentStreak, 3);
  assert.equal(calculateStreak({}).currentStreak, 0);
  memory.set('orivian_study_history_student-a', JSON.stringify(history));
  assert.deepEqual(getUserStudyHistory('student-a'), history);
  assert.deepEqual(getUserStudyHistory('student-b'), {});
});

test('custom study goals persist per account and reject invalid targets', async () => {
  const {getStudyGoal,saveStudyGoal} = await load('lib/studyPreferences.ts');
  assert.equal(getStudyGoal('goal-a'),180);
  saveStudyGoal('goal-a',45);
  assert.equal(getStudyGoal('goal-a'),45);
  assert.equal(getStudyGoal('goal-b'),180);
  for(const invalid of [0,14,16,481,NaN,Infinity]) assert.throws(()=>saveStudyGoal('goal-a',invalid),RangeError);
  assert.equal(getStudyGoal('goal-a'),45);
});
test('saved courses stay separate from enrollment, survive reload and render in Saved collection', async () => {
  const {getSavedCourseIds,saveCourseForLater} = await load('lib/studyPreferences.ts');
  const {isCourseEnrolled} = await load('lib/courseProgress.ts');
  assert.equal(getSavedCourseIds('bookmark-a').size,0);
  saveCourseForLater('bookmark-a','c7',true);
  assert.equal(getSavedCourseIds('bookmark-a').has('c7'),true);
  assert.equal(getSavedCourseIds('bookmark-b').size,0);
  assert.equal(isCourseEnrolled('bookmark-a','c7'),false);
  saveCourseForLater('bookmark-a','c7',false);
  assert.equal(getSavedCourseIds('bookmark-a').size,0);
  memory.set('oriviancampus_saved_courses_corrupt','invalid json');
  assert.equal(getSavedCourseIds('corrupt').size,0);
  const {CoursesPage}=await load('pages/CoursesPage.tsx');
  saveCourseForLater('guest','c7',true);
  const saved=renderPage(CoursesPage,'/courses?collection=saved');
  assert.match(saved,/Docker/); assert.doesNotMatch(saved,/href="\/courses\/c1"/);
  const {StudentHome}=await load('pages/StudentHome.tsx');
  const dashboard=renderPage(StudentHome,'/dashboard');
  assert.match(dashboard,/Your courses and saved tracks are in the learning library/); assert.match(dashboard,/Adjust daily goal/);
});

test('Module 1 has one complete supplied guide with readable, valid shell examples', async () => {
  const {module1Guide}=await load('data/moduleGuides.ts');
  const {ModuleGuideContent}=await load('components/learning/ModuleGuideContent.tsx');
  assert.deepEqual(mockCourses[0].modules[0].lessons.map(l=>l.id),['l_1_guide']);
  assert.equal(module1Guide.type,'guide');
  assert.equal((module1Guide.content.match(/^## \d+\./gm)||[]).length,16);
  assert.doesNotMatch(module1Guide.content,/Start with the short practical lessons|regular lessons|0\/31 tasks/);
  const html=renderToStaticMarkup(h(ModuleGuideContent,{content:module1Guide.content}));
  assert.match(html,/Guide contents/); assert.match(html,/16 sections/);
  for(const block of module1Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g)) {
    const result=spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
  }
});

test('31 practical lab tasks persist independently per student and render real checkboxes', async () => {
  const {module1PracticalLabs,getModule1LabChecks,saveModule1LabChecks}=await load('data/module1PracticalLabs.ts');
  const {Module1LabChecklist}=await load('components/learning/Module1LabChecklist.tsx');
  assert.equal(module1PracticalLabs.reduce((sum,lab)=>sum+lab.tasks.length,0),31);
  saveModule1LabChecks('lab-student-a',new Set(['users-0','ssh-1','invalid-task']));
  assert.deepEqual([...getModule1LabChecks('lab-student-a')],['users-0','ssh-1']);
  assert.equal(getModule1LabChecks('lab-student-b').size,0);
  const html=renderToStaticMarkup(h(Module1LabChecklist,{userId:'lab-student-a',lessonId:'l_1_1'}));
  assert.equal((html.match(/type="checkbox"/g)||[]).length,4);
  assert.equal((html.match(/checked=""/g)||[]).length,1);
  assert.match(html,/2 \/ 31 tasks/);
  assert.match(html,/not automated lab results/);
  assert.equal(renderToStaticMarkup(h(Module1LabChecklist,{userId:'lab-student-a',lessonId:'l_2_1'})),'');
});

test('all courses use sequential module and topic orders without duplicate title numbers', () => {
  for (const course of mockCourses) {
    course.modules.forEach((module,index)=>{
      assert.equal(module.order,index+1,`${course.id}: ${module.id}`);
      assert.doesNotMatch(module.title,/^\d+[.)]\s/);
      module.lessons.forEach((lesson,index)=>{
        assert.equal(lesson.order,index+1,lesson.id);
        assert.doesNotMatch(lesson.title,/^Topic\s+\d+\s*[:.]/i);
      });
    });
  }
  assert.equal(mockCourses[0].modules.length,16);
  assert.equal(mockCourses[0].modules[15].order,16);
});
test('Module 2 has one complete supplied guide and 17 navigable chapters', async () => {
  const {module2Guide}=await load('data/moduleGuides.ts');
  const {ModuleGuideContent}=await load('components/learning/ModuleGuideContent.tsx');
  const {splitGuideSections}=await load('lib/guideSections.ts');
  assert.deepEqual(mockCourses[0].modules[1].lessons.map(l=>l.id),['l_2_guide']);
  assert.equal(splitGuideSections(module2Guide.content).sections.length,17);
  assert.doesNotMatch(module2Guide.content,/Topic 2\.15|interactive 36-task tracker|0\/36 completed/);
  const html=renderToStaticMarkup(h(ModuleGuideContent,{content:module2Guide.content}));
  assert.match(html,/17 sections/); assert.match(html,/Production readiness checklist/);
  for(const block of module2Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g)) {
    const result=spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'});
    assert.equal(result.status,0,result.stderr);
  }
});
test('Module 2 lab tracker has 36 tasks isolated from Module 1 and other students', async () => {
  const {module2PracticalLabs,getModule2LabChecks,saveModule2LabChecks}=await load('data/module2PracticalLabs.ts');
  const {getModule1LabChecks}=await load('data/module1PracticalLabs.ts');
  const {Module2LabChecklist}=await load('components/learning/Module2LabChecklist.tsx');
  assert.equal(module2PracticalLabs.reduce((sum,lab)=>sum+lab.tasks.length,0),36);
  saveModule2LabChecks('module2-learner',new Set(['lab1-0','unknown']));
  assert.deepEqual([...getModule2LabChecks('module2-learner')],['lab1-0']);
  assert.equal(getModule2LabChecks('other-learner').size,0);
  assert.equal(getModule1LabChecks('module2-learner').size,0);
  const html=renderToStaticMarkup(h(Module2LabChecklist,{userId:'module2-learner',lessonId:'l_2_15'}));
  assert.equal((html.match(/type="checkbox"/g)||[]).length,36);
  assert.match(html,/1 \/ 36 tasks/);
});
test('heredocs and shell programs are copied intact instead of using the line-joining run shortcut', async () => {
  const {MarkdownViewer}=await load('components/ui/MarkdownViewer.tsx');
  const heredoc="cat > config.txt <<'EOF'\nPORT=8000\nEOF";
  const manual=renderToStaticMarkup(h(MarkdownViewer,{content:'```bash\n'+heredoc+'\n```'}));
  assert.match(manual,/Copy the complete block/);
  assert.doesNotMatch(manual,/Run in Sandbox/);
  const simple=renderToStaticMarkup(h(MarkdownViewer,{content:'```bash\npwd\n```'}));
  assert.match(simple,/Run in Sandbox/);
});

test('single-guide cards replace topic lists and old links resolve to the correct guide', async () => {
  const {resolveModuleGuideLink}=await load('data/moduleGuides.ts');
  const {CourseDetailPage}=await load('pages/CourseDetailPage.tsx');
  const {courseProgress}=await load('lib/courseProgress.ts');
  for(const old of ['l_1_1','l_1_8','l_1_quiz'])assert.equal(resolveModuleGuideLink(old),'l_1_guide');
  for(const old of ['l_2_1','l_2_5','l_2_15'])assert.equal(resolveModuleGuideLink(old),'l_2_guide');
  assert.equal(resolveModuleGuideLink('l_3_1'),'l_3_guide');
  assert.equal(resolveModuleGuideLink('l_4_1'),'l_4_guide');
  assert.equal(resolveModuleGuideLink('l_5_1'),'l_5_guide');
  assert.equal(resolveModuleGuideLink('l_6_1'),'l_6_guide');
  assert.equal(resolveModuleGuideLink('l_7_1'),'l_7_guide');
  assert.equal(resolveModuleGuideLink('l_8_1'),'l_8_guide');
  const html=renderPage(CourseDetailPage,'/courses/c1','/courses/:id');
  assert.equal((html.match(/Read the complete module guide/g)||[]).length,0);
  assert.doesNotMatch(html,/Create &amp; Inspect Users|Creating Files &amp; Directories|Official Certification Exam/);
  const guideOnly={...mockCourses[0],modules:mockCourses[0].modules.slice(0,2)};
  assert.deepEqual(courseProgress(guideOnly,new Set(['l_1_guide'])),{completed:1,total:2,percentage:50});
});
test('guide contents ignores headings in fenced code and keeps chapter numbers intact', async () => {
  const {splitGuideSections}=await load('lib/guideSections.ts');
  const content='# Guide\n\n## Syllabus\n\n```bash\n## 99. Not a chapter\n```\n\n## 1. First chapter\nText\n## 2. Second chapter\nMore';
  const result=splitGuideSections(content);
  assert.deepEqual(result.sections.map(s=>s.title),['1. First chapter','2. Second chapter']);
  assert.match(result.introduction,/Syllabus/);
});

test('Module 3 uses one supplied permission guide with 15 sections and valid shell syntax', async () => {
  const {module3Guide,resolveModuleGuideLink}=await load('data/moduleGuides.ts');
  const {ModuleGuideContent}=await load('components/learning/ModuleGuideContent.tsx');
  const {splitGuideSections}=await load('lib/guideSections.ts');
  assert.deepEqual(mockCourses[0].modules[2].lessons.map(l=>l.id),['l_3_guide']);
  const sections=splitGuideSections(module3Guide.content).sections;
  assert.equal(sections.length,15);
  assert.equal(sections[0].title,'1. Linux file permission fundamentals');
  assert.equal(sections[14].title,'15. Production readiness checklist');
  for(const oldId of ['l_3_1','l_3_2','l_3_3','l_3_4','l_3_5']) assert.equal(resolveModuleGuideLink(oldId),'l_3_guide');
  for(const required of ['chmod','chown','chgrp','umask','ACL mask','SGID','Sticky bit']) assert.ok(module3Guide.content.toLowerCase().includes(required.toLowerCase()),required);
  assert.doesNotMatch(module3Guide.content,/&#x20;|0\/30 tasks|Interactive permission calculator|Open next lab walkthrough|Select a question to reveal/);
  for(const block of module3Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g)) {
    const syntax=spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'});
    assert.equal(syntax.status,0,`${block[1]}: ${syntax.stderr}`);
  }
  const html=renderToStaticMarkup(h(ModuleGuideContent,{content:module3Guide.content}));
  assert.match(html,/15 sections/);
  assert.match(html,/File Permission Management/);
  assert.match(html,/<table/);
});

test('Module 4 is a single 20-chapter process guide with valid worker code and command examples', async () => {
  const {module4Guide,resolveModuleGuideLink}=await load('data/moduleGuides.ts');
  const {splitGuideSections}=await load('lib/guideSections.ts');
  const {ModuleGuideContent}=await load('components/learning/ModuleGuideContent.tsx');
  assert.deepEqual(mockCourses[0].modules[3].lessons.map(lesson=>lesson.id),['l_4_guide']);
  const chapters=splitGuideSections(module4Guide.content).sections;
  assert.equal(chapters.length,20);
  assert.match(chapters[0].title,/1\. What is a Linux process/);
  assert.match(chapters[19].title,/20\. Final capstone/);
  for(const old of ['l_4_1','l_4_2','l_4_3','l_4_4','l_4_5']) assert.equal(resolveModuleGuideLink(old),'l_4_guide');
  assert.doesNotMatch(module4Guide.content,/&#x20;|images\.openai\.com|0\/35 tasks|\{nice\}|Interactive priority simulator|python3import/);
  for(const required of ['SIGTERM','SIGKILL','nohup','renice','Restart=on-failure','CPUQuota','Seven practical labs','capstone']) assert.ok(module4Guide.content.toLowerCase().includes(required.toLowerCase()),required);
  for(const block of module4Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g)) {
    const result=spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'});
    assert.equal(result.status,0,`${block[1]}: ${result.stderr}`);
  }
  const python=[...module4Guide.content.matchAll(/```python\n([\s\S]*?)\n```/g)];
  assert.equal(python.length,1);
  const parsed=spawnSync('python3',['-c','import ast,sys; ast.parse(sys.stdin.read())'],{input:python[0][1],encoding:'utf8'});
  assert.equal(parsed.status,0,parsed.stderr);
  const html=renderToStaticMarkup(h(ModuleGuideContent,{content:module4Guide.content}));
  assert.match(html,/20 sections/); assert.match(html,/Process Management/);
});
test('background job-control examples are copied without being joined into invalid commands', async () => {
  const {canRunShellBlock}=await load('lib/lessonShellBlocks.ts');
  assert.equal(canRunShellBlock('sleep 600 &\ndisown'),false);
  assert.equal(canRunShellBlock('sleep 600 &'),true);
  assert.equal(canRunShellBlock('ps aux\npgrep -a nginx'),true);
  assert.equal(canRunShellBlock('python3 app.py > app.log 2>&1'),true);
});

test('Module 5 is one supplied package-management guide with 20 chapters and separate configuration examples', async () => {
  const {module5Guide,resolveModuleGuideLink}=await load('data/moduleGuides.ts');
  const {splitGuideSections}=await load('lib/guideSections.ts');
  const {ModuleGuideContent}=await load('components/learning/ModuleGuideContent.tsx');
  assert.deepEqual(mockCourses[0].modules[4].lessons.map(lesson=>lesson.id),['l_5_guide']);
  const sections=splitGuideSections(module5Guide.content).sections;
  assert.equal(sections.length,20);
  assert.equal(sections[0].title,'1. Package management fundamentals');
  assert.match(sections[19].title,/20\. Final capstone/);
  for(const old of ['l_5_1','l_5_2','l_5_3']) assert.equal(resolveModuleGuideLink(old),'l_5_guide');
  for(const term of ['apt','dpkg','dnf','rpm','pip','npm','gem','Signed-By','39 tasks','rollback']) assert.ok(module5Guide.content.includes(term),term);
  assert.doesNotMatch(module5Guide.content,/&#x20;|0\/39 tasks|Open next lab walkthrough|Select a question to reveal/);
  for(const block of module5Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g)) {
    const syntax=spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'});
    assert.equal(syntax.status,0,`${block[1]}: ${syntax.stderr}`);
  }
  assert.equal((module5Guide.content.match(/```yaml\n/g)||[]).length,3);
  assert.equal((module5Guide.content.match(/```dockerfile\n/g)||[]).length,2);
  assert.equal((module5Guide.content.match(/```ruby\n/g)||[]).length,1);
  const html=renderToStaticMarkup(h(ModuleGuideContent,{content:module5Guide.content}));
  assert.match(html,/20 sections/); assert.match(html,/Package Management/); assert.match(html,/<table/);
});

test('Module 6 is one 20-chapter storage guide and keeps device-changing examples out of one-click actions', async () => {
  const {module6Guide,resolveModuleGuideLink}=await load('data/moduleGuides.ts');
  const {splitGuideSections}=await load('lib/guideSections.ts');
  const {ModuleGuideContent}=await load('components/learning/ModuleGuideContent.tsx');
  assert.deepEqual(mockCourses[0].modules[5].lessons.map(lesson=>lesson.id),['l_6_guide']);
  const chapters=splitGuideSections(module6Guide.content).sections;
  assert.equal(chapters.length,20);
  assert.equal(chapters[0].title,'1. Linux storage fundamentals');
  assert.match(chapters[19].title,/20\. Final capstone/);
  for(const old of ['l_6_1','l_6_2','l_6_3','l_6_4','l_6_5','l_6_6'])assert.equal(resolveModuleGuideLink(old),'l_6_guide');
  for(const term of ['lsblk','ext4','XFS','/etc/fstab','LVM','RAID','EBS','40 tasks','restoration'])assert.ok(module6Guide.content.includes(term),term);
  assert.doesNotMatch(module6Guide.content,/&#x20;|0\/40 tasks|RAID capacity calculator|Open next lab walkthrough|Select a question to reveal/);
  const bashBlocks=[...module6Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g)];
  for(const block of bashBlocks) {
    const syntax=spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'});
    assert.equal(syntax.status,0,`${block[1]}: ${syntax.stderr}`);
    assert.doesNotMatch(block[1],/\b(?:mkfs\.ext4|mkfs\.xfs|pvcreate|vgcreate|lvcreate|lvextend)\b/);
  }
  assert.match(module6Guide.content,/```text\nsudo mkfs\.ext4 \/dev\/nvme1n1p1/);
  assert.match(module6Guide.content,/```text\nUUID=11111111/);
  const html=renderToStaticMarkup(h(ModuleGuideContent,{content:module6Guide.content}));
  assert.match(html,/20 sections/);assert.match(html,/Disk &amp; Storage Management/);assert.match(html,/<table/);
});

test('Module 7 is one 21-chapter networking guide with labelled configurations and preserved remote-access context', async () => {
  const {module7Guide,resolveModuleGuideLink}=await load('data/moduleGuides.ts');
  const {splitGuideSections}=await load('lib/guideSections.ts');
  const {ModuleGuideContent}=await load('components/learning/ModuleGuideContent.tsx');
  assert.deepEqual(mockCourses[0].modules[6].lessons.map(lesson=>lesson.id),['l_7_guide']);
  const sections=splitGuideSections(module7Guide.content).sections;
  assert.equal(sections.length,21);
  assert.equal(sections[0].title,'1. Networking fundamentals');
  assert.match(sections[20].title,/21\. Final capstone/);
  for(let index=1;index<=7;index++) assert.equal(resolveModuleGuideLink(`l_7_${index}`),'l_7_guide');
  for(const term of ['Remote server safety','console access','Netplan','NetworkManager','DNS','tcpdump','security groups','45 tasks']) assert.ok(module7Guide.content.includes(term),term);
  assert.doesNotMatch(module7Guide.content,/&#x20;|0\/45 tasks|Interactive subnet calculator|Open next practical lab|Select a question to reveal/);
  assert.equal((module7Guide.content.match(/```yaml\n/g)||[]).length,2);
  for(const block of module7Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g)) {
    const syntax=spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'});
    assert.equal(syntax.status,0,`${block[1]}: ${syntax.stderr}`);
    assert.doesNotMatch(block[1],/sudo (?:ip addr (?:add|del)|ip route (?:add|del)|ip link set|ufw enable|ufw default|nmcli connection modify|netplan apply|iptables -A)/);
  }
  assert.match(module7Guide.content,/```text\nsudo netplan apply/);
  assert.match(module7Guide.content,/```text\nsudo ufw enable/);
  const html=renderToStaticMarkup(h(ModuleGuideContent,{content:module7Guide.content}));
  assert.match(html,/21 sections/);assert.match(html,/Network Management/);assert.match(html,/<table/);
});

test('roadmap links all 20 tracks in sequence and derives completion from course items', async () => {
  const {buildRoadmap,roadmapPhases}=await load('data/devopsRoadmap.ts');
  const steps=buildRoadmap(mockCourses,new Set());
  assert.equal(steps.length,20);
  assert.deepEqual(steps.map(s=>s.courseId),Array.from({length:20},(_,i)=>`c${i+1}`));
  assert.deepEqual(steps.map(s=>s.number),Array.from({length:20},(_,i)=>i+1));
  assert.equal(steps[0].focus,'Linux');assert.equal(steps[19].focus,'SRE Concepts');
  assert.deepEqual(roadmapPhases.map(p=>steps.filter(s=>s.phase===p.id).length),[5,3,5,4,3]);
  const completed=new Set(mockCourses[0].modules.flatMap(m=>m.lessons.map(l=>l.id)));
  const advanced=buildRoadmap(mockCourses,completed);
  assert.equal(advanced[0].progress.percentage,100);
  assert.equal(advanced.find(s=>s.progress.percentage<100).courseId,'c2');
  assert.ok(advanced.slice(1).every(s=>s.progress.percentage===0));
  assert.ok(buildRoadmap(mockCourses,new Set()).every(s=>s.progress.percentage===0));
  const {RoadmapPage}=await load('pages/RoadmapPage.tsx');
  const html=renderPage(RoadmapPage,'/roadmap');
  assert.equal((html.match(/aria-label="Topic \d+"/g)||[]).length,20);
  for(const step of steps)assert.ok(html.includes(`href="/courses/${step.courseId}"`));
  assert.match(html,/SRE Concepts/);assert.match(html,/Starter curriculum/);
});

test('Module 8 provides one 19-chapter guide with valid Python and labelled unit files', async () => {
  const {module8Guide,resolveModuleGuideLink}=await load('data/moduleGuides.ts');
  const {splitGuideSections}=await load('lib/guideSections.ts');
  assert.deepEqual(mockCourses[0].modules[7].lessons.map(l=>l.id),['l_8_guide']);
  assert.equal(splitGuideSections(module8Guide.content).sections.length,19);
  for(let i=1;i<=5;i++)assert.equal(resolveModuleGuideLink(`l_8_${i}`),'l_8_guide');
  assert.equal(resolveModuleGuideLink('l_10_1'),'l_10_1');
  assert.doesNotMatch(module8Guide.content,/&#x20;|0\/35 tasks|Select a question to reveal|import jsonimport/);
  assert.match(module8Guide.content,/```ini\n\[Unit\]/);
  assert.match(module8Guide.content,/--system --user-group/);
  const python=module8Guide.content.match(/```python\n([\s\S]*?)\n```/)[1];
  const syntax=spawnSync('python3',['-c','import ast,sys; ast.parse(sys.stdin.read())'],{input:python,encoding:'utf8'});
  assert.equal(syntax.status,0,syntax.stderr);
  for(const block of module8Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g)) {
    const syntax=spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'});
    assert.equal(syntax.status,0,syntax.stderr);
    assert.doesNotMatch(block[1],/^\[Unit\]|^Active:|^import /);
  }
});

test('daily plans persist by account and date, with safe handling of invalid stored data', async () => {
  const {readDailyPlan,writeDailyPlan}=await load('lib/dashboardInsights.ts');
  const date='2026-11-14';
  const items=[{id:'one',text:'Practise permissions',done:false}];
  writeDailyPlan('planner-a',date,items);
  assert.deepEqual(readDailyPlan('planner-a',date),items);
  assert.deepEqual(readDailyPlan('planner-b',date),[]);
  assert.deepEqual(readDailyPlan('planner-a','2026-11-15'),[]);
  writeDailyPlan('planner-a',date,[{...items[0],done:true}]);
  assert.equal(readDailyPlan('planner-a',date)[0].done,true);
  writeDailyPlan('planner-a',date,[]);
  assert.deepEqual(readDailyPlan('planner-a',date),[]);
  assert.throws(()=>writeDailyPlan('planner-a',date,[{id:'bad',text:' ',done:false}]),RangeError);
  memory.set(`oriviancampus_daily_plan_planner-a_${date}`,JSON.stringify([null,{id:'bad',text:'ok',done:'true'},...items,...items]));
  assert.deepEqual(readDailyPlan('planner-a',date),items);
});

test('activity insights include zero days and use today’s live time without double counting', async () => {
  const {buildStudyActivity}=await load('lib/dashboardInsights.ts');
  const {getLocalDateString}=await load('lib/userProgress.ts');
  const now=new Date(2026,10,14,12);
  const previous=new Date(now);previous.setDate(previous.getDate()-1);
  const history={[getLocalDateString(now)]:500,[getLocalDateString(previous)]:30,'2000-01-01':999};
  const week=buildStudyActivity(history,7,15,now);
  assert.equal(week.rows.length,7);assert.equal(week.total,45);assert.equal(week.active,2);
  assert.equal(week.average,6);assert.equal(week.peak,30);
  assert.equal(week.rows.at(-1).minutes,15);
  const month=buildStudyActivity(history,30,15,now);assert.equal(month.rows.length,30);assert.equal(month.total,45);
  const clean=buildStudyActivity({[getLocalDateString(previous)]:NaN},7,-2,now);
  assert.equal(clean.total,0);assert.equal(clean.peak,0);assert.equal(clean.active,0);
});

test('focused dashboard keeps essential actions and removes competing widgets', async () => {
  const {StudentHome}=await load('pages/StudentHome.tsx');
  const dashboard=renderPage(StudentHome,'/dashboard');
  for(const label of ['Your learning dashboard','Your starting point','Your next step','Today’s learning goal','Your learning rhythm','Needs your attention'])assert.ok(dashboard.includes(label),label);
  for(const label of ['Today’s plan','Learning milestones','Dashboard quick actions','Your DevOps journey','Study activity range'])assert.ok(!dashboard.includes(label),label);
  for(const url of ['/roadmap','/sandbox','/courses'])assert.ok(dashboard.includes(`href="${url}"`));
  assert.match(dashboard,/You’re all caught up/);
  assert.equal((dashboard.match(/<h1/g)||[]).length,1);
});

test('dashboard resumes the recent enrolled course and exposes overdue assignments', async () => {
  const {StudentHome}=await load('pages/StudentHome.tsx');
  const {enrollInCourse}=await load('lib/courseProgress.ts');
  const {mockAssignments}=await load('data/mockData.ts');
  enrollInCourse('guest','c7');
  memory.set('learnhub_last_course_guest','c7');
  const assignment={...mockAssignments[0],id:'dashboard-test',title:'Fix the failed pipeline',deadline:new Date(Date.now()-86400000).toISOString(),assignedTo:['guest']};
  mockAssignments.push(assignment);
  try {
    const page=renderPage(StudentHome,'/dashboard');
    assert.match(page,/Docker/);assert.match(page,/Continue learning/);
    assert.match(page,/Fix the failed pipeline/);assert.match(page,/Overdue/);
    assert.match(page,/href="\/assignments\/dashboard-test"/);
  } finally {
    mockAssignments.pop();memory.delete('learnhub_last_course_guest');memory.delete('orivian_course_enrolled_guest_c7');
  }
});

test('reader lifecycle never launches or expands the terminal', async () => {
  const {readerTerminalLayout}=await load('lib/learningWorkspace.ts');
  assert.deepEqual(readerTerminalLayout(true),{isReaderActive:true,isOpen:false,isMinimized:false,isFullPage:false});
  assert.deepEqual(readerTerminalLayout(false),{isReaderActive:false,isOpen:false,isMinimized:false,isFullPage:false});
});

test('reader keyboard preserves Backspace editing and terminal shell keys', async () => {
  const {readerKeyAction}=await load('lib/learningWorkspace.ts');
  assert.equal(readerKeyAction('Backspace',false,false),'prevent-navigation');
  assert.equal(readerKeyAction('Backspace',true,false),'ignore');
  assert.equal(readerKeyAction('Backspace',true,true),'ignore');
  assert.equal(readerKeyAction('Escape',false,true),'ignore');
  assert.equal(readerKeyAction('Escape',true,false),'ignore');
  assert.equal(readerKeyAction('Escape',false,false),'close-reader');
  assert.equal(readerKeyAction('Tab',false,false),'ignore');
});

test('login journey is a labelled preview with a direct, accessible sign-in form', async () => {
  const {LoginPage}=await load('pages/LoginPage.tsx');
  const html=renderPage(LoginPage,'/login');
  assert.match(html,/Preview your learning journey/);
  assert.equal((html.match(/class="login-map-stop/g)||[]).length,3);
  assert.match(html,/Path preview/);assert.match(html,/aria-pressed="true"/);
  assert.match(html,/aria-label="Sign in to your account"/);
  assert.match(html,/autoComplete="username"/);assert.match(html,/autoComplete="current-password"/);
  assert.equal((html.match(/<h1/g)||[]).length,1);
  assert.match(html,/href="\/signup"/);
  assert.doesNotMatch(html,/XP earned|Level unlocked|sarah@learnhub/);
});

test('login explains the shared batch code and keeps trainer approval explicit', async () => {
  const {LoginAccessNotice,loginAccessOptions,loginAccessMatchesUser}=await load('components/layout/LoginAccessNotice.tsx');
  assert.deepEqual(loginAccessOptions.map(option=>option.label),['Student','Trainer / Expert','Admin','Management']);
  assert.equal(loginAccessMatchesUser('student',{role:'student'}),true);
  assert.equal(loginAccessMatchesUser('trainer',{role:'student'}),false);
  assert.equal(loginAccessMatchesUser('admin',{role:'admin',managementRole:true}),false);
  assert.equal(loginAccessMatchesUser('management',{role:'admin',managementRole:true}),true);
  const student=renderToStaticMarkup(h(StaticRouter,null,h(LoginAccessNotice,{access:'student'})));
  assert.match(student,/batch code shared by your admin/);
  for(const access of ['trainer','admin']){
    const html=renderToStaticMarkup(h(StaticRouter,null,h(LoginAccessNotice,{access})));
    assert.match(html,access==='trainer'?/admin approves your teaching responsibilities/:/Admin credentials are provided directly by OrivianCampus/);
    assert.match(html,/Already received your credentials/);
    assert.match(html,/mailto:oriviancampus@gmail.com\?subject=/);
    assert.ok(html.includes(encodeURIComponent(`OrivianCampus ${access==='trainer'?'Trainer / Expert':'Admin'} access request`)));
    assert.match(html,/href="\/signup"/);
  }
  const management=renderToStaticMarkup(h(StaticRouter,null,h(LoginAccessNotice,{access:'management'})));
  assert.match(management,/Management access is provisioned/);
  assert.doesNotMatch(management,/href="\/signup"/);
  const {LoginPage}=await load('pages/LoginPage.tsx');
  const login=renderPage(LoginPage,'/login');
  assert.match(login,/Choose your account type/);
  assert.match(login,/aria-pressed="true">Student/);
  assert.match(login,/Management/);
});

test('signed-out screen offers a safe return for every workspace', async () => {
  const {SignedOutPage}=await load('pages/SignedOutPage.tsx');
  const html=renderPage(SignedOutPage,'/signed-out');
  for(const access of ['Student','Trainer / Expert','Admin','Management']) assert.match(html,new RegExp(access));
  assert.match(html,/You’re signed out/);
  assert.doesNotMatch(html,/password|token|credential/i);
});

test('signup supports students and trainer applicants before the shared batch-code step', async () => {
  const {SignupPage}=await load('pages/SignupPage.tsx');
  const signup=renderPage(SignupPage,'/signup');
  assert.match(signup,/id="signup-referral"/);
  assert.doesNotMatch(signup,/id="signup-referral"[^>]*required/);
  assert.match(signup,/matching email/);assert.match(signup,/name="signup-kind" value="trainer"/);
  assert.match(signup,/On the next screen, enter the batch code/);assert.match(signup,/Trainer access starts only after admin approval/);
  assert.match(signup,/Admin accounts are provisioned by OrivianCampus/);
  assert.doesNotMatch(signup,/<select[^>]*role/);
  const {TeamPage}=await load('pages/TeamPage.tsx');
  const team=renderPage(TeamPage,'/team');
  assert.match(team,/Team access is restricted/);
  assert.doesNotMatch(team,/Generate referral code/);
});

test('V3 preserves a legacy browser progress snapshot before initial server hydration', async () => {
  const {fetchUserProgressFromBackend}=await load('lib/userProgress.ts');
  const originalFetch=globalThis.fetch,originalWindow=globalThis.window;
  const oldToken=memory.get('learnhub_token');
  memory.set('learnhub_token','test-token');
  memory.set('orivian_completed_lessons_v3-legacy',JSON.stringify(['l_1_guide']));
  const calls=[];
  let stored=null;
  globalThis.window={location:{origin:'http://test.invalid'}};
  globalThis.fetch=async(url,options={})=>{
    calls.push({url,options});
    if(options.method==='POST'){stored=JSON.parse(options.body);return new Response(JSON.stringify({status:'success'}),{status:200});}
    return new Response(JSON.stringify(stored?{...stored,userId:'v3-legacy',initialized:true}:{userId:'v3-legacy',initialized:false,completedLessons:[]}),{status:200});
  };
  try{
    const result=await fetchUserProgressFromBackend('v3-legacy');
    assert.deepEqual(result.completedLessons,['l_1_guide']);
    assert.deepEqual(stored.completedLessons,['l_1_guide']);
    assert.equal(calls.length,3);
    assert.equal(calls[1].options.headers.get('Authorization'),'Bearer test-token');
  }finally{
    globalThis.fetch=originalFetch;globalThis.window=originalWindow;
    if(oldToken)memory.set('learnhub_token',oldToken);else memory.delete('learnhub_token');
  }
});

test('management portal has separate sign-in, organization-centered navigation and no public owner signup', async () => {
  const {ManagementLogin}=await load('pages/management/ManagementLogin.tsx');
  const login=renderPage(ManagementLogin,'/management/login');
  assert.match(login,/Management sign in/);assert.match(login,/Authenticator verification follows/);
  assert.match(login,/autoComplete="current-password"/);
  assert.doesNotMatch(login,/href="\/signup"/);
  const {ManagementPortal,managementNavigation}=await load('pages/management/ManagementPortal.tsx');
  const portal=renderPage(ManagementPortal,'/management');
  assert.doesNotMatch(portal,/Create organization/);
  const paths=managementNavigation.flatMap(group=>group.items.map(item=>item.path));
  for(const route of ['organizations','admins','plans','subscriptions','invoices','payments','usage','audit','team','permissions'])assert.ok(paths.includes(route));
});

test('organization directory uses specified customer columns, stable links and exact currency formatting', async () => {
  const {OrganizationTable}=await load('pages/management/Organizations.tsx');
  const {money,decimalMinor}=await load('pages/management/shared.tsx');
  const org={id:'org-test',name:'Example Academy',primaryAdmin:{name:'Admin',email:'admin@example.test'},subscription:{plan:{name:'Professional',version:1},status:'active',periodEnd:'2026-12-01T00:00:00Z'},access:'enabled',balances:{INR:125050,USD:2000},usage:{student:{used:5,limit:20}}};
  const html=renderToStaticMarkup(h(StaticRouter,null,h(OrganizationTable,{organizations:[org]})));
  for(const label of ['Organization','Primary admin','Plan','Subscription','Access','Outstanding balance','Student usage','Next billing'])assert.match(html,new RegExp(label));
  assert.match(html,/href="\/management\/organizations\/org-test"/);
  assert.ok(html.includes(money(125050,'INR')));assert.ok(html.includes(money(2000,'USD')));
  assert.equal(decimalMinor('1250.50'),125050);assert.equal(decimalMinor('0.10'),10);
  assert.throws(()=>decimalMinor('1.001'));assert.throws(()=>decimalMinor('-1'));
});

test('authenticator enrollment renders a local scannable SVG and a manual-key fallback', async () => {
  const {AuthenticatorSetup}=await load('pages/management/AuthenticatorSetup.tsx');
  const setup={secret:'JBSWY3DPEHPK3PXP',uri:'otpauth://totp/OrivianCampus:test%40example.test?secret=JBSWY3DPEHPK3PXP&issuer=OrivianCampus&digits=6&period=30'};
  const html=renderToStaticMarkup(h(AuthenticatorSetup,{setup,email:'test@example.test'}));
  assert.match(html,/aria-label="Authenticator setup QR code"/);
  assert.match(html,/<svg[^>]*width="240"/);
  assert.match(html,/<path[^>]+d="M/);
  assert.match(html,/<details/);assert.match(html,/setup key manually/);
  assert.ok(html.includes(setup.secret));assert.match(html,/six-digit code below/);
  assert.doesNotMatch(html,/<img|https?:\/\//);
  const other=renderToStaticMarkup(h(AuthenticatorSetup,{setup:{...setup,uri:setup.uri.replace('JBSWY3DPEHPK3PXP','KRUGS4ZANFZSAYJA')},email:'test@example.test'}));
  assert.notEqual(other,html);
});

test('admin portal navigation follows organization learning operations without management privileges', async () => {
  const {AdminPortal,adminNavigation}=await load('pages/admin/AdminPortal.tsx');
  const html=renderPage(AdminPortal,'/admin');
  assert.doesNotMatch(html,/Create draft batch|Invite trainer|Mark invoice paid/);
  const paths=adminNavigation.flatMap(group=>group.items.map(item=>item.path));
  for(const path of ['dashboard','people/trainers','people/students','batches','courses','reports','usage','billing','activity'])assert.ok(paths.includes(path),path);
  assert.ok(!paths.includes('management'));
  const {batchCompletion}=await load('pages/admin/shared.tsx');
  const snapshot={modules:[{lessons:[{id:'one'},{id:'two'}]}]};
  assert.deepEqual(batchCompletion(snapshot,['one','foreign-lesson']),{done:1,total:2,percentage:50});
  assert.deepEqual(batchCompletion({modules:[]},['one']),{done:0,total:0,percentage:0});
});

test('Module 1 divides every chapter into short steps without losing supplied content', async () => {
  const {module1Guide}=await load('data/moduleGuides.ts');
  const {splitModule1Parts,getModule1Position,saveModule1Position}=await load('lib/module1Parts.ts');
  const split=splitModule1Parts(module1Guide.content);
  assert.equal(split.parts.length,16);assert.equal(split.parts[0].steps.length,5);
  assert.equal(split.parts[7].steps.length,6);
  assert.equal(split.parts[0].steps[0].number,'1.1');
  assert.equal(split.parts[0].steps[0].title,'What is a Linux user?');
  assert.equal(split.parts[0].steps[1].number,'1.2');
  assert.equal(split.parts[15].steps[0].number,'16.1');
  assert.ok(split.parts.every((part,index)=>part.steps.every((step,subIndex)=>step.number===`${index+1}.${subIndex+1}`)));
  assert.equal(split.introduction+'\n'+split.parts.map(part=>part.steps.map(step=>step.content).join('\n')).join('\n'),module1Guide.content);
  const normalize=value=>value.replace(/\s+/g,' ').trim();
  assert.equal(normalize(split.introduction+'\n'+split.parts.map(part=>part.steps.map(step=>step.content).join('\n')).join('\n')),normalize(module1Guide.content));
  assert.ok(split.parts.every(part=>part.steps.every(step=>step.minutes>=1&&step.content.length>0)));
  saveModule1Position('reading-a',split.parts[3].id,2);
  assert.deepEqual(getModule1Position('reading-a',split.parts),{part:3,step:2});
  assert.deepEqual(getModule1Position('reading-b',split.parts),{part:0,step:0});
  saveModule1Position('reading-a','unknown',100);
  assert.deepEqual(getModule1Position('reading-a',split.parts),{part:0,step:0});
});

test('Module 1 reader displays a single step and retains the rest behind part navigation', async () => {
  const {module1Guide}=await load('data/moduleGuides.ts');
  const {Module1PartReader}=await load('components/learning/Module1PartReader.tsx');
  const html=renderToStaticMarkup(h(Module1PartReader,{content:module1Guide.content,userId:'new-part-reader',checkedParts:[],guideComplete:false,onCheckParts:()=>true,onComplete:()=>{}}));
  assert.match(html,/Part 1 of 16/);assert.match(html,/Subpart 1.1/);
  assert.match(html,/What is a Linux user/);assert.match(html,/Next subpart/);
  assert.doesNotMatch(html,/sudo useradd -m/);
  assert.equal((html.match(/m1-current-step/g)||[]).length,1);
  assert.match(html,/aria-label="Module 1 parts"/);
  assert.match(html,/aria-label="Subparts in this part"/);

  assert.match(html,/What is a Linux group/);
  assert.match(html,/Configure password aging/);
  assert.match(html,/Reading now/);
  assert.doesNotMatch(html,/m1-step-pills/);
});

test('part checkpoints are stored per account and do not mark academic lessons complete', async () => {
  const {getGuideCheckpoints,saveGuideCheckpoints,getUserCompletedLessons}=await load('lib/userProgress.ts');
  saveGuideCheckpoints('checkpoint-a','l_1_guide',['m1-part-1','m1-part-1','m1-part-2']);
  assert.deepEqual(getGuideCheckpoints('checkpoint-a'),{'l_1_guide':['m1-part-1','m1-part-2']});
  assert.deepEqual(getGuideCheckpoints('checkpoint-b'),{});
  assert.equal(getUserCompletedLessons('checkpoint-a').has('l_1_guide'),false);
});

test('Module 1 curriculum card offers a collapsed dropdown with every named subpart', async () => {
  const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
  const {module1Guide,module8Guide}=await load('data/moduleGuides.ts');
  const {splitModule1Parts}=await load('lib/module1Parts.ts');
  const parts=splitModule1Parts(module1Guide.content).parts;
  const html=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[0],guide:module1Guide,completed:false,onRead:()=>{}}));
  assert.match(html,/aria-expanded="false"/);
  assert.match(html,/<section[^>]+hidden=""[^>]+class="module-subparts-dropdown"/);
  assert.match(html,/Module 1 contents/);
  assert.match(html,/What is a Linux user/);
  assert.match(html,/Production readiness checklist/);
  assert.equal((html.match(/class="module-part-select"/g)||[]).length,parts.length);
  assert.equal((html.match(/class="module-part-detail"/g)||[]).length,parts.length);
  assert.match(html,/aria-label="Start Module 1"/);
  assert.doesNotMatch(html,/sudo useradd -m/);
  const other=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[1],guide:{...module8Guide,id:'nonsegmented-guide'},completed:false,onRead:()=>{}}));
  assert.doesNotMatch(other,/module-subparts-dropdown/);
});


test('Module 2 preserves all content and opens named subparts using isolated reading positions', async () => {
  const {module2Guide}=await load('data/moduleGuides.ts');
  const {splitModule1Parts,getModule1Position,saveModule1Position}=await load('lib/module1Parts.ts');
  const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
  const {Module1PartReader}=await load('components/learning/Module1PartReader.tsx');
  const split=splitModule1Parts(module2Guide.content,2);
  assert.equal(split.parts.length,17);
  assert.equal(split.introduction+'\n'+split.parts.map(part=>part.steps.map(step=>step.content).join('\n')).join('\n'),module2Guide.content);
  assert.equal(split.parts[0].id,'m2-part-1');
  assert.equal(split.parts[0].steps[0].title,'What is a filesystem?');
  saveModule1Position('module2-position',split.parts[4].id,1,2);
  assert.deepEqual(getModule1Position('module2-position',split.parts,2),{part:4,step:1});
  assert.deepEqual(getModule1Position('module2-position',split.parts,1),{part:0,step:0});
  const card=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[1],guide:module2Guide,completed:false,onRead:()=>{}}));
  assert.match(card,/Module 2 contents/);
  assert.match(card,/What is an inode/);
  assert.equal((card.match(/class="module-part-select"/g)||[]).length,17);
  const reader=renderToStaticMarkup(h(Module1PartReader,{moduleNumber:2,content:module2Guide.content,userId:'module2-position',checkedParts:[],guideComplete:false,onCheckParts:()=>true,onComplete:()=>{}}));
  assert.match(reader,/Part 5 of 17/);
  assert.match(reader,/Subpart 5.2/);
  assert.match(reader,/Copy directories/);
  assert.doesNotMatch(reader,/Module 1/);
});


test('Module 3 dropdown and reader preserve the full guide with separate saved subparts', async () => {
  const {module3Guide}=await load('data/moduleGuides.ts');
  const {splitModule1Parts,getModule1Position,saveModule1Position}=await load('lib/module1Parts.ts');
  const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
  const {Module1PartReader}=await load('components/learning/Module1PartReader.tsx');
  const split=splitModule1Parts(module3Guide.content,3);
  assert.equal(split.parts.length,15);
  assert.equal(split.introduction+'\n'+split.parts.map(part=>part.steps.map(step=>step.content).join('\n')).join('\n'),module3Guide.content);
  assert.equal(split.parts[0].id,'m3-part-1');
  assert.equal(split.parts[2].steps[1].number,'3.2');
  saveModule1Position('module3-position',split.parts[2].id,1,3);
  assert.deepEqual(getModule1Position('module3-position',split.parts,3),{part:2,step:1});
  assert.deepEqual(getModule1Position('module3-position',split.parts,2),{part:0,step:0});
  const card=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[2],guide:module3Guide,completed:false,onRead:()=>{}}));
  assert.match(card,/Module 3 contents/);
  assert.match(card,/Symbolic mode/);
  assert.equal((card.match(/class="module-part-select"/g)||[]).length,15);
  const reader=renderToStaticMarkup(h(Module1PartReader,{moduleNumber:3,content:module3Guide.content,userId:'module3-position',checkedParts:[],guideComplete:false,onCheckParts:()=>true,onComplete:()=>{}}));
  assert.match(reader,/Part 3 of 15/);
  assert.match(reader,/Subpart 3.2/);
  assert.match(reader,/Symbolic mode/);
  assert.doesNotMatch(reader,/Module 1|Module 2/);
});


test('subpart progress migrates legacy completion and supports independent undo without completing siblings', async () => {
  const {module1Guide}=await load('data/moduleGuides.ts');
  const {splitModule1Parts,subpartId,subpartProgress}=await load('lib/module1Parts.ts');
  const parts=splitModule1Parts(module1Guide.content).parts;
  const first=subpartId(parts[0],0);
  const partial=subpartProgress(parts,[first]);
  assert.equal(partial.done,1);assert.ok(partial.total>16);
  assert.equal(partial.checked.has(subpartId(parts[0],1)),false);
  const migrated=subpartProgress(parts,[parts[0].id]);
  assert.equal(migrated.done,parts[0].steps.length);
  migrated.checked.delete(first);
  assert.equal(subpartProgress(parts,[...migrated.checked]).done,parts[0].steps.length-1);
  const complete=subpartProgress(parts,[],true);
  assert.equal(complete.percent,100);assert.equal(complete.done,complete.total);
  assert.equal(subpartProgress(parts,['foreign-id']).done,0);
});

test('module area shows every subpart checkbox and accurate progress beneath its toggle heading', async () => {
 const {module1Guide}=await load('data/moduleGuides.ts');
 const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
 const {splitModule1Parts,subpartId,subpartProgress}=await load('lib/module1Parts.ts');
 const parts=splitModule1Parts(module1Guide.content).parts;
 const ids=[subpartId(parts[0],0),subpartId(parts[1],1)];
 const progress=subpartProgress(parts,ids);
 const html=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[0],guide:module1Guide,completed:false,checkedSubparts:ids,onRead:()=>{},onCheckSubparts:()=>{}}));
 assert.match(html,/aria-expanded="false"/);
 assert.match(html.replace(/<[^>]+>/g,''),new RegExp(`2 of ${progress.total} completed`));
 assert.equal((html.match(/type="checkbox"/g)||[]).length,progress.total);
 assert.equal((html.match(/checked=""/g)||[]).length,2);
 assert.match(html,/Complete subpart 1.1: What is a Linux user/);
});


test('compact module card separates expansion from reading and removes duplicate progress text', async () => {
 const {module1Guide}=await load('data/moduleGuides.ts');
 const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
 const {splitModule1Parts,subpartId}=await load('lib/module1Parts.ts');
 const parts=splitModule1Parts(module1Guide.content).parts;
 const html=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[0],guide:module1Guide,completed:false,checkedSubparts:[subpartId(parts[0],0)],onRead:()=>{}}));
 assert.match(html,/class="module-header-toggle" aria-expanded="false"/);
 assert.match(html,/aria-label="Continue Module 1"/);
 assert.match(html,/aria-label="Search Module 1 subparts"/);
 assert.match(html,/aria-pressed="true">All/);
 assert.match(html,/aria-pressed="false">To do/);
 assert.equal((html.match(/<details/g)||[]).length,0);
 assert.match(html,/aria-controls="[^"]+-m1-part-1"/);
 assert.match(html,/<section[^>]+hidden=""[^>]+class="module-part-detail"/);
 assert.doesNotMatch(html,/16 manageable parts|Parts &amp; named subparts|Ready to read/);
 assert.equal((html.match(/of 60 completed/g)||[]).length,1);
});


test('part browser separates navigation from the selected subparts', async () => {
 const {module1Guide}=await load('data/moduleGuides.ts');
 const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
 const html=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[0],guide:module1Guide,completed:false,onRead:()=>{}}));
 const grid=html.slice(html.indexOf('<ol class="module-subparts-groups">'),html.indexOf('<section',html.indexOf('<ol class="module-subparts-groups">')));
 assert.equal((grid.match(/class="module-part-select"/g)||[]).length,16);
 assert.doesNotMatch(grid,/type="checkbox"|module-subparts-links|<details/);
 assert.equal((html.match(/class="module-part-detail"/g)||[]).length,16);
 assert.match(html,/class="module-browser-navigation"/);
 assert.match(html,/class="module-browser-panels"/);
 assert.match(html,/aria-label="Choose a part in Module 1"/);
 assert.equal((html.match(/aria-pressed="true" aria-controls/g)||[]).length,1);
 assert.doesNotMatch(html,/Close subparts/);
 assert.match(html,/aria-label="Part 1 subparts"/);
});


test('module progress distinguishes new, partial and completed states with an accurate next step', async () => {
 const {module1Guide}=await load('data/moduleGuides.ts');
 const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
 const {splitModule1Parts,subpartId}=await load('lib/module1Parts.ts');
 const parts=splitModule1Parts(module1Guide.content).parts;
 const render=(ids=[],completed=false)=>renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[0],guide:module1Guide,completed,checkedSubparts:ids,onRead:()=>{}}));
 const summary=html=>html.slice(html.indexOf('<section class="module-completion-summary'),html.indexOf('<section id='));
 const fresh=summary(render());
 assert.match(fresh,/is-new/);assert.match(fresh,/Ready to start/);assert.match(fresh,/aria-valuenow="0"/);assert.match(fresh,/Subpart 1.1/);
 const partial=summary(render(parts[0].steps.map((_,i)=>subpartId(parts[0],i))));
 assert.match(partial,/is-active/);assert.match(partial,/In progress/);assert.match(partial,/1 of 16 parts finished/);assert.match(partial,/55 subparts remaining/);assert.match(partial,/Subpart 2.1/);assert.match(partial,/aria-valuenow="8"/);
 const complete=summary(render([],true));
 assert.match(complete,/is-complete/);assert.match(complete,/aria-valuenow="100"/);assert.match(complete,/All subparts completed/);assert.doesNotMatch(complete,/Your next step/);
});


for(const number of [4,5])test(`Module ${number} provides the shared part browser, complete content and independent progress`,async()=>{
 const guides=await load('data/moduleGuides.ts');
 const guide=guides[`module${number}Guide`];
 const {splitModule1Parts,subpartId,subpartProgress,saveModule1Position,getModule1Position}=await load('lib/module1Parts.ts');
 const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
 const {Module1PartReader}=await load('components/learning/Module1PartReader.tsx');
 const split=splitModule1Parts(guide.content,number);
 assert.equal(split.parts.length,20);
 assert.equal(split.introduction+'\n'+split.parts.map(part=>part.steps.map(step=>step.content).join('\n')).join('\n'),guide.content);
 assert.equal(split.parts[0].id,`m${number}-part-1`);
 const ids=[subpartId(split.parts[0],0)];
 const progress=subpartProgress(split.parts,ids);
 assert.equal(progress.done,1);assert.ok(progress.total>20&&progress.total<=200);
 saveModule1Position('modules-4-5',split.parts[2].id,0,number);
 assert.deepEqual(getModule1Position('modules-4-5',split.parts,number),{part:2,step:0});
 assert.deepEqual(getModule1Position('another-student',split.parts,number),{part:0,step:0});
 const card=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[number-1],guide,checkedSubparts:ids,completed:false,onRead:()=>{},onCheckSubparts:()=>{}}));
 assert.match(card,new RegExp(`Module ${number} contents`));
 assert.match(card,/module-browser-navigation/);
 assert.equal((card.match(/class="module-part-select"/g)||[]).length,20);
 assert.equal((card.match(/type="checkbox"/g)||[]).length,progress.total);
 assert.equal((card.match(/checked=""/g)||[]).length,1);
 const reader=renderToStaticMarkup(h(Module1PartReader,{moduleNumber:number,content:guide.content,userId:'modules-4-5',checkedParts:ids,guideComplete:false,onCheckParts:()=>true,onComplete:()=>{}}));
 assert.match(reader,/Part 3 of 20/);
 assert.match(reader,/Subpart 3.1/);
 assert.match(reader,new RegExp(`Module ${number} reading progress`));
 assert.equal((reader.match(/m1-current-step/g)||[]).length,1);
});

for(const number of [6,7,8])test(`Module ${number} provides the shared part browser, complete content and independent progress`,async()=>{
 const guides=await load('data/moduleGuides.ts');
 const guide=guides[`module${number}Guide`];
 const {splitModule1Parts,subpartId,subpartProgress,saveModule1Position,getModule1Position}=await load('lib/module1Parts.ts');
 const {ModuleGuideCard}=await load('components/learning/ModuleGuideCard.tsx');
 const {Module1PartReader}=await load('components/learning/Module1PartReader.tsx');
 const split=splitModule1Parts(guide.content,number);
 const partCount=number===6?20:number===7?21:19;
 assert.equal(split.parts.length,partCount);
 assert.equal(split.introduction+'\n'+split.parts.map(part=>part.steps.map(step=>step.content).join('\n')).join('\n'),guide.content);
 assert.equal(split.parts[0].id,`m${number}-part-1`);
 const ids=[subpartId(split.parts[0],0)];
 const progress=subpartProgress(split.parts,ids);
 assert.equal(progress.done,1);assert.ok(progress.total>20&&progress.total<=200);
 saveModule1Position('modules-4-5',split.parts[2].id,0,number);
 assert.deepEqual(getModule1Position('modules-4-5',split.parts,number),{part:2,step:0});
 assert.deepEqual(getModule1Position('another-student',split.parts,number),{part:0,step:0});
 const card=renderToStaticMarkup(h(ModuleGuideCard,{module:mockCourses[0].modules[number-1],guide,checkedSubparts:ids,completed:false,onRead:()=>{},onCheckSubparts:()=>{}}));
 assert.match(card,new RegExp(`Module ${number} contents`));
 assert.match(card,/module-browser-navigation/);
 assert.equal((card.match(/class="module-part-select"/g)||[]).length,partCount);
 assert.equal((card.match(/type="checkbox"/g)||[]).length,progress.total);
 assert.equal((card.match(/checked=""/g)||[]).length,1);
 const reader=renderToStaticMarkup(h(Module1PartReader,{moduleNumber:number,content:guide.content,userId:'modules-4-5',checkedParts:ids,guideComplete:false,onCheckParts:()=>true,onComplete:()=>{}}));
 assert.match(reader,new RegExp(`Part 3 of ${partCount}`));
 assert.match(reader,/Subpart 3.1/);
 assert.match(reader,new RegExp(`Module ${number} reading progress`));
 assert.equal((reader.match(/m1-current-step/g)||[]).length,1);
});

test('trainer portal navigation is teaching-scoped and cannot operate admin billing or enrollment',async()=>{
 const {trainerNavigation,TrainerPortal}=await load('pages/trainer/TrainerPortal.tsx');
 const paths=trainerNavigation.map(item=>item.path);
 for(const path of ['dashboard','batches','students','courses','sessions','reviews','reports','support'])assert.ok(paths.includes(path),path);
 assert.equal(paths.includes('billing'),false);assert.equal(paths.includes('people/admins'),false);
 const html=renderPage(TrainerPortal,'/trainer/dashboard');
 assert.doesNotMatch(html,/Create organization|Change plan|Trainer revenues|Mark invoice paid/);
});

test('trainer dashboard and batch detail distinguish loading from an empty teaching day',async()=>{
 const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const {TrainerDashboard,TrainerBatch}=await load('pages/trainer/TrainerPages.tsx');
 const scope={id:'scoped-org',name:'Teaching institute',timezone:'Asia/Kolkata'};
 const render=Page=>renderToStaticMarkup(h(StaticRouter,{location:'/trainer/batches/example'},h(AuthProvider,null,h(TrainerScope.Provider,{value:scope},h(Page)))));
 const dashboard=render(TrainerDashboard);
 assert.match(dashboard,/Loading teaching records/);
 assert.match(dashboard,/Asia\/Kolkata/);
 assert.doesNotMatch(dashboard,/No sessions scheduled today|Your review queue is clear/);
 assert.match(render(TrainerBatch),/Loading teaching records/);
});

test('trainer session links reject unsafe schemes and completion keeps the pinned denominator',async()=>{
 const {safeMeeting,requiredCompletion}=await load('pages/trainer/shared.tsx');
 assert.equal(safeMeeting('javascript:alert(1)'),null);
 assert.equal(safeMeeting('Room 201'),null);
 assert.equal(safeMeeting('http://example.test'),null);
 assert.equal(safeMeeting('https://meet.example.test/session'),'https://meet.example.test/session');
 assert.equal(requiredCompletion({done:2,total:8}),25);
 assert.equal(requiredCompletion({done:0,total:0}),0);
});

test('trainer errors show a retry control and read-only forms do not offer save',async()=>{
 const {LoadState,TrainerForm}=await load('pages/trainer/shared.tsx');
 const error=renderToStaticMarkup(h(LoadState,{state:{loading:false,error:'Assigned batch not found.',data:null,refresh:()=>{}}}));
 assert.match(error,/role="alert"/);assert.match(error,/Retry/);
 const form=renderToStaticMarkup(h(TrainerForm,{title:'Historical attendance',readOnly:true,onClose:()=>{},onSave:async()=>{}},h('p',null,'Read-only session')));
 assert.match(form,/Close/);assert.doesNotMatch(form,/>Save</);
});

test('assessment draft validation prevents invalid dates, duplicate rubric criteria and fractional scores',async()=>{
 const {assessmentPayload,localDateTime}=await load('pages/trainer/workflow.ts');
 const values={title:'Service diagnosis',objective:'Diagnose a stopped service',instructions:'Submit the commands and explain the observed behavior.',kind:'written',opens_at:'2026-12-01T10:00',due_at:'2026-12-02T10:00',attempt_limit:'2',passing_score:'70',rubric:'Diagnosis | 70\nEvidence | 30',late_policy:'reject',status:'draft',reason:'Improve lesson evaluation'};
 const form=extra=>{const f=new FormData();Object.entries({...values,...extra}).forEach(([key,value])=>f.set(key,value));return f;};
 const result=assessmentPayload(form({}),'stable-save-key');
 assert.equal(result.request_key,'stable-save-key');assert.equal(result.rubric[0].max_score,70);
 assert.throws(()=>assessmentPayload(form({due_at:'2026-11-01T10:00'}),'key'),/deadline later/);
 assert.throws(()=>assessmentPayload(form({rubric:'Evidence | 50\nevidence | 50'}),'key'),/distinct rubric/);
 assert.throws(()=>assessmentPayload(form({attempt_limit:'1.5'}),'key'),/1–10 attempts/);
 assert.throws(()=>assessmentPayload(form({rubric:'Diagnosis | 70.5\nEvidence | 29.5'}),'key'),/whole points/);
 assert.equal(localDateTime('').length,0);
 assert.equal(localDateTime('2026-12-01T10:00:00Z').length,16);
});

test('trainer directories show learner records rather than unrelated batch shortcuts',async()=>{
 const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const {TrainerDirectoryRecords}=await load('pages/trainer/TrainerDirectory.tsx');
 const data={attendanceThreshold:75,students:[{id:'student-a',name:'Learner A',email:'learner@example.test',batchId:'batch-a',batchName:'Weekend Linux',timezone:'Asia/Kolkata',enrollmentStatus:'enrolled',progress:{done:2,total:8},attendance:{percentage:null,recorded:0,missing:2},lastActivity:null,needsFollowup:false}],sessions:[],courses:[],reviews:[],followups:[]};
 const html=renderToStaticMarkup(h(StaticRouter,{location:'/trainer/students'},h(TrainerScope.Provider,{value:{id:'org-a',name:'Institute',timezone:'Asia/Kolkata'}},h(TrainerDirectoryRecords,{kind:'students',data}))));
 assert.match(html,/Learner A/);assert.match(html,/Weekend Linux/);assert.match(html,/Not enough recorded data/);assert.match(html,/2 not recorded/);
 assert.match(html,/student=student-a/);assert.doesNotMatch(html,/Create batch|Invite admin/);
});

test('assessment draft editor restores saved fields and exposes a deliberate review step',async()=>{
 const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const {AssessmentForm}=await load('pages/trainer/TrainerPages.tsx');
 const a={id:'assessment-a',revision:3,title:'Saved diagnosis',objective:'Find the service fault',instructions:'Explain the logs and the fix you verified.',kind:'written',opensAt:'2026-12-01T10:00:00Z',dueAt:'2026-12-02T10:00:00Z',attemptLimit:2,latePolicy:'reject',passingScore:70,rubric:[{name:'Diagnosis',max_score:100}]};
 const html=renderToStaticMarkup(h(TrainerScope.Provider,{value:{id:'org-a',name:'Institute',timezone:'Asia/Kolkata'}},h(AssessmentForm,{batch:{id:'batch-a',name:'Linux',timezone:'Asia/Kolkata',students:[]},assessment:a,close:()=>{},saved:()=>{}})));
 assert.match(html,/Edit assessment draft/);assert.match(html,/Saved diagnosis/);assert.match(html,/Find the service fault/);assert.match(html,/Diagnosis \| 100/);assert.match(html,/Review changes/);
 assert.doesNotMatch(html,/Publish after confirmation/);
});

test('trainer assigned curriculum includes all 20 learning tracks and direct lesson access',async()=>{
 const {TrainerCurriculumCatalog}=await load('pages/trainer/TrainerCurriculum.tsx');
 const courses=mockCourses.map(c=>({...c,moduleCount:c.modules.length,lessonCount:c.modules.reduce((sum,m)=>sum+m.lessons.length,0),assignedBatches:[]}));
 const html=renderToStaticMarkup(h(StaticRouter,{location:'/trainer/courses'},h(TrainerCurriculumCatalog,{data:{courses,totals:{courses:20,modules:courses.reduce((sum,c)=>sum+c.moduleCount,0),lessons:courses.reduce((sum,c)=>sum+c.lessonCount,0)}}})));
 assert.match(html,/All 20 learning tracks available/);
 for(const c of courses){assert.ok(html.includes(`href="/trainer/library/${c.id}"`),c.title);for(const m of c.modules)for(const l of m.lessons)assert.ok(html.includes(`href="/trainer/library/${c.id}?lesson=${l.id}"`),l.id);}
 assert.equal((html.match(/class="tp-curriculum-track"/g)||[]).length,20);
 assert.match(html,/Browse modules &amp; lessons/);
 assert.doesNotMatch(html,/No batches assigned yet/);
});

test('batch course picker offers independent checkboxes and select-all for the complete curriculum',async()=>{
 const {BatchCoursePicker}=await load('pages/admin/BatchCoursePicker.tsx');
 const html=renderToStaticMarkup(h(BatchCoursePicker,{courses:mockCourses,selected:['c1','c2'],onChange:()=>{}}));
 assert.equal((html.match(/type="checkbox"/g)||[]).length,20);
 assert.equal((html.match(/checked=""/g)||[]).length,2);
 assert.match(html,/2 of 20 DevOps tracks selected/);
 assert.match(html,/Select all 20/);
 assert.match(html,/Find DevOps tracks/);
 assert.match(html,/Five courses. Tracks inside each./);
 assert.doesNotMatch(html,/name="course_id"/);
});

test('V4 student workspace uses real assigned curriculum, instructor and enrollment progress',async()=>{
 const {StudentWorkspaceContent}=await load('pages/student/StudentWorkspace.tsx');
 const networking=mockCourses.find(c=>c.id==='c2');
 const data={batches:[{id:'batch-v4',name:'Network Foundations',organizationName:'Institute',trainerName:'Assigned Trainer',courses:[{title:'Networking'}],progress:{done:1,total:12}}],history:[],courses:[{...networking,batches:[{id:'batch-v4',name:'Network Foundations'}]}],sessions:[],assessments:[],announcements:[],study:{completedLessons:[networking.modules[0].lessons[0].id]}};
 const Page=()=>h(StudentWorkspaceContent,{data});const html=renderPage(Page,'/dashboard');
 assert.match(html,/Networking/);assert.match(html,/Assigned Trainer/);assert.match(html,/1\/12 required lessons/);
 assert.match(html,new RegExp(`/courses/c2\\?lesson=${networking.modules[0].lessons[1].id}`));
 assert.doesNotMatch(html,/Begin with Linux|95\/100|Fake feedback/);
});

test('V4 progress sync retains failed writes, retries them and hydrates intentional empty values',async()=>{
 const {pushProgressToBackend,flushPendingProgress,hasPendingProgress,fetchUserProgressFromBackend,getUserCompletedLessons}=await load('lib/userProgress.ts');
 const originalFetch=globalThis.fetch,originalWindow=globalThis.window;const uid='v4-sync-test';let fail=true;let writes=[];
 globalThis.window={location:{origin:'http://test.invalid'},dispatchEvent:()=>{}};
 globalThis.fetch=async(url,options={})=>{
  if(options.method==='POST'){if(fail)return new Response(JSON.stringify({detail:'Temporarily unavailable'}),{status:503});writes.push(JSON.parse(options.body));return new Response(JSON.stringify({status:'success'}),{status:200});}
  return new Response(JSON.stringify({initialized:true,userId:uid,completedLessons:[],completedTasks:[],submittedAssignments:[],customNotes:{},submittedProjects:{},studyMinutes:0,studyHistory:{},streak:0,longestStreak:0,enrolledCourseIds:['c2']}),{status:200});
 };
 try{
  await pushProgressToBackend(uid,{lessonCompletion:{first:true}});assert.equal(hasPendingProgress(uid),true);
  await pushProgressToBackend(uid,{lessonCompletion:{second:true}});assert.equal(hasPendingProgress(uid),true);
  fail=false;assert.equal(await flushPendingProgress(uid),true);assert.equal(hasPendingProgress(uid),false);
  assert.deepEqual(writes.at(-1).lessonCompletion,{first:true,second:true});
  localStorage.setItem('orivian_completed_lessons_'+uid,JSON.stringify(['stale-lesson']));
  await fetchUserProgressFromBackend(uid);assert.equal(getUserCompletedLessons(uid).size,0);
  assert.deepEqual(JSON.parse(localStorage.getItem('orivian_enrolled_course_ids_'+uid)),['c2']);
 }finally{globalThis.fetch=originalFetch;globalThis.window=originalWindow;}
});

test('batch-first trainer workspace exposes teaching controls without enrollment or billing mutation',async()=>{
 const {batchFeatures}=await load('pages/trainer/BatchControls.tsx');
 const features=batchFeatures.map(f=>f.tab);
 for(const key of ['students','sessions','assessments','reviews','tasks','blogs','leaves','invitations'])assert.ok(features.includes(key),key);
 assert.equal(new Set(features).size,features.length);
 assert.equal(features.includes('billing'),false);
 const {BatchChooser}=await load('pages/trainer/BatchChooser.tsx');const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const html=renderToStaticMarkup(h(StaticRouter,{location:'/trainer/batches'},h(AuthProvider,null,h(TrainerScope.Provider,{value:{id:'scope',name:'Institute',timezone:'Asia/Kolkata'}},h(BatchChooser)))));
 assert.match(html,/My teaching batches/);assert.match(html,/Loading teaching records/);assert.doesNotMatch(html,/No matching assigned batches/);
});

test('class scheduling form identifies its batch, timezones and meeting details',async()=>{
 const {ClassForm}=await load('pages/trainer/BatchControls.tsx');const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const html=renderToStaticMarkup(h(StaticRouter,null,h(AuthProvider,null,h(TrainerScope.Provider,{value:{id:'scope',name:'Institute',timezone:'Asia/Kolkata'}},h(ClassForm,{batch:{id:'batch',name:'Morning DevOps',timezone:'Asia/Kolkata'},close:()=>{},saved:()=>{}})))));
 assert.match(html,/Morning DevOps/);assert.match(html,/Class topic/);assert.match(html,/datetime-local/);assert.match(html,/Meeting link or classroom/);assert.match(html,/Recurring classes keep the local clock time/);assert.match(html,/Number of occurrences|Repeat/);
});

test('admin batch assignment offers select all, clear and independent batch selection',async()=>{
 const {BatchSelection}=await load('pages/admin/BatchManagement.tsx');
 const batches=[{id:'a',name:'Morning batch',code:'AM'},{id:'b',name:'Evening batch',code:'PM',leadTrainerName:'Existing trainer'}];
 const html=renderToStaticMarkup(h(BatchSelection,{batches,selected:['a'],onChange:()=>{}}));
 assert.match(html,/Select all 2 batches/);assert.match(html,/Clear selection/);assert.match(html,/1 of 2 batches selected/);assert.match(html,/Existing trainer/);
 assert.equal((html.match(/type="checkbox"/g)||[]).length,2);assert.equal((html.match(/checked=""/g)||[]).length,1);
});

test('invitation links resume review and sign-in without putting codes in server queries',async()=>{
 const {invitationLink,readInvitation}=await load('lib/invitations.ts');const link=invitationLink('qa+student@example.test','OC4-one-time_secret','https://campus.example.test');const parsed=new URL(link);
 assert.equal(parsed.pathname,'/invitations/accept');assert.equal(parsed.search,'');assert.equal(readInvitation(parsed.hash).email,'qa+student@example.test');assert.equal(readInvitation(parsed.hash).code,'OC4-one-time_secret');
});
test('invitation continuations preserve the invitation and open the authorized role workspace',async()=>{
 const {invitationPath,readInvitation,accountWorkspacePath}=await load('lib/invitations.ts');
 const login=new URL(invitationPath('/login','trainer+qa@example.test','OC4-fake-example'),'https://campus.example.test');
 assert.equal(login.pathname,'/login');assert.equal(login.search,'');assert.equal(readInvitation(login.hash).code,'OC4-fake-example');
 assert.equal(accountWorkspacePath({role:'admin'},false,'organization one'),'/admin/dashboard?organization=organization%20one');
 assert.equal(accountWorkspacePath({role:'admin',managementRole:'owner'}),'/management/organizations');
 assert.equal(accountWorkspacePath({role:'trainer',onboardingRequired:true}),'/join-batch');
 assert.equal(accountWorkspacePath({role:'trainer',onboardingRequired:false}),'/trainer/dashboard');
 assert.equal(accountWorkspacePath({role:'student',onboardingRequired:false,onboardingBatchId:'batch'},true),'/my-batches/batch');
});
test('invitation review clearly identifies the account role and linked batches',async()=>{
 const {InvitationSummary,InvitationAcceptance}=await load('pages/InvitationAcceptance.tsx');
 for(const [role,label] of [['admin','Organization admin'],['trainer','Trainer / expert'],['student','Student']]){
  const html=renderToStaticMarkup(h(InvitationSummary,{invitation:{role,email:'invited@example.test',organizationName:'Test campus',batches:role==='student'?[{id:'b',name:'DevOps teaching batch'}]:[]}}));
  assert.ok(html.includes(label));assert.match(html,/Test campus/);assert.match(html,/invited@example.test/);
  if(role==='student')assert.match(html,/DevOps teaching batch/);
 }
 const page=renderPage(InvitationAcceptance,'/invitations/accept');assert.match(page,/Accept your invitation/);assert.match(page,/Checking your account/);
});
test('trainers can invite only into open batches with invitation responsibility',async()=>{
 const {invitableTeachingBatches}=await load('lib/invitations.ts');
 const rows=[{id:'lead',status:'in_progress',permissions:['invites.write']},{id:'support',status:'in_progress',permissions:['students.read']},{id:'closed',status:'completed',permissions:['invites.write']}];
 assert.deepEqual(invitableTeachingBatches(rows).map(row=>row.id),['lead']);assert.equal(invitableTeachingBatches(rows,'support').length,0);
});
test('V5 API never retries an uncertain mutation or leaks a token to another origin',async()=>{
 const {apiFetch}=await load('lib/api.ts');const oldFetch=globalThis.fetch,oldWindow=globalThis.window;const calls=[];globalThis.window={location:{origin:'https://campus.example.test'}};localStorage.setItem('learnhub_token','qa-only-token');
 try{globalThis.fetch=async(url,options)=>{calls.push({url,options});throw new Error('Connection ended after write');};await assert.rejects(()=>apiFetch('/api/admin/batches',{method:'POST',body:'{}'}));assert.equal(calls.length,1);assert.equal(calls[0].options.headers.get('Authorization'),'Bearer qa-only-token');globalThis.fetch=async(url,options)=>{calls.push({url,options});return new Response('{}');};await apiFetch('https://other.example.test/public');assert.equal(calls[1].options.headers.get('Authorization'),null);}finally{globalThis.fetch=oldFetch;globalThis.window=oldWindow;localStorage.removeItem('learnhub_token');}
});
test('V5 student task and notification pages distinguish loading from missing records',async()=>{
 const {StudentUpdates,StudentBatchDirectory}=await load('pages/student/StudentUpdates.tsx');const updates=renderPage(StudentUpdates,'/notifications');assert.match(updates,/Updates from your trainers/);assert.match(updates,/Loading your updates/);assert.doesNotMatch(updates,/No published assessment feedback yet/);const tasks=renderPage(StudentBatchDirectory,'/tasks');assert.match(tasks,/Choose your batch/);assert.match(tasks,/Loading your batches/);
});

test('V5 changing resource, organization or refresh key immediately hides the previous response shape',async()=>{
 const {currentSnapshot}=await load('lib/useRemoteData.ts');const previous={key:'org-a:/plans\u00000',data:[{name:'Old plan'}],loading:false,error:''};
 assert.equal(currentSnapshot(previous,previous.key),previous);
 for(const next of ['org-a:/subscriptions\u00000','org-b:/plans\u00000','org-a:/plans\u00001']){const state=currentSnapshot(previous,next);assert.equal(state.data,null);assert.equal(state.loading,true);assert.equal(state.error,'');}
});

test('V5 terminal WebSocket follows the selected API origin and uses no URL credential',async()=>{
 const {apiSocketUrl}=await load('lib/api.ts');const previous=globalThis.window;
 try{globalThis.window={location:{origin:'https://campus.example.test'}};assert.equal(apiSocketUrl('/api/sandbox/ssh/ws',{cols:100,rows:30}),'wss://campus.example.test/api/sandbox/ssh/ws?cols=100&rows=30');globalThis.window={location:{origin:'http://127.0.0.1:5174'}};assert.equal(new URL(apiSocketUrl('/api/sandbox/ssh/ws')).port,'5174');}finally{globalThis.window=previous;}
});

test('V6 shared work defaults separate completion, publication and evidence policies',async()=>{
 const {workDefaults,filterWork,validateSubmission}=await load('lib/workV6.ts');const assignment=workDefaults('batch-a','Asia/Kolkata','assignment'),task=workDefaults('batch-a','Asia/Kolkata','task');
 assert.equal(task.graded,false);assert.equal(task.completionPolicy,'trainer');assert.equal(assignment.revisionPolicy,'within_limit');assert.equal(assignment.finalPolicy,'latest');assert.equal(assignment.lateJoinerPolicy,'exclude');assert.deepEqual(assignment.batchIds,['batch-a']);
 const rows=[{id:1,type:'task',batchId:'a',state:'submitted',dueSoon:false,overdue:false},{id:2,type:'assignment',batchId:'a',state:'completed',dueSoon:false,overdue:false},{id:3,type:'task',batchId:'a',state:'in_progress',dueSoon:true,overdue:false}];assert.deepEqual(filterWork(rows,'completed').map(r=>r.id),[2]);assert.deepEqual(filterWork(rows,'due_soon','task').map(r=>r.id),[3]);assert.equal(filterWork(rows,'completed','task').length,0);
 assert.throws(()=>validateSubmission({...assignment,requiredEvidence:['repository']},{declared:true,repositoryUrl:'https://repo.example.test',commit:'main',artifactIds:[],checklist:[],text:''}),/immutable commit/);
});
test('V6 creation builder renders seven stages and does not require advanced task scoring',async()=>{
 const {WorkBuilder}=await load('pages/work/WorkBuilder.tsx');const {AuthProvider}=await load('context/AuthContext.tsx');const html=renderToStaticMarkup(h(AuthProvider,null,h(WorkBuilder,{org:'o',meta:{batches:[],teams:[]},close:()=>{},published:()=>{}})));
 for(const step of ['Basics','Instructions','Audience','Submission','Evaluation','Schedule','Review &amp; publish'])assert.ok(html.includes(step),step);assert.match(html,/Save &amp; close/);assert.match(html,/Draft is not yet submitted or published/);
});
test('V6 workspace is shared across roles and does not invent empty loaded metrics',async()=>{
 const {WorkWorkspace}=await load('pages/work/WorkWorkspace.tsx');const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const html=renderPage(()=>h(TrainerScope.Provider,{value:{id:'org',name:'Academy',timezone:'UTC'}},h(WorkWorkspace,{role:'trainer'})),'/trainer/work');assert.match(html,/Assignments, tasks &amp; projects/);assert.match(html,/Review queue/);assert.doesNotMatch(html,/Create work/);assert.match(html,/Loading shared work records/);assert.doesNotMatch(html,/No matching work items/);
});
test('V6 student requirements make acceptance, optional improvements and evaluation explicit',async()=>{
 const {WorkInstructions}=await load('pages/work/WorkInstructions.tsx');const {workDefaults}=await load('lib/workV6.ts');const spec={...workDefaults('b','UTC','task'),title:'Inspect identity',objectives:'Read Linux identity',instructions:'Run id and explain UID.',deliverables:['Command evidence'],acceptance:['Correct explanation'],improvements:'Try getent too.'};
 const html=renderToStaticMarkup(h(WorkInstructions,{spec}));for(const text of ['Required deliverables','Acceptance criteria','Optional improvements','How this is evaluated','Ungraded completion','Final cutoff'])assert.ok(html.includes(text),text);assert.doesNotMatch(html,/Correctness.*40/);
});


test('five main courses own the library and dedicated planned course spaces',async()=>{
 const {CoursesPage}=await load('pages/CoursesPage.tsx');
 const {MainCoursePage}=await load('pages/MainCoursePage.tsx');
 const html=renderPage(CoursesPage,'/courses');
 for(const id of ['devops','cloud','system-design','sre','ai'])assert.ok(html.includes('href="/courses/'+id+'"'),id);
 assert.equal((html.match(/<article/g)||[]).length,5);
 assert.match(html,/20<!-- --> tracks|20<\/strong> tracks/);
 const planned=renderToStaticMarkup(h(StaticRouter,null,h(AuthProvider,null,h(MainCoursePage,{courseId:'cloud'}))));
 assert.match(planned,/Lessons not yet published/);assert.match(planned,/Cloud foundations/);
 assert.doesNotMatch(planned,/Start learning|0%|Complete course/);
 const systemDesign=renderToStaticMarkup(h(StaticRouter,{location:'/courses/system-design'},h(AuthProvider,null,h(MainCoursePage,{courseId:'system-design'}))));
 assert.match(systemDesign,/Design systems that can explain themselves/);
 assert.match(systemDesign,/Choose how data moves/);
 assert.match(systemDesign,/Design practice/);
 assert.match(systemDesign,/Interactive architecture/);
 assert.match(systemDesign,/Step 1 of 3/);
 assert.match(systemDesign,/A request is the starting point/);
 assert.match(systemDesign,/Play walkthrough/);
 assert.match(systemDesign,/Foundation walkthrough/);
 assert.match(systemDesign,/Explore the current idea/);
 assert.match(systemDesign,/Architecture map/);
 assert.doesNotMatch(systemDesign,/Curriculum planned/);
 const devops=renderToStaticMarkup(h(StaticRouter,{location:'/courses/devops'},h(AuthProvider,null,h(MainCoursePage,{courseId:'devops'}))));
 assert.match(devops,/All courses/);assert.match(devops,/DevOps roadmap/);assert.match(devops,/href="\/courses\/c1"/);
 const {CourseDetailPage}=await load('pages/CourseDetailPage.tsx');
 const track=renderPage(CourseDetailPage,'/courses/c1','/courses/:id');
 assert.match(track,/href="\/courses\/devops"/);
});

test('Why Linux presents a guided foundation map with accessible collapsed sections',async()=>{
 const {WhyLinuxPage}=await load('pages/WhyLinuxPage.tsx');
 const html=renderPage(WhyLinuxPage,'/why-linux','/why-linux');
 assert.match(html,/Why Linux is the base layer of DevOps/);
 assert.match(html,/How to use this map/);
 assert.match(html,/Choose a foundation/);
 assert.match(html,/Foundation map/);
 assert.equal((html.match(/aria-expanded="true"/g)||[]).length,1);
 assert.equal((html.match(/Foundation → Advanced Technology Pairings/g)||[]).length,1);
});


test('certification guide maps every DevOps track to real shared credential records',async()=>{
 const {certifications}=await load('data/certifications/catalog.ts');
 const {certificationSections,credentialsForTrack}=await load('data/certifications/tracks.ts');
 assert.equal(certificationSections.length,20);
 assert.deepEqual(certificationSections.map(s=>s.trackId),mockCourses.map(c=>c.id));
 assert.deepEqual(certificationSections.map(s=>s.focus),mockCourses.map(c=>c.title));
 assert.equal(new Set(certifications.map(c=>c.id)).size,certifications.length);
 for(const section of certificationSections){assert.ok(section.practice.length>40);assert.equal(section.studyFocus.length,3);for(const cert of credentialsForTrack(section.trackId))assert.ok(cert?.domains.length>=4);}
 assert.equal(new Set(certificationSections.flatMap(s=>s.credentialIds)).size,certifications.length);
 assert.equal(certificationSections[3].relationship,'shared');assert.equal(certificationSections[7].relationship,'related');assert.equal(certificationSections[9].relationship,'shared');
});
test('certification syllabi use official sources and consistent published domain weights',async()=>{
 const {certifications}=await load('data/certifications/catalog.ts');
 const hosts=new Set(['training.linuxfoundation.org','www.redhat.com','www.cisco.com','learningnetwork.cisco.com','learningcontent.cisco.com','learn.microsoft.com','pythoninstitute.org','training.mirantis.com','a.storyblok.com','aws.amazon.com','docs.aws.amazon.com','developer.hashicorp.com','www.istqb.org','www.cncf.io','cloud.google.com','services.google.com']);
 const ids=new Set();
 for(const cert of certifications){for(const value of [cert.officialUrl,cert.syllabusUrl,...cert.extraLinks.map(l=>l.url)]){const url=new URL(value);assert.equal(url.protocol,'https:');assert.ok(hosts.has(url.hostname),value);}
  assert.ok(cert.required.length>5);assert.ok(cert.recommended.length>5);assert.match(cert.checkedAt,/^\d{4}-\d{2}-\d{2}$/);
  for(const domain of cert.domains){assert.ok(!ids.has(domain.id));ids.add(domain.id);assert.ok(domain.skills.length>10);}
  if(cert.domains.every(d=>/^~?[0-9.]+%$/.test(d.weight)))assert.equal(cert.domains.reduce((sum,d)=>sum+Number(d.weight.replace(/[~%]/g,'')),0),100,cert.name);
 }
 assert.match(certifications.find(c=>c.id==='cks').required,/passed CKA/);
 assert.match(certifications.find(c=>c.id==='ctpt').required,/CTFL/);
 assert.match(certifications.find(c=>c.id==='azure-devops').required,/Administrator Associate or Azure Developer Associate/);
 assert.match(certifications.find(c=>c.id==='google-devops').updateNotice,/23 November 2026/);
});
test('certification discovery combines priority, provider and topic without inventing matches',async()=>{
 const {filterCertificationSections}=await load('data/certifications/tracks.ts');
 assert.equal(filterCertificationSections().length,20);
 assert.deepEqual(filterCertificationSections('EX200').map(s=>s.trackId),['c1','c4']);
 assert.deepEqual(filterCertificationSections('Terraform','core','HashiCorp').map(s=>s.trackId),['c12']);
 assert.equal(filterCertificationSections('not-an-existing-exam').length,0);
 assert.equal(filterCertificationSections('','core','ISTQB').length,0);
});
test('certification preparation plans are account-scoped, validated and separate from awards',async()=>{
 const {loadCertificationPlan,saveCertificationPlan}=await load('lib/certificationPlan.ts');
 const saved=saveCertificationPlan('cert-student-a',{saved:['cka','cka','fake'],reviewed:['cka-1','fake']});
 assert.deepEqual(saved,{saved:['cka'],reviewed:['cka-1']});assert.deepEqual(loadCertificationPlan('cert-student-b'),{saved:[],reviewed:[]});
 assert.deepEqual(loadCertificationPlan('cert-student-a'),saved);
 memory.set('oriviancampus_certification_plan_v1_broken','{');assert.deepEqual(loadCertificationPlan('broken'),{saved:[],reviewed:[]});
 const old=globalThis.localStorage;try{globalThis.localStorage={...old,setItem:()=>{throw new Error('Quota');}};assert.throws(()=>saveCertificationPlan('cert-student-a',{saved:[],reviewed:[]}));}finally{globalThis.localStorage=old;}
 assert.deepEqual(loadCertificationPlan('cert-student-a'),saved);
});
test('certification overview and all 20 syllabus sections render with official references',async()=>{
 const {CertificationsPage}=await load('pages/certifications/CertificationsPage.tsx');
 const {certificationSections}=await load('data/certifications/tracks.ts');
 const overview=renderPage(CertificationsPage,'/certifications');assert.equal((overview.match(/View syllabus &amp; official links/g)||[]).length,20);assert.match(overview,/You do not need 20 certificates/);
 for(const section of certificationSections){const html=renderPage(CertificationsPage,'/certifications?track='+section.trackId);assert.match(html,/Official syllabus/);assert.match(html,/Prerequisites \/ eligibility/);assert.match(html,/Provider syllabus/);assert.ok(html.includes('href="/courses/'+section.trackId+'"'));assert.match(html,/not verify exam readiness/);assert.doesNotMatch(html,/Certification awarded|You are certified/);}
 const missing=renderPage(CertificationsPage,'/certifications?track=unknown');assert.match(missing,/Section not found/);
});

test('trainer destinations preserve lesson context and isolate old student bookmarks',async()=>{
 const {trainerDestination,trainerBatchDestination}=await load('lib/trainerNavigation.ts');
 assert.equal(trainerDestination('/courses/c1?lesson=l_1_guide&batch=b#read'),'/trainer/library/c1?lesson=l_1_guide&batch=b#read');
 for(const [from,to] of [['/courses','/trainer/library'],['/courses/devops','/trainer/library/devops'],['/certifications?track=c1','/trainer/certifications?track=c1'],['/why-linux','/trainer/why-linux'],['/profile','/trainer/account'],['/calendar','/trainer/calendar'],['/tasks','/trainer/work?type=task'],['/dashboard','/trainer/batches']])assert.equal(trainerDestination(from),to);
 assert.equal(trainerDestination('https://example.test'), 'https://example.test');
 assert.equal(trainerBatchDestination('/trainer/work','?batch=old&assignment=private&builder=old&section=submissions&view=reviews&type=task','new'),'/trainer/work?batch=new&view=reviews&type=task');
 assert.equal(trainerBatchDestination('/trainer/batches/old','?tab=sessions&session=old','new'),'/trainer/batches/new?tab=sessions');
 assert.equal(trainerBatchDestination('/trainer/invitations','','new'),'/trainer/batches/new?tab=invitations');
});
test('shared learning links remain inside trainer workspace and carry batch context',async()=>{
 const {WorkspaceLink}=await load('components/learning/WorkspaceLink.tsx');
 const render=(url,to)=>renderToStaticMarkup(h(StaticRouter,{location:url},h(WorkspaceLink,{to},'Preview lesson')));
 assert.match(render('/trainer/batches/b1?tab=curriculum','/courses/c1?lesson=l_1_guide'),/href="\/trainer\/library\/c1\?lesson=l_1_guide&amp;batch=b1"/);
 assert.match(render('/trainer/library/c1?batch=b1','/certifications?track=c1'),/href="\/trainer\/certifications\?track=c1&amp;batch=b1"/);
 assert.match(render('/courses/c1','/courses/devops'),/href="\/courses\/devops"/);
});
test('teaching preview exposes all named subparts without learner completion controls',async()=>{
 const {TeachingCourseTree}=await load('components/learning/TeachingCourseTree.tsx');
 const {Module1PartReader}=await load('components/learning/Module1PartReader.tsx');
 const lesson=mockCourses[0].modules[0].lessons[0];
 const outline=renderToStaticMarkup(h(TeachingCourseTree,{course:{...mockCourses[0],modules:[mockCourses[0].modules[0]]},onOpenLesson:()=>{}}));
 assert.match(outline,/Preview learning material/);assert.match(outline,/Module 1/);
 assert.doesNotMatch(outline,/Mark .*complete|% done|type="checkbox"/);
 const reader=renderToStaticMarkup(h(Module1PartReader,{readOnly:true,moduleNumber:1,content:lesson.content,userId:'trainer-preview:test',checkedParts:[],guideComplete:false,onCheckParts:()=>{throw new Error('Preview must not save learner checkpoints');},onComplete:()=>{throw new Error('Preview must not complete lessons');}}));
 assert.match(reader,/Next subpart/);assert.match(reader,/Teaching preview keeps student learning records separate/);
 assert.doesNotMatch(reader,/Mark subpart|type="checkbox"|subparts completed|Complete Module/);
});
test('trainer overview uses current submissions, batch scope and organization dates',async()=>{
 const {trainerOverview}=await load('lib/trainerOverview.ts');
 const directory={students:[{id:'u',batchId:'b',enrollmentStatus:'enrolled',needsFollowup:true},{id:'u',batchId:'c',enrollmentStatus:'enrolled'},{id:'withdrawn',batchId:'b',enrollmentStatus:'withdrawn'}],sessions:[{id:'s',batchId:'b',startsAt:'2026-11-15T23:00:00Z',status:'scheduled'},{id:'canceled',batchId:'b',startsAt:'2026-11-15T22:00:00Z',status:'canceled'},{id:'missing',batchId:'b',startsAt:'2026-11-10T12:00:00Z',status:'completed',missingAttendance:1}]};
 const work={attempts:[{id:'old',batchId:'b',status:'reviewed',receivedAt:'2026-11-10T10:00:00Z'},{id:'new',batchId:'b',status:'received',receivedAt:'2026-11-15T10:00:00Z'},{id:'other',batchId:'c',status:'under_review',receivedAt:'2026-11-15T10:00:00Z'}]};
 const day=new Date('2026-11-15T20:00:00Z'),result=trainerOverview(directory,work,'b',day,'Asia/Kolkata');
 assert.equal(result.students,1);assert.equal(result.enrollments,1);assert.deepEqual(result.today.map(s=>s.id),['s']);assert.deepEqual(result.pending.map(r=>r.id),['new']);assert.equal(result.missingAttendance.length,1);assert.equal(result.followups.length,1);
 assert.equal(trainerOverview(directory,work,'',day,'UTC').students,1);
 assert.equal(trainerOverview(directory,work,'',day,'UTC').pending.length,2);
});
test('trainer home shows real workflow destinations and no invented empty statistics while loading',async()=>{
 const {TrainerHome}=await load('pages/trainer/TrainerHome.tsx');
 const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const html=renderToStaticMarkup(h(StaticRouter,{location:'/trainer/dashboard'},h(AuthProvider,null,h(TrainerScope.Provider,{value:{id:'org',name:'Teaching institute',timezone:'Asia/Kolkata'}},h(TrainerHome)))));
 assert.match(html,/Your teaching day/);assert.match(html,/Loading teaching records/);
 assert.match(html,/href="\/trainer\/students"/);assert.match(html,/href="\/trainer\/work\?view=reviews"/);assert.match(html,/href="\/trainer\/planner\?action=classes"/);
 assert.equal((html.match(/<strong>—<\/strong>/g)||[]).length,4);
 assert.doesNotMatch(html,/Your review queue is clear|No upcoming classes scheduled|My learning|Your streak/);
});

test('batch-first student pages show pending admission without invented enrolled content',async()=>{
 const {StudentBatchesPage}=await load('pages/student/StudentBatchesPage.tsx');
 const html=renderPage(StudentBatchesPage,'/my-batches');
 assert.match(html,/My batches/);assert.match(html,/Preview batch/);assert.match(html,/Your enrollment requests/);
 assert.match(html,/Loading your batch enrollments/);assert.doesNotMatch(html,/No requests yet|Not assigned to a batch yet/);
 const {StudentBatchPage}=await load('pages/student/StudentBatchPage.tsx');
 const hub=renderPage(StudentBatchPage,'/my-batches/example','/my-batches/:batchId');
 assert.match(hub,/Loading your batch workspace/);assert.match(hub,/href="\/my-batches"/);assert.doesNotMatch(hub,/No scheduled sessions/);
});

test('student requests can be approved directly in the batch Students workspace',async()=>{
 const {EnrollmentRequestList,BatchEnrollmentEmpty}=await load('pages/admin/BatchEnrollmentRequests.tsx');
 const request={id:'request',studentName:'Pending learner',studentEmail:'pending@example.test',status:'pending',createdAt:'2026-11-16T09:00:00Z'};
 const html=renderToStaticMarkup(h(EnrollmentRequestList,{requests:[request,{...request,id:'old',studentName:'Already approved',status:'approved'}],timezone:'Asia/Kolkata',onDecision:()=>{}}));
 assert.match(html,/Pending learner/);assert.match(html,/pending@example.test/);assert.match(html,/Approve &amp; enroll/);assert.match(html,/Reject/);assert.doesNotMatch(html,/Already approved/);
 const empty=renderToStaticMarkup(h(BatchEnrollmentEmpty,{batch:{status:'enrollment_open',pendingStudents:1}}));
 assert.match(empty,/No approved enrollments yet/);assert.match(empty,/pending requests above/);assert.doesNotMatch(empty,/Open enrollment first/);
 const draft=renderToStaticMarkup(h(BatchEnrollmentEmpty,{batch:{status:'draft',pendingStudents:0}}));assert.match(draft,/Manage delivery/);
});

test('student connection labels distinguish enrollment availability from admin approval',async()=>{
 const {studentRequestStatus}=await load('lib/batchOnboarding.ts');
 assert.equal(studentRequestStatus({status:'pending',requiresApproval:false}),'Enrollment needs attention');
 assert.equal(studentRequestStatus({status:'pending',requiresApproval:true}),'Awaiting approval');
 assert.equal(studentRequestStatus({status:'approved',enrollmentActive:true}),'Enrolled');
 const {EnrollmentRequestList}=await load('pages/admin/BatchEnrollmentRequests.tsx');
 const html=renderToStaticMarkup(h(EnrollmentRequestList,{requests:[{id:'r',studentName:'Seat waiting',createdAt:'2026-11-16T10:00:00Z',requiresApproval:false,status:'pending'}],timezone:'UTC',onDecision:()=>{}}));
 assert.match(html,/Retry enrollment/);assert.match(html,/Needs attention/);assert.doesNotMatch(html,/Awaiting approval|Approve &amp; enroll/);
});
test('recurring class times are displayed in the batch timezone rather than the browser timezone',async()=>{
 const {batchLocalInput}=await load('components/workflow/BatchClassForm.tsx');
 assert.equal(batchLocalInput('2027-03-07T14:00:00Z','America/New_York'),'2027-03-07T09:00');
 assert.equal(batchLocalInput('2027-03-14T13:00:00Z','America/New_York'),'2027-03-14T09:00');
 assert.equal(batchLocalInput('2026-11-16T06:30:00Z','Asia/Kolkata'),'2026-11-16T12:00');
});
test('admin intake allows multiple independent batch selections without a trainer referral',async()=>{
 const {StudentIntakeForm}=await load('pages/admin/BatchConnections.tsx');
 const {AdminScope}=await load('pages/admin/shared.tsx');
 const html=renderToStaticMarkup(h(StaticRouter,null,h(AdminScope.Provider,{value:{id:'org',name:'Institute',timezone:'Asia/Kolkata',permissions:[]}},h(StudentIntakeForm,{close:()=>{},saved:()=>{}}))));
 assert.match(html,/Student name/);assert.match(html,/Organization student reference/);assert.match(html,/Enroll in batches/);assert.match(html,/assign later/);
 assert.doesNotMatch(html,/name="trainer_id"/);
});

test('new student and trainer accounts must enter a batch code while existing accounts remain usable',async()=>{
 const {requiresBatchCode,batchWorkspacePath}=await load('lib/batchOnboarding.ts');
 assert.equal(requiresBatchCode({role:'student',onboardingRequired:true}),true);
 assert.equal(requiresBatchCode({role:'trainer',onboardingRequired:true}),true);
 assert.equal(requiresBatchCode({role:'trainer'}),false);
 assert.equal(requiresBatchCode({role:'admin',onboardingRequired:true}),false);
 assert.equal(requiresBatchCode({role:'admin',managementRole:'owner',onboardingRequired:true}),false);
 assert.equal(batchWorkspacePath('trainer','one'),'/trainer/batches/one');
 assert.equal(batchWorkspacePath('student','one'),'/my-batches/one');
});
test('the admin shares one batch code with both roles and can copy it without publishing it',async()=>{
 const {SharedBatchCode}=await load('components/workflow/SharedBatchCode.tsx');
 const html=renderToStaticMarkup(h(SharedBatchCode,{value:{code:'BATCH-EXAMPLE-ONLY'}}));
 assert.match(html,/One code for trainers and students/);assert.match(html,/After signup/);assert.match(html,/Trainers always need admin approval/);assert.match(html,/Copy shared batch code/);
 assert.equal((html.match(/BATCH-EXAMPLE-ONLY/g)||[]).length,1);
 assert.doesNotMatch(html,/mailto:|Sent by email|Email delivered/);
});

test('batch settings keep a saved active code visible with accurate expiry and usage states',async()=>{
 const {SavedBatchCodes,joinCodeState}=await load('pages/admin/BatchSettings.tsx');
 const code={id:'current',code:'BATCH-SAVED-EXAMPLE',expiresAt:'2030-01-01T00:00:00Z',uses:2,maxUses:10,requiresApproval:true,revoked:false};
 const html=renderToStaticMarkup(h(SavedBatchCodes,{codes:[code],timezone:'Asia/Kolkata'}));
 assert.match(html,/BATCH-SAVED-EXAMPLE/);assert.match(html,/Copy shared batch code/);assert.match(html,/2 of 10 requests used/);assert.match(html,/admin approval required/);
 assert.equal(joinCodeState(code,0),'Active');assert.equal(joinCodeState({...code,revoked:true},0),'Revoked');assert.equal(joinCodeState({...code,uses:10},0),'Usage limit reached');assert.equal(joinCodeState(code,Date.parse('2031-01-01')),'Expired');
 const legacy=renderToStaticMarkup(h(SavedBatchCodes,{codes:[{...code,code:null}],timezone:'UTC'}));
 assert.match(legacy,/cannot be retrieved/);assert.match(legacy,/keeps those existing codes valid/);assert.doesNotMatch(legacy,/Copy shared batch code/);
 const closed=renderToStaticMarkup(h(SavedBatchCodes,{codes:[code],timezone:'UTC',closed:true}));assert.match(closed,/closed to new connections/);
});


test('removed trainer assignments show ended access without current permissions or remove controls',async()=>{
 const {TeachingAssignmentList}=await load('pages/admin/BatchConnections.tsx');
 const row={id:'old',name:'Teacher',responsibility:'lead',state:'ended',revoked:true,startsAt:'2026-11-15T08:00:00Z',endsAt:'2026-11-16T08:00:00Z',permissions:['work.review']};
 const ended=renderToStaticMarkup(h(TeachingAssignmentList,{rows:[row],timezone:'Asia/Kolkata'}));
 assert.match(ended,/Removed from batch/);assert.match(ended,/no longer grants batch access/);assert.doesNotMatch(ended,/Permitted responsibilities|Remove assignment|work.review/);
 const active=renderToStaticMarkup(h(TeachingAssignmentList,{rows:[{...row,state:'active',revoked:false}],timezone:'Asia/Kolkata',onRemove:()=>{}}));
 assert.match(active,/Remove assignment/);assert.match(active,/Permitted responsibilities/);
});


test('new batch curriculum starts with five main courses before displaying tracks',async()=>{
 const {BatchCoursePicker,CourseTrackChoices}=await load('pages/admin/BatchCoursePicker.tsx');
 const {platformCourses}=await load('data/platformCourses.ts');
 const html=renderToStaticMarkup(h(BatchCoursePicker,{courses:mockCourses,selected:[],onChange:()=>{}}));
 for(const title of ['DevOps','Cloud','System Design','SRE','AI'])assert.ok(html.includes('<strong>'+title+'</strong>'),title);
 assert.equal((html.match(/aria-pressed="false"/g)||[]).length,5);
 assert.doesNotMatch(html,/type="checkbox"/);assert.match(html,/Select one of the five courses/);
 const cloud=renderToStaticMarkup(h(CourseTrackChoices,{course:platformCourses[1],tracks:[],selected:['c1'],onChange:()=>{}}));
 assert.match(cloud,/Cloud tracks are coming next/);assert.match(cloud,/no published tracks yet/);assert.match(cloud,/selections in other courses are retained/);
 assert.doesNotMatch(cloud,/type="checkbox"|Select all 0/);
});
test('course-specific select-all and clear preserve selections in other main courses',async()=>{
 const {batchCurriculumGroups,selectCourseTracks}=await load('pages/admin/BatchCoursePicker.tsx');
 const cloud={id:'future-cloud-track',parentCourseId:'cloud',title:'Cloud foundations',modules:[]};
 const groups=batchCurriculumGroups([...mockCourses,cloud]);
 assert.equal(groups[0].tracks.length,20);assert.deepEqual(groups[1].tracks.map(t=>t.id),[cloud.id]);
 assert.ok(groups[0].tracks.some(t=>t.title==='Cloud (AWS)'));
 const ids=groups[0].tracks.map(t=>t.id),selected=selectCourseTracks([cloud.id,'c1'],ids,true);
 assert.equal(selected.length,21);assert.deepEqual(selectCourseTracks(selected,ids,false),[cloud.id]);
 assert.deepEqual(selectCourseTracks(['c1'],[cloud.id],true),['c1',cloud.id]);
 const html=renderToStaticMarkup(h((await load('pages/admin/BatchCoursePicker.tsx')).BatchCoursePicker,{courses:[...mockCourses,cloud],selected:[cloud.id],onChange:()=>{}}));
 assert.match(html,/1 of 1 Cloud tracks selected/);assert.equal((html.match(/checked=""/g)||[]).length,1);
});

test('syllabus work starters preserve curriculum links, class dates and the selected activity type',async()=>{
 const {syllabusLessons,syllabusWorkSeed,syllabusWorkUrl,commonSyllabus}=await load('lib/syllabusDelivery.ts');
 const batch={id:'b',courseId:mockCourses[0].id,courseTitle:mockCourses[0].title,curriculum:mockCourses[0],timezone:'Asia/Kolkata',endsAt:'2026-12-01T00:00:00Z'};
 const row=syllabusLessons(batch)[0],session={id:'class',endsAt:'2026-11-20T10:00:00Z'},clock=new Date('2026-11-16T09:00:00Z');
 for(const type of ['assignment','task','project']){
  const seed=syllabusWorkSeed(batch,row,type,session,clock);assert.equal(seed.type,type);assert.equal(seed.lessonId,row.lessonId);assert.equal(seed.moduleId,row.moduleId);assert.equal(seed.courseId,'c1');assert.equal(seed.sessionId,'class');assert.equal(seed.opensAt,session.endsAt.replace('Z','.000Z'));
  assert.ok(Date.parse(seed.dueAt)>Date.parse(seed.opensAt));assert.ok(Date.parse(seed.cutoffAt)<=Date.parse(batch.endsAt));assert.ok(seed.instructions.includes(row.lessonTitle));assert.ok(seed.deliverables.length);assert.ok(seed.acceptance.length);
  const url=new URL(syllabusWorkUrl('b',row,type,'class'),'https://example.test');assert.equal(url.pathname,'/trainer/batches/b');assert.equal(url.searchParams.get('tab'),type==='task'?'tasks':type==='project'?'projects':'assessments');assert.equal(url.searchParams.get('lesson'),row.lessonId);assert.equal(url.searchParams.get('class'),'class');
 }
 assert.equal(commonSyllabus([batch,{...batch,id:'other',curriculum:mockCourses[1],courseId:'c2'}],['b','other']).length,0);
});
test('syllabus content keeps creation in its work sidebar and student controls read-only',async()=>{
 const {SyllabusTopic,ContentWorkSidebar}=await load('components/workflow/SyllabusPlanner.tsx');
 const row={courseId:'c1',moduleId:'m',lessonId:'l',lessonTitle:'Users and groups',classes:[{id:'s',topic:'Account practice',startsAt:'2026-11-20T10:00:00Z',status:'scheduled'}],work:[{id:'a',type:'assignment',title:'Account evidence',state:'not_started'}]};
 const batch={id:'b',timezone:'Asia/Kolkata',permissions:['session.schedule','work.create']};
 const trainer=renderToStaticMarkup(h(StaticRouter,null,h(SyllabusTopic,{batch,row,onSchedule:()=>{}})));
 assert.match(trainer,/Schedule class/);assert.doesNotMatch(trainer,/Create assignment|Create task|Create project/);assert.match(trainer,/class=s/);
 const sidebar=renderToStaticMarkup(h(StaticRouter,null,h(ContentWorkSidebar,{batch,row})));
 assert.match(sidebar,/Work for this lesson/);assert.match(sidebar,/Assignments/);assert.match(sidebar,/Tasks/);assert.match(sidebar,/Create assignment/);assert.match(sidebar,/Create task/);assert.doesNotMatch(sidebar,/Create project/);
 assert.match(sidebar,/tab=curriculum/);assert.match(sidebar,/lesson=l/);assert.match(sidebar,/item=a/);
 const student=renderToStaticMarkup(h(StaticRouter,null,h(SyllabusTopic,{batch,row,student:true})));
 assert.match(student,/Study topic/);assert.match(student,/assignment=a/);assert.doesNotMatch(student,/Schedule class|Create assignment|Create task|Create project/);
});
test('work builder selects curriculum by names instead of requiring internal IDs',async()=>{
 const {WorkCurriculumFields}=await load('pages/work/WorkCurriculumFields.tsx');
 const {syllabusLessons,syllabusWorkSeed}=await load('lib/syllabusDelivery.ts');
 const batch={id:'b',courseId:'c1',courseTitle:'Linux',curriculum:mockCourses[0],timezone:'UTC',endsAt:'2030-01-01T00:00:00Z',sessions:[]};
 const seed=syllabusWorkSeed(batch,syllabusLessons(batch)[0]);
 const html=renderToStaticMarkup(h(WorkCurriculumFields,{spec:seed,batches:[batch],change:()=>{}}));
 assert.match(html,/Syllabus &amp; class connection/);assert.match(html,/Linked track/);assert.match(html,/Linked module/);assert.match(html,/Linked lesson/);assert.match(html,/Related class/);
 assert.doesNotMatch(html,/Optional module ID|Optional lesson ID/);
});

test('certification links remain in each role workspace and preserve selected sections',async()=>{
 const {certificationWorkspacePath,certificationScopedLink,certificationBatchSearch,isCertificationPath}=await load('lib/certificationNavigation.ts');
 for(const [user,path] of [[{role:'student'},'/certifications'],[{role:'trainer'},'/trainer/certifications'],[{role:'admin'},'/admin/certifications'],[{role:'admin',managementRole:'owner'},'/management/certifications']])assert.equal(certificationWorkspacePath(user),path);
 for(const prefix of ['admin','management'])assert.equal(certificationScopedLink('/certifications?track=c20&exam=google-devops#exam-google-devops','/'+prefix+'/certifications'),'/'+prefix+'/certifications?track=c20&exam=google-devops#exam-google-devops');
 const search=certificationBatchSearch('?batch=ended&track=c1&exam=lfcs&view=plan',[]);assert.equal(new URLSearchParams(search).get('batch'),null);assert.equal(new URLSearchParams(search).get('track'),'c1');assert.equal(new URLSearchParams(search).get('exam'),'lfcs');
 assert.equal(certificationBatchSearch('?batch=active&track=c9',['active']),'batch=active&track=c9');
 assert.equal(isCertificationPath('/trainer/certifications'),true);assert.equal(isCertificationPath('/trainer/library/devops/certifications'),true);assert.equal(isCertificationPath('/trainer/batches/ended'),false);
});
test('all 20 certification sections render role-scoped credential navigation',async()=>{
 const {CertificationsPage}=await load('pages/certifications/CertificationsPage.tsx');
 for(const prefix of ['admin','management','trainer']){
  const overview=renderPage(CertificationsPage,'/'+prefix+'/certifications');
  assert.equal((overview.match(/View syllabus &amp; official links/g)||[]).length,20);
  assert.ok(overview.includes('href="/'+prefix+'/certifications?track=c1"'));
  for(let index=1;index<=20;index++){
   const html=renderPage(CertificationsPage,'/'+prefix+'/certifications?track=c'+index);
   assert.match(html,/Official syllabus/);assert.doesNotMatch(html,/Section not found|Batch unavailable/);
   assert.ok(html.includes('href="/'+prefix+'/certifications?track='));
  }
 }
});

test('classroom URLs keep class and syllabus context and scene snapshots omit transient state',async()=>{
 const {classroomUrl,cleanClassroomScene}=await load('lib/classroom.ts');
 const url=new URL(classroomUrl('batch','class','lesson'),'https://example.test');assert.equal(url.pathname,'/trainer/classroom');assert.equal(url.searchParams.get('batch'),'batch');assert.equal(url.searchParams.get('session'),'class');assert.equal(url.searchParams.get('lesson'),'lesson');
 const scene=cleanClassroomScene([{id:'shape',type:'rectangle'}],{viewBackgroundColor:'#fff',collaborators:new Map(),selectedElementIds:{shape:true},scrollX:200,gridSize:20},{});
 assert.deepEqual(Object.keys(scene.appState).sort(),['gridSize','viewBackgroundColor']);assert.equal(scene.elements[0].id,'shape');
 const {trainerDestination,trainerBatchDestination}=await load('lib/trainerNavigation.ts');assert.equal(trainerDestination('/classroom'),'/trainer/classroom');
 const switched=new URL(trainerBatchDestination('/trainer/classroom','?batch=old&board=old-board&lesson=old-lesson&session=old-class','new'),'https://example.test');assert.equal(switched.searchParams.get('batch'),'new');for(const key of ['board','lesson','session'])assert.equal(switched.searchParams.get(key),null);
});
test('classroom stays batch-connected and offers a private preparation mode',async()=>{
 const {BoardForm,ClassroomPage}=await load('pages/classroom/ClassroomPage.tsx');
 const {syllabusLessons}=await load('lib/syllabusDelivery.ts');
 const batch={id:'batch',name:'Linux learners',canPrepare:true,status:'in_progress',courseId:'c1',courseTitle:'Linux',curriculum:mockCourses[0],sessions:[]};
 const row=syllabusLessons(batch)[0];const html=renderToStaticMarkup(h(BoardForm,{initial:{batchId:'batch',lessonId:row.lessonId},batches:[batch],close:()=>{},save:async()=>{}}));
 assert.match(html,/Private teaching desk/);assert.match(html,/Syllabus lesson/);assert.match(html,/Class occurrence/);assert.match(html,/Create private board/);
 const student=renderPage(ClassroomPage,'/classroom');assert.match(student,/Classroom/);assert.match(student,/Loading classroom boards/);assert.doesNotMatch(student,/New teaching board|Present to batch/);
});
test('classroom reader offers exports without teacher edit controls',async()=>{
 const {ClassroomEditor}=await load('pages/classroom/ClassroomEditor.tsx');
 const {ThemeProvider}=await load('context/ThemeContext.tsx');
 const board={id:'board',title:'Account flow',state:'live',isLive:true,canEdit:false,scene:{elements:[],files:{},appState:{}},updatedAt:'2026-11-16T10:00:00Z',timezone:'Asia/Kolkata',revision:2,batchName:'Linux learners'};
 const html=renderToStaticMarkup(h(StaticRouter,{location:'/classroom'},h(AuthProvider,null,h(ThemeProvider,null,h(ClassroomEditor,{board,send:async()=>{},back:()=>{},refresh:()=>{},settings:()=>{}})))));
 assert.match(html,/Read-only/);assert.match(html,/Export drawing/);assert.match(html,/Preparing classroom board/);assert.doesNotMatch(html,/Save now|Present to batch|Board settings/);
});

test('classroom personal collections filter independently without changing the board audience',async()=>{
 const {filterClassroomBoards}=await load('lib/classroomFeatures.ts');
 const boards=[{id:'a',batchId:'batch'},{id:'b',batchId:null},{id:'c',batchId:'batch'}];
 const prefs={folders:['Linux labs'],boards:{a:{folder:'Linux labs',favorite:true},b:{template:true}}};
 for(const [filter,ids] of [['all',['a','b','c']],['favorites',['a']],['templates',['b']],['folder:Linux labs',['a']],['unfiled',['b','c']]])assert.deepEqual(filterClassroomBoards(boards,prefs,filter).map(b=>b.id),ids);
 assert.equal(boards[0].batchId,'batch');assert.equal(boards[1].batchId,null);
 const {ClassroomCollections}=await load('pages/classroom/ClassroomCollections.tsx');
 const html=renderToStaticMarkup(h(ClassroomCollections,{preferences:prefs,filter:'favorites',setFilter:()=>{},save:async()=>{},busy:false}));
 assert.match(html,/Personal board collections/);assert.match(html,/aria-pressed="true"/);assert.match(html,/Linux labs/);assert.match(html,/New board folder/);
});
test('classroom frame exports isolate each slide and preserve aspect ratios',async()=>{
 const {frameExportPages,fitClassroomImage}=await load('lib/classroomFeatures.ts');
 const scene={elements:[{id:'f1',type:'frame',name:'Identity'},{id:'f2',type:'frame',name:'Permissions'},{id:'a',type:'rectangle',frameId:'f1'},{id:'b',type:'text',frameId:'f2'},{id:'deleted',type:'text',frameId:'f1',isDeleted:true},{id:'outside',type:'text'}],appState:{},files:{}};
 const pages=frameExportPages(scene);assert.equal(pages.length,2);assert.deepEqual(pages[0].elements.map(e=>e.id),['f1','a']);assert.deepEqual(pages[1].elements.map(e=>e.id),['f2','b']);
 assert.deepEqual(frameExportPages({...scene,elements:[{id:'only',type:'rectangle'}]})[0].elements,[{id:'only',type:'rectangle'}]);
 assert.deepEqual(fitClassroomImage(1000,500,400,400),{width:400,height:200});
 assert.throws(()=>frameExportPages({...scene,elements:Array.from({length:61},(_,i)=>({id:String(i),type:'frame'}))}),/60 frames/);
});
test('all teaching templates contain explicit frame children and unique reusable shape identities',async()=>{
 const {teachingTemplates,teachingTemplateSkeleton}=await load('lib/classroomFeatures.ts');
 for(const template of teachingTemplates){
  const elements=teachingTemplateSkeleton(template.id,'first',100,100),frame=elements.find(e=>e.type==='frame');
  assert.equal(frame.children.length,elements.length-1);assert.equal(new Set(elements.map(e=>e.id)).size,elements.length);
  assert.deepEqual([...frame.children].sort(),elements.filter(e=>e.id!==frame.id).map(e=>e.id).sort());
  for(const element of elements.filter(e=>e.id!==frame.id))assert.equal(element.frameId,frame.id);
  assert.equal(elements.some(e=>e.type==='embeddable'||e.type==='image'),false);
  const again=teachingTemplateSkeleton(template.id,'second');assert.equal(again.some(e=>elements.some(old=>old.id===e.id)),false);
 }
 assert.throws(()=>teachingTemplateSkeleton('missing','id'),/Choose a teaching diagram/);
});
test('classroom teaching diagrams are separate from private checkpoints and discussion tools',async()=>{
 const {ClassroomTools}=await load('pages/classroom/ClassroomTools.tsx');
 const props={board:{id:'b',canEdit:true,state:'draft',timezone:'UTC'},send:async()=>{},onRestore:async()=>{},onTemplate:async()=>{},checkpoint:async()=>{}};
 const templates=renderToStaticMarkup(h(ClassroomTools,{...props,tab:'templates'}));assert.equal((templates.match(/Insert diagram/g)||[]).length,4);
 const history=renderToStaticMarkup(h(ClassroomTools,{...props,tab:'history'}));assert.match(history,/private to the board owner/);assert.match(history,/Checkpoint name/);
 const readonly=renderToStaticMarkup(h(ClassroomTools,{...props,board:{...props.board,canEdit:false},tab:'history'}));assert.doesNotMatch(readonly,/Save named checkpoint/);
 const discussion=renderToStaticMarkup(h(ClassroomTools,{...props,tab:'comments'}));assert.match(discussion,/Class discussion/);assert.doesNotMatch(discussion,/Checkpoint name|Insert diagram/);
});

test('classroom creates valid multi-page PDF and PowerPoint files with image slides',async()=>{
 const {buildClassroomPdf,buildClassroomSlides}=await load('lib/classroomDocuments.ts');
 const {default:JSZip}=await import('jszip');
 const image={width:1,height:1,data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGOQi6oAAAGKAPE4nKHOAAAAAElFTkSuQmCC'};
 const pages=[{...image,title:'Identity'},{...image,title:'Permissions'}];
 const pdf=new Uint8Array(await buildClassroomPdf('Linux access',pages));
 const text=new TextDecoder('latin1').decode(pdf);assert.match(text,/^%PDF-/);assert.equal((text.match(/\/Type \/Page\b/g)||[]).length,2);
 const slides=await buildClassroomSlides('Linux access',pages),zip=await JSZip.loadAsync(slides);
 assert.equal(Object.keys(zip.files).filter(name=>/^ppt\/slides\/slide\d+\.xml$/.test(name)).length,2);
 const first=await zip.file('ppt/slides/slide1.xml').async('string');assert.match(first,/Identity/);assert.match(first,/<p:pic>/);
 const second=await zip.file('ppt/slides/slide2.xml').async('string');assert.match(second,/Permissions/);
 const notes=await zip.file('ppt/notesSlides/notesSlide1.xml').async('string');assert.match(notes,/Edit the source/);
 await assert.rejects(()=>buildClassroomPdf('Empty',[]),/Add a diagram/);await assert.rejects(()=>buildClassroomSlides('Empty',[]),/Add a diagram/);
});

test('trainer resources share requests, retain content on refresh and clear failed access',async()=>{
 const {createTrainerResourceStore}=await load('lib/trainerResources.ts');let calls=0,resolveRequest,rejectRequest,clock=1000;
 const store=createTrainerResourceStore(()=>{calls++;return new Promise((resolve,reject)=>{resolveRequest=resolve;rejectRequest=reject;});},()=>clock);
 const off=store.subscribe('/batches',()=>{}),offSecond=store.subscribe('/batches',()=>{});const request=store.fetch('/batches');
 await Promise.resolve();assert.equal(calls,1);resolveRequest([{id:'first'}]);await request;
 assert.equal(store.snapshot('/batches').data[0].id,'first');assert.equal(store.snapshot('/batches').loading,false);
 await store.fetch('/batches');assert.equal(calls,1);
 const refresh=store.refresh('/batches');await Promise.resolve();assert.equal(calls,2);assert.equal(store.snapshot('/batches').data[0].id,'first');assert.equal(store.snapshot('/batches').loading,false);assert.equal(store.snapshot('/batches').refreshing,true);
 rejectRequest(new Error('Assignment ended'));await refresh;assert.equal(store.snapshot('/batches').data,null);assert.equal(store.snapshot('/batches').error,'Assignment ended');
 clock+=31000;off();offSecond();store.dispose();
});
test('trainer cache hides another resource and ignores responses after account disposal',async()=>{
 const {createTrainerResourceStore}=await load('lib/trainerResources.ts');let finish,signal;
 const first=createTrainerResourceStore((_path,s)=>{signal=s;return new Promise(resolve=>{finish=resolve;});});
 const request=first.fetch('/workspace');await Promise.resolve();assert.equal(first.snapshot('/batches').data,null);first.dispose();assert.equal(signal.aborted,true);finish({students:['old-account']});await request;assert.equal(first.snapshot('/workspace').data,null);
 const second=createTrainerResourceStore(async()=>({students:['new-account']}));await second.fetch('/workspace');assert.deepEqual(second.snapshot('/workspace').data.students,['new-account']);assert.equal(first.snapshot('/workspace').data,null);second.dispose();
});
test('trainer cache refreshes only subscribed resources and expires navigation data',async()=>{
 const {createTrainerResourceStore}=await load('lib/trainerResources.ts');let now=1000;const calls=[];
 const store=createTrainerResourceStore(async path=>{calls.push(path);return [];},()=>now);
 await store.fetch('/batches');await store.fetch('/workspace');const unsubscribe=store.subscribe('/batches',()=>{});await store.refreshActive();assert.deepEqual(calls,['/batches','/workspace','/batches']);
 now+=31000;await store.fetch('/workspace');assert.equal(calls.at(-1),'/workspace');unsubscribe();store.dispose();
});
test('batch tools stay in the content area and respect teaching permissions',async()=>{
 const {BatchWorkspaceNavigation}=await load('pages/trainer/BatchWorkspaceNavigation.tsx');
 const html=renderToStaticMarkup(h(BatchWorkspaceNavigation,{tab:'sessions',permissions:['batch.read','session.schedule','students.read'],onSelect:()=>{}}));
 assert.match(html,/aria-label="Batch workspace tools"/);assert.match(html,/aria-current="page">Classes/);assert.match(html,/Students/);assert.doesNotMatch(html,/>Reviews<|Invite students|Leave approvals/);
});
test('teaching batches separate current work from history and route reviewers safely',async()=>{
 const {filterTeachingBatches,teachingBatchUrl}=await load('pages/trainer/BatchChooser.tsx');
 const rows=[{id:'current',name:'Weekend DevOps',code:'D-102',courseTitle:'Linux',status:'in_progress'},{id:'past',name:'Earlier DevOps',code:'D-001',courseTitle:'Docker',status:'completed'}];
 assert.deepEqual(filterTeachingBatches(rows,'  DevOps Linux ','active').map(r=>r.id),['current']);assert.deepEqual(filterTeachingBatches(rows,'','history').map(r=>r.id),['past']);assert.equal(filterTeachingBatches(rows,'','all').length,2);
 assert.equal(teachingBatchUrl({id:'review',permissions:['work.review']},'students'),'/trainer/work?view=reviews&batch=review');
});
test('trainer overview keeps a running class visible but excludes ended and canceled sessions',async()=>{
 const {trainerOverview}=await load('lib/trainerOverview.ts');
 const sessions=[{id:'live',status:'scheduled',startsAt:'2026-11-17T10:00:00Z',endsAt:'2026-11-17T11:00:00Z'},{id:'ended',status:'scheduled',startsAt:'2026-11-17T09:00:00Z',endsAt:'2026-11-17T10:00:00Z'},{id:'canceled',status:'canceled',startsAt:'2026-11-17T10:00:00Z',endsAt:'2026-11-17T11:00:00Z'}];
 const result=trainerOverview({sessions},null,'',new Date('2026-11-17T10:30:00Z'));
 assert.deepEqual(result.live.map(r=>r.id),['live']);assert.deepEqual(result.upcoming.map(r=>r.id),['live']);
});
test('loaded trainer overview carries batch scope and hides unauthorized creation actions',async()=>{
 const {TrainerHomeContent}=await load('pages/trainer/TrainerHome.tsx');const idle={loading:false,error:'',refresh:()=>{}};
 const props={name:'Trainer Example',org:{name:'Institute',timezone:'UTC'},batchId:'b',batches:{...idle,data:[{id:'b',name:'Review batch',courseTitle:'DevOps',status:'in_progress',permissions:['work.review']}]},directory:{...idle,data:{students:[],sessions:[]}},work:{...idle,data:{attempts:[{id:'attempt',assignmentId:'assignment',studentName:'Learner',workTitle:'Linux lab',batchId:'b',batchName:'Review batch',status:'received',receivedAt:'2026-11-16T10:00:00Z'}]}},now:new Date('2026-11-17T10:00:00Z'),refresh:()=>{}};
 const html=renderToStaticMarkup(h(StaticRouter,null,h(TrainerHomeContent,props)));
 assert.match(html,/view=reviews&amp;batch=b/);assert.match(html,/assignment=assignment&amp;section=submissions/);assert.doesNotMatch(html,/Schedule a class|Create work|Review student leave requests/);assert.match(html,/Review batch/);
});

test('trainer directories render a bounded first page for a large learner roster',async()=>{
 const {TrainerDirectoryRecords}=await load('pages/trainer/TrainerDirectory.tsx');const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const students=Array.from({length:60},(_,i)=>({id:'learner-'+i,name:'Learner '+i,email:'learner'+i+'@example.test',batchId:'batch',batchName:'DevOps',enrollmentStatus:'enrolled',progress:{done:0,total:3},attendance:{percentage:null,recorded:0,missing:0}}));
 const html=renderToStaticMarkup(h(StaticRouter,null,h(TrainerScope.Provider,{value:{id:'org',name:'Institute',timezone:'UTC'}},h(TrainerDirectoryRecords,{kind:'students',data:{students,attendanceThreshold:75}}))));
 assert.match(html,/1–25 of 60/);assert.match(html,/Page 1 of 3/);assert.match(html,/Learner 24/);assert.doesNotMatch(html,/Learner 25|Learner 59/);assert.match(html,/disabled="">Previous/);
});

test('trainer work filters match the selected view and retain unpublished drafts',async()=>{
 const {workViewFilters,filterWorkItems}=await load('lib/workV6.ts');
 const items=[{id:'draft',state:'draft'},{id:'published',state:'published'}];
 assert.deepEqual(filterWorkItems(items,[],'draft').map(r=>r.id),['draft']);assert.deepEqual(filterWorkItems(items,[],'published').map(r=>r.id),['published']);assert.equal(filterWorkItems(items,[],'closed').length,0);
 assert.equal(workViewFilters('items',true).some(([value])=>value==='draft'),true);assert.equal(workViewFilters('reviews',true).some(([value])=>value==='completed'),false);assert.equal(workViewFilters('reviews',true).some(([value])=>value==='overdue_reviews'),true);
});

test('a saved batch invalidates an in-flight cached workspace response',async()=>{
 const {createTrainerResourceStore}=await load('lib/trainerResources.ts');let finish;let calls=0;
 const store=createTrainerResourceStore(()=>{calls++;return calls===1?new Promise(resolve=>{finish=resolve;}):Promise.resolve({revision:2});});
 const off=store.subscribe('/workspace',()=>{});const pending=store.fetch('/workspace');await Promise.resolve();store.invalidate('/workspace');finish({revision:1});await pending;await store.fetch('/workspace');assert.equal(calls,2);assert.equal(store.snapshot('/workspace').data.revision,2);off();store.dispose();
});

test('batch overview uses pinned delivery and current batch evidence only',async()=>{
 const {batchOverviewModel}=await load('lib/batchWorkspace.ts');
 const batch={id:'b',curriculum:{modules:[{id:'module',lessons:[{id:'lesson'}]}]},students:[{id:'active',enrollmentStatus:'enrolled',attendance:{missing:2}},{id:'past',enrollmentStatus:'withdrawn',attendance:{missing:7}}],records:[{kind:'delivery',status:'taught',lesson_id:'lesson'},{kind:'delivery',status:'taught',lesson_id:'other'},{kind:'followup',status:'resolved'}],sessions:[{id:'old',status:'scheduled',startsAt:'2026-11-16T09:00Z',endsAt:'2026-11-16T10:00Z'},{id:'next',status:'scheduled',startsAt:'2026-11-17T12:00Z',endsAt:'2026-11-17T13:00Z'},{id:'canceled',status:'canceled',startsAt:'2026-11-17T11:00Z',endsAt:'2026-11-17T12:00Z'}]};
 const model=batchOverviewModel(batch,{attempts:[{batchId:'b',status:'received'},{batchId:'other',status:'received'},{batchId:'b',status:'reviewed'}],items:[{batchIds:['b'],state:'published'},{batchIds:['other'],state:'published'}]},{leaves:[{status:'pending'},{status:'approved'}]},new Date('2026-11-17T10:00Z'));
 assert.equal(model.learners.length,1);assert.equal(model.taught,1);assert.equal(model.lessons,1);assert.equal(model.attendanceMissing,2);assert.equal(model.pendingReviews,1);assert.equal(model.pendingLeaves,1);assert.equal(model.next.id,'next');assert.equal(model.missed.length,1);assert.equal(model.items.length,1);
 assert.equal(batchOverviewModel(batch,null,null).pendingReviews,null);
});
test('batch navigation exposes connected sections and clears old record context',async()=>{
 const {batchSections,batchTabSearch,resolveBatchTab}=await load('lib/batchWorkspace.ts');
 assert.deepEqual(batchSections.map(section=>section.id),['overview','teaching','students','work','updates','support','reports']);
 const work=batchSections.find(section=>section.id==='work');assert.deepEqual(work.tabs,['assessments','tasks','projects','reviews']);assert.equal(resolveBatchTab('leaves',['batch.read']),'overview');assert.equal(resolveBatchTab('anything',['work.review']),'assessments');
 const next=batchTabSearch('projects',{builder:'new'});assert.equal(next.toString(),'tab=projects&builder=new');assert.equal(next.has('student'),false);assert.equal(next.has('assignment'),false);
});
test('batch classes distinguish running, unconfirmed, held and canceled occurrences',async()=>{
 const {batchClassRows}=await load('lib/batchWorkspace.ts');const now=new Date('2026-11-17T10:30Z');
 const rows=[{id:'live',topic:'Linux users',trainerName:'Alex',status:'scheduled',startsAt:'2026-11-17T10:00Z',endsAt:'2026-11-17T11:00Z'},{id:'past',topic:'Linux files',trainerName:'Alex',status:'scheduled',startsAt:'2026-11-17T09:00Z',endsAt:'2026-11-17T10:00Z'},{id:'held',topic:'Git',trainerName:'Maya',status:'completed',startsAt:'2026-11-16T10:00Z',endsAt:'2026-11-16T11:00Z'},{id:'canceled',topic:'Docker',status:'canceled',startsAt:'2026-11-17T12:00Z',endsAt:'2026-11-17T13:00Z'}];
 assert.deepEqual(batchClassRows(rows,'upcoming','',now).map(row=>row.id),['live']);assert.deepEqual(batchClassRows(rows,'unconfirmed','',now).map(row=>row.id),['past']);assert.deepEqual(batchClassRows(rows,'completed','',now).map(row=>row.id),['held']);assert.deepEqual(batchClassRows(rows,'all','Linux Alex',now).map(row=>row.id),['live','past']);
});
test('batch work refuses mismatched deep links and isolates new draft activity types',async()=>{
 const {workDetailMatchesScope,workDraftStorageKey}=await load('lib/workV6.ts');
 assert.equal(workDetailMatchesScope({batchId:'other',type:'task'},'b','task'),false);assert.equal(workDetailMatchesScope({batchIds:['b','other'],type:'project'},'b','task'),false);assert.equal(workDetailMatchesScope({batchIds:['b','other'],type:'task'},'b','task'),true);
 const task=workDraftStorageKey('org','trainer','batch','task'),project=workDraftStorageKey('org','trainer','batch','project');assert.notEqual(task,project);assert.notEqual(task,workDraftStorageKey('org','different-trainer','batch','task'));assert.equal(workDraftStorageKey('org','trainer','existing-item','task',true),'v6-work-builder:org:trainer:existing-item');
});
test('embedded batch work has a scoped heading and only its relevant tools',async()=>{
 const {WorkWorkspace}=await load('pages/work/WorkWorkspace.tsx');const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const html=renderPage(()=>h(TrainerScope.Provider,{value:{id:'org',name:'Institute',timezone:'UTC'}},h(WorkWorkspace,{role:'trainer',batchId:'batch',embedded:true,fixedType:'task',views:['items','recipients','reviews']})),'/trainer/batches/batch?tab=tasks');
 assert.match(html,/<h2>Tasks &amp; verification<\/h2>/);assert.match(html,/Recipient progress/);assert.doesNotMatch(html,/Project milestones|Templates &amp; rubrics|<h1>/);
});
test('batch roster defaults to enrolled learners and paginates rather than rendering everyone',async()=>{
 const {BatchStudentRoster}=await load('pages/trainer/BatchStudentRoster.tsx');
 const students=Array.from({length:32},(_,i)=>({id:'s'+i,name:'Student '+i,email:'s'+i+'@example.test',enrollmentStatus:i===31?'withdrawn':'enrolled',progress:{done:1,total:5},attendance:{percentage:null,recorded:0,missing:1}}));
 const html=renderToStaticMarkup(h(BatchStudentRoster,{batch:{name:'DevOps',status:'in_progress',permissions:['students.read'],students},onProfile:()=>{},onFollowup:()=>{},onInvite:()=>{}}));
 assert.match(html,/31 matching students/);assert.match(html,/1–20 of 31/);assert.match(html,/Student 19/);assert.doesNotMatch(html,/Student 20|Student 31|Invite students|Add follow-up/);
});

test('current student metrics agree across pages without mixing legacy history or replacing zero',async()=>{
 const {studentLearningMetrics}=await load('lib/studentLearningMetrics.ts');
 const data={learningMetrics:{publishedResults:0,missing:0,requiredRemaining:2,revisions:1,attendedClasses:3,excusedClasses:1},workV6:{metrics:{publishedResults:99}},assessments:[{attempts:[{status:'published'},{status:'draft'}]}]};
 assert.deepEqual(studentLearningMetrics(data),{publishedResults:0,legacyPublishedResults:1,missing:0,requiredRemaining:2,revisions:1,attendedClasses:3,excusedClasses:1});
 assert.equal(studentLearningMetrics({workV6:{metrics:{publishedResults:4}}}).publishedResults,4);
 assert.equal(studentLearningMetrics({assessments:data.assessments}).publishedResults,0);
});

test('notification destinations stay within each role and the inbox renders useful loading controls',async()=>{
 const {notificationPath}=await load('lib/notifications.ts');
 for(const [user,path] of [[{role:'student'},'/notifications'],[{role:'trainer'},'/trainer/notifications'],[{role:'admin'},'/admin/notifications'],[{role:'admin',managementRole:'owner'},'/management/notifications']])assert.equal(notificationPath(user),path);
 const {NotificationsPage}=await load('pages/NotificationsPage.tsx');
 const page=renderPage(NotificationsPage,'/notifications');
 assert.match(page,/Loading notifications/);assert.match(page,/Unread only/);assert.match(page,/Mark all read/);assert.doesNotMatch(page,/Welcome to LearnHub|mockNotifications/);
});

test('patched classroom ID and math dependencies preserve diagram conversion and safe math rendering',async()=>{
 const {GraphImageConverter}=await import('@excalidraw/mermaid-to-excalidraw/dist/converter/types/graphImage.js');
 const result=GraphImageConverter.convert({width:300,height:200,mimeType:'image/png',dataURL:'data:image/png;base64,AA=='},{});
 assert.equal(result.elements.length,1);const element=result.elements[0];assert.equal(element.fileId.length,21);assert.equal(result.files[element.fileId].id,element.fileId);
 const {default:katex}=await import('katex');
 assert.match(katex.renderToString('x^2 + y^2'),/katex/);
 assert.doesNotMatch(katex.renderToString('\\href{javascript:alert(1)}{x}',{trust:false,throwOnError:false}),/href="javascript:/);
});

test('calendar grids handle month boundaries, leap years and Monday-based weeks',async()=>{
 const {calendarDays,shiftDay,shiftMonth,validDay}=await load('lib/campusCalendar.ts');
 assert.equal(calendarDays('2026-11-17','month').length,42);assert.equal(calendarDays('2026-11-17','month')[0],'2026-10-26');
 assert.deepEqual(calendarDays('2026-11-17','week'),['2026-11-16','2026-11-17','2026-11-18','2026-11-19','2026-11-20','2026-11-21','2026-11-22']);
 assert.equal(calendarDays('2028-02-10','agenda').length,29);assert.equal(calendarDays('2026-11-17','agenda').at(-1),'2026-11-30');
 assert.equal(shiftDay('2026-12-31',1),'2027-01-01');assert.equal(shiftMonth('2026-12-31',1),'2027-01-01');assert.equal(validDay('2026-02-30'),false);
});

test('calendar timezone filtering respects local midnight and exclusive event ends',async()=>{
 const {calendarDay,eventOnDay,filterCalendar}=await load('lib/campusCalendar.ts');
 const e={id:'study:1',kind:'study',title:'Study permission management',batchName:'Personal study',startsAt:'2026-11-17T18:30:00Z',endsAt:'2026-11-18T18:30:00Z',status:'planned'};
 assert.equal(calendarDay(e.startsAt,'Asia/Kolkata'),'2026-11-18');assert.equal(eventOnDay(e,'2026-11-17','Asia/Kolkata'),false);assert.equal(eventOnDay(e,'2026-11-18','Asia/Kolkata'),true);assert.equal(eventOnDay(e,'2026-11-19','Asia/Kolkata'),false);
 assert.equal(filterCalendar([e],['2026-11-18'],'Asia/Kolkata','study','permission study').length,1);assert.equal(filterCalendar([{...e,status:'canceled'}],['2026-11-18'],'Asia/Kolkata','','').length,0);
});

test('calendar exports safe UTC iCalendar records with escaped text and folded Unicode',async()=>{
 const {calendarIcs}=await load('lib/campusCalendar.ts');
 const e={id:'work:1',kind:'assignment',title:'Linux, users;\nBEGIN:VEVENT '+'学'.repeat(40),notes:'Private notes\nPractice groups',batchName:'DevOps',startsAt:'2026-11-17T12:30:00Z',endsAt:'2026-11-17T12:30:00Z',status:'due'};
 const ics=calendarIcs([e],new Date('2026-11-17T00:00:00Z'));assert.match(ics,/BEGIN:VCALENDAR\r\n/);assert.match(ics,/DTSTART:20261117T123000Z/);assert.match(ics,/DTEND:20261117T123100Z/);assert.match(ics,/SUMMARY:Linux\\, users\\;\\nBEGIN:VEVENT/);assert.equal(ics.split('\r\n').filter(line=>line==='BEGIN:VEVENT').length,1);
 for(const line of ics.split('\r\n'))assert.ok(new TextEncoder().encode(line).length<=75);
});

test('connected calendar presents month, week, agenda and study controls without fabricated schedules',async()=>{
 const {CalendarPage}=await load('pages/CalendarPage.tsx');
 const html=renderPage(CalendarPage,'/calendar?date=2026-11-17&view=month&tz=Asia%2FKolkata');
 for(const text of ['Make room for progress','November 2026','Calendar view','Unread only'].slice(0,3))assert.match(html,new RegExp(text));
 for(const text of ['month','week','agenda','Study block','Calendar timezone','Search calendar','Personal study blocks','Loading your calendar'])assert.ok(html.includes(text),text);
 assert.doesNotMatch(html,/Mark Chen|DAILY BATCH|Orivian Virtual Room A|Live Classroom Ready|Schedule class/);
});

test('studio creates editable diagram skeletons with unique frame bindings and safe selected layout',async()=>{
 const {aiDiagramSkeleton,selectedLayout}=await load('lib/classroomStudio.ts');
 const result=aiDiagramSkeleton({title:'Pipeline',nodes:[{id:'build',label:'Build'},{id:'deploy',label:'Deploy'}],edges:[{from:'build',to:'deploy',label:'Artifact'}]},'unit',300,100);
 assert.equal(result.length,4);assert.equal(result[0].type,'frame');assert.equal(new Set(result.map(e=>e.id)).size,4);assert.equal(result[3].start.id,'unit-build');assert.equal(result[3].end.id,'unit-deploy');
 assert.throws(()=>aiDiagramSkeleton({nodes:[{id:'x',label:'One'},{id:'x',label:'Two'}],edges:[]},'bad'),/unique/);
 const layout=selectedLayout([{id:'keep',type:'text',text:'Login',x:1,y:2,width:10,height:20,private:'not sent',dataURL:'not sent'},{id:'hidden',type:'text',text:'Excluded'}],{keep:true});assert.match(layout,/Login/);assert.doesNotMatch(layout,/not sent|Excluded/);assert.throws(()=>selectedLayout([],{}),/Select/);
});

test('Mermaid drawing mode accepts regular diagram labels and rejects external or configurable content',async()=>{
 const {validateMermaidSource}=await load('lib/classroomStudio.ts');
 assert.match(validateMermaidSource('flowchart LR\n A[Build image] --> B[Registry]'),/Build image/);
 for(const value of ['%%{init: {securityLevel: loose}}%%\nflowchart LR','flowchart LR\nclick A "https://example.test"','flowchart LR\nA[<img src=x>]','flowchart LR\nclassDef a fill:url(//external.test/track)'])assert.throws(()=>validateMermaidSource(value),/plain diagram/);
});

test('Classroom exposes a private student studio, optional AI setup and explicit publication controls',async()=>{
 const {ClassroomPage}=await load('pages/classroom/ClassroomPage.tsx');const studio=renderPage(ClassroomPage,'/classroom?space=personal');assert.match(studio,/New personal drawing/);assert.match(studio,/Private|private/);assert.doesNotMatch(studio,/New teaching board|Present to batch/);
 const {ClassroomAIPanel}=await load('pages/classroom/ClassroomAIPanel.tsx');const ai=renderToStaticMarkup(h(ClassroomAIPanel,{board:{id:'board',organizationId:'org'},api:{current:null},insert:async()=>{}}));assert.match(ai,/Configure AI provider/);assert.match(ai,/provider billing/);assert.match(ai,/Wireframe to HTML/);assert.match(ai,/disabled=""/);
 const {ClassroomSharePanel}=await load('pages/classroom/ClassroomSharePanel.tsx');const share=renderToStaticMarkup(h(ClassroomSharePanel,{board:{id:'board'},save:async()=>{},revision:()=>1}));assert.match(share,/Later edits to the original are not published/);assert.match(share,/Anyone with its link/);assert.doesNotMatch(share,/type="checkbox"[^>]*checked/);
});

test('live presentation following uses only a valid owner viewport and clamps zoom',async()=>{
 const {presenterViewport}=await load('lib/classroomStudio.ts');
 assert.equal(presenterViewport([{isOwner:false,viewport:{scrollX:100,scrollY:20,zoom:1}}]),null);
 assert.equal(presenterViewport([{isOwner:true,viewport:{scrollX:NaN,scrollY:20,zoom:1}}]),null);
 assert.deepEqual(presenterViewport([{isOwner:true,viewport:{scrollX:100,scrollY:20,zoom:100}}]),{scrollX:100,scrollY:20,zoom:{value:30}});
});


test('collaboration save acknowledgements normalize scene key order before dirty checks',async()=>{
 const {cleanClassroomScene}=await load('lib/classroom.ts');
 const elements=[{id:'a',type:'rectangle',version:2}],files={},appState={gridSize:20,viewBackgroundColor:'#fff'};
 const acknowledgement={elements,files,appState};
 const saved=cleanClassroomScene(acknowledgement.elements,acknowledgement.appState,acknowledgement.files);
 assert.equal(JSON.stringify(saved),JSON.stringify(cleanClassroomScene(elements,appState,files)));
});

test('trainer class composer selects the assigned track, module and content before its title',async()=>{
 const {SyllabusContentSelect}=await load('components/workflow/SyllabusContentSelect.tsx');
 const {syllabusLessons}=await load('lib/syllabusDelivery.ts');
 const batch={id:'b',curriculum:{courses:[mockCourses[0],mockCourses[1]]}},row=syllabusLessons(batch)[0];
 const html=renderToStaticMarkup(h(SyllabusContentSelect,{batch,value:row,change:()=>{}}));
 assert.match(html,/Choose what you’ll teach/);assert.match(html,/Linux/);assert.match(html,/Networking/);assert.match(html,/Content \/ lesson/);assert.ok(html.indexOf('>Track<')<html.indexOf('>Module<'));assert.ok(html.includes(row.lessonTitle.replaceAll('&','&amp;')));
 const {BatchClassForm}=await load('components/workflow/BatchClassForm.tsx');const {TrainerScope}=await load('pages/trainer/shared.tsx');
 const form=renderToStaticMarkup(h(StaticRouter,null,h(AuthProvider,null,h(TrainerScope.Provider,{value:{id:'o'}},h(BatchClassForm,{batch:{...batch,name:'Teaching batch',timezone:'Asia/Kolkata',startsAt:'2026-11-17T00:00:00Z'},initialLesson:row,close:()=>{},saved:()=>{}})))));
 assert.ok(form.indexOf('Content / lesson')<form.indexOf('Class topic'));assert.match(form,/Learning objectives/);assert.match(form,/Class agenda/);assert.match(form,/visible to enrolled students/);
});
test('AI activity drafts preserve recipients, deadlines and publication controls and reject stale scope',async()=>{
 const {applyWorkAIDraft}=await load('lib/trainerPlanning.ts');const {workDefaults}=await load('lib/workV6.ts');
 const spec={...workDefaults('b','Asia/Kolkata','project'),courseId:'c1',moduleId:'m1',lessonId:'l1',sessionId:'s1',studentIds:['learner'],opensAt:'2026-11-18T00:00:00Z',dueAt:'2026-11-24T00:00:00Z',cutoffAt:'2026-11-26T00:00:00Z'};
 const result={batchId:'b',kind:'project',source:{courseId:'c1',moduleId:'m1',lessonId:'l1',lessonTitle:'Users and groups'},draft:{title:'Access project',description:'Practical access',objectives:'Demonstrate access',instructions:'Use a disposable lab',deliverables:['Evidence'],acceptance:['Reproducible'],effortMinutes:120,milestones:[{title:'Plan',instructions:'Design the lab'},{title:'Build',instructions:'Verify outcomes'}],batchIds:['attacker'],opensAt:'2000-01-01T00:00:00Z',graded:false}};
 const next=applyWorkAIDraft(spec,result);
 for(const name of ['batchIds','studentIds','opensAt','dueAt','cutoffAt','sessionId','graded','rubric','acceptedEvidence','requiredEvidence'])assert.deepEqual(next[name],spec[name],name);
 assert.equal(next.title,'Access project');assert.equal(next.topic,'Users and groups');assert.equal(next.milestones.length,2);assert.equal(next.milestones[1].dueAt,spec.dueAt.replace('Z','.000Z'));assert.deepEqual(next.milestones[1].dependsOn,['ai_stage_1']);assert.equal(spec.title,'');
 for(const changed of [{...spec,lessonId:'other'},{...spec,batchIds:['other']},{...spec,type:'assignment'},{...spec,batchIds:['b','other']}])assert.throws(()=>applyWorkAIDraft(changed,result),/selection/);
});
test('today class defaults are future times in the batch timezone after the evening slot',async()=>{
 const {initialClassTimes}=await load('components/workflow/BatchClassForm.tsx');
 const batch={timezone:'Asia/Kolkata',startsAt:'2026-11-01T00:00:00Z'};
 assert.deepEqual(initialClassTimes(batch,'2026-11-17',new Date('2026-11-17T15:01:00Z')),{starts:'2026-11-17T21:30',ends:'2026-11-17T22:30'});
 assert.deepEqual(initialClassTimes(batch,'2026-11-18',new Date('2026-11-17T15:01:00Z')),{starts:'2026-11-18T18:00',ends:'2026-11-18T19:00'});
});
test('class agendas and objectives travel with calendar exports',async()=>{
 const {calendarIcs}=await load('lib/campusCalendar.ts');
 const ics=calendarIcs([{id:'class:a',kind:'class',title:'Linux lab',batchName:'DevOps',startsAt:'2026-11-20T10:00:00Z',endsAt:'2026-11-20T11:00:00Z',objectives:'Verify identity',agenda:'Demo\nPractice',status:'scheduled'}]);
 assert.match(ics,/DESCRIPTION:DevOps\\nVerify identity\\nDemo\\nPractice/);
});

test('learning workspace allocates equal thirds and keeps focus modes available',async()=>{
 const {learningColumns}=await load('lib/learningChatGPT.ts');
 assert.deepEqual(learningColumns(true,true),[1/3,1/3,1/3]);assert.equal(learningColumns(true,true).reduce((a,b)=>a+b),1);
 assert.deepEqual(learningColumns(false,false),[1,0,0]);assert.deepEqual(learningColumns(true,false),[.6,.4,0]);assert.deepEqual(learningColumns(false,true),[.5,0,.5]);
});
test('ChatGPT lesson prompts share only chosen text and block credentials',async()=>{
 const {lessonChatPrompt}=await load('lib/learningChatGPT.ts');
 const context={course:'Linux',module:'User management',lesson:'Groups',question:'Explain supplementary groups.'};
 const prompt=lessonChatPrompt(context);assert.match(prompt,/Linux: User management → Groups/);assert.match(prompt,/Explain supplementary groups/);assert.doesNotMatch(prompt,/Lesson excerpt I chose to share/);assert.match(prompt,/do not assume access to my terminal/);
 assert.match(lessonChatPrompt({...context,excerpt:'Use id to inspect membership.'}),/Lesson excerpt I chose to share:\nUse id/);
 assert.throws(()=>lessonChatPrompt({...context,excerpt:'x'.repeat(6001)}),/shorter/);
 assert.throws(()=>lessonChatPrompt({...context,excerpt:'-----BEGIN OPENSSH PRIVATE KEY-----\nnot-for-sharing'}),/credentials/);
 assert.throws(()=>lessonChatPrompt({...context,question:'sk-proj-'+ 'a'.repeat(40)}),/credentials/);
});
test('learning chat provides in-panel messages and clearly identifies personal API billing',async()=>{
 const {LearningChatGPTPanel}=await load('components/learning/LearningChatGPTPanel.tsx');
 const html=renderToStaticMarkup(h(LearningChatGPTPanel,{course:'Linux',module:'Users',lesson:'Groups',close:()=>{}}));
 assert.match(html,/Send message/);assert.match(html,/Your message/);assert.match(html,/separately from ChatGPT Plus/);assert.match(html,/Lesson conversation/);assert.match(html,/Terminal output is never collected/);
 assert.doesNotMatch(html,/<iframe|Open ChatGPT beside lesson|Account connected|Using ChatGPT plan/);
});

test('authentication handles empty proxy errors and preserves API rejection messages',async()=>{
 const {readAuthResponse}=await load('lib/api.ts');
 await assert.rejects(()=>readAuthResponse(new Response('',{status:500})),/sign-in service is unavailable/);
 await assert.rejects(()=>readAuthResponse(new Response('<html>Bad gateway</html>',{status:502})),/sign-in service is unavailable/);
 await assert.rejects(()=>readAuthResponse(new Response('null',{status:200})),/invalid response/);
 await assert.rejects(()=>readAuthResponse(new Response(JSON.stringify({detail:'Incorrect email or password'}),{status:401})),/Incorrect email or password/);
 assert.deepEqual(await readAuthResponse(new Response(JSON.stringify({access_token:'test-token'}))),{access_token:'test-token'});
});

test('learning chat effects never return the browser scrolling promise as a cleanup',async()=>{
 const {readFile}=await import('node:fs/promises');
 const ts=await import('typescript');
 const source=await readFile(new URL('../src/components/learning/LearningChatGPTPanel.tsx',import.meta.url),'utf8');
 const effects=[];let refs=0,states=0,scrolled=false;
 const runtime={...React,useState:value=>[++states===2?true:value,()=>{}],useEffect:callback=>effects.push(callback),useRef:value=>({current:++refs===3?{scrollIntoView:()=>{scrolled=true;return Promise.resolve();}}:value})};
 const api={apiFetch:async()=>new Response(JSON.stringify({configured:false,model:''}))};
 const output=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const exported={};const promptHelpers=await load('lib/learningChatGPT.ts');
 new Function('require','exports',output)(name=>name==='react'?runtime:name==='../../lib/api'?api:name==='../../lib/learningChatGPT'?promptHelpers:name==='../ui/Button'?{Button}:new Proxy({},{get:()=>()=>null}),exported);
 const element=exported.LearningChatGPTPanel({course:'Linux',module:'Users',lesson:'Groups',close:()=>{}});
 const markup=renderToStaticMarkup(element);assert.match(markup,/Find my models/);assert.match(markup,/Suggested starting model: gpt-4.1-mini/);
 const cleanups=effects.map(effect=>effect());
 assert.equal(scrolled,true);
 for(const cleanup of cleanups)assert.ok(cleanup===undefined||typeof cleanup==='function','Effects may return only a cleanup function or undefined.');
 for(const cleanup of cleanups)cleanup?.();
});

test('third assistant panel offers local Codex without an API chat switch',async()=>{
 const {LearningAssistantPanel}=await load('components/learning/LearningAssistantPanel.tsx');
 const html=renderToStaticMarkup(h(AuthProvider,null,h(LearningAssistantPanel,{course:'Linux',module:'Users',lesson:'Groups',close:()=>{}})));
 assert.doesNotMatch(html,/API chat|Assistant connection/);assert.match(html,/Local Codex assistant/);assert.match(html,/npm run codex:companion/);assert.match(html,/Pairing code/);assert.match(html,/Ask Codex/);assert.match(html,/Send to Codex/);
 assert.doesNotMatch(html,/OpenAI API key|Open ChatGPT beside lesson|Account connected|Signed in to Codex/);
});

test('connected Codex reserves the pane for conversation and a bottom composer',async()=>{
 const {readFile}=await import('node:fs/promises');const ts=await import('typescript');
 const source=await readFile(new URL('../src/components/learning/LearningCodexPanel.tsx',import.meta.url),'utf8');
 let state=0;
 const states={2:true,3:{workspace:'/student/project',account:{type:'chatgpt',email:'student@example.test',planType:'plus'},threadId:null,turnId:null},4:false,6:[{id:'u',role:'user',text:'Explain users and groups in Linux.'},{id:'a',role:'assistant',text:'A user identifies an account. Groups help you grant shared access.\n\nTry `id` in your disposable lab and inspect the primary and supplementary groups.'}]};
 const runtime={...React,useState:value=>[++state in states?states[state]:value,()=>{}],useEffect:()=>{},useRef:value=>({current:value})};
 const output=ts.transpileModule(source,{compilerOptions:{jsx:ts.JsxEmit.React,module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 const promptHelpers=await load('lib/learningChatGPT.ts');
 const exported={};new Function('require','exports',output)(name=>name==='react'?runtime:name==='../../context/AuthContext'?{useAuth:()=>({user:{id:'fixture-student'}})}:name==='../ui/Button'?{Button}:name==='../../lib/learningChatGPT'?promptHelpers:new Proxy({},{get:()=>()=>null}),exported);
 const accountPanel=exported.LearningCodexPanel({course:'Linux',module:'User management',lesson:'User & Group Management',close:()=>{}});assert.equal(accountPanel.key,'fixture-student','Account changes must remount conversation state rather than reuse the previous transcript.');
 const markup=renderToStaticMarkup(accountPanel);
 assert.match(markup,/data-codex-connected="true"/);assert.match(markup,/Connected · Read only/);assert.match(markup,/Codex conversation/);assert.match(markup,/learning-codex-footer/);assert.match(markup,/Log out/);assert.match(markup,/New Codex chat/);assert.match(markup,/Saved conversations/);assert.match(markup,/Choose Codex model/);assert.match(markup,/Codex connection settings/);
 assert.doesNotMatch(markup,/Pairing code|npm run codex:companion|Signed in to Codex|Sign out of local Codex/);
 state=0;const trainerMarkup=renderToStaticMarkup(exported.LearningCodexPanel({trainer:true,course:'Linux',module:'Users',lesson:'Groups',close:()=>{},suggestions:[{label:'Draft assignment',text:'Create an assignment.'}]}));assert.match(trainerMarkup,/Draft assignment/);assert.match(trainerMarkup,/designing or reviewing learner work/);assert.doesNotMatch(trainerMarkup,/Explore my codebase|Practise this lesson|Conversation mode/);
});

test('Codex sends general messages unchanged and attaches lesson titles only by choice',async()=>{
 const {codexMessage,visibleCodexPrompt}=await load('lib/learningChatGPT.ts');
 const context={course:'Linux',module:'Users',lesson:'Groups'};
 assert.equal(codexMessage({...context,question:'hi'}),'hi');assert.equal(codexMessage({...context,question:'  Help me design an API.  '}),'Help me design an API.');
 const contextual=codexMessage({...context,question:'Explain this lesson',includeLesson:true});assert.match(contextual,/Optional lesson reference: Linux → Users → Groups/);assert.equal(visibleCodexPrompt(contextual),'Explain this lesson');assert.equal(visibleCodexPrompt('hi'),'hi');assert.doesNotMatch(contextual,/Ask me a short understanding check|Explain step by step for a beginner/);
 assert.throws(()=>codexMessage({question:'sk-proj-'+'x'.repeat(40)}),/credentials/);
});
test('assistant Markdown renders formatting, streaming code and safe links without executing HTML',async()=>{
 const {ChatMarkdown}=await load('components/learning/ChatMarkdown.tsx');
 const html=renderToStaticMarkup(h(ChatMarkdown,{content:'Hello **there**. Use `id`.\n\n1. First\n2. Second\n\n```bash\nwhoami\nid\n```\n\n[Docs](https://example.com)\n\n<script>alert(1)</script>\n\n[bad](javascript:alert%281%29)\n\n![tracking](https://example.com/pixel.png)'}));
 assert.match(html,/<strong>there<\/strong>/);assert.match(html,/<code>id<\/code>/);assert.match(html,/<ol(?: [^>]*)?>/);assert.match(html,/<li>/);assert.match(html,/<pre[^>]*><code>whoami\nid<\/code><\/pre>/);assert.match(html,/Copy code/);assert.match(html,/href="https:\/\/example.com\/"/);
 assert.doesNotMatch(html,/<script|href="javascript:|<img|Run in/);assert.match(html,/&lt;script&gt;/);
 const streamed=renderToStaticMarkup(h(ChatMarkdown,{content:'```python\nprint("hello")'}));assert.match(streamed,/<pre/);assert.match(streamed,/print/);
 const table=renderToStaticMarkup(h(ChatMarkdown,{content:'| A | B |\n|---|---|\n| **one** | two |'}));assert.match(table,/<table>/);assert.match(table,/<strong>one<\/strong>/);
});

test('classroom tool panels expose independent full-screen and close actions',async()=>{
 const {ClassroomToolFrame}=await load('pages/classroom/ClassroomToolFrame.tsx');
 for(const title of ['Mermaid diagrams','AI assistant','Teaching diagrams','Drawing tools']){
  const html=renderToStaticMarkup(h(ClassroomToolFrame,{title,close:()=>{}},h('textarea',{defaultValue:'Keep this draft while expanding.'})));
  assert.match(html,new RegExp('Open '+title+' full screen'));assert.match(html,new RegExp('Close '+title));assert.match(html,/Keep this draft while expanding/);assert.match(html,/role="region"/);
 }
});

test('canvas header leaves generators in native More tools and offers browser full screen',async()=>{
 const {ClassroomDiagramMenu}=await load('pages/classroom/ClassroomDiagramMenu.tsx');
 const html=renderToStaticMarkup(h(ClassroomDiagramMenu,{openTool:()=>{},activate:()=>{},fullscreen:false,toggleFullscreen:()=>{}}));
 assert.doesNotMatch(html,/Diagram tools and generators/);assert.match(html,/Browser full screen/);
 const reader=renderToStaticMarkup(h(ClassroomDiagramMenu,{openTool:()=>{},activate:()=>{},fullscreen:true,toggleFullscreen:()=>{},readOnly:true}));
 assert.doesNotMatch(reader,/Diagram tools and generators/);assert.match(reader,/Exit browser full screen/);
});

test('student board keeps planning separate from submitted and verified outcomes',async()=>{
 const {studentBoardColumn,studentBoardCanMove}=await load('lib/studentWorkBoard.ts');
 assert.equal(studentBoardColumn({state:'not_started'}),'todo');assert.equal(studentBoardColumn({state:'in_progress'}),'in_progress');
 assert.equal(studentBoardColumn({state:'not_started',boardPosition:{status:'backlog'}}),'backlog');
 assert.equal(studentBoardColumn({state:'not_started',boardPosition:{status:'blocked'}}),'blocked');
 for(const state of ['submitted','under_review','completed']){const row={state,boardPosition:{status:'backlog'}};assert.equal(studentBoardCanMove(row),false);assert.equal(studentBoardColumn(row),state==='completed'?'completed':'review');}
 const {StudentWorkBoard}=await load('pages/work/StudentWorkBoard.tsx');
 const html=renderToStaticMarkup(h(StudentWorkBoard,{rows:[{id:'a',type:'task',title:'Inspect Linux identities',state:'not_started',batchName:'Linux cohort',courseTitle:'Linux',dueAt:'2026-12-01T10:00:00Z',trainerName:'Trainer',effortMinutes:30}],open:()=>{},refresh:()=>{}}));
 for(const text of ['Your work board','Backlog','To do','In progress','Doubts / Blocked','In review','Completed','Inspect Linux identities','Move Inspect Linux identities'])assert.ok(html.includes(text),text);
 assert.match(html,/Doubts are personal planning notes/);assert.match(html,/draggable="true"/);
});

test('syllabus chat attaches chosen content only and bounds the excerpt',async()=>{
 const {syllabusCodexMessage,codexMessage}=await load('lib/learningChatGPT.ts');
 const track={id:'linux',title:'Linux',modules:[{id:'users',title:'Users',lessons:[{id:'groups',title:'Groups',content:'Use id to inspect supplementary groups.'},{id:'permissions',title:'Permissions',content:'Private unrelated lesson text.'}]}]};
 const text=syllabusCodexMessage('Explain this',track,'users','groups');assert.match(text,/Use id to inspect/);assert.doesNotMatch(text,/Private unrelated lesson/);assert.equal(codexMessage({question:'hi'}),'hi');
 assert.throws(()=>syllabusCodexMessage('Explain',track,'users','unknown'),/Choose a track/);
 track.modules[0].lessons[0].content='x'.repeat(6000);const excerpt=syllabusCodexMessage('Explain',track,'users','groups');assert.match(excerpt,/limited to the first 5,000/);assert.ok(excerpt.length<6000);
 track.modules[0].lessons[0].content='-----BEGIN OPENSSH PRIVATE KEY-----';assert.throws(()=>syllabusCodexMessage('Explain',track,'users','groups'),/credentials/);
});

test('API response errors preserve status and handle empty or non-JSON upstream replies',async()=>{
 const {readApiResponse}=await load('lib/api.ts');
 const valid=await readApiResponse(new Response(JSON.stringify({ok:true})));assert.deepEqual(valid,{ok:true});
 await assert.rejects(()=>readApiResponse(new Response('',{status:503})),error=>error.status===503&&/unavailable|try again/i.test(error.message));
 await assert.rejects(()=>readApiResponse(new Response('<html>Bad gateway</html>',{status:502})),error=>error.status===502&&!/Unexpected token|<html>/.test(error.message));
 await assert.rejects(()=>readApiResponse(new Response(JSON.stringify({detail:[{loc:['body','title'],msg:'Field required'}]}),{status:422})),error=>error.status===422&&/title.*Field required/.test(error.message));
 await assert.rejects(()=>readApiResponse(new Response('',{status:200})),/invalid response/i);
 await assert.rejects(()=>readApiResponse(new Response(JSON.stringify({detail:'Your revision changed.'}),{status:409})),error=>error.status===409&&error.message==='Your revision changed.');
});

test('trainer assistant permits content fields and rejects sensitive or disabled targets',async()=>{
 const {trainerFieldAllowed}=await load('lib/trainerFieldTarget.ts');
 const content={tagName:'TEXTAREA',type:'textarea',label:'Learning objectives',name:'objectives',id:'objectives',autocomplete:'',disabled:false,readOnly:false};
 assert.equal(trainerFieldAllowed(content),true);
 for(const changes of [{type:'password',tagName:'INPUT'},{type:'email',tagName:'INPUT'},{label:'API key'},{label:'Notes',name:'access_token'},{label:'Notes',id:'private-key'},{autocomplete:'current-password'},{autocomplete:'cc-number'},{disabled:true},{readOnly:true},{tagName:'SELECT'}])assert.equal(trainerFieldAllowed({...content,...changes}),false,JSON.stringify(changes));
 assert.equal(trainerFieldAllowed({...content,tagName:'INPUT',type:'text',label:'Title'}),true);
});

test('redesigned trainer overview distinguishes errors, live teaching and closed batches',async()=>{
 const {TrainerHomeContent}=await load('pages/trainer/TrainerHome.tsx');const idle={loading:false,error:'',refresh:()=>{}};
 const props={name:'Trainer Example',org:{name:'Institute',timezone:'Asia/Kolkata'},batchId:'b',batches:{...idle,data:[{id:'b',name:'DevOps cohort',status:'in_progress',permissions:['session.schedule','work.create']}]},directory:{...idle,data:{students:[],sessions:[{id:'live',batchId:'b',batchName:'DevOps cohort',topic:'Live Linux workshop',status:'scheduled',startsAt:'2026-11-18T10:00:00Z',endsAt:'2026-11-18T11:00:00Z'}]}},work:{...idle,data:{attempts:[]}},now:new Date('2026-11-18T10:30:00Z'),refresh:()=>{}};
 const render=updates=>renderToStaticMarkup(h(StaticRouter,null,h(TrainerHomeContent,{...props,...updates})));
 const live=render({});assert.match(live,/Happening now/);assert.match(live,/Open current class/);assert.match(live,/class=live/);assert.match(live,/Your teaching batches/);assert.equal((live.match(/<h1>/g)||[]).length,1);
 const error=render({directory:{...idle,data:null,error:'Connection interrupted'}});assert.match(error,/schedule couldn’t be loaded/);assert.doesNotMatch(error,/Make room for your next lesson|No upcoming classes scheduled/);
 const closed=render({batches:{...idle,data:[{...props.batches.data[0],status:'completed'}]},directory:{...idle,data:{students:[],sessions:[]}}});assert.doesNotMatch(closed,/Schedule a class|Create work/);assert.match(closed,/View class history/);
});

test('trainer planning uses the signed-in assistant without API key setup',async()=>{
 const {readFile}=await import('node:fs/promises');
 const classForm=await readFile(new URL('../src/components/workflow/BatchClassForm.tsx',import.meta.url),'utf8');
 const builder=await readFile(new URL('../src/pages/work/WorkBuilder.tsx',import.meta.url),'utf8');
 assert.match(classForm,/TrainerAssistantDock embedded/);assert.doesNotMatch(classForm,/TrainerAIDraft/);
 assert.match(builder,/TrainerWorkChat/);assert.doesNotMatch(builder,/TrainerAIDraft|Save AI connection|OpenAI API key|Generate &amp; apply draft/);
});

test('trainer class dialog reserves an assistant slot outside the editable form',async()=>{
 const {Dialog}=await load('pages/management/shared.tsx');
 const html=renderToStaticMarkup(h(Dialog,{title:'Plan class',onClose:()=>{}},h('form',{id:'class-editor'},h('textarea',{name:'agenda'}))));
 assert.match(html,/<\/form><div data-dialog-assistant-slot="true"><\/div>/);
 assert.equal((html.match(/data-dialog-assistant-slot/g)||[]).length,1);
});

test('student dashboard prioritizes real shared work and excludes completed and submitted activities',async()=>{
 const {StudentDashboardContent}=await load('pages/student/StudentDashboardContent.tsx');
 const data={batches:[],courses:[],study:{completedLessons:[]},sessions:[],announcements:[],learningMetrics:{missing:1,requiredRemaining:1,revisions:1,publishedResults:0},workV6:{assignments:[{id:'needs-action',title:'Fix file ownership',batchName:'Linux cohort',state:'changes_requested',dueAt:'2026-12-01T12:00:00Z',timezone:'Asia/Kolkata'},{id:'done',title:'Completed hidden sample',state:'completed'},{id:'sent',title:'Submitted hidden sample',state:'submitted'}]}};
 const Page=()=>h(StudentDashboardContent,{data});const html=renderPage(Page,'/dashboard');
 assert.match(html,/Fix file ownership/);assert.match(html,/assignment=needs-action/);assert.match(html,/No assigned tracks yet/);assert.match(html,/Revisions requested/);assert.doesNotMatch(html,/Completed hidden sample|Submitted hidden sample|Begin with Linux|DevOps Academy|V6 learning workspace/);
});

test('Module 9 includes the supplied logging guide, navigable subparts and valid Python',async()=>{
 const {module9Guide,resolveModuleGuideLink}=await load('data/moduleGuides.ts');
 const {splitModule1Parts}=await load('lib/module1Parts.ts');
 assert.deepEqual(mockCourses[0].modules[8].lessons.map(item=>item.id),['l_9_guide']);
 const {parts}=splitModule1Parts(module9Guide.content,9);assert.equal(parts.length,18);assert.ok(parts.every(part=>part.steps.length>0));assert.equal(parts[0].id,'m9-part-1');
 for(let i=1;i<=5;i++)assert.equal(resolveModuleGuideLink('l_9_'+i),'l_9_guide');
 for(const term of ['Persistent storage','journalctl','logrotate','dmesg','CloudWatch','Final capstone','Never log secrets','Prometheus','OpenTelemetry','Fluent Bit','one Linux incident, three signals'])assert.ok(module9Guide.content.includes(term),term);
 assert.doesNotMatch(module9Guide.content,/&#x20;|import loggingimport sys/);
 assert.doesNotMatch(module9Guide.content,/0\/40 tasks|Open next practical lab|Select a question to reveal/);
 assert.equal(parts[14].steps.length,8);
 for(const block of module9Guide.content.matchAll(/```bash\n([\s\S]*?)\n```/g))assert.equal(spawnSync('/bin/bash',['-n'],{input:block[1],encoding:'utf8'}).status,0,block[1]);
 const {Module1PartReader}=await load('components/learning/Module1PartReader.tsx');
 const rendered=renderToStaticMarkup(h(Module1PartReader,{moduleNumber:9,content:module9Guide.content,userId:'module9-review',checkedParts:[],guideComplete:false,onCheckParts:()=>true,onComplete:()=>{}}));
 assert.match(rendered,/Module 9/);assert.match(rendered,/18 parts/);assert.match(rendered,/Final capstone/);

 const python=module9Guide.content.match(/```python\n([\s\S]*?)\n```/)[1];assert.equal(spawnSync('python3',['-c','import ast,sys;ast.parse(sys.stdin.read())'],{input:python,encoding:'utf8'}).status,0);
});

test('logging query builder generates allowlisted filters without running commands',async()=>{
 const {logQuery}=await load('lib/logQuery.ts');
 assert.equal(logQuery('nginx.service','1 hour ago','warning',false),'sudo journalctl -u nginx.service -p warning --since "1 hour ago" --no-pager');
 assert.match(logQuery('sshd.service','today','err',true),/--follow$/);
 assert.throws(()=>logQuery('nginx; rm -rf /','today','err',false));assert.throws(()=>logQuery('nginx.service','$(id)','err',false));
 const {LogQueryBuilder}=await load('components/learning/LogQueryBuilder.tsx');const html=renderToStaticMarkup(h(LogQueryBuilder));assert.match(html,/Minimum severity/);assert.match(html,/Copy command/);assert.match(html,/nothing runs automatically/);assert.doesNotMatch(html,/Run in terminal/);
});

test('trainer lecture planner offers six editable starter topics without inventing recorded dates',async()=>{
 const {LecturePlanner,starterLectureTitles}=await load('pages/trainer/LecturePlanner.tsx');
 const {TrainerScope}=await load('pages/trainer/shared.tsx');
 assert.equal(starterLectureTitles.length,6);assert.equal(starterLectureTitles[0],'Introduction to DevOps');assert.equal(starterLectureTitles[1],'Introduction to Linux');
 const html=renderToStaticMarkup(h(StaticRouter,null,h(AuthProvider,null,h(TrainerScope.Provider,{value:{id:'org',name:'Institute',timezone:'Asia/Kolkata'}},h(LecturePlanner,{batch:{id:'b',name:'DevOps batch',permissions:['lesson.prepare'],status:'in_progress'}})))));
 assert.match(html,/Lecture planner/);assert.match(html,/Add lecture/);assert.match(html,/Loading teaching records/);assert.doesNotMatch(html,/6 completed|Date not recorded|API key/);
});

test('class content uses multiple checkboxes including chapters of the Module 9 guide',async()=>{
 const {SyllabusContentSelect}=await load('components/workflow/SyllabusContentSelect.tsx');const {module9Guide}=await load('data/moduleGuides.ts');
 const batch={curriculum:{courses:[{id:'c1',title:'Linux',modules:[{id:'m9',title:'Log Management',lessons:[{id:module9Guide.id,title:module9Guide.title}]}]}]}};
 const html=renderToStaticMarkup(h(SyllabusContentSelect,{batch,value:{courseId:'c1',moduleId:'m9',lessonId:module9Guide.id,lessonIds:[module9Guide.id],selectedParts:{[module9Guide.id]:[1,2]}},change:()=>{}}));
 assert.equal((html.match(/type="checkbox"/g)||[]).length,19);assert.equal((html.match(/checked=""/g)||[]).length,3);assert.match(html,/2 chapters selected/);assert.match(html,/Select all in module/);assert.match(html,/Clear all/);assert.match(html,/journalctl/);
});

test('teaching completion checkboxes preserve partial chapters and support reopening a whole lesson',async()=>{
 const {toggleTaughtChapter,parseNextClassDraft,nextClassPrompt}=await load('lib/nextClassPlan.ts');
 assert.deepEqual(toggleTaughtChapter({guide:[]},'guide',2,3,false),{guide:[1,3]});
 assert.deepEqual(toggleTaughtChapter({guide:[1]},'guide',1,3,false),{});
 assert.deepEqual(toggleTaughtChapter({},'guide',2,3,true),{guide:[2]});
 assert.throws(()=>parseNextClassDraft('Hello'),/JSON draft/);assert.throws(()=>parseNextClassDraft('{"title":"x"}'),/title, objectives and agenda/);
 assert.equal(parseNextClassDraft('```json\n{"title":"Logging lab","objectives":"Inspect logs","agenda":"10 minute recap, 20 minute demo, 20 minute practice, 10 minute review"}\n```').title,'Logging lab');
 assert.match(nextClassPrompt({title:'Journald',selectedParts:{guide:[3]}},'Asia/Kolkata'),/18:00–19:00/);
 const {TeachingCompletionChecklist}=await load('pages/trainer/NextClassPlanner.tsx');
 const html=renderToStaticMarkup(h(TeachingCompletionChecklist,{rows:[{lessonId:'guide',moduleTitle:'Log management',lessonTitle:'Logging',chapters:[{number:1,title:'Log files'},{number:2,title:'Journal'}]}],completed:{guide:[1]},change:()=>{}}));
 assert.equal((html.match(/type="checkbox"/g)||[]).length,3);assert.equal((html.match(/checked=""/g)||[]).length,1);assert.match(html,/1 chapters completed/);
});

test('V9 planner creates connected manual drafts and bounds structured AI input',async()=>{
 const {starterTeachingPlan,parseTeachingPlanReply,teachingPlanPrompt}=await load('lib/aiTeachingPlan.ts');
 const lessons=[{lessonId:'l1',lessonTitle:'Users'},{lessonId:'l2',lessonTitle:'Groups'}];
 const draft=starterTeachingPlan('plan',lessons);assert.equal(draft.classes.length,2);assert.deepEqual(draft.activities.map(item=>item.kind),['task','task','assignment']);assert.deepEqual(draft.activities.map(item=>item.afterClass),[0,1,1]);
 assert.equal(starterTeachingPlan('project',lessons).activities[0].milestones.length,2);
 assert.equal(parseTeachingPlanReply('```json\n'+JSON.stringify(draft)+'\n```').title,draft.title);assert.throws(()=>parseTeachingPlanReply('{"classes":[]}'),/draft/);
 const prompt=teachingPlanPrompt('Two evening classes',{batchName:'DevOps',timezone:'Asia/Kolkata',studentCount:12,sessions:[],activities:[]},lessons,{},'plan');assert.match(prompt,/privateGuide/);assert.match(prompt,/Do not invent/);assert.doesNotMatch(prompt,/studentIds|email|API key/);
});

test('V9 editor exposes one editable plan and student preview excludes private evaluation guides',async()=>{
 const {starterTeachingPlan}=await load('lib/aiTeachingPlan.ts');const {TeachingPlanEditor,TeachingStudentPreview}=await load('pages/trainer/TeachingPlanEditor.tsx');
 const draft=starterTeachingPlan('plan',[{lessonId:'l1',lessonTitle:'Users',moduleTitle:'Linux'}]);draft.activities[0].privateGuide='PRIVATE-TRAINER-ANSWER';
 const editor=renderToStaticMarkup(h(TeachingPlanEditor,{draft,lessons:[{lessonId:'l1',lessonTitle:'Users',moduleTitle:'Linux'}],change:()=>{},disabled:false,onRegenerate:()=>{}}));
 assert.match(editor,/Add another class/);assert.match(editor,/Improve just the instructions/);assert.match(editor,/Private evaluation guide/);assert.doesNotMatch(editor,/Step 1 of 7/);
 const html=renderToStaticMarkup(h(TeachingStudentPreview,{preview:{classes:[],activities:draft.activities.map(item=>({...item,type:item.kind,opensAt:'2026-11-20T12:30:00Z',dueAt:'2026-11-22T12:30:00Z',timezone:'Asia/Kolkata',graded:false}))}}));
 assert.doesNotMatch(html,/PRIVATE-TRAINER-ANSWER/);assert.match(html,/Required evidence/);assert.match(html,/Due/);
});
