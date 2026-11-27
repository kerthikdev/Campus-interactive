import React from 'react';
import { module2PracticalLabs, getModule2LabChecks, saveModule2LabChecks } from '../../data/module2PracticalLabs';
import { PracticalLabChecklist } from './PracticalLabChecklist';
export function Module2LabChecklist({userId,lessonId}:{userId:string;lessonId:string}) {
  return <PracticalLabChecklist userId={userId} lessonId={lessonId} moduleNumber={2} labData={module2PracticalLabs} getChecks={getModule2LabChecks} saveChecks={saveModule2LabChecks} showAll={lessonId==='l_2_15'}/>;
}
