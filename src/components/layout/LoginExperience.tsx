import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Braces, Check, ChevronRight, Compass, Flag, Rocket, Sparkles, Terminal } from 'lucide-react';
import { OrivianLogo } from '../ui/OrivianLogo';

const missions = [
  {name:'Learn the system',topic:'Linux foundations',icon:Terminal,command:'whoami',result:'A small command. Your first step into Linux.',description:'Understand the users, files and processes behind every server.'},
  {name:'Build something',topic:'Automation & delivery',icon:Braces,command:'git commit -m "make it work"',result:'Turn a repeatable task into something you can ship.',description:'Connect scripts, pipelines and containers through hands-on practice.'},
  {name:'Keep it running',topic:'Cloud & reliability',icon:Rocket,command:'kubectl get pods',result:'Follow the path from deployment to reliable systems.',description:'Explore infrastructure, observability and the habits of an SRE.'},
];
export function LoginExperience({children}:{children:React.ReactNode}) {
  const [selected,setSelected]=useState(0);
  const mission=missions[selected];
  return <main className="login-world">
    <header className="login-world-header"><Link to="/login" aria-label="OrivianCampus home"><OrivianLogo size="lg"/></Link><span className="login-header-note"><Compass size={15}/>Your next chapter starts here</span><Link to="/signup" className="login-join">New here? <strong>Join the campus</strong><ArrowUpRight size={15}/></Link></header>
    <div className="login-world-grid">
      <section className="login-adventure" aria-labelledby="adventure-heading">
        <span className="login-adventure-tag"><Sparkles size={14}/>Real skills. Small wins. Your pace.</span>
        <h2 id="adventure-heading">Big ambitions.<br/><span>One next step.</span></h2><p className="login-adventure-copy">Your DevOps journey is a series of small discoveries. Learn a concept, try it in your lab, and build the confidence to go further.</p>
        <div className="login-map">
          <div className="login-map-caption"><span><Flag size={14}/>THE LEARNING ADVENTURE</span><span>Explore the path</span></div>
          <div className="login-map-trail" role="group" aria-label="Preview your learning journey">{missions.map((item,index)=><button type="button" key={item.name} className={`login-map-stop ${selected===index?'login-map-stop-active':''}`} onClick={()=>setSelected(index)} aria-pressed={selected===index}><span className="login-map-node"><item.icon size={24}/></span><span className="login-map-number">0{index+1}</span><strong>{item.name}</strong>{index<2&&<ChevronRight className="login-map-arrow" size={18} aria-hidden="true"/>}</button>)}</div>
          <div className="login-mission" aria-live="polite" aria-atomic="true"><div className="flex items-center justify-between gap-2"><span className="login-mission-label">{mission.topic}</span><span className="login-preview-label">Path preview</span></div><p>{mission.description}</p><div className="login-command"><span aria-hidden="true">❯</span><code>{mission.command}</code><span className="login-command-cursor" aria-hidden="true"/></div><span className="login-mission-result">{mission.result}</span></div>
        </div>
        <div className="login-promise"><span><Check size={14}/>5 courses · 20 DevOps tracks</span><span><Check size={14}/>Your own practice lab</span><span><Check size={14}/>Progress that stays with you</span></div>
      </section>
      <section className="login-entry" aria-label="Sign in to OrivianCampus"><div className="login-entry-card">{children}</div><p className="login-entry-footer"><Compass size={14}/>A little progress today goes a long way.</p></section>
    </div>
    <footer className="login-world-footer"><span>OrivianCampus · by OrivianLabs</span><span>Learn it. Build it. Keep it running.</span></footer>
  </main>;
}
