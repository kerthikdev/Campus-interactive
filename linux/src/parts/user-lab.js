import { createShell } from '../shell/engine.js';

const create = 'sudo useradd -m -s /bin/bash ravi';
const status = 'sudo passwd -S ravi';
const record = 'getent passwd ravi';
const lock = 'sudo usermod -L ravi';
const password = 'sudo passwd ravi';
const assign = 'sudo usermod -aG editors ravi';
const groups = 'id -nG ravi';
const labs = [
  ['Compare your account with Ravi’s. Run both identity checks.', ['whoami','id ravi','id'], [0,1]],
  ['Look up Ravi’s account record and inspect the password status without exposing a hash.', [record,status], [0,1]],
  ['Create Ravi’s login, set a simulated password, then verify the password status.', [create,password,status,record], [0,1,2]],
  ['Run one identity check as Ravi, then verify that you are Asha again.', ['sudo -u ravi whoami','whoami','id ravi'], [0,1]],
  ['Compare two requests under Ravi’s restart-only policy. Test both the allowed and denied action.', [
    "sudo -u ravi bash -c 'sudo systemctl restart nginx'",
    "sudo -u ravi bash -c 'sudo systemctl stop nginx'",
  ], [0,1]],
  ['Add Ravi to editors without losing devs. Inspect the result.', [groups,assign,'sudo usermod -G editors ravi','sudo usermod -aG devs ravi'], [1,0]],
  ['Lock Ravi’s password and verify L. Try unlocking it and compare.', [lock,status,'sudo usermod -U ravi'], [0,1]],
  ['Set a 90-day maximum and a seven-day warning, then inspect the policy.', ['sudo chage -M 90 -W 7 ravi','sudo chage -l ravi'], [0,1]],
  ['This copy is backed up and sessions are closed. Remove the test login, then confirm the lookup fails.', ['id ravi','sudo userdel -r ravi',create], [1,0]],
  ['Give the report generator a system identity with a non-interactive shell. Verify the shell.', ['sudo useradd -r -s /usr/sbin/nologin reports','getent passwd reports','id reports'], [0,1]],
  ['Prepare a new editor account. Create Ravi, assign editors, verify groups and check his login shell. Password enrollment is separate.', [create,assign,groups], [0,1,2]],
];

export function userLab(step) {
  const [goal,commands,sequence] = labs[step-1];
  const shell = createShell({ fixtures: {
    user:'asha', restrictSudo:step===5,
    accounts:{asha:{uid:1000,group:'asha',groups:['sudo'],home:'/home/asha',shell:'/bin/bash',password:true}},
    files:{'/etc/sudoers.d/ravi':['ravi ALL=(root) /usr/bin/systemctl restart nginx\n','root','r--r-----']},
  }});
  if (![3,10,11].includes(step)) {
    shell.run(create);
    shell.run(password);
  }
  shell.run('sudo groupadd editors');
  if (step===8) shell.run('sudo chage -M 99999 -W 7 ravi');
  if (step===6) {
    shell.run('sudo groupadd devs');
    shell.run('sudo usermod -aG devs ravi');
  }
  const name = step===10 ? 'reports' : 'ravi';
  let progress = 0;
  return {
    goal,commands,
    status() {
      const account = shell.state.accounts[name];
      if (!account) return [name,'No account','—'];
      if (step===8) return [name,'Max '+account.max,'Warn '+account.warn];
      if (step===10) return [name,'UID '+account.uid,account.shell.split('/').pop()];
      return [name+' · '+account.uid,account.locked?'Locked':account.password?'Password set':'No password',account.groups.join(' · ') || account.group];
    },
    run(command) {
      const result = shell.run(command);
      const index = commands.indexOf(command.trim());
      const expectedFailure = (step===5 && index===1) || (step===9 && index===0);
      const account = shell.state.accounts[name];
      if (progress === sequence.length) progress = 0;
      const exactCheck = step===4 ? (index===0?result.out==='ravi':index===1?result.out==='asha':true)
        : step===5 && index===1 ? /not allowed/.test(result.err??'') : true;
      const matches = (expectedFailure ? result.code===1 : result.code===0) && exactCheck;
      if (index===sequence[progress] && matches) progress++;
      const usableHome=account?.shell==='/bin/bash' && account.home==='/home/ravi' && shell.inspect(account.home)?.owner==='ravi';
      const verified = {
        3: account?.password && !account?.locked && usableHome,
        4: shell.state.user==='asha',
        5: !!account && !account.groups.includes('sudo') && account.group!=='sudo' && shell.state.units['nginx.service']?.active===true,
        6: ['devs','editors'].every(g=>account?.groups.includes(g)),
        7: account?.locked,
        8: Number(account?.max)===90 && Number(account?.warn)===7,
        9: !account,
        10: account?.shell==='/usr/sbin/nologin',
        11: account?.groups.includes('editors') && usableHome && !account.groups.includes('sudo'),
      }[step] ?? ![3,4,5,6,7,8,10,11].includes(step);
      const solved = progress===sequence.length && verified;
      if (progress===sequence.length && !verified) progress = Math.max(0, sequence.length-2);
      return {...result,solved,hint:solved?'': 'Next check · '+commands[sequence[progress]]};
    },
  };
}
