import type {User} from '../types';
// Fragments do not travel to the server or in HTTP Referer headers.
export function invitationPath(path:'/invitations/accept'|'/login',email:string,code:string){return path+'#'+new URLSearchParams({email,code}).toString();}
export function invitationLink(email:string,code:string,origin:string){return new URL(invitationPath('/invitations/accept',email,code),origin).href;}
export function readInvitation(fragment:string){const values=new URLSearchParams(fragment.replace(/^#/,''));return {email:(values.get('email')||'').slice(0,254),code:(values.get('code')||'').slice(0,100)};}
export function accountWorkspacePath(user:Pick<User,'role'|'managementRole'|'onboardingRequired'|'onboardingBatchId'>,preferBatch=false,organizationId?:string){
 if(user.managementRole)return '/management/organizations';
 if(user.role==='admin')return '/admin/dashboard'+(organizationId?'?organization='+encodeURIComponent(organizationId):'');
 if(user.onboardingRequired)return '/join-batch';
 if(user.role==='trainer')return '/trainer/dashboard';
 return preferBatch&&user.onboardingBatchId?'/my-batches/'+encodeURIComponent(user.onboardingBatchId):'/dashboard';
}

export function invitableTeachingBatches(batches:any[],batchId?:string){return batches.filter(batch=>['enrollment_open','in_progress'].includes(batch.status)&&batch.permissions?.includes('invites.write')&&(!batchId||batch.id===batchId));}
