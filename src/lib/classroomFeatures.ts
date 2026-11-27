import type {ClassroomScene} from './classroom';
export type BoardPreferences={folders:string[];boards:Record<string,{folder?:string;favorite?:boolean;template?:boolean}>};
export const emptyBoardPreferences:BoardPreferences={folders:[],boards:{}};
export function filterClassroomBoards(boards:any[],preferences:BoardPreferences,filter:string){
 return boards.filter(board=>filter==='favorites'?preferences.boards[board.id]?.favorite:filter==='templates'?preferences.boards[board.id]?.template:filter==='unfiled'?!preferences.boards[board.id]?.folder:filter.startsWith('folder:')?preferences.boards[board.id]?.folder===filter.slice(7):true);
}
export function classroomFrames(scene:ClassroomScene){return scene.elements.filter(e=>!e.isDeleted&&e.type==='frame');}
export function frameExportPages(scene:ClassroomScene){
 const frames=classroomFrames(scene);if(frames.length>60)throw new Error('Export up to 60 frames at a time. Split this board into smaller lessons.');
 return frames.length?frames.map((frame,i)=>({title:frame.name||'Slide '+(i+1),frame,elements:scene.elements.filter(e=>!e.isDeleted&&(e.id===frame.id||e.frameId===frame.id))})): [{title:'Board overview',frame:null,elements:scene.elements.filter(e=>!e.isDeleted)}];
}
export function fitClassroomImage(imageWidth:number,imageHeight:number,boxWidth:number,boxHeight:number){const scale=Math.min(boxWidth/imageWidth,boxHeight/imageHeight);return {width:imageWidth*scale,height:imageHeight*scale};}
export const teachingTemplates=[
 {id:'linux-access',title:'Linux user access',description:'User → groups → file permissions → sudo. Explain least privilege.',stages:['User identity','Primary & supplementary groups','Files & directory permissions','Controlled sudo access']},
 {id:'delivery-pipeline',title:'CI/CD pipeline',description:'Walk through a change from commit to deployment and observation.',stages:['Commit & pull request','Build & test','Artifact & approval','Deploy & observe']},
 {id:'request-path',title:'Service request journey',description:'Trace a request through DNS, ingress, a service and its database.',stages:['Client & DNS','Load balancer / ingress','Application service','Database & persistence']},
 {id:'incident-review',title:'Incident review',description:'Symptoms, evidence, mitigation and prevention in a structured lesson.',stages:['User impact & timeline','Signals & diagnosis','Mitigation & recovery','Learning & follow-up']},
];
export function teachingTemplateSkeleton(id:string,suffix:string,x=0,y=0){
 const template=teachingTemplates.find(t=>t.id===id);if(!template)throw new Error('Choose a teaching diagram.');
 const frameId='frame-'+suffix,children=[...template.stages.map((_,i)=>'stage-'+suffix+'-'+i),...template.stages.slice(0,3).map((_,i)=>'arrow-'+suffix+'-'+i),'note-'+suffix];
 return [{id:frameId,type:'frame',x,y,width:1140,height:420,name:template.title,children},...template.stages.flatMap((stage,i)=>[
  {id:'stage-'+suffix+'-'+i,type:'rectangle',x:x+35+i*280,y:y+90,width:230,height:100,frameId,backgroundColor:['#e7f5ff','#ebfbee','#fff9db','#f3f0ff'][i],fillStyle:'solid',strokeWidth:2,roughness:0,label:{text:stage,fontSize:18,fontFamily:2}},
  ...(i<3?[{id:'arrow-'+suffix+'-'+i,type:'arrow',x:x+270+i*280,y:y+140,width:35,height:0,frameId,points:[[0,0],[35,0]],endArrowhead:'arrow'}]:[]),
 ]),{id:'note-'+suffix,type:'text',x:x+40,y:y+275,text:'Explain → demonstrate → practise → verify',fontSize:24,fontFamily:2,frameId}];
}
