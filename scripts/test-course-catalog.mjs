import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import ts from 'typescript';
const root=fileURLToPath(new URL('..',import.meta.url));
const cache=new Map();
function moduleUrl(file) {
  file=path.resolve(root,file);
  if(cache.has(file)) return cache.get(file);
  let code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ES2020}}).outputText;
  code=code.replace(/from (['"])(\.[^'"]+)\1/g,(_,quote,relative)=>`from ${JSON.stringify(moduleUrl(path.resolve(path.dirname(file),relative+'.ts')))}`);
  const url='data:text/javascript;base64,'+Buffer.from(code).toString('base64');cache.set(file,url);return url;
}
const {mockCourses:courses}=await import(moduleUrl('src/data/mockData.ts'));
const {mockCourses:production}=await import(moduleUrl('src/data/productionData.ts'));
const {courseProgress,isCourseEnrolled,enrollInCourse}=await import(moduleUrl('src/lib/courseProgress.ts'));
const titles=['Linux','Networking','Git & GitHub','Shell Scripting','Python','CI/CD','Docker','Docker Compose','Kubernetes','Helm','Cloud (AWS)','Terraform','Ansible','Monitoring (Prometheus, Grafana)','Logging & Tracing','Security & Secrets','Performance Testing','GitOps (ArgoCD)','Service Mesh','SRE Concepts'];
test('both catalogs contain exactly the requested 20 tracks in order',()=>{
 assert.deepEqual(courses.map(c=>c.title),titles);
 assert.deepEqual(production.map(c=>c.title),titles);
 assert.equal(new Set(courses.map(c=>c.id)).size,20);
 assert.equal(courses[0].id,'c1');assert.equal(courses[0].modules.length,16);
});
test('all 19 new courses have linked modules and nonempty starter lessons',()=>{
 const allIds=new Set();
 for(const course of courses) {
  assert.equal(course.isPublished,true);
  if(course.id!=='c1') assert.equal(course.modules.length,4);
  for(const module of course.modules) {
   assert.equal(module.courseId,course.id);
   assert.ok(!allIds.has(module.id));allIds.add(module.id);
   for(const lesson of module.lessons) {
    assert.equal(lesson.moduleId,module.id);
    assert.ok(!allIds.has(lesson.id));allIds.add(lesson.id);
    if(course.id!=='c1') {
     assert.ok(lesson.content.includes('## Core concepts'));
     assert.ok(lesson.content.includes('## Guided practice'));
     assert.ok(lesson.content.includes('## Official reference'));
     assert.ok(!lesson.content.includes('Instructor content space'));
    }
   }
  }
 }
});
test('completion is scoped to the selected course, even with foreign IDs',()=>{
 const first=courses[1], second=courses[2];
 const completed=new Set(first.modules.flatMap(m=>m.lessons.map(l=>l.id)));
 completed.add('unrelated');
 assert.equal(courseProgress(first,completed).percentage,100);
 assert.equal(courseProgress(second,completed).percentage,0);
 assert.equal(courseProgress(courses[0],completed).percentage,0);
 assert.equal(courseProgress({...first,modules:[]},completed).percentage,0);
});
test('enrollments remain isolated by course and user and preserve legacy Linux behavior',()=>{
 const memory=new Map();
 globalThis.localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
 globalThis.fetch=async()=>({ok:true});
 enrollInCourse('learner','c2');
 assert.equal(isCourseEnrolled('learner','c2'),true);
 assert.equal(isCourseEnrolled('learner','c3'),false);
 assert.equal(isCourseEnrolled('other','c2'),false);
 assert.equal(isCourseEnrolled('learner','c1'),false);
 enrollInCourse('learner','c1');
 assert.equal(isCourseEnrolled('learner','c1'),true);
 assert.equal(memory.get('orivian_linux_enrolled_learner'),'true');
});
console.log('Catalog: 20 tracks; Linux retained; 19 new curricula with 228 starter lessons.');

const {platformCourses,tracksForCourse,mainCourseForTrack,mainCourseProgress,findMainCourses}=await import(moduleUrl('src/data/platformCourses.ts'));
test('five main courses group all existing tracks exclusively under DevOps',()=>{
 assert.deepEqual(platformCourses.map(c=>c.title),['DevOps','Cloud','System Design','SRE','AI']);
 const ids=platformCourses.flatMap(c=>c.trackIds);
 assert.equal(new Set(ids).size,20);assert.deepEqual(ids,courses.map(c=>c.id));
 assert.deepEqual(tracksForCourse(platformCourses[0],courses).map(c=>c.id),courses.map(c=>c.id));
 for(const track of courses)assert.equal(mainCourseForTrack(track.id).id,'devops');
 for(const main of platformCourses.slice(1))assert.equal(tracksForCourse(main,courses).length,0);
});
test('main-course progress uses existing lesson IDs and excludes foreign completion',()=>{
 const ids=courses.flatMap(c=>c.modules.flatMap(m=>m.lessons.map(l=>l.id)));
 const completed=new Set(ids);completed.add('unrelated');
 assert.equal(mainCourseProgress(platformCourses[0],courses,completed).percentage,100);
 assert.equal(mainCourseProgress(platformCourses[0],courses,new Set(['unrelated'])).completed,0);
 const planned=mainCourseProgress(platformCourses[1],courses,completed);
 assert.deepEqual(planned,{completed:0,total:0,percentage:0});
 assert.deepEqual(findMainCourses('Kubernetes',courses).map(c=>c.id),['devops']);
 assert.deepEqual(findMainCourses('system design',courses).map(c=>c.id),['system-design']);
});
