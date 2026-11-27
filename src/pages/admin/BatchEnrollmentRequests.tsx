import React,{useEffect,useState} from 'react';
import {RefreshCw,UserCheck} from 'lucide-react';
import {useLiveResource} from '../../lib/useLiveResource';
import {Button} from '../../components/ui/Button';
import {Badge,Field,Empty} from '../management/shared';
import {TrainerForm} from '../trainer/shared';
import {adminApi,useAdminScope,when} from './shared';

export function EnrollmentRequestList({requests,timezone,closed=false,onDecision}:{requests:any[];timezone:string;closed?:boolean;onDecision:(row:any,status:'approved'|'rejected')=>void}){
 const rows=requests.filter(row=>row.status==='pending');
 return <>{rows.length===0?<p className="tp-definition">No student connections need attention.</p>:rows.map(row=><article className="tp-record" key={row.id}>
  <span><strong>{row.studentName}</strong><small>{row.studentEmail}</small><small>Requested {when(row.createdAt,timezone)}</small></span>
  <div className="flex flex-wrap items-center gap-2"><Badge>{row.requiresApproval===false?'Needs attention':'Awaiting approval'}</Badge><Button size="sm" disabled={closed} onClick={()=>onDecision(row,'approved')}>{row.requiresApproval===false?'Retry enrollment':'Approve & enroll'}</Button><Button variant="outline" size="sm" onClick={()=>onDecision(row,'rejected')}>Reject</Button></div>
 </article>)}</>;
}

export function BatchEnrollmentRequests({batch,refresh}:{batch:any;refresh:()=>void}){
 const org=useAdminScope(),state=useLiveResource<any>(org.id+':batch-student-requests:'+batch.id,signal=>adminApi(org.id,'/batches/'+batch.id+'/admission','GET',undefined,signal));
 const [decision,setDecision]=useState<{row:any;status:'approved'|'rejected'}|null>(null),[notice,setNotice]=useState('');
 const pending=state.data?.requests.filter((row:any)=>row.status==='pending')||[];
 const closed=!['enrollment_open','in_progress'].includes(batch.status);
 useEffect(()=>{setDecision(null);setNotice('');},[org.id,batch.id]);
 useEffect(()=>{const timer=window.setInterval(()=>{if(document.visibilityState==='visible'&&!decision)state.refresh();},15000);return()=>clearInterval(timer);},[org.id,batch.id,decision]);
 return <section className="mp-panel p-5 space-y-4" aria-label="Student enrollment requests"><div className="tp-panel-heading"><div><h2 className="tp-section-title"><UserCheck size={18} className="inline mr-2"/>Student enrollment requests{state.data?' · '+pending.length+' pending':''}</h2><p className="tp-definition">Review student connections that need attention. Valid codes enroll students immediately when seats are available.</p></div><Button size="sm" variant="outline" onClick={state.refresh}><RefreshCw size={15}/>Refresh requests</Button></div>
  {state.loading&&<p role="status">Loading student requests…</p>}{state.error&&<p role="alert" className="tp-error">{state.error}</p>}{notice&&<p role="status" className="tp-notice">{notice}</p>}
  {state.data&&<EnrollmentRequestList requests={state.data.requests} timezone={batch.timezone} closed={closed} onDecision={(row,status)=>setDecision({row,status})}/>}
  {closed&&pending.length>0&&<p className="tp-definition">Open student enrollment before approving requests. Existing requests remain available for review.</p>}
  {decision&&<TrainerForm title={decision.status==='approved'?(decision.row.requiresApproval===false?'Retry student enrollment':'Approve & enroll student'):'Reject student request'} description={decision.row.studentName+' · '+(decision.row.studentEmail||'')+' · '+batch.name} submit={decision.status==='approved'?(decision.row.requiresApproval===false?'Retry enrollment':'Approve & enroll'):'Reject request'} onClose={()=>setDecision(null)} onSave={async form=>{
   await adminApi(org.id,'/batches/'+batch.id+'/enrollment-requests/'+decision.row.id,'POST',{revision:decision.row.revision,status:decision.status,reason:form.get('reason')});
   setDecision(null);setNotice(decision.status==='approved'?'Student enrolled. Their batch workspace is now available.':'Request rejected. The student can view your decision note.');state.refresh();refresh();
  }}><p className="tp-definition">{decision.status==='approved'?'Approval checks available seats and organization access, then connects the student to this batch.':'The request ends without granting batch access.'}</p><Field label="Decision note" name="reason" minLength={5} maxLength={1000} defaultValue={decision.status==='approved'?'Approve this student for the batch':'Decline this enrollment request'}/></TrainerForm>}
 </section>;
}

export function BatchEnrollmentEmpty({batch}:{batch:any}){
 const pending=batch.pendingStudents||0;
 return <Empty title={pending?'No approved enrollments yet.':'No students enrolled yet.'}>{pending?'Review the pending requests above. Approved students will appear in this enrollment list.':batch.status==='draft'?'Open enrollment through Manage delivery when this batch is ready.':'Students can join using the batch code, or you can enroll an existing organization student.'}</Empty>;
}
