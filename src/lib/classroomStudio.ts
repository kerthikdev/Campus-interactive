import {apiFetch,readApiResponse} from './api';
export async function studioApi(path:string,org?:string,method='GET',body?:unknown,signal?:AbortSignal){
 const response=await apiFetch('/api/classroom-plus'+path,{method,signal,headers:{...(org?{'X-Organization-ID':org}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});return readApiResponse(response);
}
export function aiDiagramSkeleton(value:any,prefix:string,x=0,y=0){
 if(!Array.isArray(value?.nodes)||!value.nodes.length||value.nodes.length>30||!Array.isArray(value.edges)||value.edges.length>60)throw new Error('Use a diagram with 1–30 nodes.');
 const frameId=prefix+'-frame',positions=new Map<string,{x:number;y:number;id:string}>();const out:any[]=[{type:'frame',id:frameId,x,y,width:820,height:120+Math.ceil(value.nodes.length/3)*150,name:String(value.title||'AI diagram').slice(0,200)}];
 value.nodes.forEach((node:any,i:number)=>{if(typeof node.id!=='string'||positions.has(node.id)||typeof node.label!=='string')throw new Error('Diagram nodes need unique IDs and text labels.');const point={id:prefix+'-'+node.id,x:x+45+(i%3)*260,y:y+65+Math.floor(i/3)*150};positions.set(node.id,point);out.push({type:'rectangle',id:point.id,x:point.x,y:point.y,width:210,height:85,frameId,backgroundColor:'#e7effc',strokeColor:'#4268aa',label:{text:node.label.slice(0,140),fontSize:18}});});
 value.edges.forEach((edge:any,i:number)=>{const a=positions.get(edge.from),b=positions.get(edge.to);if(!a||!b)throw new Error('Diagram connections must refer to existing nodes.');out.push({type:'arrow',id:prefix+'-edge-'+i,x:a.x+105,y:a.y+85,points:[[0,0],[b.x-a.x,b.y-a.y-85]],frameId,start:{id:a.id},end:{id:b.id},...(edge.label?{label:{text:String(edge.label).slice(0,100),fontSize:14}}:{})});});return out;
}
export function selectedLayout(elements:readonly any[],selection:Record<string,boolean>){
 const selected=elements.filter(e=>!e.isDeleted&&selection[e.id]);if(!selected.length)throw new Error('Select the wireframe shapes to include first.');
 return JSON.stringify(selected.slice(0,100).map(e=>({type:e.type,x:e.x,y:e.y,width:e.width,height:e.height,text:typeof e.text==='string'?e.text.slice(0,500):undefined}))).slice(0,14000);
}
export function validateMermaidSource(code:string){
 if(!code.trim()||code.length>6000)throw new Error('Use a Mermaid diagram of up to 6,000 characters.');
 if(/%%\{|^---|^\s*click\s|https?:|data:|javascript:|url\s*\(|\/\/|<[^>]+>|@\{[^}]*\b(img|icon)\s*:/im.test(code))throw new Error('Use plain diagram syntax without configuration, HTML, images or external links.');
 return code;
}
export function presenterViewport(participants:any[]){
 const view=participants.find(p=>p.isOwner)?.viewport;
 if(!view||!['scrollX','scrollY','zoom'].every(k=>typeof view[k]==='number'&&Number.isFinite(view[k])))return null;
 return {scrollX:view.scrollX,scrollY:view.scrollY,zoom:{value:Math.max(.1,Math.min(30,view.zoom))}};
}
