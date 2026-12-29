import { createShell } from '../shell/engine.js';

const nginx = 'nginx.service';
const system = action => 'sudo systemctl ' + action + ' nginx';
const read = 'systemctl is-active nginx';
const check = 'curl -I http://localhost';
const update = 'sudo apt update';
const install = 'sudo apt install -y nginx';
const remove = 'sudo apt remove -y nginx';
const enabled = 'systemctl is-enabled nginx';

// Separate from the scripted transcript. Commands only touch a disposable virtual host.
export function sandbox(id, step) {
  const packages = id === 'packages';
  if (packages && step === 9) return projectLab();
  const rocky = packages && step === 7;
  const outage = !packages && step === 11;
  const worker = !packages && [7,8,9,10].includes(step);
  const unit = worker ? 'bulletin.service' : nginx;
  const fixtures = packages ? { packageManager: { family: rocky ? 'rpm' : 'deb' } } : {
    systemd: outage ? { portHolder: 'preview' } : {},
    services: {
      [nginx]: { active: ![3,4,11].includes(step), enabled: true },
      'preview.service': { active: outage, enabled: false },
      'bulletin.service': { active: false, enabled: false },
    },
    endpoints: { localhost: { address: '127.0.0.1', unit: nginx, body: 'Campus bulletin' } },
  };
  const patch = packages && [3,8].includes(step);
  if (patch) fixtures.packages = { curl: '8.5.0-2ubuntu10' };
  const shell = createShell({ fixtures });
  const s = shell.state;
  if (packages && [5,6,8,10].includes(step)) {
    shell.run(update);
    shell.run(install);
  }
  if (outage) shell.run(system('start'));
  let goal, commands, done;
  const active = () => Boolean(s.units[unit]?.active);
  const installed = () => Boolean(s.packages.nginx);
  if (rocky) {
    goal = 'Install nginx on Rocky, then identify the package that owns its binary.';
    commands = ['dnf info nginx','sudo dnf install -y nginx','rpm -qf /usr/sbin/nginx','sudo dnf remove -y nginx'];
    done = cmd => installed() && cmd === commands[2];
  } else if (packages && step === 5) {
    goal = 'Place nginx on hold and confirm it appears in the hold list.';
    commands = ['sudo apt-mark hold nginx','apt-mark showhold','sudo apt-mark unhold nginx'];
    done = cmd => s.packageHolds.nginx && cmd === commands[1];
  } else if (packages && [6,10].includes(step)) {
    goal = 'Remove nginx, then check whether the binary still exists.';
    commands = ['which nginx',remove,'sudo apt purge -y nginx',install];
    done = (cmd,result) => !installed() && cmd === 'which nginx' && result.code === 1;
  } else if (patch) {
    goal = 'Refresh the index, upgrade the staging host, then check for remaining updates.';
    commands = [update,'apt list --upgradable','sudo apt upgrade -y'];
    done = cmd => s.packages.curl === '8.5.0-2ubuntu10.6' && cmd === commands[1];
  } else if (packages && step === 2) {
    goal = 'Refresh the Ubuntu index and check the candidate version before installing anything.';
    commands = ['apt-cache policy nginx',update,install,remove];
    done = cmd => s.packageIndex && !installed() && cmd === commands[0];
  } else if (packages && step === 1) {
    goal = 'Refresh APT and install nginx. Identify which package owns its binary.';
    commands = [update,install,'dpkg -S /usr/sbin/nginx',remove];
    done = cmd => installed() && cmd === commands[2];
  } else if (packages) {
    goal = 'Install nginx on a fresh Ubuntu host and verify its path. Try installing before refreshing.';
    commands = [install,update,'which nginx',remove];
    done = cmd => installed() && cmd === 'which nginx';
  } else if (worker) {
    goal = 'Start the bulletin worker and check its log. Compare the log after a restart.';
    commands = ['sudo systemctl start bulletin','sudo systemctl restart bulletin','journalctl -u bulletin -n 3','sudo systemctl stop bulletin'];
    done = cmd => active() && cmd === commands[2];
  } else if (step === 3) {
    goal = 'Compare runtime and boot policy. Check both while nginx is stopped but enabled.';
    commands = ['systemctl list-units --all',read,enabled,system('start'),system('stop')];
    const checked = new Set();
    done = cmd => {
      if (active() || !s.units[unit].enabled) checked.clear();
      else if ([read,enabled].includes(cmd)) checked.add(cmd);
      return checked.size === 2;
    };
  } else if (step === 4) {
    goal = 'Start nginx. Compare the main PID before and after a restart.';
    commands = [system('start'),'systemctl show -p MainPID --value nginx',system('reload'),system('restart')];
    let pid;
    done = (cmd,result) => {
      if (cmd !== commands[1] || !active()) return false;
      const changed = pid && pid !== result.out;
      pid = result.out;
      return changed;
    };
  } else if (step === 6) {
    goal = 'Restart nginx, then read the latest journal entries for this service.';
    commands = ['journalctl -u nginx -n 3',system('restart'),read];
    let restarted = false;
    done = (cmd,result) => {
      if (cmd === commands[1] && result.code === 0) restarted = true;
      return restarted && cmd === commands[0];
    };
  } else if (step === 5) {
    goal = 'Disable automatic startup while keeping nginx running. Verify the boot policy.';
    commands = [system('disable'),enabled,read,system('enable'),system('stop'),system('start')];
    done = cmd => active() && !s.units[unit].enabled && cmd === enabled;
  } else if (step === 2) {
    goal = 'Stop nginx and confirm the local request fails. Start it again to recover.';
    commands = [check,system('stop'),read,system('start')];
    done = (cmd,result) => !active() && cmd === check && result.code === 7;
  } else {
    goal = outage ? 'Free port 80 by stopping the approved preview service. Restore nginx and test HTTP.'
      : 'Stop nginx, observe a failed request, then restore HTTP on the training host.';
    commands = outage ? ['journalctl -u nginx -n 3','sudo systemctl stop preview',system('start'),check]
      : [system('stop'),check,system('start'),read,'journalctl -u nginx -n 3'];
    let failed = outage;
    done = (cmd,result) => {
      if (cmd === check && result.code === 7) failed = true;
      return failed && active() && cmd === check && result.code === 0;
    };
  }

  return {
    goal, commands,
    status() {
      if (patch) return ['Ubuntu',s.packageIndex ? 'APT · current' : 'APT · empty','curl '+s.packages.curl];
      if (packages) return [
        rocky ? 'Rocky · RPM' : s.packageIndex ? 'APT · current' : 'APT · empty',
        installed() ? 'nginx installed' : 'nginx absent',
        s.packageHolds.nginx ? 'On hold' : active() ? 'Running' : 'Stopped',
      ];
      return [outage ? s.units['preview.service'].active ? 'Port 80 · preview' : 'Preview off' : unit.split('.')[0],
        active() ? 'Running' : 'Stopped', s.units[unit].enabled ? 'Boot · on' : 'Boot · off'];
    },
    run(cmd) {
      cmd = cmd.trim().replace(/ +/g,' ');
      const result = shell.run(cmd);
      return { ...result, solved: Boolean(done(cmd,result)) };
    },
  };
}

// Two prepared checkouts. Model only the local toolchain used in this exercise.
function projectLab() {
  let env = false, installed = false, built = false;
  const commands = ['python3 -m venv .venv','.venv/bin/python -m pip install -r requirements.txt',
    '.venv/bin/python -m pip check','npm ci','npm run build'];
  let modules = false, checked = false;
  return {
    goal:'Prepare the Python environment and check its requirements. Build the Node site from its lockfile. Both project folders are preselected.',
    commands,
    status: () => [env ? '.venv ready' : 'No .venv',checked ? 'Checked' : installed ? 'Installed' : 'No library',built ? 'Built' : modules ? 'Modules ready' : 'No modules'],
    run(cmd) {
      const i = commands.indexOf(cmd);
      if (i < 0) return {code:127,err:'This project simulation supports the five commands above.'};
      if ((i === 1 || i === 2) && !env) return {code:127,err:'.venv/bin/python: No such file or directory'};
      if (i === 4 && !modules) return {code:1,err:'Missing build dependencies. Install from the lockfile first.'};
      if (i === 0) env = true;
      if (i === 1) installed = true;
      if (i === 2) checked = installed;
      if (i === 3) modules = true;
      if (i === 4) built = true;
      const out = ['Environment ready','Installed markdown-it-py',
        checked ? 'No broken requirements found.' : 'No broken requirements, but the project library is still missing.',
        'Locked dependencies installed','Build complete'][i];
      return {code:0,out,solved:checked && built};
    },
  };
}
