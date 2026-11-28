import { operationsLesson } from './_operations-lesson.js';
import { stageObject as object, stageBeat as beat } from './_shared-stage.js';

const app = (x,y) => object('proc','Application',x,y,'Log producer',undefined,'An application can write to stdout, the syslog socket or its own file.');
const log = (label,x,y,sub) => object('log',label,x,y,sub,undefined,'Text log file. Its exact path and contents depend on local logging rules.');
const journal = (x,y) => object('log','Journal',x,y,'Entries',undefined,'systemd-journald stores messages with metadata such as priority and unit.');
const filter = (label,x,y,sub) => object('gateway',label,x,y,sub,'filter','A condition that passes matching log events to the next stage.');
const terminal = (x,y) => object('shell','Terminal',x,y);
const badge = (id,text,tone='plain') => ({badges:{[id]:{text,tone}}});
const query = "journalctl -u ssh.service -p warning --since '1 hour ago' --no-pager";
const rotateRule = 'cat /etc/logrotate.d/example-app';
const rotateExample = `/var/log/example.log {
    daily
    rotate 2
    compress
    nodelaycompress
    create 0640
}`;

const logs = operationsLesson('logs','Follow log records from a producer to collection, filters and retained archives.',[
  {
    body: 'Applications and the kernel produce records. On a systemd host, journald can capture service stdout and stderr, syslog messages and kernel messages. Some programs write files directly.',
    takeaway: 'Find the producer and collector first. The journal and text files may hold different records.',
    nodes: { app:app(0,-45), kernel:object('hw','Kernel',0,55,undefined,'chip'), journal:journal(116,0), file:log('App log',225,-55), terminal:terminal(225,65) },
    beats: [
      ['Produce','An application emits a message on its service output.','Message emitted',beat('app journal',[['app journal','stdout']])],
      ['Collect','journald also accepts kernel events and stores metadata alongside entries.','Event collected',beat('app kernel journal',[['kernel journal','kernel event']])],
      ['File','Some applications write independently to a configured text log.','Direct file write',beat('app file',[['app file','log line']])],
      ['Read','Query the latest journal records that your account may read.','Journal queried',beat('journal terminal',[['journal terminal','recent entries','response']]),'journalctl -n 20 --no-pager'],
    ],
  },
  {
    body: 'Regular text logs often live under /var/log. Depending on the installed rules, Debian-family systems may use syslog, auth.log and kern.log, while RHEL-family systems commonly use messages and secure. Some hosts keep only the journal for these sources.',
    takeaway: 'Inspect the directory and logging configuration before assuming a filename. tail -F follows a named file across replacement.',
    nodes: { app:app(0,0), route:filter('Log rules',107,0), sys:log('syslog',219,-70), auth:log('auth.log',219,13), kernel:log('kern.log',219,94), own:log('example.log',219,13), terminal:terminal(333,13) },
    beats: [
      ['List','List the files actually present on this host. The diagram shows common Debian-family filenames.','Inspect directory',beat('sys auth kernel terminal',[['auth terminal','file names','response']]),'ls -lah /var/log'],
      ['System','When the local rules select it, a general system message is appended to syslog.','Line appended',beat('app route sys',[['app route sys','system line']])],
      ['Auth','A separate authentication rule can append a line to auth.log.','Auth line appended',beat('app route auth',[['app route auth','auth line']])],
      ['Kernel','A kernel-specific rule can direct kernel messages to kern.log. Rules may write the same message elsewhere too.','Kernel line appended',beat('route kernel',[['route kernel','kernel line']])],
      ['Follow','On the practice host, follow the application’s own file by name. Press Ctrl+C to stop following it.','Following file',beat('app own terminal',[['app own','append'],['own terminal','new line','response',700]]),'tail -F /var/log/example.log'],
    ],
  },
  {
    body: 'journalctl combines the unit, priority and time restrictions. -p warning includes warning and higher severities. The SSH unit may be named ssh.service or sshd.service.',
    takeaway: 'Choose the relevant boot and time range. Volatile journals do not survive a reboot; persistent storage depends on journald configuration.',
    nodes: { journal:journal(0,0), unit:filter('Unit',98,0,'ssh.service'), priority:filter('Priority',194,0,'warning +'), time:filter('Time',194,92,'Last hour'), terminal:terminal(296,92) },
    beats: [
      ['Open','Read the local journal. Use --no-pager for direct terminal output.','Journal open',beat('journal terminal',[['journal terminal','entries','response']]),'journalctl --no-pager'],
      ['Unit','Keep records associated with the chosen SSH service unit.','Unit filter',beat('journal unit',[['journal unit','unit match']]),'journalctl -u ssh.service --no-pager'],
      ['Priority','Add a severity cutoff that includes warning, error, critical, alert and emergency.','Severity filter',beat('journal unit priority',[['journal unit priority','warning +']]),'journalctl -u ssh.service -p warning --no-pager'],
      ['Time','Apply a lower time boundary of one hour ago.','Time filter',beat('journal unit priority time',[['journal unit priority time','last hour']]),query],
      ['Read','Read the entries satisfying all three filters. An empty result can mean no matching visible entries.','Matching entries',beat('journal unit priority time terminal',[['journal unit priority time terminal','matching entries','response']]),query],
    ],
  },
  {
    body: 'rsyslog filters messages by properties such as facility and severity. A traditional selector like local0.warning matches that facility at warning and more severe levels.',
    takeaway: 'Validate changes with rsyslogd -N1. A forwarding rule needs a reachable, configured receiver; use TLS if confidentiality is required.',
    nodes: { app:app(0,0), facility:filter('Facility',108,-52,'local0'), level:filter('Severity',108,55,'warning +'), file:log('Lab log',224,-52,'/var/log/lab.log'), remote:object('server','Log server',224,55,'192.0.2.50'), terminal:terminal(0,100) },
    beats: [
      ['Send','In the lab, logger submits an example message with facility local0 and severity warning.','Message submitted',beat('app facility',[['app facility','local0']]),"logger -p local0.warning 'lab check'"],
      ['Classify','A local0.warning selector matches warning or more severe messages in the local0 facility.','Selector matched',beat('app facility level',[['app facility level','warning']])],
      ['File','If the matching action names /var/log/lab.log, rsyslog appends the record there.','Local action',beat('facility level file',[['facility level file','log record']]),'tail -n 10 /var/log/lab.log'],
      ['Forward','A configured forwarding action can also send the record to the documentation host 192.0.2.50. A plain TCP example does not encrypt it.','Forward action',beat('level remote',[['level remote','log record']])],
      ['Validate','Check the rsyslog configuration syntax. Then test delivery separately on the configured receiver.','Syntax check',beat('terminal facility level',[['terminal facility level','check config']]),'sudo rsyslogd -N1'],
    ],
  },
  {
    body: 'The illustrated lab rule rotates example.log daily, keeps two archives, enables immediate compression, and creates a new 0640 file. It assumes the writer opens the pathname on each write; a long-running writer may need an explicit reopen action.',
    takeaway: 'Preview with logrotate -d before changing real logs. Rotation depends on when logrotate runs and on its state.',
    nodes: { rule:object('file','Rotation rule',0,-60,'daily','schedule'), current:log('example.log',109,-60,'Active'), renamed:log('.1',247,-60,'Renamed'), archive:object('pkg','.1.gz',247,58,'Compressed',undefined,'Newest archive, example.log.1.gz.'), oldest:object('pkg','.3.gz',109,58,'Expires',undefined,'Oldest archive, example.log.3.gz, expires on this rotation.'), retained:object('pkg','.2.gz',247,-60,'Retained',undefined,'Previous archive, example.log.2.gz.'), discard:object('gateway','Retention limit',0,45,'Keep 2','portDoor') },
    beats: [
      ['Inspect','Read the lab rule: daily, rotate 2, compress, nodelaycompress, and create 0640.','Rule inspected',beat('rule current',[['rule current','daily rule']]),rotateRule,rotateExample],
      ['Preview','Debug mode prints what logrotate would do without modifying logs or state. The remaining beats illustrate a due rotation.','Preview only',beat('rule current oldest',[['rule current','dry run']],{...badge('rule','No changes'),labels:{oldest:'.2.gz'}}),'sudo logrotate -d /etc/logrotate.d/example-app'],
      ['Rename','When rotation is due, the active log is moved to the numbered name according to the default numbering scheme.','Old file renamed',beat('rule current renamed',[['current renamed','rename']],{nodeCues:{current:{at:680,end:'hidden'},renamed:{at:680,before:'hidden'}}})],
      ['Create','The create rule makes a new active file with mode 0640. The writer must use the new file to keep logs flowing there.','New active file',beat('rule current renamed',[['rule current','create 0640']],badge('current','New file','green'))],
      ['Compress','With compress and no delaycompress, the newly rotated file becomes a gzip archive using the default compressor.','Archive compressed',beat('current renamed archive',[['renamed archive','gzip']],{nodeCues:{renamed:{at:680,end:'hidden'},archive:{at:680,before:'hidden'}}})],
      ['Expire','An archive beyond rotate 2 is removed during rotation. The active file and up to two archives remain.','Oldest expires',beat('current archive retained oldest discard',[['oldest discard','remove oldest','fail']],{...badge('discard','Keep two archives'),nodeCues:{oldest:{at:680,end:'hidden'}}})],
    ],
  },
  {
    body: 'Start with the source, follow the receiving rule and choose tools that match the destination. Use journalctl for the journal and tools such as tail for plain text.',
    takeaway: 'Confirm retention at the destination. A journal retention policy and a logrotate rule manage different stores.',
    nodes: { app:app(0,0), router:filter('Routing rule',105,0), journal:journal(216,-50), file:log('Text log',216,55), terminal:terminal(324,-50), archive:object('pkg','Archive',324,55,'Rotated log') },
    beats: [
      ['Write','Find which program produced the event and where it writes.','Source identified',beat('app router',[['app router','log event']])],
      ['Route','Follow the configured collector or rule to the destination.','Destination identified',beat('app router journal file',[['app router','event'],['router file','selected file','response',660]])],
      ['Read','Filter the journal or inspect the relevant text file.','Read destination',beat('journal terminal',[['journal terminal','recent entries','response']]),'journalctl -n 20 --no-pager'],
      ['Rotate','For paths managed by logrotate, preview the text-log retention rule.','Retention preview',beat('router file archive',[['file archive','rotation plan']]),'sudo logrotate -d /etc/logrotate.d/example-app'],
    ],
  },
]);

export default { logs };
