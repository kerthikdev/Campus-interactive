import React from 'react';
import { module1PracticalLabs, getModule1LabChecks, saveModule1LabChecks } from '../../data/module1PracticalLabs';
import { PracticalLabChecklist } from './PracticalLabChecklist';
export function Module1LabChecklist({userId,lessonId}:{userId:string;lessonId:string}) {
  return <PracticalLabChecklist userId={userId} lessonId={lessonId} moduleNumber={1} labData={module1PracticalLabs} getChecks={getModule1LabChecks} saveChecks={saveModule1LabChecks}/>;
}
