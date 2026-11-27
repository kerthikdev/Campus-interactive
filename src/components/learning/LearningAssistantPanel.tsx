import type {AssistantSyllabusTrack} from '../../lib/learningChatGPT';
import React from 'react';
import {LearningCodexPanel} from './LearningCodexPanel';
export function LearningAssistantPanel(props:{course:string;module:string;lesson:string;close:()=>void;syllabus?:AssistantSyllabusTrack[]}){
 return <div className="learning-assistant-tabs"><LearningCodexPanel {...props}/></div>;
}
