import {useRemoteData} from '../../lib/useRemoteData';
import React,{createContext,useContext,useEffect,useState} from 'react';
import {apiFetch} from '../../lib/api';
export type AdminOrganization={id:string;name:string;timezone:string;role:string;permissions:string[]};
export const AdminScope=createContext<AdminOrganization|null>(null);
export function useAdminScope(){const scope=useContext(AdminScope);if(!scope)throw new Error('Choose an organization first.');return scope;}
export async function adminApi<T=any>(orgId:string,path:string,method='GET',payload?:unknown,signal?:AbortSignal):Promise<T>{const response=await apiFetch('/api/admin'+path,{method,signal,headers:{'X-Organization-ID':orgId,...(payload?{'Content-Type':'application/json'}:{})},body:payload?JSON.stringify(payload):undefined});const data=await response.json();if(response.status===401)window.dispatchEvent(new Event('oriviancampus:admin-auth-expired'));if(response.status===403&&typeof data.detail==='string'&&data.detail.includes('MFA'))window.dispatchEvent(new Event('oriviancampus:admin-mfa-required'));if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:'Check the fields and try again.');return data;}
export function useAdminData<T=any>(path:string){const org=useAdminScope();return useRemoteData<T>(org.id+':'+path,signal=>adminApi<T>(org.id,path,'GET',undefined,signal));}
export function when(value:string,zone:string){return new Date(value).toLocaleString('en-GB',{timeZone:zone,dateStyle:'medium',timeStyle:'short'});}
export function batchCompletion(curriculum:any,completed:string[]){const ids:string[]=curriculum.modules.flatMap((module:any)=>module.lessons.map((lesson:any)=>lesson.id));const set=new Set(completed);const done=ids.filter(id=>set.has(id)).length;return {done,total:ids.length,percentage:ids.length?Math.round(done/ids.length*100):0};}
