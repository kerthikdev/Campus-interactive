import type {ClassroomScene} from '../../lib/classroom';
import {frameExportPages} from '../../lib/classroomFeatures';
function filename(title:string){return title.replace(/[^a-z0-9_-]/gi,'_').slice(0,100)||'classroom';}
function download(blob:Blob,name:string){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export async function exportClassroom(title:string,scene:ClassroomScene,format:'png'|'svg'|'pdf'|'pptx'){
 if(!scene.elements.some(e=>!e.isDeleted))throw new Error('Add a diagram before exporting.');
 (window as any).EXCALIDRAW_ASSET_PATH='/excalidraw/';
 const excal=await import('@excalidraw/excalidraw'),base={files:scene.files,appState:{...scene.appState,exportBackground:true,exportWithDarkMode:false},exportPadding:24};
 if(format==='png'){const blob=await excal.exportToBlob({...base,elements:scene.elements.filter(e=>!e.isDeleted),maxWidthOrHeight:2400});download(blob,filename(title)+'.png');return;}
 if(format==='svg'){const svg=await excal.exportToSvg({...base,elements:scene.elements.filter(e=>!e.isDeleted)});download(new Blob([svg.outerHTML],{type:'image/svg+xml'}),filename(title)+'.svg');return;}
 const pages=frameExportPages(scene),images=[];
 for(const page of pages){const canvas=await excal.exportToCanvas({...base,elements:page.elements,exportingFrame:page.frame,maxWidthOrHeight:1920});images.push({title:page.title,width:canvas.width,height:canvas.height,data:canvas.toDataURL('image/png')});}
 const {buildClassroomPdf,buildClassroomSlides}=await import('../../lib/classroomDocuments');
 const bytes=format==='pdf'?await buildClassroomPdf(title,images):await buildClassroomSlides(title,images);
 download(new Blob([bytes],{type:format==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.presentationml.presentation'}),filename(title)+'.'+format);
}
