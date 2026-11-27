import React,{useEffect,useRef,useState} from 'react';
import {Expand,Minimize,X} from 'lucide-react';
export function ClassroomToolFrame({title,close,children}:{title:string;close:()=>void;children:React.ReactNode}){
 const [expanded,setExpanded]=useState(false),container=useRef<HTMLDivElement>(null),expandButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!expanded)return;
  const previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow;
  document.body.style.overflow='hidden';expandButton.current?.focus();
  const keyboard=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();event.stopPropagation();setExpanded(false);return;}
   if(event.key!=='Tab')return;
   const items=Array.from(container.current?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex="0"]')||[]).filter(item=>item.getClientRects().length>0);
   const first=items[0],last=items[items.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  };
  document.addEventListener('keydown',keyboard,true);
  return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',keyboard,true);previous?.isConnected&&previous.focus();};
 },[expanded]);
 return <div ref={container} className={'classroom-tool-frame'+(expanded?' classroom-tool-frame-fullscreen':'')} role={expanded?'dialog':'region'} aria-modal={expanded?true:undefined} aria-label={title}>
  <header><strong>{title}</strong><div><button ref={expandButton} type="button" aria-label={expanded?'Exit tool full screen':'Open '+title+' full screen'} onClick={()=>setExpanded(value=>!value)}>{expanded?<Minimize size={15}/>:<Expand size={15}/>}<span>{expanded?'Exit full screen':'Full screen'}</span></button><button type="button" aria-label={'Close '+title} onClick={close}><X size={16}/></button></div></header>
  <div className="classroom-tool-frame-content">{children}</div>
 </div>;
}
