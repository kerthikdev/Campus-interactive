// A deterministic scheduler around the existing in-memory Linux shell.
// The clock never reads wall time; no actual jobs, timers or files are created.
import { createShell } from '../shell/engine.js';

const ok = (out = '') => ({ code: 0, out });
const fail = (code, err = '') => ({ code, err, out: '' });
const MINUTE = 60_000;
const DAILY = '0 23 * * * /home/alex/backup.sh';
const HEALTH = '*/15 * * * 1-5 /home/alex/health.sh >> /home/alex/health.log 2>&1';
const HOME = '/home/alex';
const date = (day, hour, minute = 0) => Date.UTC(2026, 10, day, hour, minute);
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const pad = n => String(n).padStart(2, '0');
function shortTime(ms) {
  const d = new Date(ms);
  return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
}
function logTime(ms) {
  const d = new Date(ms);
  return months[d.getUTCMonth()] + ' ' + pad(d.getUTCDate()) + ' ' + shortTime(ms);
}
function displayTime(ms) {
  const d = new Date(ms);
  return weekdays[d.getUTCDay()] + ' ' + d.getUTCFullYear() + '-' +
    pad(d.getUTCMonth()+1) + '-' + pad(d.getUTCDate()) + ' ' + shortTime(ms) + ' UTC';
}
function nextDaily(ms) {
  const d = new Date(ms);
  const today = Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),23,0);
  return today > ms ? today : today + 24*60*MINUTE;
}

// Deliberately supported schedules only. This is not an arbitrary cron parser.
function scheduleMatches(entry, ms) {
  const d = new Date(ms);
  if (entry === DAILY) return d.getUTCHours() === 23 && d.getUTCMinutes() === 0;
  if (entry === HEALTH) return d.getUTCMinutes()%15 === 0 && d.getUTCDay() >= 1 && d.getUTCDay() <= 5;
  return false;
}

export function schedulingLabModel(number) {
  const shell = createShell({ fixtures: {
    files: {
      [HOME+'/health.sh']: ['#!/bin/bash\necho ready\n','alex','rwxr-xr-x'],
      [HOME+'/backup.sh']: ['#!/bin/bash\necho "dry-run only"\n','alex','rwxr-xr-x'],
      [HOME+'/cron.health']: [HEALTH+'\n','alex','rw-r--r--'],
      // The health log is deliberately absent until a matching scheduled run.
    },
  }});
  let now = number === 3 ? date(25,9,14) : date(25,14);
  let verifiedTable = false, baselineJournalRead = false, optionalAdvance = false;
  const cronJournal = [];
  const timerJournal = [];
  let cronRuns = 0, healthRuns = 0, backupRuns = 0;
  const timer = number === 5 ? {
    name:'backup.timer', service:'backup.service', loaded:true, enabled:true, active:true,
    calendar:'*-*-* 23:00:00', persistent:true, last:null, next:nextDaily(now), serviceResult:'success',
  } : null;
  const savedEntries = () => (shell.state.cron.alex ?? '').split('\n').map(line=>line.trim()).filter(Boolean);
  const logExists = () => Boolean(shell.inspect(HOME+'/health.log'));
  const pending = () => shell.state.queued;

  function dispatchCron(entry, when, historic = false) {
    // Only reviewed, fixture-local commands can be executed by scheduled dispatch.
    if (entry !== HEALTH && entry !== DAILY) return;
    cronRuns++;
    const health = entry === HEALTH;
    const command = health ? HEALTH.split(' ').slice(5).join(' ') : HOME+'/backup.sh';
    const display = health ? 'health.sh' : command;
    const id = health ? 200 + healthRuns + 1 : 400 + backupRuns + 1;
    cronJournal.push(logTime(when)+' web01 CRON['+id+']: (alex) CMD ('+display+')');
    // This is the virtual engine only. The health script's actual virtual
    // stdout is redirected into an initially absent virtual health.log.
    const result = shell.run(command);
    if (health) healthRuns++;
    else {
      backupRuns++;
      const output = result.code === 0 ? (result.out ?? '').trim() : 'exit '+result.code;
      if (output) cronJournal.push(logTime(when)+' web01 backup: '+output);
    }
    // Historical evidence belongs to the prepared earlier execution, not the
    // newly installed table. It is intentionally retained across installation.
    return { code:result.code, historic };
  }

  function activateTimer(when) {
    if (!timer?.active || !timer.loaded) return;
    const result = shell.run(HOME+'/backup.sh');
    timer.last = when;
    timer.serviceResult = result.code === 0 ? 'success' : 'exit-code';
    timer.next = nextDaily(when);
    const output = (result.out ?? '').trim();
    if (output) timerJournal.push(logTime(when)+' web01 backup: '+output);
    timerJournal.push(logTime(when)+' web01 systemd[1]: '+
      (result.code === 0 ? 'Finished backup.service.' : 'backup.service: Failed.'));
  }

  // The timer/recap lessons contain an explicitly earlier completed dry run.
  // Generate that evidence from the same virtual script, not an archive claim.
  if (timer) activateTimer(date(24,23));
  if (number === 6) dispatchCron(DAILY,date(24,23),true);
  if (timer) timer.next = nextDaily(now);

  function advance(minutes) {
    // Bounded virtual time advancement: maximum nine hours per transition.
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 540) return fail(2,'Unsupported virtual time interval.');
    const end = now+minutes*MINUTE;
    while (now < end) {
      now += MINUTE;
      for (const entry of savedEntries()) {
        if (scheduleMatches(entry,now)) dispatchCron(entry,now);
      }
      if (timer?.active && timer.next === now) activateTimer(now);
    }
    return ok(displayTime(now));
  }

  function cronLogs(n = 3) { return ok(cronJournal.slice(-n).join('\n')); }
  function timerLogs(n = 2) { return ok(timerJournal.slice(-n).join('\n')); }
  function timerList() {
    if (!timer?.loaded || !timer.active) return ok('NEXT                 LEFT  UNIT          ACTIVATES');
    const hours = Math.floor((timer.next-now)/(60*MINUTE));
    return ok('NEXT                 LEFT  UNIT          ACTIVATES\n'+
      displayTime(timer.next).replace(' UTC','')+'  '+hours+'h    '+timer.name+'  '+timer.service);
  }
  function readTimerDetails() {
    if (!timer) return fail(1,'Timer not present in this virtual fixture.');
    return ok(['LoadState='+(timer.loaded?'loaded':'not-found'),
      'UnitFileState='+(timer.enabled?'enabled':'disabled'),
      'ActiveState='+(timer.active?'active':'inactive'),
      'LastTriggerUSec='+(timer.last===null?'n/a':displayTime(timer.last)),
      'NextElapseUSecRealtime='+(timer.next===null?'n/a':displayTime(timer.next)),
    ].join('\n'));
  }

  function execute(cmd, exploratory = false) {
    if (exploratory) {
      if (cmd === 'lab-clock') return ok(displayTime(now)+' (virtual clock)');
      if (cmd === 'lab-cron table') return savedEntries().length ? ok(savedEntries().join('\n')) : fail(1,'No virtual crontab installed.');
      if (cmd === 'lab-cron journal') return cronLogs(10);
      if (cmd === 'atq -q a') return shell.run('atq');
      const q = /^at -c ([1-9]\d{0,4})$/.exec(cmd);
      if (number === 4 && q) {
        const job = pending().find(item=>item.id===Number(q[1]));
        return job ? ok('# Virtual job '+job.id+' (abbreviated command)\n'+job.command.trim()) : fail(1,'Virtual job does not exist.');
      }
      if (cmd === 'test -f /home/alex/health.log') return logExists() ? ok() : fail(1);
      if (cmd === 'test -f /home/alex/backup.tar') return shell.inspect(HOME+'/backup.tar') ? ok() : fail(1);
      if (number === 5 && cmd === 'systemctl show backup.timer') return readTimerDetails();
      if (number === 5 && cmd === 'systemctl is-enabled backup.timer') return timer.enabled ? ok('enabled') : fail(1,'disabled');
      if (number === 5 && cmd === 'systemctl is-active backup.timer') return timer.active ? ok('active') : fail(3,'inactive');
      if (number === 5 && cmd === 'journalctl -u backup.service -n 4 --no-pager') return timerLogs(4);
      if (cmd === 'lab-clock advance 1m' && number === 3) {
        if (!savedEntries().includes(HEALTH) || now!==date(25,9,14))
          return fail(1,'Install the health schedule first; this lab allows one minute of advancement.');
        return advance(1);
      }
      if (cmd === 'lab-clock advance 9h' && [2,5,6].includes(number)) {
        if (optionalAdvance || (number===2 ? !verifiedTable : !baselineJournalRead))
          return fail(1,'Complete the baseline checks first; one nine-hour advance is available.');
        optionalAdvance = true;
        return advance(540);
      }
      return null;
    }

    switch(cmd) {
      case 'systemctl is-active cron': return shell.run(cmd);
      case 'crontab -l': {
        const result = shell.run(cmd);
        if (result.code === 0 && savedEntries().length) {
          verifiedTable = true;
          // Guided progression advances one virtual minute after the verified
          // table. Listing a crontab itself does NOT launch a real or virtual job.
          if (number===3 && now===date(25,9,14)) advance(1);
        }
        return result;
      }
      case "echo '0 23 * * * /home/alex/backup.sh' | crontab -":
      case 'cat cron.health':
      case 'crontab cron.health':
      case "echo '/home/alex/health.sh' | at 14:30 tomorrow":
      case 'atq':
      case 'atrm 1':
      case 'cat /home/alex/health.log':
        return shell.run(cmd);
      case 'journalctl -u cron -n 3 --no-pager':
        baselineJournalRead = true;
        return cronLogs(3);
      case 'systemctl cat backup.timer':
        if (!timer?.loaded) return fail(1,'Virtual unit unavailable.');
        return ok('# /etc/systemd/system/'+timer.name+'\n[Timer]\nOnCalendar='+timer.calendar+
          '\nPersistent='+String(timer.persistent)+'\n[Install]\nWantedBy=timers.target');
      case 'systemctl cat backup.service':
        if (!timer?.loaded) return fail(1,'Virtual unit unavailable.');
        return ok('# /etc/systemd/system/'+timer.service+'\n[Service]\nType=oneshot\nUser=alex\nExecStart='+HOME+'/backup.sh');
      case 'systemctl list-timers --all': return timerList();
      case 'journalctl -u backup.service -n 2 --no-pager':
        baselineJournalRead = true;
        return timerLogs(2);
      default: return null;
    }
  }

  const exploration = number===3 ?
    'Try lab-clock or test -f /home/alex/health.log. The lab advances one virtual minute after the saved table check.' :
    number===4 ? 'Try atq -q a or at -c 1 for the virtual pending job.' :
    number===5 ? 'Try systemctl show backup.timer; after checks, lab-clock advance 9h activates the virtual timer.' :
    [2,6].includes(number) ? 'Try lab-cron table or lab-cron journal. After baseline checks, lab-clock advance 9h simulates the next run.' :
      'Try lab-clock or atq -q a.';
  const badges = () => {
    if (number===5) return ['Timer loaded · enabled · active', 'Next '+logTime(timer.next)+' · Last '+logTime(timer.last)];
    if (number===4) return ['Clock '+shortTime(now)+' UTC', 'at pending '+pending().length];
    if (number===3) return ['Clock '+shortTime(now)+' UTC', 'Cron '+savedEntries().length+' · runs '+healthRuns+' · log '+(logExists()?'created':'absent')];
    return ['Clock '+shortTime(now)+' UTC', 'Tables '+savedEntries().length+' · cron runs '+cronRuns+' · at '+pending().length];
  };
  return { execute, exploration, badges };
}
