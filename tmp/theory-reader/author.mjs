import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { distinctiveTerms, duplicateKey, isSpecific, countWords as wc } from '../../interactive/linux/scripts/validate-keynotes.mjs';
import { curated } from './curated.mjs';
const dir = new URL('../../interactive/linux/src/theory-data/', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name + '.json', dir), 'utf8'));
const index = read('index'), supplements = read('supplements'), wanted = process.argv.slice(2);
const segmenter = new Intl.Segmenter('en',{granularity:'sentence'});
const trim = value => value.replace(/\s+/g, ' ').trim();
const clean = value => trim(value.replace(/\[![A-Z]+\]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/<\/?(?:b|code|em|kbd|strong|br|p|span)\b[^>]*>/g, '').replace(/[\x60*]+/g, ''));
const full = value => /[.!?]$/.test(value) ? value : value + '.';
const weak = /^(?:it|this|these|that|those|they|however|then|also|instead|above|below|for example|usually means|example|note that|result|meaning|or)\b/i;
const banned = /\b(?:in this (?:lesson|page|chapter|section|topic)|it is important to (?:know|understand|remember|note)|as we (?:saw|discussed|learned)|as mentioned above|in conclusion|key takeaway is|here are (?:some|the key)|delve into|your complete|try answering|following (?:example|table)|below is)\b/i;
const structural = /^(?:or|example|examples|syntax|verify|result|output|run|use|check|confirm|before|after|note|important|tip|warning|lab|reference|comparison|explanation|common uses)\s*:?\s*$/i;
const shell = /^(?:sudo(?: -u \S+)?\s+)?([a-z][\w.-]*)(?:\s|$)/;
const action = [
  [/^(?:sudo )?journalctl -n \d+/, 'shows the requested number of recent journal entries'],
  [/^(?:sudo )?journalctl -f\b/, 'follows new journal messages as they arrive'],
  [/^journalctl .*_PID=/, 'filters entries by the recorded process ID'],
  [/^journalctl .*_EXE=/, 'filters entries by the recorded executable path'],
  [/^journalctl .*\b-p\b|^journalctl -p /, 'applies a priority threshold to the journal query'],
  [/^(?:sudo )?systemctl start /, 'starts the named unit for the current boot'],
  [/^(?:sudo )?systemctl status /, 'reports the named unit’s current state'],
  [/^(?:sudo )?systemctl stop /, 'stops the named unit'],
  [/^(?:sudo )?systemctl enable /, 'configures the unit’s boot enablement'],
  [/^(?:sudo )?systemctl restart /, 'restarts the named unit'],
  [/^(?:sudo )?systemctl reload /, 'asks the running unit to reload its configuration'],
  [/^(?:sudo )?systemctl daemon-reload/, 'reloads systemd’s unit definitions'],
  [/^dpkg -L /, 'lists paths recorded for the installed package'],
  [/^dpkg -S /, 'looks up the installed package that owns a path'],
  [/^(?:sudo )?tcpdump .* icmp\b/, 'captures packets matching the ICMP filter'],
  [/^(?:sudo )?install -d /, 'creates a directory with the requested ownership and mode'],
  [/^(?:sudo )?chage -d 0 /, 'requires a password change at the next password-based login'],
  [/^(?:sudo )?passwd -e /, 'expires the named account’s password'],
  [/^apt(?:-get)? update\b/, 'refreshes the available package metadata'],
  [/^apt-cache policy\b/, 'shows the installed and candidate package versions'],
  [/^apt-mark hold\b/, 'marks the named package to be held during routine updates'],
];
const toolNotes = {
  rmdir: ['removes the directory when it is empty', 'A directory with entries must be inspected before it can be removed with rmdir.'],
  stat: ['reports file metadata', 'Use stat to check the actual metadata before diagnosing a mode, size, or inode issue.'],
  awk: ['selects or transforms fields from its input'],
  chage: ['inspects or changes password aging', 'Use chage to verify the effective aging policy after editing it.'],
  chmod: ['changes permission bits', 'Choose the chmod mode for the people who need access and verify the resulting bits.'],
  chown: ['changes file ownership'],
  chgrp: ['changes the owning group'],
  getent: ['looks up a record through the selected system database'],
  useradd: ['creates the requested user account', 'Verify the useradd result by checking the account home, group, and login shell.'],
  usermod: ['updates the selected account', 'Verify the fields or memberships that usermod changed.'],
  userdel: ['removes the selected account'],
  passwd: ['queries or changes the selected account’s password state'],
  visudo: ['validates or edits sudoers policy'],
  gpasswd: ['manages local group membership'],
  mkdir: ['creates directories'],
  find: ['walks the selected directory tree with the given tests'],
  ln: ['creates another directory entry or a symbolic link'],
  readlink: ['reads the link target'],
  head: ['selects lines from the beginning of the input'],
  tail: ['shows the end of the input or follows updates with -f'],
  df: ['reports usage of mounted filesystems'],
  du: ['reports file and directory space usage'],
  ps: ['takes a snapshot of the process table'],
  pgrep: ['lists PIDs selected by the process pattern'],
  pkill: ['signals processes selected by the pattern'],
  kill: ['sends a signal to the selected process'],
  udevadm: ['queries or controls device-event processing'],
  lsblk: ['lists block devices and their relationships'],
  blkid: ['reports identifiers and filesystem signatures'],
  findmnt: ['reports the selected mount'],
  'mkfs.ext4': ['creates an ext4 filesystem on the selected block device', 'Existing data can be destroyed when mkfs.ext4 formats the target.'],
  'mkfs.xfs': ['creates an XFS filesystem on the selected block device', 'Existing data can be destroyed when mkfs.xfs formats the target.'],
  resize2fs: ['resizes the selected ext filesystem'],
  xfs_growfs: ['grows a mounted XFS filesystem'],
  journalctl: ['queries the systemd journal', 'Use journalctl filters to narrow the output to the relevant time or source.'],
  systemctl: ['queries or changes the selected systemd unit'],
  dpkg: ['queries or changes Debian package records'],
  rpm: ['queries or changes RPM package records'],
  pipe: ['connects two processes through their input and output'],
  tcpdump: ['captures packets matching a filter'],
  dig: ['queries DNS records'], ss: ['reports local sockets'],
  grep: ['selects matching lines'], sed: ['edits a stream of text'], nohup: ['keeps the command running through a hangup signal'],
  free: ['reports memory and swap usage'], tune2fs: ['reads or adjusts ext filesystem settings'],
};
const known = new Set([...Object.keys(toolNotes), ...('adduser id groups newgrp groupadd groupmod groupdel who w last umask lsattr chattr getfacl setfacl namei touch cp mv rm locate file cat less wc ls lsof partprobe fdisk parted wipefs mount umount fsck e2fsck xfs_info pvs vgs lvs pvcreate vgcreate lvcreate lvextend lvremove killall top htop renice nice disown jobs uptime systemd-analyze logger rsyslogd logrotate apt apt-get apt-cache apt-mark dnf yum pip python3 npm rsync tar gzip gunzip scp sftp ssh sshd ssh-keygen ssh-copy-id ip nmcli ethtool netplan host nslookup ping traceroute ufw firewall-cmd nft iptables crontab at atq atrm systemd-run printenv env export source systemd-cat dmesg iostat vmstat update-grub dracut lsinitrd mkinitramfs swapon mkswap install').split(' ')]);
const meaning = (cmd, tool) => action.find(([pattern]) => pattern.test(cmd))?.[1] ?? toolNotes[tool]?.[0];
function parse(md) {
  const sections=[], prose=[], commands=[], tables=[];
  let fenced=false, label='', lead='';
  for (const raw of md.split('\n')) {
    const line=raw.trim();
    if (/^\x60{3}/.test(line)) { fenced=!fenced; continue; }
    const addCommand = value => {
      const tool=shell.exec(value)?.[1];
      if (known.has(tool) && /\s/.test(value)) commands.push({ cmd:value,tool,label,lead });
    };
    if (fenced || line.startsWith('$ ')) { addCommand(line.replace(/^\$ /,'')); continue; }
    if (/^#{1,6}\s/.test(line)) {
      label=clean(line.replace(/^#{1,6}\s+(?:\d+(?:\.\d+)*\.?\s+)?/, '').replace(/^Step\s+\d+\s*[—–-]\s*/i, ''));
      sections.push(label); lead=''; continue;
    }
    if (line.startsWith('|')) {
      const cells=line.split('|').slice(1,-1).map(clean);
      if (cells.length>=2&&cells.every(cell=>cell&&!/^:?-+:?$/.test(cell))) tables.push(cells);
      continue;
    }
    if (!line||/^(?:---|\*\*\*|>\s*\[!|<!--)/.test(line)) continue;
    const content=clean(line.replace(/^(?:>\s*)?(?:(?:[-*+]|\d+[.)])\s+)?(?:\[[ xX]\]\s*)?/,''));
    if (content.endsWith(':')&&wc(content)<12) lead=content.slice(0,-1);
    for(const {segment} of segmenter.segment(content)) prose.push({text:trim(segment),label});
    for(const match of line.matchAll(/\x60([^\x60\n]+)\x60/g)) addCommand(match[1]);
  }
  return {sections,prose,commands:[...new Map(commands.map(item=>[item.cmd,item])).values()],tables};
}
const errors=[];
function notes(route,page,topic,part,seen) {
  if (curated[route]) {
    for(const bullet of curated[route].keyNotes) seen.add(duplicateKey(bullet));
    return curated[route];
  }
  const source = parse(page.markdown), terms=distinctiveTerms(page.markdown), entries=new Map();
  const add=(candidate,score,kind)=>{
    const text=trim(candidate), key=duplicateKey(text);
    if(wc(text)<3||wc(text)>22||banned.test(text)||structural.test(text)||
      !isSpecific(text,terms)||seen.has(key)||/^[#>*|]/.test(text))return;
    if(!entries.has(key)||entries.get(key).score<score)entries.set(key,{text,score,kind,key});
  };
  const interview=/interview questions/i.test(part.title);
  for(const {text,label} of source.prose){
    if(text.endsWith('?')){
      if(interview)add(text,46,'question');
      continue;
    }
    if(!weak.test(text)&&!text.endsWith(':')&&!/\b(?:see above|see below)\b/i.test(text)){
      add(full(text), 66+(/[\/=%]|\b\d{2,}\b/.test(text)?5:0),'source');
      if (wc(text)>22) for(const clause of text.split(/[;—](?:\s+|$)/)) {
        if(wc(clause)>=6&&!weak.test(clause))add(full(clause),49,'source');
      }
    }
    if(!weak.test(text)&&label&&!structural.test(label)&&wc(label)<8&&wc(text)<17&&wc(text)>=4&&!isSpecific(text,terms)){
      add(full(label+' — '+text),22,'excerpt');
    }
  }
  for(const [one,...rest] of source.tables.slice(1))add(full(one+' — '+rest.join(' · ')),64,'table');
  for(const {cmd,tool,label,lead} of source.commands){
    const verb=meaning(cmd,tool);
    if(verb&&wc(cmd)<=14)add(full(cmd+' '+verb),62,'command');
    const context=lead&&!structural.test(lead)?lead:label;
    if(context&&!structural.test(context)&&wc(context)<=14&&wc(cmd)<=12&&!context.includes(cmd))
      add(full(context+' — '+cmd),45,'command');
    if(toolNotes[tool]?.[1])add(toolNotes[tool][1],41,'rule');
  }
  const ranked=[...entries.values()].sort((a,b)=>b.score-a.score);
  const chosen=[];
  const overlap=(a,b)=>{const A=new Set(a.key.split(' ')), B=new Set(b.key.split(' '));return [...A].filter(word=>B.has(word)).length/Math.max(A.size,B.size)};
  for(const entry of ranked) {
    if(chosen.some(old=>overlap(old,entry)>.68))continue;
    chosen.push(entry);
    if(chosen.length===3)break;
  }
  for(const entry of ranked) { if(chosen.length===3)break; if(!chosen.includes(entry))chosen.push(entry); }
  if(chosen.length===3 && ranked[3]?.score>=68 && chosen.every(entry=>overlap(entry,ranked[3])<.38)) chosen.push(ranked[3]);
  const anchor=source.commands.find(({cmd,tool})=>meaning(cmd,tool))??source.commands[0];
  let takeaway = ranked.find(item=>item.kind==='source'&&wc(item.text)>=6)?.text ??
    (anchor&&meaning(anchor.cmd,anchor.tool) ? full('Use '+anchor.cmd+' when you need to see or verify '+(source.sections.at(-1)??topic.title).toLowerCase()) :
      ranked.find(item=>wc(item.text)>=4&&!item.text.endsWith('?'))?.text);
  if(interview) {
    const questions=chosen.filter(item=>item.kind==='question').slice(0,2).map(item=>item.text.replace(/\?$/,'')
      .replace(/^What is the (?:difference between|purpose of) /i,'').replace(/^What does /i,''));
    if(questions.length===2&&wc(questions.join(' '))<=22)takeaway=full('Be ready to explain '+questions.join(' and ')+' with an example');
  }
  if(takeaway&&takeaway.includes('when you need to see or verify')&&anchor&&meaning(anchor.cmd,anchor.tool)){
    takeaway=full(anchor.cmd+' '+meaning(anchor.cmd,anchor.tool));
  }
  const remember=anchor?.cmd&&!anchor.cmd.endsWith('\\')&&!anchor.cmd.includes('<<')&&isSpecific(anchor.cmd,terms)&&wc(anchor.cmd)<=12&&!/^(?:sudo )?(?:rm|mkfs(?:\.\w+)?|fdisk|parted|dd|userdel|groupdel|reboot|chmod 777|wipefs)\b|\$\(|\s(-rf|--force)\b/.test(anchor.cmd)?anchor.cmd:null;
  const bullets=chosen.map(item=>item.text);
  if(bullets.length<3||!takeaway||!isSpecific(takeaway,terms)||wc(takeaway)<4)errors.push({route,head:source.sections,notes:bullets,terms:[...terms],markdown:page.markdown});
  for(const bullet of bullets)seen.add(duplicateKey(bullet));
  return {keyNotes:bullets,takeaway:takeaway??'',...(remember?{remember}:{})};
}
mkdirSync(new URL('keynotes/',dir),{recursive:true});
for(const module of index.modules){
  if(wanted.length&&!wanted.includes(module.id))continue;
  const pages={...read(module.id).pages,...supplements[module.id]},seen=new Set(),output={};
  for(const part of [...module.parts,...(module.supplementary??[])]){
    for(const topic of part.topics)output[topic.route]=notes(topic.route,pages[topic.route],topic,part,seen);
  }
  writeFileSync(new URL('keynotes/'+module.id+'.json',dir),JSON.stringify(output,null,2)+'\n');
}
writeFileSync(new URL('draft-gaps.json',import.meta.url),JSON.stringify(errors,null,2));
console.log('Writer gaps:',errors.length,errors.map(entry=>entry.route).join(' '));
