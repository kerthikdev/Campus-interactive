import React,{useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowRight,Search,Users,CalendarDays,Layers} from 'lucide-react';
import {PageHeading,Empty,Badge} from '../management/shared';
import {useTrainerData,LoadState,when} from './shared';
import {BatchTrackBadge} from '../../components/ui/BatchTrackBadge';

export function filterTeachingBatches(batches:any[],search:string,filter:string){
 const words=search.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return batches.filter(batch=>{const history=['completed','canceled'].includes(batch.status);const text=[batch.name,batch.code,batch.courseTitle].join(' ').toLowerCase();return words.every(word=>text.includes(word))&&(filter==='all'||(filter==='history'?history:!history));});
}
export function BatchChooser({tab:requestedTab='',resumeBatchId=''}:{tab?:string;resumeBatchId?:string}={}){
 const [params]=useSearchParams();const tab=requestedTab||params.get('tab')||'overview';const state=useTrainerData('/batches');
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('active');const rows=state.data||[];
 const batches=filterTeachingBatches(rows,search,filter);const previous=rows.find((batch:any)=>batch.id===resumeBatchId&&!['completed','canceled'].includes(batch.status));
 return <div className="trainer-batches-page space-y-6"><PageHeading eyebrow="Trainer workspace" title="My teaching batches" description="Start with a batch. Its classes, students, lesson plans and work stay connected."><Link className="trainer-action trainer-action-secondary" to="/join-batch">Enter a batch code</Link></PageHeading>
  {previous&&<div className="trainer-resume-batch"><span><Layers size={18}/><span>Pick up where you left off<strong>{previous.name}</strong></span></span><Link to={teachingBatchUrl(previous,tab)}>Continue batch <ArrowRight size={16}/></Link></div>}
  <div className="trainer-batch-toolbar"><label className="trainer-batch-search"><Search size={18}/><span className="sr-only">Find your batch</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find a batch by name, reference or course"/></label><div className="trainer-status-filters" role="group" aria-label="Batch status">{[['active','Current'],['history','Past batches'],['all','All']].map(([value,label])=><button key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label}</button>)}</div></div>
  <LoadState state={state}/>{state.data&&<p className="trainer-results-count" role="status">{batches.length} of {rows.length} assigned batches{search?' · Matching “'+search.trim()+'”':''}</p>}
  {state.data&&batches.length===0&&<section className="mp-panel"><Empty title={!rows.length?'No batches assigned yet.':search?'No batches match your search.':'No batches in this view.'}>{!rows.length?<>Ask your admin to assign a teaching batch. If you have review-only access, <Link className="mp-inline-link" to="/trainer/work?view=reviews">open your review queue</Link>.</>:<button className="mp-inline-link" onClick={()=>{setSearch('');setFilter('all');}}>Clear filters and show all batches</button>}</Empty></section>}
  <div className="tp-batch-grid">{batches.map((batch:any)=><TeachingBatchCard key={batch.id} batch={batch} tab={tab}/>)}</div>
 </div>;
}
export function teachingBatchUrl(batch:any,tab='overview'){return batch.permissions&&!batch.permissions.includes('batch.read')?'/trainer/work?view=reviews&batch='+encodeURIComponent(batch.id):'/trainer/batches/'+encodeURIComponent(batch.id)+'?tab='+encodeURIComponent(tab);}
export function TeachingBatchCard({batch:b,tab='overview'}:{batch:any;tab?:string}){
 const reviewOnly=b.permissions&&!b.permissions.includes('batch.read');
 return <Link className="mp-panel tp-batch-choice" to={teachingBatchUrl(b,tab)}><div className="tp-panel-heading"><span className="tp-kicker">{b.code}</span><Badge>{b.status.replace(/_/g,' ')}</Badge></div><div className="trainer-batch-card-title"><h2>{b.name}</h2><BatchTrackBadge/></div><div className="trainer-batch-card-meta"><span><Users size={16}/>{reviewOnly?'Review responsibility':b.students+' enrolled students'}</span><span><CalendarDays size={16}/>{when(b.startsAt,b.timezone)}</span></div><div className="trainer-batch-card-footer"><span>{reviewOnly?'Open review queue':tab==='invitations'?'Invite students':tab==='leaves'?'Review leave requests':'Open batch workspace'}</span><ArrowRight size={17}/></div></Link>;
}
