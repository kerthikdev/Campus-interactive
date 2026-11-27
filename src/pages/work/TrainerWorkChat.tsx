import React from 'react';
import {LearningCodexPanel} from '../../components/learning/LearningCodexPanel';
import {commonSyllabus} from '../../lib/syllabusDelivery';
import '../../components/learning/learningWorkspace.css';

export function TrainerWorkChat({spec,batches,close}:{spec:any;batches:any[];close:()=>void}){
 const rows=commonSyllabus(batches,spec.batchIds);
 const selected=rows.find((row:any)=>row.lessonId===spec.lessonId);
 const context=JSON.stringify({activityType:spec.type,track:selected?.courseTitle,module:selected?.moduleTitle,lesson:selected?.lessonTitle,title:spec.title,objectives:spec.objectives,effortMinutes:spec.effortMinutes});
 const prompt=(request:string)=>request+'\n\nI am the trainer preparing learner work in Campus. Current activity context (titles and objectives only; ask me for lesson text if needed):\n'+context.slice(0,5000)+'\n\nGive an editable proposal in Markdown. Do not change files, save or publish work. Ask when requirements are unclear.';
 return <LearningCodexPanel trainer course={selected?.courseTitle||''} module={selected?.moduleTitle||''} lesson={selected?.lessonTitle||spec.topic||''} close={close} suggestions={[
  {label:'Draft '+spec.type,text:prompt('Help me design a practical '+spec.type+' with instructions, deliverables and acceptance criteria.')},
  {label:'Real-world scenario',text:prompt('Suggest three realistic workplace scenarios at different difficulty levels for this activity.')},
  {label:'Review rubric',text:prompt('Propose a fair review rubric with observable criteria and evidence learners should submit.')},
 ]}/>;
}
