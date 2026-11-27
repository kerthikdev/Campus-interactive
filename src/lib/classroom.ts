export type ClassroomScene={elements:any[];appState:Record<string,any>;files:Record<string,any>};
export function cleanClassroomScene(elements:readonly any[],appState:Record<string,any>,files:Record<string,any>):ClassroomScene{
 return {elements:[...elements],appState:Object.fromEntries(['viewBackgroundColor','gridSize','gridStep','gridModeEnabled'].filter(k=>appState[k]!==undefined).map(k=>[k,appState[k]])),files};
}
export function classroomUrl(batchId='',sessionId='',lessonId=''){
 const params=new URLSearchParams();if(batchId)params.set('batch',batchId);if(sessionId)params.set('session',sessionId);if(lessonId)params.set('lesson',lessonId);
 return '/trainer/classroom'+(params.size?'?'+params:'');
}
export function downloadClassroomScene(title:string,scene:ClassroomScene){
 const blob=new Blob([JSON.stringify({type:'excalidraw',version:2,source:'OrivianCampus',...scene},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),anchor=document.createElement('a');anchor.href=url;anchor.download=(title.replace(/[^a-z0-9_-]/gi,'_')||'classroom')+'.excalidraw';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
