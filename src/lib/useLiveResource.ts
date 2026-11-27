import {useEffect,useState} from 'react';
// Refresh the same authorized resource without clearing its rendered content.
// A changed account/organization/resource immediately hides the previous result.
export function useLiveResource<T>(resource:string,load:(signal:AbortSignal)=>Promise<T>){
 const [version,setVersion]=useState(0),[snapshot,setSnapshot]=useState<{resource:string;data:T|null;loading:boolean;error:string}>({resource,data:null,loading:true,error:''});
 useEffect(()=>{const controller=new AbortController();setSnapshot(previous=>previous.resource===resource?{...previous,loading:!previous.data,error:''}:{resource,data:null,loading:true,error:''});load(controller.signal).then(data=>{if(!controller.signal.aborted)setSnapshot({resource,data,loading:false,error:''});}).catch(e=>{if(!controller.signal.aborted)setSnapshot({resource,data:null,loading:false,error:e.message});});return()=>controller.abort();},[resource,version]);
 return {...(snapshot.resource===resource?snapshot:{resource,data:null,loading:true,error:''}),replace:(data:T)=>setSnapshot({resource,data,loading:false,error:''}),refresh:()=>setVersion(v=>v+1)};
}
