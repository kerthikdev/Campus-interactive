import {certifications} from '../data/certifications/catalog';
export type CertificationPlan={saved:string[];reviewed:string[]};
const examIds=new Set(certifications.map(c=>c.id));
const domainIds=new Set(certifications.flatMap(c=>c.domains.map(d=>d.id)));
const key=(userId:string)=>'oriviancampus_certification_plan_v1_'+userId;
export function cleanCertificationPlan(value:unknown):CertificationPlan{
 const data=value&&typeof value==='object'?value as Partial<CertificationPlan>:{};
 return {saved:Array.isArray(data.saved)?[...new Set(data.saved.filter(id=>examIds.has(id)))]:[],reviewed:Array.isArray(data.reviewed)?[...new Set(data.reviewed.filter(id=>domainIds.has(id)))]:[]};
}
export function loadCertificationPlan(userId:string):CertificationPlan{
 try{return cleanCertificationPlan(JSON.parse(localStorage.getItem(key(userId))||'{}'));}catch{return {saved:[],reviewed:[]};}
}
export function saveCertificationPlan(userId:string,value:CertificationPlan){
 const plan=cleanCertificationPlan(value);localStorage.setItem(key(userId),JSON.stringify(plan));return plan;
}
