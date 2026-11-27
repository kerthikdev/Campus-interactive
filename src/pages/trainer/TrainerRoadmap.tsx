import React from 'react';
import {useSearchParams} from 'react-router-dom';
import {ArrowRight, Map} from 'lucide-react';
import {WorkspaceLink as Link} from '../../components/learning/WorkspaceLink';
import {devopsRoadmap, roadmapPhases} from '../../data/devopsRoadmap';
import {PageHeading} from '../management/shared';

export function TrainerRoadmap() {
  const [params]=useSearchParams();const batch=params.get('batch');
  return <div className="space-y-7"><PageHeading eyebrow="Trainer workspace · Curriculum planning" title="Teach the DevOps journey" description="20 connected tracks, from Linux foundations to reliable production systems. Use the outcomes to plan demonstrations, practice and assessment."/>
    <section className="trainer-home-hero"><div><Map size={27}/><h2>A clear path for your students</h2><p>Preview a track to prepare a lesson. Assign work and record delivery in the appropriate batch.</p></div><Link className="trainer-action" to={batch?'/trainer/batches/'+batch+'?tab=curriculum':'/trainer/batches?tab=curriculum'}>Open batch lesson plans <ArrowRight size={16}/></Link></section>
    {roadmapPhases.map(phase => <section className="trainer-roadmap-phase" key={phase.id}><header><p className="tp-kicker">Teaching phase</p><h2>{phase.title}</h2><p>{phase.description}</p></header><div>{devopsRoadmap.filter(track => track.phase === phase.id).map(track => <Link key={track.courseId} to={'/courses/' + track.courseId}><span className="trainer-roadmap-number">{String(devopsRoadmap.indexOf(track) + 1).padStart(2, '0')}</span><h3>{track.focus}</h3><p>{track.outcome}</p><small>Preview curriculum <ArrowRight size={14}/></small></Link>)}</div></section>)}
  </div>;
}
