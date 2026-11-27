export type TrainerResourceSnapshot = {data:any; loading:boolean; refreshing:boolean; error:string; updatedAt:number};
type Entry = {snapshot:TrainerResourceSnapshot; listeners:Set<()=>void>; controller?:AbortController; pending?:Promise<void>; invalidated?:boolean};

// One short-lived cache per signed-in trainer and organization, never browser storage.
export function createTrainerResourceStore(load:(path:string,signal:AbortSignal)=>Promise<any>, now=()=>Date.now()) {
  const entries = new Map<string,Entry>();
  function entry(path:string) {
    let item=entries.get(path);
    if(!item){item={snapshot:{data:null,loading:true,refreshing:false,error:'',updatedAt:0},listeners:new Set()};entries.set(path,item);}
    return item;
  }
  function publish(item:Entry,snapshot:TrainerResourceSnapshot){item.snapshot=snapshot;item.listeners.forEach(listener=>listener());}
  function fetch(path:string,force=false):Promise<void> {
    const item=entry(path);
    if(item.pending)return item.pending;
    if(!force&&item.snapshot.updatedAt&&now()-item.snapshot.updatedAt<30000)return Promise.resolve();
    const controller=new AbortController();item.controller=controller;
    publish(item,{...item.snapshot,loading:item.snapshot.data===null,refreshing:item.snapshot.data!==null,error:''});
    item.pending=Promise.resolve().then(()=>load(path,controller.signal)).then(data=>{
      if(!controller.signal.aborted)publish(item,{data,loading:false,refreshing:false,error:'',updatedAt:now()});
    }).catch(error=>{
      // A permission or network failure must not leave old learner records visible.
      if(!controller.signal.aborted)publish(item,{data:null,loading:false,refreshing:false,error:error.message||'Could not load teaching records.',updatedAt:0});
    }).finally(()=>{if(item.controller===controller){item.pending=undefined;item.controller=undefined;if(item.invalidated){item.invalidated=false;item.snapshot={...item.snapshot,updatedAt:0};if(item.listeners.size)void fetch(path,true);}}});
    return item.pending;
  }
  return {
    snapshot:(path:string)=>entry(path).snapshot,
    subscribe(path:string,listener:()=>void){const item=entry(path);item.listeners.add(listener);void fetch(path);return()=>{item.listeners.delete(listener);};},
    fetch,
    refresh(path:string){return fetch(path,true);},
    refreshActive(){return Promise.all([...entries].filter(([,item])=>item.listeners.size).map(([path])=>fetch(path,true)));},
    invalidate(path:string){const item=entries.get(path);if(!item)return;item.snapshot={...item.snapshot,updatedAt:0};if(item.pending)item.invalidated=true;else if(item.listeners.size)void fetch(path,true);},
    dispose(){entries.forEach(item=>{item.controller?.abort();item.controller=undefined;item.pending=undefined;item.snapshot={data:null,loading:true,refreshing:false,error:'',updatedAt:0};});},
  };
}
