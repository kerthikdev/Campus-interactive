import { adminLesson } from './_admin-stage.js';

const control = ['c','client','Controller',null,0,0,undefined,'Ansible control node. It reads inventory and launches tasks on managed hosts.'];
const first = ['a','server','Host A','192.0.2.10',216,-66];
const second = ['b','server','Host B','192.0.2.11',216,66];
const inventory = ['i','file','Inventory','inventory.ini',124,0,'schedule'];
const playbook = ['p','file','Playbook','site.yml',124,-75,'schedule'];

const automation = adminLesson('automation', 'Turn repeatable checks and configuration into desired state.', [
  ['Manual changes can leave machines with different settings. Automation records a shared intent and applies it consistently.', 'Version the intended configuration and verify the result on each host.',
   [control,first,second,['p','file','Desired state',null,126,0,'schedule']],
   [['Manual','A manual change is applied to just one machine.','One host changed','c a','c a','manual setting'],
    ['Drift','The other machine keeps its previous setting. The hosts now differ.','Hosts differ','a b','a b','compare settings',null,'fail','b','Drift'],
    ['Declare','Write the shared configuration once.','Intent recorded','c p','c p','desired settings'],
    ['Apply','Apply the same intent and compare the resulting state.','Settings aligned','p a b','p a b','same settings']]],
  ['A timer can start a Bash script for a routine task. The script should check its prerequisites, act only when needed and report a meaningful status.', 'Test the script before scheduling it. Use explicit paths and review scheduled failures.',
   [['t','monitor','Timer',null,0,0,'clock'],['s','log','Script',null,111,0],['g','gateway','Check',null,225,0,'filter'],['a','proc','Action',null,336,-58],['l','log','Journal',null,336,64]],
   [['Validate','Check the example script for Bash syntax errors. This does not exercise its logic.','Syntax checked','s g','s g','syntax check','bash -n ./maintenance.sh'],
    ['Trigger','The scheduled timer activates the service that runs the script.','Script started','t s','t s','scheduled run','systemctl list-timers --all'],
    ['Check','The script checks whether its intended change is needed.','Condition evaluated','s g','s g','state check'],
    ['Act','When the condition requires a change, the script performs the action.','Change applied','s g a','g a','needed action'],
    ['Review','Read service messages and status after the run. A no-change path can also succeed.','Run reviewed','g a l','a l','run result','journalctl -u maintenance.service --no-pager','response']]],
  ['Ansible usually controls Linux hosts over SSH without a persistent Ansible agent on those hosts. Most POSIX modules need Python on the managed host.', 'Verify host keys and use authorized lab accounts. Keep privilege escalation limited to tasks that need it.',
   [control,inventory,first,['s','gateway','SSH channel',null,124,109,'portDoor'],['m','proc','Python module',null,303,-66]],
   [['Select','Select the configured host from the inventory.','Host selected','c i a','i a','host entry','ansible-inventory -i inventory.ini --graph'],
    ['Connect','The control node opens an SSH connection.','SSH established','c s a','c s a','SSH connect'],
    ['Execute','Most Linux modules run through Python on the managed host.','Module runs','s a m','a m','module arguments'],
    ['Return','The host returns structured results. Ansible ping checks a usable connection and Python, rather than sending ICMP.','Result returned','m a s c','m a s c','module result','ansible -i inventory.ini all -m ansible.builtin.ping','response'],
    ['Agentless','After execution, no persistent Ansible agent is needed on the managed host.','Task complete','c a','a c','task complete','ansible --version','response']]],
  ['Inventory defines managed hosts and groups. A host pattern can target one group, several groups or a particular host.', 'Preview the matched hosts before running a task across a group.',
   [control,inventory,first,second,['g','dir','Web group',null,124,114]],
   [['Define','Define two documentation hosts in the example web group.','Inventory defined','i a b','i a','host definition','cat inventory.ini'],
    ['Group','Group membership lets one pattern select both web hosts.','Group assembled','i g a b','i g','web group'],
    ['Preview','List hosts matching web without executing a remote module.','Targets previewed','c i g','i g c','matched hosts','ansible -i inventory.ini web --list-hosts','response'],
    ['Fan out','Request a connectivity check for the selected group. The first transfer represents dispatch to Host A.','First host checked','c g a b','c g a','ping module','ansible -i inventory.ini web -m ansible.builtin.ping'],
    ['Collect','The group task also targets Host B. Inspect each host result.','Second host checked','c g a b','b g c','host result',null,'response']]],
  ['A playbook describes tasks in YAML. State-oriented modules can be idempotent when used correctly. Shell and command tasks do not acquire idempotence automatically.', 'Run the same desired-state play twice and inspect the recap. The second run can still change a host if its state drifted.',
   [control,playbook,first,second,['r','log','Run recap',null,123,91]],
   [['Declare','The example play uses ansible.builtin.file with state: directory for /tmp/lesson-demo.','Desired directory','c p','c p','module + state','cat site.yml',undefined,undefined,undefined,undefined,`- hosts: web
  tasks:
    - name: Ensure the lab directory exists
      ansible.builtin.file:
        path: /tmp/lesson-demo
        state: directory`],
    ['Validate','Check the playbook syntax before applying it.','Syntax checked','c p','p c','syntax check','ansible-playbook -i inventory.ini site.yml --syntax-check','response'],
    ['First run','If the directory is absent, the file module creates it and reports changed.','Example: changed','c p a','p a','directory created','ansible-playbook -i inventory.ini site.yml','request','a',null,{states:{a:'hot'}}],
    ['Second run','If the directory already matches and nothing drifted, the same task reports ok without a change.','Example: ok','c p a','p a','already present','ansible-playbook -i inventory.ini site.yml','response','a',null,{states:{a:'ok'}}],
    ['Review','Inspect per-host outcomes and fix any unreachable or failed hosts.','Results reviewed','a b r c','b r c','host recap',null,'response']]],
  ['Use scripts for small repeated local tasks and inventory plus playbooks for fleet configuration. Treat checks, changed counts and failures as separate evidence.', 'Verify convergence on every intended host.',
   [control,playbook,first,second,['v','gateway','Verify',null,124,101,'filter']],
   [['Record','Write the desired state in a reviewed playbook.','Intent recorded','c p','c p','desired state'],
    ['Apply','Send tasks to the selected managed hosts.','State applied','p a b','p a','apply task'],
    ['Check','Compare results across the managed group.','Per-host results','a b v','b v','host result',null,'response'],
    ['Repeat','Rerun the same play to verify whether the intended state is already present.','Convergence checked','c p a b','c p b','recheck state','ansible-playbook -i inventory.ini site.yml']]],
]);
export default { automation };
