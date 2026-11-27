export type CalendarEvent={id:string;recordId?:string;kind:'class'|'assignment'|'task'|'project'|'study';title:string;notes?:string;agenda?:string;objectives?:string;startsAt:string;endsAt:string;timezone:string;status:string;batchId:string|null;batchName:string;trainerName?:string;meetingDetails?:string;attendance?:string|null;href:string|null;revision?:number};
export type CalendarBatch={id:string;name:string;timezone:string;status:string;canSchedule:boolean};
export type CalendarData={events:CalendarEvent[];batches:CalendarBatch[];truncated:boolean;asOf:string};
export type CalendarView='month'|'week'|'agenda';
export const calendarKinds=[['class','Classes'],['assignment','Assignments'],['task','Tasks'],['project','Projects'],['study','Study blocks']] as const;
export function validDay(value:string){return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+'T12:00:00Z'))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;}
export function validZone(value:string){try{new Intl.DateTimeFormat('en-GB',{timeZone:value}).format();return value;}catch{return 'Asia/Kolkata';}}
export function calendarDay(value:string|Date,zone:string){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(value));return ['year','month','day'].map(key=>parts.find(p=>p.type===key)!.value).join('-');}
export function shiftDay(day:string,amount:number){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+amount);return d.toISOString().slice(0,10);}
export function shiftMonth(day:string,amount:number){const d=new Date(day.slice(0,7)+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+amount);return d.toISOString().slice(0,10);}
export function calendarDays(day:string,view:CalendarView){
 if(view==='agenda'){const first=day.slice(0,7)+'-01',end=shiftMonth(first,1);const count=Math.round((Date.parse(end+'T12:00Z')-Date.parse(first+'T12:00Z'))/86400000);return Array.from({length:count},(_,i)=>shiftDay(first,i));}
 const base=view==='week'?day:day.slice(0,7)+'-01';const weekday=(new Date(base+'T12:00:00Z').getUTCDay()+6)%7;
 const first=shiftDay(base,-weekday);return Array.from({length:view==='week'?7:42},(_,i)=>shiftDay(first,i));
}
export function eventOnDay(event:CalendarEvent,day:string,zone:string){const start=calendarDay(event.startsAt,zone),end=calendarDay(new Date(Math.max(Date.parse(event.startsAt),Date.parse(event.endsAt)-1)),zone);return start<=day&&day<=end;}
export function calendarTime(value:string,zone:string){return new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit'}).format(new Date(value));}
export function dateHeading(day:string,options:Intl.DateTimeFormatOptions={weekday:'long',day:'numeric',month:'long'}){return new Intl.DateTimeFormat('en-GB',{...options,timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));}
export function filterCalendar(events:CalendarEvent[],days:string[],zone:string,kind:string,query:string,showCanceled=false){const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);return events.filter(e=>(showCanceled||e.status!=='canceled')&&(!kind||e.kind===kind)&&words.every(w=>(e.title+' '+e.batchName+' '+(e.trainerName||'')).toLowerCase().includes(w))&&days.some(day=>eventOnDay(e,day,zone))).sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt)||a.id.localeCompare(b.id));}
const escapeIcs=(value:string)=>value.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
function foldIcs(line:string){const parts:string[]=[];let chunk='',bytes=0;const encoder=new TextEncoder();for(const char of line){const size=encoder.encode(char).length;if(bytes+size>75){parts.push(chunk);chunk=' ';bytes=1;}chunk+=char;bytes+=size;}parts.push(chunk);return parts.join('\r\n');}
export function calendarIcs(events:CalendarEvent[],now=new Date()){
 const stamp=(value:string|Date)=>new Date(value).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//OrivianLabs//OrivianCampus Calendar//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
 for(const e of events){const end=Date.parse(e.endsAt)>Date.parse(e.startsAt)?e.endsAt:new Date(Date.parse(e.startsAt)+60000).toISOString();lines.push('BEGIN:VEVENT','UID:'+escapeIcs(e.id)+'@oriviancampus','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(e.startsAt),'DTEND:'+stamp(end),'SUMMARY:'+escapeIcs(e.title),'DESCRIPTION:'+escapeIcs(e.batchName+[e.notes,e.objectives,e.agenda].filter(Boolean).map(v=>'\n'+v).join('')),'STATUS:'+(e.status==='canceled'?'CANCELLED':'CONFIRMED'),'END:VEVENT');}
 return [...lines,'END:VCALENDAR'].map(foldIcs).join('\r\n')+'\r\n';
}
