import type {User} from '../types';
import {apiFetch} from './api';
export function requiresBatchCode(user: Pick<User,'role'|'managementRole'|'onboardingRequired'> | null | undefined){return Boolean(user&&user.onboardingRequired&&!user.managementRole&&user.role!=='admin');}
export function batchWorkspacePath(role:'student'|'trainer',batchId?:string|null){return role==='trainer'?batchId?'/trainer/batches/'+encodeURIComponent(batchId):'/trainer/batches':batchId?'/my-batches/'+encodeURIComponent(batchId):'/my-batches';}
export function studentRequestStatus(row:any){return row.status==='pending'?(row.requiresApproval===false?'Enrollment needs attention':'Awaiting approval'):row.status==='approved'?(row.enrollmentActive?'Enrolled':'Approved'):'Not approved';}
export async function confirmStudentRequest(id:string){
 const response=await apiFetch('/api/learning-work/join/requests/'+encodeURIComponent(id)+'/confirm',{method:'POST'}),data=await response.json();
 if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:'Could not confirm your enrollment.');
 return data;
}
