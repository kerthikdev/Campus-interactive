import { operationsLesson } from './_operations-lesson.js';
import { stageObject as object, stageBeat as beat } from './_shared-stage.js';

const clock = (x, y, sub) => object('monitor', 'Clock', x, y, sub, 'clock', 'Wall clock used by the scheduler to decide when a calendar job is due.');
const job = (x, y, sub) => object('proc', 'Job', x, y, sub, undefined, 'The command or service started when the schedule matches.');
const cron = (x, y) => object('proc', 'Cron daemon', x, y, 'cron / crond', undefined, 'Checks the system and user crontabs for scheduled jobs.');
const table = (x, y) => object('file', 'Crontab', x, y, 'User table', 'schedule', 'A per-user table of five time fields followed by the command.');
const terminal = (x, y) => object('shell', 'Terminal', x, y);
const queue = (x, y) => object('dir', 'At queue', x, y, 'Pending jobs', undefined, 'Contains one-off jobs until atd dispatches them or they are cancelled.');
const timer = (x, y) => object('monitor', 'Timer unit', x, y, 'OnCalendar', 'clock', 'A systemd timer activates its configured unit when due.');
const service = (x, y) => object('proc', 'Service unit', x, y, undefined, undefined, 'The service unit defines the command that the timer activates.');
const mark = (id, text, tone = 'plain') => ({ badges: { [id]: { text, tone } } });

const scheduling = operationsLesson('scheduling', 'Schedule and verify recurring, one-time and systemd jobs.', [
  {
    body: 'A scheduler stays available in the background and starts a job when its trigger is due. Cron checks matching calendar entries, atd runs queued one-offs, and systemd timers activate units.',
    takeaway: 'Choose the trigger first. Then check that the scheduler is running and the job actually ran.',
    nodes: { time: clock(0,0), cron: cron(112,0), job: job(224,0), log: object('log','Journal',224,90,'Service events') },
    beats: [
      ['Clock','Start with the clock and the scheduling daemon.','Waiting',beat('time cron')],
      ['Due','At a matching time, the cron daemon selects the job.','Time matched',beat('time cron job',[['time cron','due']])],
      ['Run','Cron starts the job under the configured account.','Job started',beat('time cron job',[['cron job','start']])],
      ['Verify','On a systemd host with a cron unit, inspect its journal. Debian-family installations often call it cron.service; Cronie systems commonly use crond.service.','Inspect dispatch',beat('cron log',[['cron log','dispatch event']]),'journalctl -u cron.service -n 50 --no-pager'],
    ],
  },
  {
    body: 'Use crontab -e to edit your own table. Use absolute paths and send output to a location your account can write. The user crontab has no username field.',
    takeaway: 'Review crontab -l after saving. Check the job output separately.',
    nodes: { editor: terminal(0,0), table: table(110,0), time: clock(110,92,'23:00'), cron: cron(218,0), job: job(326,0,'backup.sh') },
    beats: [
      ['Open','Open the current user’s table in an editor.','Editing',beat('editor table',[['editor table','open']]),'crontab -e'],
      ['Add line','In the example, save a daily 23:00 entry for the lab backup script.','Line saved',beat('editor table',[['editor table','0 23 * * *']]),null],
      ['List','List the installed table to see the saved entry.','Table listed',beat('editor table',[['table editor','saved entry','response']]),'crontab -l','0 23 * * * /opt/scripts/backup.sh'],
      ['Match','The daemon sees a match at 23:00 in its scheduling timezone.','23:00 matches',beat('table time cron',[['time cron','23:00'],['table cron','daily entry','response',620]])],
      ['Dispatch','Cron starts backup.sh. This animation shows dispatch; inspect the script’s own output to determine success.','Dispatched',beat('cron job',[['cron job','backup.sh']])],
    ],
  },
  {
    body: 'Read minute, hour, day of month, month and day of week left to right. An asterisk accepts all values in its field, and a slash steps through the field’s range.',
    takeaway: 'With Cronie, when both day fields are restricted, either day field can match. Minute, hour and month must still match.',
    nodes: {
      time: clock(195,20,'Example time'), min: object('file','Minute',0,104,'0–59'), hour: object('file','Hour',97,104,'0–23'),
      dom: object('file','Month day',194,104,'1–31'), month: object('file','Month',291,104,'1–12'), dow: object('file','Weekday',388,104,'0–7'),
    },
    beats: [
      ['Minute','At 12:05, */5 matches minute 05. It also matches 00, 10, 15 and subsequent five-minute marks.','Minute matches',beat('time min',[['time min','05']],mark('min','*/5')),'crontab -l'],
      ['Hour','At 23:00, 0 23 * * * matches the minute and the 23rd hour.','Hour matches',beat('time min hour',[['time min','00'],['time hour','23','response',650]],mark('hour','23'))],
      ['Month day','At midnight on the first day, 0 0 1 * * matches calendar day 1.','Day 1 matches',beat('time min hour dom',[['time dom','1']],mark('dom','1'))],
      ['Month','At midnight on January 1, 0 0 1 1 * matches January as well as day 1.','January matches',beat('time min hour dom month',[['time month','Jan']],mark('month','1'))],
      ['Weekday','At midnight on Sunday, 0 0 * * 0 matches weekday 0. In Cronie, 7 also means Sunday.','Sunday matches',beat('time min hour dom month dow',[['time dow','Sun']],mark('dow','0'))],
    ],
  },
  {
    body: 'at reads the commands to run from standard input and queues them for atd. The time expression is interpreted on the submitting system. atq lists pending jobs you can see.',
    takeaway: 'Keep the printed job ID. Use atrm only for an ID you intend to cancel.',
    nodes: { terminal: terminal(0,-50), queue: queue(114,-50), time: clock(0,55,'02:00'), daemon: object('proc','atd',114,55), job: job(231,55,'archive_logs.sh') },
    beats: [
      ['Submit','Submit the example lab script for 02:00 tomorrow.','Submitted',beat('terminal queue',[['terminal queue','script + time']]),'echo "/opt/scripts/archive_logs.sh" | at 02:00 tomorrow'],
      ['Queued','List pending jobs and locate the job ID assigned when you submitted it.','Pending',beat('terminal queue',[['queue terminal','job ID','response']]),'atq'],
      ['Due','At the due time, atd can take the pending job from the queue.','Due',beat('time daemon queue',[['time daemon','02:00'],['queue daemon','pending job','response',650]])],
      ['Run once','atd starts the script once for this queue entry.','Started once',beat('daemon job',[['daemon job','run once']])],
      ['Gone','After dispatch, the job is no longer a pending entry. atq is a pending-job check, not a success log.','No longer pending',beat('queue terminal',[['queue terminal','pending list','response']],mark('queue','Job removed')),'atq'],
    ],
  },
  {
    body: 'A systemd .timer unit activates its corresponding .service by default. OnCalendar schedules wall-clock events. Enable the timer to start it at future boots.',
    takeaway: 'Persistent=true applies to calendar timers. Reactivation after a missed run triggers one catch-up activation, subject to any randomized delay.',
    nodes: { time: clock(0,0), timer: timer(108,0), file: object('file','Timer file',108,112,undefined, 'schedule'), service: service(220,0), log: object('log','Journal',325,0) },
    beats: [
      ['Inspect','List timers to see next runs, their timer units and the units they activate.','Timer inspected',beat('time timer service',[['timer service','unit mapping']]),'systemctl list-timers --all'],
      ['Schedule','An installed backup.timer can schedule its paired backup.service with OnCalendar.','Calendar timer',beat('file timer',[['file timer','OnCalendar']]),'systemctl cat backup.timer'],
      ['Activate','At a due event, backup.timer activates backup.service.','Service activated',beat('time timer service',[['time timer service','due event']])],
      ['Missed','After downtime, a calendar timer without persistence does not catch up the missed occurrence.','Missed, no catch-up',beat('time file timer service',[['time timer','missed','fail']],{states:{service:'dim'},...mark('file','Persistent=false')})],
      ['Catch up','With Persistent=true, reactivation can trigger the missed service once, even if multiple events were missed.','Catch-up activation',beat('file timer service',[['file timer','persistent state'],['timer service','catch up','response',650]],mark('file','Persistent=true'))],
      ['Verify','Inspect the service journal on the example host to confirm what ran.','Check service journal',beat('service log',[['service log','service events','response']]),'journalctl -u backup.service --no-pager'],
    ],
  },
  {
    body: 'Use cron for a straightforward repeating calendar line, at for a one-off, and a systemd timer for work already modeled as a service.',
    takeaway: 'Keep scheduling and job success separate. Verify both the trigger and what the command accomplished.',
    nodes: { time: clock(0,0), cron: table(110,-80), at: queue(110,0), timer: timer(110,80), job: job(230,0), log: object('log','Evidence',340,0) },
    beats: [
      ['Repeat','A crontab entry can match again after the first run.','Repeating',beat('time cron job',[['time cron job','match']]),'crontab -l'],
      ['One-off','An at queue entry is consumed on dispatch.','One time',beat('at job',[['at job','once']]),'atq'],
      ['Service','A timer activates a systemd unit.','Unit activation',beat('time timer job',[['time timer job','activate']]),'systemctl list-timers'],
      ['Verify','Inspect the correct scheduler and check evidence for the job itself.','Check results',beat('cron at timer job log',[['job log','job evidence','response']])],
    ],
  },
]);

export default { scheduling };
