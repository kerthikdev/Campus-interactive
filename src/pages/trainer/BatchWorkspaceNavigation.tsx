import React from 'react';
import {batchFeatures,batchSections,batchFeatureAllowed} from '../../lib/batchWorkspace';
import {BookOpen,Users,ClipboardCheck,MessageSquare,LifeBuoy,BarChart3,LayoutDashboard} from 'lucide-react';
const icons=[LayoutDashboard,BookOpen,Users,ClipboardCheck,MessageSquare,LifeBuoy,BarChart3];
const shortLabels:Record<string,string>={sessions:'Classes & attendance',curriculum:'Lesson plans',resources:'Private resources',students:'Student roster',invitations:'Invitations',assessments:'Assignments',tasks:'Tasks',projects:'Projects',reviews:'Reviews',announcements:'Announcements',blogs:'Learning posts',leaves:'Leave requests',followups:'Follow-ups'};
export function BatchWorkspaceNavigation({tab,permissions,onSelect}:{tab:string;permissions?:string[];onSelect:(tab:string)=>void}){
 const groups=batchSections.map((section,index)=>({...section,Icon:icons[index],tabs:section.tabs.filter(key=>!['assessments','tasks'].includes(key)&&batchFeatureAllowed(key,permissions))})).filter(section=>section.tabs.length);
 const active=groups.find(section=>section.tabs.includes(tab));
 return <div className="batch-section-navigation"><nav className="batch-section-groups" aria-label="Batch workspace tools">{groups.map(section=><button key={section.id} onClick={()=>onSelect(section.tabs.includes(tab)?tab:section.tabs[0])} aria-current={active?.id===section.id?'page':undefined}><section.Icon size={17}/>{section.label}</button>)}</nav>{active&&active.tabs.length>1&&<nav className="batch-section-children" aria-label={active.label+' tools'}>{active.tabs.map(key=><button key={key} aria-current={tab===key?'page':undefined} onClick={()=>onSelect(key)}>{shortLabels[key]||batchFeatures.find(feature=>feature.tab===key)?.label}</button>)}</nav>}</div>;
}
