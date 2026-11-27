import {useEffect,useState} from 'react';
type Snapshot<T>={key:string;data:T|null;loading:boolean;error:string};
export function currentSnapshot<T>(state:Snapshot<T>,key:string):Snapshot<T>{return state.key===key?state:{key,data:null,loading:true,error:''};}
// The key identifies the authorized resource; previous-resource data is never rendered.
export function useRemoteData<T>(resource:string,load:(signal:AbortSignal)=>Promise<T>){
 const [version,setVersion]=useState(0);const key=resource+'\u0000'+version;
 const [state,setState]=useState<Snapshot<T>>({key,data:null,loading:true,error:''});
 useEffect(()=>{const controller=new AbortController();setState({key,data:null,loading:true,error:''});load(controller.signal).then(data=>{if(!controller.signal.aborted)setState({key,data,loading:false,error:''});}).catch(error=>{if(!controller.signal.aborted)setState({key,data:null,loading:false,error:error.message||'Could not load these records.'});});return()=>controller.abort();},[key]);
 return {...currentSnapshot(state,key),refresh:()=>setVersion(v=>v+1)};
}
