import React,{useRef,useState} from 'react';
import {Dialog,Field} from '../../pages/management/shared';
import {Button} from '../ui/Button';
import {CalendarEvent} from '../../lib/campusCalendar';
import {batchLocalInput} from '../workflow/BatchClassForm';
export function StudyBlockForm({day,zone,event,send,close,saved}:{day:string;zone:string;event?:CalendarEvent;send:(path:string,method:string,body?:unknown)=>Promise<unknown>;close:()=>void;saved:()=>void}){
 const pending=useRef(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 return <Dialog title={event?'Edit study block':'Make time to learn'} description={'Private to your account · '+zone} onClose={()=>{if(!busy)close();}}><form className="mp-form" onSubmit={async e=>{e.preventDefault();if(pending.current)return;pending.current=true;const f=new FormData(e.currentTarget);setBusy(true);setError('');try{await send('/study-blocks'+(event?'/'+event.recordId:''),event?'PUT':'POST',{title:f.get('title'),notes:f.get('notes'),starts_at:f.get('starts_at'),ends_at:f.get('ends_at'),timezone:zone,...(event?{revision:event.revision}:{})});saved();}catch(e){setError((e as Error).message);}finally{pending.current=false;setBusy(false);}}}>
 <Field label="What will you work on?" name="title" defaultValue={event?.title||''} minLength={2} maxLength={160} placeholder="Practise Linux permissions"/>
 <div className="mp-form-grid"><Field label={'Starts · '+zone} name="starts_at" type="datetime-local" defaultValue={event?batchLocalInput(event.startsAt,zone):day+'T18:00'}/><Field label={'Ends · '+zone} name="ends_at" type="datetime-local" defaultValue={event?batchLocalInput(event.endsAt,zone):day+'T19:00'}/></div>
 <label className="mp-field"><span>A small goal · optional</span><textarea name="notes" rows={3} maxLength={2000} defaultValue={event?.notes||''} placeholder="What would make this session a success?"/></label>
 {error&&<p className="work-error" role="alert">{error}</p>}<div className="flex flex-wrap gap-3"><Button type="submit" isLoading={busy}>{event?'Save study block':'Save to my calendar'}</Button><Button variant="ghost" disabled={busy} onClick={close}>Cancel</Button></div>
 </form></Dialog>;
}
