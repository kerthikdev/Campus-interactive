export const studentBoardColumns=[{id:'backlog',title:'Backlog',hint:'Plan for later'},{id:'todo',title:'To do',hint:'Ready to start'},{id:'in_progress',title:'In progress',hint:'Actively working'},{id:'blocked',title:'Doubts / Blocked',hint:'Needs attention'},{id:'review',title:'In review',hint:'Submitted to trainer'},{id:'completed',title:'Completed',hint:'Verified outcome'}] as const;
export function studentBoardColumn(row:any){
 if(row.state==='completed')return 'completed';
 if(['submitted','under_review'].includes(row.state))return 'review';
 if(row.boardPosition&&['backlog','todo','in_progress','blocked'].includes(row.boardPosition.status))return row.boardPosition.status;
 return ['in_progress','changes_requested','not_yet_passed'].includes(row.state)?'in_progress':'todo';
}
export function studentBoardCanMove(row:any){return !['review','completed'].includes(studentBoardColumn(row));}
