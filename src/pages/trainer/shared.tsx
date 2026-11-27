import React,{createContext,useCallback,useContext,useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {createTrainerResourceStore} from '../../lib/trainerResources';
import {useAuth} from '../../context/AuthContext';
import {apiFetch} from '../../lib/api';
import {Button} from '../../components/ui/Button';
import {Dialog} from '../management/shared';
export type TrainerOrganization={id:string;name:string;timezone:string;directoryEnabled?:boolean};
export const TrainerScope=createContext<TrainerOrganization|null>(null);
export function useTrainer(){const org=useContext(TrainerScope);if(!org)throw new Error('Select a trainer organization.');return org;}
export async function trainerApi(org:string,path:string,method='GET',body?:unknown,signal?:AbortSignal){const res=await apiFetch('/api/trainer'+path,{method,signal,headers:{'X-Organization-ID':org,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});const data=await res.json();if(!res.ok){if(res.status===401)window.dispatchEvent(new Event('oriviancampus:trainer-auth-expired'));const message=typeof data.detail==='string'?data.detail:Array.isArray(data.detail)?data.detail.map((item:any)=>`${item.loc?.slice(1).join('.')||'Field'}: ${item.msg}`).join('; '):'Could not save. Check the fields and try again.';throw Object.assign(new Error(message),{status:res.status});}return data;}
const TrainerResources=createContext<ReturnType<typeof createTrainerResourceStore>|null>(null);
export function TrainerDataProvider({children}:{children:React.ReactNode}){
 const org=useTrainer();const [store]=useState(()=>createTrainerResourceStore((path,signal)=>trainerApi(org.id,path,'GET',undefined,signal)));
 useEffect(()=>{const refresh=()=>{if(document.visibilityState==='visible')void store.refreshActive();};window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);const timer=window.setInterval(refresh,60000);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);store.dispose();};},[store]);
 return <TrainerResources.Provider value={store}>{children}</TrainerResources.Provider>;
}
export function useTrainerData(path:string){const org=useTrainer();const {user}=useAuth();const provided=useContext(TrainerResources);
 const local=React.useMemo(()=>createTrainerResourceStore((path,signal)=>trainerApi(org.id,path,'GET',undefined,signal)),[org.id,user?.id]);const store=provided||local;
 useEffect(()=>()=>local.dispose(),[local]);
 const subscribe=useCallback((listener:()=>void)=>store.subscribe(path,listener),[store,path]);const snapshot=useCallback(()=>store.snapshot(path),[store,path]);
 const state=useSyncExternalStore(subscribe,snapshot,snapshot);
 const refresh=useCallback(()=>{void store.refresh(path);if(path.startsWith('/batches/')){store.invalidate('/workspace');store.invalidate('/batches');const root=path.match(/^\/batches\/[^/?]+/)?.[0];if(root&&root!==path)store.invalidate(root);if(root&&path!==root+'/control')store.invalidate(root+'/control');}},[store,path]);
 return {...state,refresh};
}
export function LoadState({state}:{state:Pick<ReturnType<typeof useTrainerData>,'loading'|'error'|'refresh'>}){return state.loading?<p role="status" className="trainer-loading"><span/>Loading teaching records…</p>:state.error?<div role="alert" className="tp-error trainer-resource-error"><p>{state.error}</p><Button onClick={state.refresh} variant="outline">Retry</Button></div>:null;}
export function TrainerForm({title,description,children,onClose,onSave,submit='Save',readOnly=false}:{title:string;description?:string;children:React.ReactNode;onClose:()=>void;onSave:(f:FormData)=>Promise<void|boolean>;submit?:string;readOnly?:boolean}){const [busy,setBusy]=useState(false),[error,setError]=useState(''),[conflict,setConflict]=useState(false);const pending=useRef(false);return <Dialog title={title} description={description} onClose={()=>{if(!pending.current)onClose();}}><form className="mp-form" onSubmit={async e=>{e.preventDefault();if(pending.current)return;pending.current=true;const f=new FormData(e.currentTarget);setBusy(true);setError('');setConflict(false);try{const result=await onSave(f);if(result!==false)onClose();}catch(e){setError((e as Error).message);setConflict((e as Error&{status?:number}).status===409);}finally{pending.current=false;setBusy(false);}}}>{children}{error&&<div role="alert" className="tp-error"><p>{error}</p>{conflict&&<Button variant="outline" onClick={()=>window.location.reload()}>Discard local edits & reload latest</Button>}</div>}<div className="flex flex-wrap gap-3">{!readOnly&&<Button type="submit" isLoading={busy}>{submit}</Button>}<Button variant="ghost" onClick={onClose} disabled={busy}>{readOnly?'Close':'Cancel'}</Button></div></form></Dialog>;}
export function TextArea({label,name,defaultValue='',required=true,maxLength=20000,minLength}:{label:string;name:string;defaultValue?:string;required?:boolean;maxLength?:number;minLength?:number}){return <label className="mp-field"><span>{label}{!required&&' · optional'}</span><textarea name={name} defaultValue={defaultValue} required={required} rows={4} minLength={minLength} maxLength={maxLength}/></label>;}
export const when=(value:string,zone:string)=>new Date(value).toLocaleString('en-GB',{timeZone:zone,dateStyle:'medium',timeStyle:'short'});
export const dateInput=(value:string)=>new Date(value).toISOString();
export function safeMeeting(value:string){try{const u=new URL(value);return u.protocol==='https:'?u.href:null;}catch{return null;}}
export function requiredCompletion(p:{done:number;total:number}){return p.total?Math.round(p.done/p.total*100):0;}
