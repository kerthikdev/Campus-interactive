import type { Course } from '../types';

export type MainCourseId = 'devops' | 'cloud' | 'system-design' | 'sre' | 'ai';
export type MainCourse = {
  id: MainCourseId;
  title: string;
  tagline: string;
  description: string;
  tone: string;
  trackIds: string[];
  guideModules?: {id:string;title:string;path:string}[];
  learningAreas: string[];
};

// Main courses own tracks. Existing track/module/lesson IDs remain unchanged.
export const platformCourses: MainCourse[] = [
  {id:'devops',title:'DevOps',tagline:'From your first command to reliable delivery.',description:'Build, automate, deploy and operate software. Follow the complete 20-track journey from Linux and networking to Kubernetes, cloud infrastructure and SRE practices.',tone:'indigo',guideModules:[{id:'devops-certification-guide',title:'Official Certification Guide',path:'/certifications'},{id:'why-linux-mapping',title:'Why Linux – DevOps Foundation Mapping',path:'/why-linux'}],trackIds:Array.from({length:20},(_,i)=>'c'+(i+1)),learningAreas:['Linux & networking','Automation & CI/CD','Containers & Kubernetes','Infrastructure as code','Observability & reliability']},
  {id:'cloud',title:'Cloud',tagline:'Build infrastructure with confidence.',description:'A dedicated course for designing, deploying and operating cloud infrastructure, with a focus on identity, networking, resilience and cost.',tone:'sky',trackIds:[],learningAreas:['Cloud foundations','Identity & network architecture','Compute, storage & databases','Resilient cloud workloads','Cloud security & cost management']},
  {id:'system-design',title:'System Design',tagline:'Turn requirements into thoughtful architecture.',description:'Learn to reason about scale, data and tradeoffs. Develop a structured approach to designing systems and explaining the decisions behind them.',tone:'amber',trackIds:[],learningAreas:['Requirements & capacity planning','APIs, data models & storage','Caching, queues & load balancing','Distributed systems','Architecture case studies']},
  {id:'sre',title:'SRE',tagline:'Make reliability a measurable practice.',description:'A dedicated Site Reliability Engineering course connecting service objectives, observability, incident response and sustainable operations.',tone:'emerald',trackIds:[],learningAreas:['SLIs, SLOs & error budgets','Observability & alerting','Incident response & reviews','Capacity & resilience engineering','Toil reduction & automation']},
  {id:'ai',title:'AI',tagline:'Understand models. Build useful applications.',description:'Explore the foundations of AI and the engineering practices needed to build, evaluate and operate useful AI applications.',tone:'violet',trackIds:[],learningAreas:['Python, data & AI foundations','Machine learning fundamentals','Generative AI & language models','Retrieval & application development','Evaluation, safety & model operations']},
];

export function mainCourseForTrack(trackId: string) {
  return platformCourses.find(course=>course.trackIds.includes(trackId));
}
export function tracksForCourse(course: MainCourse, tracks: Course[]) {
  return course.trackIds.flatMap(id=>{const track=tracks.find(row=>row.id===id);return track?[track]:[];});
}
export function mainCourseProgress(course: MainCourse, tracks: Course[], completed: Set<string>) {
  const lessons=new Set(tracksForCourse(course,tracks).flatMap(track=>track.modules.flatMap(module=>module.lessons.map(lesson=>lesson.id))));
  const done=[...lessons].filter(id=>completed.has(id)).length;
  return {completed:done,total:lessons.size,percentage:lessons.size?Math.round(done/lessons.size*100):0};
}
export function findMainCourses(query: string, tracks: Course[]) {
  const exact=platformCourses.find(course=>course.title.toLowerCase()===query.trim().toLowerCase());
  if(exact)return [exact];
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return platformCourses.filter(course=>{
    const text=[course.title,course.description,...course.learningAreas,...tracksForCourse(course,tracks).flatMap(track=>[track.title,track.description,...track.tags])].join(' ').toLowerCase();
    return words.every(word=>text.includes(word));
  });
}
