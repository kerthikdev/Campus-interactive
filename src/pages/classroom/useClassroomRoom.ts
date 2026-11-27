import {useEffect,useRef,useState} from 'react';
import {studioApi} from '../../lib/classroomStudio';
export function useClassroomRoom(board:any,onScene:(scene:any,revision:number)=>Promise<void>,api:React.MutableRefObject<any>){
 const [state,setState]=useState<any>({enabled:false,canEdit:false,participants:[]}),[error,setError]=useState('');
 const client=useRef(crypto.randomUUID()),pointer=useRef<any>({}),viewport=useRef<any>({}),seen=useRef(board.revision),callback=useRef(onScene);callback.current=onScene;
 const active=board.state==='live'&&!board.personal;const org=board.organizationId;
 const refresh=useRef<()=>Promise<void>>(async()=>{});
 useEffect(()=>{
  if(!active)return;let alive=true,running=false,tick=0;const controller=new AbortController();
  const poll=async()=>{if(running||document.visibilityState!=='visible')return;running=true;try{
   const value=await studioApi('/boards/'+board.id+'/room?since='+seen.current,org,'GET',undefined,controller.signal);
   if(!alive)return;setState(value);setError('');
   if(value.scene){await callback.current(value.scene,value.boardRevision);seen.current=value.boardRevision;}
   if(!alive)return;
   const peers=new Map(value.participants.filter((p:any)=>p.id!==client.current).map((p:any)=>[p.id,{username:p.name,pointer:p.pointer?.x!==undefined?{...p.pointer,renderCursor:true}:undefined,color:{background:'#e7effc',stroke:'#4268aa'}}]));
   api.current?.updateScene({collaborators:peers});
   if(value.enabled&&tick++%2===0)await studioApi('/boards/'+board.id+'/presence',org,'POST',{clientId:client.current,pointer:pointer.current,viewport:viewport.current},controller.signal);
  }catch(e){if(alive&&!controller.signal.aborted){setState({enabled:false,canEdit:false,participants:[],accessLost:[401,403,404].includes((e as any).status)});setError((e as Error).message);}}finally{running=false;}};
  refresh.current=poll;void poll();const timer=window.setInterval(()=>void poll(),1200);window.addEventListener('focus',poll);return()=>{alive=false;controller.abort();clearInterval(timer);window.removeEventListener('focus',poll);};
 },[board.id,org,active]);
 return {...state,error,refresh:()=>refresh.current(),accept:(revision:number)=>{seen.current=revision;},pointer:(value:any)=>{pointer.current=value.pointer;},viewport:(value:any)=>{viewport.current={scrollX:value.scrollX||0,scrollY:value.scrollY||0,zoom:value.zoom?.value||1};}};
}
