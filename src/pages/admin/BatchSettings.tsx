import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {Copy,KeyRound,Plus,Settings2} from 'lucide-react';
import {Button} from '../../components/ui/Button';
import {SharedBatchCode} from '../../components/workflow/SharedBatchCode';
import {Badge,DataState,Empty,Field} from '../management/shared';
import {TrainerForm} from '../trainer/shared';
import {adminApi,useAdminData,useAdminScope,when} from './shared';

type SavedCode={id:string;code:string|null;expiresAt:string;uses:number;maxUses:number;requiresApproval:boolean;revoked:boolean;hasSavedCode?:boolean};
export function joinCodeState(code:SavedCode,now=Date.now()){
 if(code.revoked)return 'Revoked';
 if(Date.parse(code.expiresAt)<=now)return 'Expired';
 if(code.uses>=code.maxUses)return 'Usage limit reached';
 return 'Active';
}

export function SavedBatchCodes({codes,timezone,closed=false}:{codes:SavedCode[];timezone:string;closed?:boolean}){
 const current=codes.find(code=>code.code&&joinCodeState(code)==='Active');
 const others=codes.filter(code=>code.id!==current?.id);
 return <div className="space-y-4">
  {closed&&<p className="mp-inline-notice">This batch is closed to new connections. Saved codes and history remain here.</p>}
  {current?<><SharedBatchCode value={{code:current.code!,expiresAt:current.expiresAt}}/>
   <p className="tp-definition">{current.uses} of {current.maxUses} requests used · Students: {current.requiresApproval?'admin approval required':'enroll when capacity allows'} · Trainers: admin approval required</p></>:
   <Empty title="No saved active join code.">Create a join code to make it available here whenever you return to Settings.</Empty>}
  {codes.some(code=>!code.code&&!code.hasSavedCode&&joinCodeState(code)==='Active')&&<p className="tp-definition">Older codes were shown only when created and cannot be retrieved. Creating a saved code keeps those existing codes valid until they expire or are revoked.</p>}
  {codes.some(code=>code.hasSavedCode&&!code.code&&joinCodeState(code)==='Active')&&<p role="alert" className="mp-inline-notice">A saved code could not be opened. Contact your platform operator to restore access. Existing codes remain valid; creating another code is also available.</p>}
  {others.length>0&&<details className="batch-directory-permissions"><summary>Other codes & history · {others.length}</summary><div className="space-y-4 mt-4">{others.map(code=><article className="space-y-2" key={code.id}>
   <div className="tp-record"><span><strong>{joinCodeState(code)}</strong><small>{code.uses}/{code.maxUses} requests · Expires {when(code.expiresAt,timezone)}</small></span><Badge>{code.requiresApproval?'Student approval required':'Student enrollment open'}</Badge></div>
   {code.code&&joinCodeState(code)==='Active'&&<SharedBatchCode value={{code:code.code,expiresAt:code.expiresAt}}/>}
  </article>)}</div></details>}
 </div>;
}

export function BatchSettings({batch}:{batch:any}){
 const state=useAdminData<any>('/batches/'+batch.id+'/settings');
 const [create,setCreate]=useState(false),[notice,setNotice]=useState('');
 const closed=['completed','canceled'].includes(batch.status);
 return <div className="space-y-5">
  <section className="mp-panel p-5 space-y-4"><div><h2 className="tp-section-title">Batch settings</h2><p className="tp-definition">Find your batch reference and the join code to share after signup.</p></div>
   <div className="flex flex-wrap items-center gap-4"><div><span className="tp-definition block">Batch reference</span><code className="text-lg font-semibold select-all">{batch.code}</code></div><Button variant="outline" size="sm" onClick={async()=>{try{await navigator.clipboard.writeText(batch.code);setNotice('Batch reference copied.');}catch{setNotice('Select the batch reference and copy it manually.');}}}><Copy size={15}/>Copy reference</Button></div>
   {notice&&<p role="status" className="tp-definition">{notice}</p>}
  </section>
  <section className="mp-panel p-5 space-y-5"><div className="tp-panel-heading"><div><h2 className="tp-section-title"><KeyRound size={17} className="inline mr-2"/>Batch join code</h2><p className="tp-definition">Share this code with trainers and students. It stays available in Settings after refresh and sign-in.</p></div><Button disabled={closed||state.loading} variant="outline" onClick={()=>setCreate(true)}><Plus size={15}/>Create join code</Button></div>
   <DataState loading={state.loading} error={state.error} retry={state.refresh}/>
   {state.data&&<SavedBatchCodes codes={state.data.codes} timezone={batch.timezone} closed={closed}/>}
   <Link className="mp-inline-link" to="?tab=admission">Manage enrollment requests and revoke codes →</Link>
  </section>
  {create&&<CreateSavedCode batch={batch} close={()=>setCreate(false)} saved={()=>{setCreate(false);state.refresh();}}/>}
 </div>;
}

function CreateSavedCode({batch,close,saved}:{batch:any;close:()=>void;saved:()=>void}){
 const org=useAdminScope();const future=new Date(Date.now()+7*86400000);future.setMinutes(future.getMinutes()-future.getTimezoneOffset());
 return <TrainerForm title="Create a saved batch join code" description="The new code stays in Settings. Existing codes keep working until their expiry or revocation." submit="Create & save code" onClose={close} onSave={async form=>{
  await adminApi(org.id,'/batches/'+batch.id+'/join-codes','POST',{expires_at:new Date(String(form.get('expires_at'))).toISOString(),max_uses:Number(form.get('max_uses')),requires_approval:form.get('approval')==='yes',reason:form.get('reason')});saved();
 }}><Field label="Expires · your browser timezone" name="expires_at" type="datetime-local" defaultValue={future.toISOString().slice(0,16)}/><Field label="Maximum join requests" name="max_uses" type="number" min={1} max={100000} defaultValue={Math.min(100000,batch.capacity+10)}/><Field label="Student enrollment policy" name="approval"><option value="no">Enroll immediately when capacity allows</option><option value="yes">Require admin approval</option></Field><Field label="Reason" name="reason" minLength={5} maxLength={1000} defaultValue="Create a saved code for batch onboarding"/></TrainerForm>;
}

export function BatchSettingsIndex(){
 const state=useAdminData<any[]>('/batches'),[query,setQuery]=useState('');
 const batches=state.data?.filter(batch=>(batch.name+' '+batch.code).toLowerCase().includes(query.toLowerCase()));
 return <section className="mp-panel p-5 space-y-4"><div><h2 className="tp-section-title">Batch codes & settings</h2><p className="tp-definition">Choose a batch to view and copy its saved join code.</p></div>
  <label className="mp-field"><span>Find a batch</span><input type="search" placeholder="Batch name or reference…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
  <DataState loading={state.loading} error={state.error} retry={state.refresh}/>
  {batches?.length===0&&<Empty title="No matching batches."/>}
  {batches?.map(batch=><div className="tp-record" key={batch.id}><span><strong>{batch.name}</strong><small>Batch reference: {batch.code}</small></span><Link className="mp-inline-link" to={'/admin/batches/'+batch.id+'?tab=settings'}><Settings2 size={15}/>View batch code</Link></div>)}
 </section>;
}
