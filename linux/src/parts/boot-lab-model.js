// Bounded, in-memory Linux boot snapshots. No host shell, network, real
// firmware, bootloader write, target isolation, mount or reboot. Each lesson
// constructs a fresh independent machine so a reset cannot leak boot choices.
const RELEASE = '6.8.0-45-generic';
const OLDER = '6.8.0-40-generic';
const TARGET_NAMES = {
  'graphical.target': 'Graphical Interface',
  'multi-user.target': 'Multi-User System',
  'local-fs.target': 'Local File Systems',
  'emergency.target': 'Emergency Mode',
};
const MENU = {
  'linux-45': RELEASE,
  'advanced>linux-40': OLDER,
};
const bootEntry = 'sudo grub-editenv /boot/grub/grubenv list';
const saveOlder = "sudo grub-set-default 'advanced>linux-40'";
const saveTarget = 'sudo systemctl set-default multi-user.target';
const activeList = 'systemctl list-units --type=target --state=active';
const showMount = unit => 'systemctl show ' + unit + ' -p What -p Where -p ActiveState';
const mountJournal = unit => 'journalctl -b -u ' + unit + ' -n 3 --no-pager';

function makeSnapshot(number) {
  const recovery = number === 6 || number === 7;
  const failed = number === 6 ? 'data.mount' : number === 7 ? 'backup.mount' : null;
  const unit = failed && {
    what: '/dev/disk/by-uuid/' + (number === 6 ? 'data-lab' : 'backup-lab'),
    where: number === 6 ? '/data' : '/backup',
    active: 'failed',
    logs: [
      'Dec 27 12:04:20 web01 systemd[1]: Mounting ' + failed + '...',
      'Dec 27 12:04:20 web01 mount[425]: device not found',
      'Dec 27 12:04:20 web01 systemd[1]: Failed to mount ' + failed + '.',
    ],
  };
  return {
    // The recovery example uses a separate legacy BIOS training machine.
    firmware: number === 6 ? 'BIOS' : 'UEFI',
    efiEntries: ['efivars', 'fw_platform_size', 'runtime'],
    efiCurrent: '0001',
    efiLoader: '\\EFI\\ubuntu\\shimx64.efi',
    release: RELEASE,
    machine: 'x86_64',
    installed: number === 3 ? [OLDER, RELEASE] : [RELEASE],
    grub: {timeout: 5, defaultMode: 'saved', savedEntry: 'linux-45', bootEntry: 'linux-45'},
    initramfs: {
      release: RELEASE,
      files: [
        'scripts/local-top/cryptroot',
        'usr/sbin/cryptsetup',
        'usr/lib/modules/' + RELEASE + '/kernel/fs/ext4/ext4.ko',
      ],
    },
    root: {source: '/dev/vda2', type: 'ext4', options: recovery ? ['ro','relatime'] : ['rw','relatime']},
    pid1: 'systemd',
    defaultTarget: recovery ? 'multi-user.target' : 'graphical.target',
    activeTargets: recovery ? ['emergency.target'] :
      ['graphical.target','local-fs.target','multi-user.target'],
    failedMounts: failed ? {[failed]: unit} : {},
  };
}

const ok = out => ({code:0,out});
const fail = (code,err,out='') => ({code,err,out});

function bootQuery(state, command) {
  const failedNames = Object.keys(state.failedMounts);
  switch (command) {
    case 'cat /proc/cmdline':
      return ok('BOOT_IMAGE=/boot/vmlinuz-' + state.release + ' root=UUID=lab ro');
    case 'ps -p 1 -o comm=': return ok(state.pid1);
    case 'uname -r': return ok(state.release);
    case 'uname -m': return ok(state.machine);
    case 'ls /sys/firmware/efi':
      return state.firmware === 'UEFI' ? ok(state.efiEntries.join('  ')) :
        fail(2,"ls: cannot access '/sys/firmware/efi': No such file or directory");
    case 'efibootmgr -v':
      return state.firmware === 'UEFI' ?
        ok('BootCurrent: ' + state.efiCurrent + '\nBoot' + state.efiCurrent +
          '* ubuntu HD(1,GPT,...)/File(' + state.efiLoader + ')') :
        fail(1,'EFI variables are not supported on this system.');
    case 'findmnt /boot/efi':
      return state.firmware === 'UEFI' ?
        ok('TARGET    SOURCE    FSTYPE OPTIONS\n/boot/efi /dev/vda1 vfat   rw,relatime') :
        fail(1,'No matching mount in the legacy BIOS snapshot.');
    case 'ls /boot/vmlinuz*':
      return ok(state.installed.map(version=>'/boot/vmlinuz-' + version).join('\n'));
    case 'grep GRUB_TIMEOUT /etc/default/grub':
      return ok('GRUB_TIMEOUT=' + state.grub.timeout);
    case 'grep GRUB_DEFAULT /etc/default/grub':
      return ok('GRUB_DEFAULT=' + state.grub.defaultMode);
    case 'cat /etc/default/grub':
      return ok('GRUB_DEFAULT=' + state.grub.defaultMode + '\nGRUB_TIMEOUT=' + state.grub.timeout);
    case "grep -E 'submenu|menuentry' /boot/grub/grub.cfg": {
      const entries = ["menuentry 'Ubuntu, Linux 6.8.0-45' --id 'linux-45' {"];
      if (state.installed.includes(OLDER)) entries.push(
        "submenu 'Advanced options for Ubuntu' --id 'advanced' {",
        "  menuentry 'Ubuntu, Linux 6.8.0-40' --id 'linux-40' {");
      return ok(entries.join('\n'));
    }
    case bootEntry:
      return ok('saved_entry=' + state.grub.savedEntry);
    case 'ls /boot/initrd.img*':
      return ok('/boot/initrd.img-' + state.initramfs.release);
    case 'lsinitramfs /boot/initrd.img-' + RELEASE:
      return ok(state.initramfs.files.join('\n'));
    case 'findmnt /':
      return ok('TARGET SOURCE    FSTYPE OPTIONS\n/      ' + state.root.source + ' ' +
        state.root.type + '   ' + state.root.options.join(','));
    case 'findmnt -no OPTIONS /': return ok(state.root.options.join(','));
    case 'systemctl get-default': return ok(state.defaultTarget);
    case activeList:
      return ok(['UNIT              LOAD   ACTIVE SUB    DESCRIPTION',
        ...state.activeTargets.map(id=>id.padEnd(18) + 'loaded active active ' + TARGET_NAMES[id])
      ].join('\n'));
    case 'systemctl --failed':
      return ok(['UNIT         LOAD   ACTIVE SUB',
        ...failedNames.map(id=>id.padEnd(13) + 'loaded failed failed')
      ].join('\n'));
    case 'systemctl show local-fs.target -p Requires -p After': {
      const refs = [...failedNames,'systemd-remount-fs.service'].join(' ');
      return ok('Requires=' + refs + '\nAfter=' + refs);
    }
    default: {
      const active = /^systemctl is-active ([\w-]+\.target)$/.exec(command);
      if (active && Object.hasOwn(TARGET_NAMES,active[1])) {
        return state.activeTargets.includes(active[1]) ? ok('active') :
          {code:3,out:'inactive'};
      }
      for (const unit of ['data.mount','backup.mount']) {
        if (command!==showMount(unit) && command!==mountJournal(unit)) continue;
        const mount=state.failedMounts[unit];
        if (!mount) return fail(1,'No matching mount unit in this snapshot: '+unit);
        return command===showMount(unit) ?
          ok('What=' + mount.what + '\nWhere=' + mount.where + '\nActiveState=' + mount.active) :
          ok(mount.logs.join('\n'));
      }
      return null;
    }
  }
}

function stateChange(state, command, number) {
  if (command===saveOlder && number===3) {
    const chosen='advanced>linux-40';
    if (state.grub.defaultMode!=='saved' || !state.installed.includes(MENU[chosen])) {
      return fail(1,'The saved-entry policy or selected menu entry is not available.');
    }
    state.grub.savedEntry=chosen;
    // Intentionally leave bootEntry and running release unchanged.
    return ok('');
  }
  if (command===saveTarget && number===5) {
    state.defaultTarget='multi-user.target';
    // set-default only selects a future boot target; activeTargets stays intact.
    return ok('');
  }
  return null;
}

export function bootLab(number, lesson) {
  if (!Number.isInteger(number) || number<1 || number>7 || !lesson) {
    throw new RangeError('Unknown boot snapshot');
  }
  const state=makeSnapshot(number);
  const commands=lesson.parts.flatMap(part=>part.actions.map(action=>action.command));
  let next=0;
  const summary=()=>{
    const running=state.release.replace('-generic','');
    if(number===3) return 'Saved '+MENU[state.grub.savedEntry].replace('-generic','')+' | Running '+running;
    if(number===5) return 'Default '+state.defaultTarget.replace('.target','')+' | Active graphical';
    if(number>=6) return 'Root '+state.root.options[0]+' | '+Object.keys(state.failedMounts)[0];
    if(number===2) return 'Entry '+state.efiCurrent+' | '+state.firmware;
    if(number===4) return 'Initramfs '+running+' | Root '+state.root.options[0];
    return 'Running '+running+' | PID 1 '+state.pid1;
  };
  return {
    // The exact supported read actions can be entered for exploration; the
    // current planned action alone can mark its corresponding checkpoint.
    goal:'Virtual boot snapshot · '+lesson.goal+' No host changes or reboot.',
    commands,
    status:()=>['Boot '+state.firmware,next+'/'+commands.length+' checks',summary()],
    run(input) {
      const cmd=typeof input==='string'?input.trim():'';
      const isNext=next<commands.length&&cmd===commands[next];
      const isWrite=cmd===saveOlder||cmd===saveTarget;
      if(isWrite&&!isNext) return {code:2,err:'That virtual change is not authorized at this checkpoint.',solved:false,
        hint:'Complete the preceding evidence checks first. State unchanged.'};
      const result=isWrite?stateChange(state,cmd,number):bootQuery(state,cmd);
      if(!result) return {code:127,err:'Unsupported command in this boot snapshot. No host commands run.',solved:false,
        hint:'Use the listed commands, or inspect the supported boot evidence.'};
      if(!isNext) return {...result,solved:false,hint:'Exploratory read only. No checkpoint advanced.'};
      if(result.code!==0) return {...result,solved:false,hint:'The expected boot evidence is unavailable; reset the virtual snapshot.'};
      next++;
      return {...result,solved:next===commands.length,
        hint:next===commands.length?'All boot evidence verified. No reboot occurred.':'Checkpoint saved. Continue to the next listed action.'};
    },
  };
}
