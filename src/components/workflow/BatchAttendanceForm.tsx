import React,{useContext} from 'react';
import {AdminScope,adminApi} from '../../pages/admin/shared';
import {TrainerScope,trainerApi,TrainerForm} from '../../pages/trainer/shared';
import {useRemoteData} from '../../lib/useRemoteData';
import {Field} from '../../pages/management/shared';
import {Button} from '../ui/Button';
export function BatchAttendanceForm({sessionId,mode,close,saved,readOnly=false}:{sessionId:string;mode:'admin'|'trainer';close:()=>void;saved:()=>void;readOnly?:boolean}){
 const admin=useContext(AdminScope),trainer=useContext(TrainerScope);const org=mode==='admin'?admin:trainer;
 const api=(path:string,method='GET',body?:any,signal?:AbortSignal)=>mode==='admin'?adminApi(org!.id,path,method,body,signal):trainerApi(org!.id,path,method,body,signal);
 const state=useRemoteData<any>((org?.id||'')+':attendance:'+sessionId,signal=>api('/sessions/'+sessionId+'/attendance','GET',undefined,signal));
 const data=state.data,locked=data?.session.attendanceLocked;
 return <TrainerForm title="Batch class attendance" description="Attendance belongs to this class and its eligible enrollments. Finalized records require an audited admin unlock before correction." readOnly={readOnly||Boolean(locked&&mode==='trainer')||!data} onClose={close} submit={locked?'Unlock for correction':'Save attendance'} onSave={async f=>{
  if(!data)return false;
  if(locked){await api('/sessions/'+sessionId+'/attendance/unlock','POST',{revision:data.session.revision,reason:f.get('reason')});state.refresh();return false;}
  await api('/sessions/'+sessionId+'/attendance','POST',{revision:data.session.revision,reason:f.get('reason'),rows:data.rows.map((r:any)=>({student_id:r.studentId,status:f.get(r.studentId)})),finalize:f.get('finalize')==='on'});saved();
 }}>{state.loading&&<p role="status">Loading eligible enrollments…</p>}{state.error&&<p role="alert">{state.error}<Button variant="outline" onClick={state.refresh}>Retry</Button></p>}{data&&<><h2>{data.session.topic}</h2>{locked&&<p className="mp-inline-notice">Attendance finalized. {mode==='admin'?'Enter a reason to unlock a correction.':'Ask an admin to unlock a documented correction.'}</p>}{data.rows.map((r:any)=><Field key={r.studentId} label={r.name} name={r.studentId} defaultValue={r.status} disabled={locked||readOnly}>{(r.approvedLeave?['excused','present','late']:['not_recorded','present','late','absent','excused']).map(v=><option key={v} value={v}>{v.replace(/_/g,' ')}</option>)}</Field>)}{!data.rows.length&&<p>No eligible student enrollments for this class.</p>}{!locked&&!readOnly&&<label className="work-check"><input type="checkbox" name="finalize"/>Finalize and lock attendance after saving every eligible student</label>}{!readOnly&&(!locked||mode==='admin')&&<Field label="Recording / correction reason" name="reason" minLength={5}/>}</>}</TrainerForm>;
}
