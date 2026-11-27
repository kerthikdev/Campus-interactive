import {fitClassroomImage} from './classroomFeatures';

export type ClassroomExportImage={title:string;width:number;height:number;data:string};

export async function buildClassroomPdf(title:string,images:ClassroomExportImage[]):Promise<ArrayBuffer>{
 if(!images.length)throw new Error('Add a diagram before exporting.');
 const {jsPDF}=await import('jspdf');
 const pdf=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
 images.forEach((image,i)=>{
  if(i)pdf.addPage();
  pdf.setFontSize(13);pdf.text(title.replace(/[^\x20-\x7e]/g,' ').slice(0,90),14,14);
  const size=fitClassroomImage(image.width,image.height,269,168);
  pdf.addImage(image.data,'PNG',14+(269-size.width)/2,24+(168-size.height)/2,size.width,size.height);
  pdf.setFontSize(9);pdf.text(String(i+1)+' / '+images.length+' · OrivianCampus',14,204);
 });
 return pdf.output('arraybuffer');
}

export async function buildClassroomSlides(title:string,images:ClassroomExportImage[]):Promise<ArrayBuffer>{
 if(!images.length)throw new Error('Add a diagram before exporting.');
 const {default:PptxGenJS}=await import('pptxgenjs');
 const deck=new PptxGenJS();deck.layout='LAYOUT_WIDE';deck.author='OrivianCampus';deck.subject='Classroom teaching diagrams';deck.title=title;
 for(const image of images){
  const slide=deck.addSlide();slide.background={color:'FFFFFF'};
  slide.addText(image.title,{x:.35,y:.15,w:12.6,h:.45,fontSize:17,color:'24344B'});
  const size=fitClassroomImage(image.width,image.height,12.5,6);
  slide.addImage({data:image.data,x:.42+(12.5-size.width)/2,y:.85+(6-size.height)/2,w:size.width,h:size.height,altText:image.title});
  slide.addNotes('Diagram exported from '+title+'. Edit the source .excalidraw drawing in OrivianCampus to change shapes.');
 }
 return await deck.write({outputType:'arraybuffer'}) as ArrayBuffer;
}
