import React from 'react';
import {apiFetch,readApiResponse} from '../../lib/api';
export async function workApi(org:string,path:string,method='GET',body?:any,signal?:AbortSignal){const form=body instanceof FormData;const response=await apiFetch('/api/work-v6'+path,{method,signal,headers:{...(org?{'X-Organization-ID':org}:{}),...(body&&!form?{'Content-Type':'application/json'}:{})},body:body?(form?body:JSON.stringify(body)):undefined});return readApiResponse(response);}
export async function workDownload(org:string,path:string,name:string){const response=await apiFetch('/api/work-v6'+path,{headers:org?{'X-Organization-ID':org}:{}});if(!response.ok)throw new Error('Download is unavailable for this account.');const url=URL.createObjectURL(await response.blob());const link=document.createElement('a');link.href=url;link.download=name;link.click();URL.revokeObjectURL(url);}
export function FormField({title,children,hint}:{title:string;children:React.ReactNode;hint?:string}){return <label className="work-field"><span>{title}</span>{children}{hint&&<small>{hint}</small>}</label>;}
export const lines=(value:string)=>value.split('\n').map(s=>s.trim()).filter(Boolean);
export const stamp=(value:string,zone='UTC')=>{if(!value)return 'Not set';const userZone=Intl.DateTimeFormat().resolvedOptions().timeZone;const date=new Date(value);const primary=date.toLocaleString('en-GB',{timeZone:userZone,dateStyle:'medium',timeStyle:'short'})+' · '+userZone;return zone!==userZone?primary+' ('+zone+': '+date.toLocaleString('en-GB',{timeZone:zone,dateStyle:'medium',timeStyle:'short'})+')':primary;};
export const local=(value:string)=>value?new Date(new Date(value).getTime()-new Date(value).getTimezoneOffset()*60000).toISOString().slice(0,16):'';
export const toISO=(value:string)=>value?new Date(value).toISOString():'';
export function Alert({error}:{error:string}){return error?<p role="alert" className="work-error">{error}</p>:null;}
export function StateBadge({children}:{children:React.ReactNode}){return <span className="work-badge">{children}</span>;}
