import {createServer as createHttpServer} from 'node:http';
import {createServer} from 'vite';
import {createHash} from 'node:crypto';
import {writeJsonAtomic} from './atomic-json.mjs';
const transport=createHttpServer();
const server=await createServer({server:{middlewareMode:true,watch:null,hmr:{server:transport}},appType:'custom'});
try{
 const {mockCourses}=await server.ssrLoadModule('/src/data/mockData.ts');
 const {platformCourses,mainCourseForTrack}=await server.ssrLoadModule('/src/data/platformCourses.ts');
 const {certifications,certificationCheckedAt}=await server.ssrLoadModule('/src/data/certifications/catalog.ts');
 const {certificationSections,certificationPath}=await server.ssrLoadModule('/src/data/certifications/tracks.ts');
 const certificationModule={id:'devops-certification-guide',title:'Official DevOps Certification Guide',parentCourseId:'devops',checkedAt:certificationCheckedAt,certifications,sections:certificationSections,suggestedPath:certificationPath};
 const teachingContent=Object.fromEntries(mockCourses.flatMap(course=>course.modules.flatMap(module=>module.lessons.map(lesson=>[lesson.id,{courseId:course.id,moduleId:module.id,title:lesson.title,description:lesson.description||'',content:lesson.content||lesson.description||'',contentHash:createHash('sha256').update(lesson.content||lesson.description||'').digest('hex')}]))));
 const catalog=mockCourses.map(course=>{
   const modules=course.modules.map(module=>({id:module.id,title:module.title,lessons:module.lessons.map(lesson=>({id:lesson.id,title:lesson.title,contentHash:createHash('sha256').update(lesson.content||lesson.description||'').digest('hex')}))}));
   return {id:course.id,parentCourseId:mainCourseForTrack(course.id)?.id,parentCourseTitle:mainCourseForTrack(course.id)?.title,title:course.title,description:course.description,level:course.level,ownership:'platform',version:createHash('sha256').update(JSON.stringify(modules)).digest('hex').slice(0,16),modules};
 });
 for(const folder of ['backend','appsail']){
  await writeJsonAtomic(`${folder}/certification_catalog.json`,certificationModule,2);
  await writeJsonAtomic(`${folder}/platform_courses.json`,platformCourses.map(course=>({...course,status:course.trackIds.length?'available':'planned'})),2);
  await writeJsonAtomic(`${folder}/teaching_content.json`,teachingContent);
  await writeJsonAtomic(`${folder}/admin_catalog.json`,catalog,2);
 }
 process.stdout.write(`Catalog: ${platformCourses.length} main courses; ${catalog.length} existing DevOps track snapshots.\n`);
}finally{await server.close();}
