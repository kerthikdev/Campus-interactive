import { course, step, part, quiz } from './operations.js';
import { createShell } from '../shell/engine.js';
import { lessonModel } from './network-lab-model.js';
import { schedulingLabModel } from './scheduling-lab-model.js';

// Every command is an in-memory training exercise. No sockets, processes,
// scheduler, account or file on the user's computer is touched.
const c = (command, output = '', code = 0) => ({ command, output, code });
const n = (command, output = '', code = 0) => ({ command, output, code, native: true });
const interfaceReport = '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    inet 192.168.1.20/24 scope global eth0';
const p = (label, visual, commands, explanation, key, example, prompt, answer, other, feedback) =>
  ({ label, visual, commands, explanation, key, example, prompt, answer, other, feedback });

const topics = {
  networking: [
    ['How a host communicates', 'Identify a link and its address before testing connectivity.', [
      p('Link and device', ['route','Kernel','eth0','Network'], [
        n('ip link show','1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500')
      ], 'A link connects a network interface to its next network. UP means the interface is administratively enabled. LOWER_UP indicates a lower-layer carrier.','Link state is the first check, not proof of application connectivity.','The bulletin publisher uses eth0 to reach the training network.','What does LOWER_UP indicate?','Carrier is present','The website responds','A carrier can exist without a working address or route.'),
      p('Find the address',['list','Interface|eth0','Address|192.168.1.20','Prefix|/24'],[
        n('ip addr',interfaceReport)
      ],'An IPv4 address identifies a host interface. The prefix identifies the connected network. Loopback uses 127.0.0.1 and does not leave this host.','An IP address and prefix describe the local network attachment.','192.168.1.20/24 belongs to the private 192.168.1.0/24 subnet.','Which address stays on this host?','127.0.0.1','192.168.1.20','Loopback does not use the physical network.'),
    ]],
    ['Addresses and routes','Inspect routing, then predict which gateway the kernel selects.',[
      p('Read route table',['list','Destination|default','Via|192.168.1.1','Device|eth0'],[
        n('ip route show','default via 192.168.1.1 dev eth0\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20'),
      ],'Linux matches the destination against routes. A more specific prefix takes precedence over the default route. Scope link means the connected subnet does not require a router.','Use the longest matching route before the default.','The remote documentation address 203.0.113.20 uses the gateway.','Which entry covers an otherwise unmatched destination?','default route','Connected subnet','A connected subnet only covers addresses matching its prefix.'),
      p('Route lookup',['route','Remote target','Gateway','eth0'],[
        c('ip route get 203.0.113.20','203.0.113.20 via 192.168.1.1 dev eth0 src 192.168.1.20'),
      ],'Route get asks the kernel for the chosen route without sending a probe. The result includes the source address and outgoing interface. Runtime changes may disappear after reboot.','Route get predicts the selected path, not packet delivery.','Use it before testing a remote bulletin endpoint.','Does route get transmit an ICMP probe?','No','Yes','It evaluates routing state rather than sending the packet.'),
    ]],
    ['Persistent configuration with nmcli','Inspect the saved profile, apply the intended training profile and verify it.',[
      p('Saved profile',['tree','NetworkManager','Profile lab','Device eth0'],[
        c('nmcli connection show','NAME  UUID                                  TYPE      DEVICE\nlab   27fd0000-0000-4000-8000-000000000001  ethernet  eth0'),
      ],'NetworkManager stores settings in connection profiles. A profile is different from the device and can be inactive. A saved setting is not automatically a currently applied setting.','Distinguish saved configuration from live interface state.','Use a console or disposable host when changing a remote interface.','Which stores autoconnect policy?','Connection profile','ICMP packet','An ICMP packet tests reachability, not configuration.'),
      p('Activate and verify',['state','Profile lab','Activate','Live eth0'],[
        c('sudo nmcli connection modify lab connection.autoconnect yes',''),
        c('sudo nmcli connection up lab','Connection successfully activated.'),
        c('nmcli -f NAME,AUTOCONNECT connection show','NAME  AUTOCONNECT\nlab   yes'),
        n('ip addr',interfaceReport),
      ],'The saved profile already has 192.168.1.20/24 while eth0 still uses 192.168.1.30/24. Autoconnect changes saved policy, not the active address. Reactivation applies the saved address.','Enable autoconnect only for the intended connection.','Inspect the saved and live addresses separately in the fictional lab.','What does autoconnect mean?','Profile may activate automatically','Every service is reachable','Network activation cannot prove application health.'),
    ]],
    ['Hostname and DNS resolution','Check local identity, name-service order and a resolved name.',[
      p('Local identity',['list','Hostname|web01','Hosts file|Local names','DNS|Resolver'],[
        n('hostname','web01'),
        c("grep '^hosts:' /etc/nsswitch.conf",'hosts: files dns'),
      ],'The hostname names the local machine. Changing it does not publish a DNS record. Name service switch defines the sources used by local lookups.','Local hostname and name resolution are separate settings.','On this practice machine files are consulted before DNS.','Does naming a host automatically register it in DNS?','No','Yes','DNS must contain a matching record or another source must resolve it.'),
      p('Lookup result',['route','Name','NSS lookup','Address'],[
        c('getent ahostsv4 bulletin.example.test','192.0.2.10 STREAM bulletin.example.test\n192.0.2.10 DGRAM\n192.0.2.10 RAW'),
      ],'getent follows the configured name lookup policy. The same name can resolve through hosts, DNS or other configured sources. Direct DNS tools only query the selected resolver.','Use getent when checking the application name-resolution path.','The fictional .test name resolves to a documentation address.','Which command uses the configured host database?','getent ahostsv4','ip link show','Link state does not resolve a name.'),
    ]],
    ['Reachability with ping','Send a bounded ICMP probe, then verify the actual service.',[
      p('Echo round trip',['route','Echo request','Remote host','Echo reply'],[
        n('ping -c 1 203.0.113.20','PING 203.0.113.20 (203.0.113.20) 56(84) bytes of data.\n64 bytes from 203.0.113.20: icmp_seq=1 ttl=64 time=0.1 ms\n1 packets transmitted, 1 received, 0% packet loss'),
      ],'Ping uses ICMP echo requests and replies to estimate round-trip time. A timeout means no matching reply arrived. Filtering or rate limits may prevent replies from healthy hosts.','Use a bounded ping and interpret packet loss carefully.','The lab sends one simulated request, not real network traffic.','Can a service work if ping is filtered?','Yes','No','ICMP and application traffic can be filtered differently.'),
      p('Service check',['route','HTTP request','Web endpoint','HTTP 200'],[
        n('curl -I http://203.0.113.20','HTTP/1.1 200 OK\nContent-Type: text/plain'),
      ],'An HTTP request checks the application protocol. It is different from an ICMP reachability check. A successful response is stronger evidence for the particular web service.','Check the service you actually need, not only the host.','A bulletin reader requires an HTTP response from the endpoint.','Which result confirms the virtual HTTP service responded?','HTTP 200','Ping reply alone','The ICMP reply does not test the web server.'),
    ]],
    ['Trace the path','Observe the illustrative hops and interpret a missing response.',[
      p('Increasing TTL',['route','TTL 1','TTL 2','TTL 3'],[
        c('traceroute -n -q 1 203.0.113.20','traceroute to 203.0.113.20, 30 hops max\n 1  192.168.1.1  0.2 ms\n 2  *\n 3  203.0.113.20  2.1 ms'),
      ],'Traceroute probes with increasing time-to-live values. Expiring probes can receive replies from intermediate routers. An asterisk indicates a missing response to that probe.','A silent hop does not necessarily mean traffic stopped there.','The destination in this sample responds after a silent router.','What does the asterisk mean?','No probe reply','The router is definitely down','A router may forward traffic without returning a probe response.'),
      p('Choose next check',['list','Hop 1|Responded','Hop 2|Silent','Target|Responded'],[
        c('ip route get 203.0.113.20','203.0.113.20 via 192.168.1.1 dev eth0 src 192.168.1.20'),
      ],'Routes explain how this machine selects an egress path. The path observed by a probe can change between requests. Check the selected route and the target service when diagnosing loss.','Compare local routing with end-to-end evidence.','The sample route shows the first gateway, not every future hop.','What shows the local next-hop decision?','ip route get','The silent hop alone','A missing response does not reveal the local route.'),
    ]],
    ['Listening sockets and connections','Find the local listener and distinguish it from an established connection.',[
      p('Find listener',['list','Protocol|TCP','State|LISTEN','Local port|22'],[
        n('ss -ltn','Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port\ntcp   LISTEN 0      128    0.0.0.0:22         0.0.0.0:*'),
      ],'A listening TCP socket accepts new connections. A bind address of 0.0.0.0 means all local IPv4 addresses. Network filtering can still prevent remote reachability.','A listener is necessary but not sufficient for remote access.','Port 22 is the lab SSH listener; no connection is opened.','What is LISTEN telling you?','The socket accepts connection attempts','The firewall permits all clients','Socket state does not display firewall policy.'),
      p('Inspect ownership',['route','Client','TCP socket','Server process'],[
        c('sudo ss -ltnp','State  Recv-Q Send-Q Local Address:Port Peer Address:Port\nLISTEN 0      128    0.0.0.0:22         0.0.0.0:*\n    users:(("sshd",pid=721,fd=3))'),
        c('ss -tn state established','Recv-Q Send-Q Local Address:Port Peer Address:Port\n0      0      192.168.1.20:22    192.0.2.40:52000'),
      ],'The process option may require privileges to reveal ownership. Established sockets show a local and a peer endpoint. An established connection and a listening socket describe different objects.','Distinguish bound listeners from connected peers.','Verify the virtual sshd process rather than assuming any port owner.','Which state identifies an ongoing TCP connection?','ESTAB','LISTEN','LISTEN accepts new connections rather than showing a peer.'),
    ]],
    ['Network evidence and recap','Follow a bounded diagnosis from interface to application.',[
      p('Local checks',['route','Link','Address','Route'],[
        n('ip link show','1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500'),
        n('ip addr',interfaceReport),
        n('ip route show','default via 192.168.1.1 dev eth0\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20'),
      ],'Start with local state and avoid changing configuration until evidence points to the cause. Interfaces, addresses and routing must agree with the intended network.','Inspect before changing network state.','Read the active link and its gateway before querying a remote service.','What is the best first response to a failed website?','Collect evidence','Reset every interface','Broad resets risk creating more problems.'),
      p('End-to-end result',['route','Ping','HTTP check','Evidence'],[
        n('ping -c 1 203.0.113.20','PING 203.0.113.20 (203.0.113.20) 56(84) bytes of data.\n64 bytes from 203.0.113.20: icmp_seq=1 ttl=64 time=0.1 ms\n1 packets transmitted, 1 received, 0% packet loss'),
        n('curl -I http://203.0.113.20','HTTP/1.1 200 OK\nContent-Type: text/plain'),
      ],'A reachable host can still return an application error. Document the actual status of the service and the route used. Verify the same check after any approved correction.','Verify the endpoint that failed and record the evidence.','The simulated bulletin server returns HTTP 200 after local checks.','Is ping alone enough for website sign-off?','No','Yes','The HTTP request tests the relevant application.'),
    ]],
  ],
  ssh: [
    ['Secure remote login','Differentiate the remote host identity from the user identity.',[
      p('Encrypted transport',['route','SSH client','Encrypted link','SSH server'],[
        c('ssh -G lab-server','host lab-server\nuser trainee\nhostname 192.0.2.10\nport 22'),
      ],'SSH encrypts a remote session and authenticates the peer. The destination address, port and username identify the requested connection. The configuration display does not connect.','Inspect the effective client configuration first.','Training examples use the documentation address 192.0.2.10.','Which command shows client configuration without connecting?','ssh -G lab-server','ssh lab-server','A normal ssh command attempts to connect.'),
      p('Host identity',['list','Host key|Server identity','User key|Client identity','Trust|Verify first'],[
        c('ssh-keygen -F 192.0.2.10','# Host 192.0.2.10 found: line 1\n192.0.2.10 ssh-ed25519 AAAA...training...'),
      ],'A host key identifies a server and should be independently verified. A user key authenticates a client account. Never silence a host-key change warning without checking the cause.','Verify the server identity before sending sensitive data.','This simulated known_hosts record represents a verified lab host.','Which identity does known_hosts track?','Server identity','User password','known_hosts tracks the server public key.'),
    ]],
    ['Connect to the virtual server','Review the effective connection and confirm the remote account.',[
      p('Destination',['list','User|trainee','Server|192.0.2.10','Port|22'],[
        c('ssh -G trainee@192.0.2.10','user trainee\nhostname 192.0.2.10\nport 22'),
      ],'A username before the at-sign selects a remote account. A different server port can be configured using the client port option. Verify the destination before authenticating.','Read the remote username and effective destination.','This lab accesses a fictional training account only.','Which part of trainee@192.0.2.10 is the account?','trainee','192.0.2.10','The numerical address selects the server.'),
      p('Remote identity',['route','Client','Verified server','Remote user'],[
        c('ssh trainee@192.0.2.10 whoami','trainee'),
        c('ssh trainee@192.0.2.10 hostname','lab-server'),
      ],'After authentication, a remote command runs under the selected remote identity. whoami reports that identity, and hostname reports the remote machine name. Neither command changes the server.','Check the remote identity before running further commands.','Both outputs are simulated and no SSH connection occurs.','Which output confirms the selected remote user?','trainee','lab-server','The hostname identifies the machine, not the account.'),
    ]],
    ['SSH keys','Separate the public key from the private key and inspect file permissions.',[
      p('Key pair',['tree','ED25519 pair','Private key','Public key'],[
        c('ssh-keygen -t ed25519 -f ~/.ssh/training -C training','Generating public/private ed25519 key pair.\nPrivate key: /home/alex/.ssh/training\nPublic key: /home/alex/.ssh/training.pub'),
      ],'A key pair contains a private file and a shareable public file. The private key must remain with the client. A passphrase protects the private key if the file is stolen.','Share only the public key through an approved channel.','The virtual command creates an illustrative key pair only.','Which file can be placed in authorized_keys?','training.pub','training','The private file must never be shared.'),
      p('Verify public key',['list','Private mode|600','Public mode|644','Fingerprint|Compare'],[
        c('chmod 600 ~/.ssh/training',''),
        c('ssh-keygen -lf ~/.ssh/training.pub','256 SHA256:training-fingerprint training (ED25519)'),
      ],'Restrict private-key permissions. Fingerprints provide a compact way to compare public keys. The remote authorized_keys file controls which public keys can authenticate to that account.','Protect the private key and verify the public key fingerprint.','The fingerprint is fictional, not real credential material.','What does chmod 600 grant?','Owner read and write','Everyone read and write','The other groups receive no permission bits.'),
    ]],
    ['Copy a file using scp','Confirm the destination and verify a single simulated transfer.',[
      p('Upload path',['route','Local file','Encrypted copy','Remote path'],[
        c('scp report.txt trainee@192.0.2.10:~/incoming/','report.txt                    100%  128 B  12.0KB/s'),
      ],'scp copies files over SSH. A colon after the user and host distinguishes a remote path. Trailing slash on an existing directory places the source file there.','Read both source and destination before submitting a copy.','The training report is fictional and contains no personal data.','Which path is remote?','~/incoming/ after the colon','report.txt before the host','The local source is the first operand.'),
      p('Verify destination',['state','Copied','Inspect remote','Found'],[
        c("ssh trainee@192.0.2.10 'ls -l ~/incoming/report.txt'",'-rw-r--r-- 1 trainee trainee 128 Nov 25 report.txt'),
      ],'Quote the remote command so the local shell leaves tilde for the remote shell. Check the file and size; use a checksum when integrity matters. Do not infer success from a command being launched.','Verify the exact copied destination before handoff.','The simulated file is 128 bytes; no report leaves this computer.','What identifies the copied file?','Its path and size','The local hostname alone','The local hostname does not prove a remote file exists.'),
    ]],
    ['SFTP interactive transfers','Inspect local and remote paths before moving a training artifact.',[
      p('Session and listing',['tree','SFTP session','Local files','Remote files'],[
        c('cat inspect.batch','pwd\nlpwd'),
        c('sftp -b inspect.batch trainee@192.0.2.10','sftp> pwd\nRemote working directory: /home/trainee\nsftp> lpwd\nLocal working directory: /home/alex'),
      ],'SFTP provides an interactive file management session over SSH. In the SFTP prompt, pwd reports remote location and lpwd reports local location. A batch file holds commands that can also be entered at the interactive SFTP prompt.','Distinguish the local working directory from the remote one.','The training session uses fictional directories only.','Which SFTP command reports the local directory?','lpwd','pwd','pwd in an SFTP session reports the remote directory.'),
      p('Transfer and check',['route','Local report','put','Remote report'],[
        c('cat upload.batch','put report.txt incoming/report.txt\nls incoming'),
        c('sftp -b upload.batch trainee@192.0.2.10','sftp> put report.txt incoming/report.txt\nUploading report.txt to incoming/report.txt\n100% 128 B\nsftp> ls incoming\nreport.txt'),
      ],'Inside SFTP, put uploads a local file and get downloads a remote file. Confirm the remote filename before ending the session. The batch mode executes each line as an SFTP command.','Use put for upload and get for download.','Enter put directly at an interactive SFTP prompt.','Which action transfers a file to the server?','put','get','get downloads from the remote side.'),
    ]],
    ['SSH configuration and hardening','Read a host alias and verify the safe effective options.',[
      p('Host alias',['list','Host|lab-server','HostName|192.0.2.10','User|trainee'],[
        c('cat ~/.ssh/config','Host lab-server\n  HostName 192.0.2.10\n  User trainee\n  IdentityFile ~/.ssh/training\n  IdentitiesOnly yes'),
        c('ssh -G lab-server','host lab-server\nuser trainee\nhostname 192.0.2.10\nidentitiesonly yes'),
      ],'SSH client aliases collect settings for reuse. HostName specifies the actual destination, User selects the account, and IdentityFile selects a client key. Inspect effective settings with ssh -G.','Confirm alias and destination before starting a connection.','The fictional alias is limited to the virtual training server.','Which option identifies the actual destination?','HostName','IdentityFile','IdentityFile selects a private key file.'),
      p('Check server policy',['route','Read configuration','Syntax check','Review'],[
        c('sudo sshd -t',''),
        c('sudo sshd -T | grep -E "^(permitrootlogin|passwordauthentication)"','permitrootlogin no\npasswordauthentication no'),
      ],'sshd -t validates server configuration syntax without restarting the server. The effective settings can differ from lines in an individual file. Keep a verified fallback session before approved changes.','Validate effective policy before changing a remote daemon.','This lab reads fictional hardening settings and never edits sshd.','Does sshd -t restart the SSH server?','No','Yes','It performs a configuration test without restarting.'),
    ]],
    ['Secure handoff recap','Confirm the expected host, account and resulting file.',[
      p('Identity review',['route','Host alias','Verified host','Remote user'],[
        c('ssh -G lab-server','hostname 192.0.2.10\nuser trainee\nidentitiesonly yes'),
        c('ssh lab-server whoami','trainee'),
      ],'Use a verified host key and least-privilege account. Match the intended destination to the effective alias. An authenticated session is not permission to change unrelated data.','Verify both the server and your remote identity.','The simulated handoff uses a read-only command for the account check.','What should happen after a host-key change warning?','Verify independently','Disable host checking','Disabling checks can expose the session to an impostor.'),
      p('Handoff evidence',['list','Report|128 bytes','Remote user|trainee','Status|Confirmed'],[
        c("ssh lab-server 'ls -l ~/incoming/report.txt'",'-rw-r--r-- 1 trainee trainee 128 Nov 25 report.txt'),
      ],'Confirm the requested output, access scope and target path. A successful transfer deserves a separate verification. Do not send private keys, tokens or unrelated files as handoff evidence.','Keep only the intended artifact in the verified location.','This independent recap starts with a prepared virtual report already copied.','Which evidence should be recorded?','Expected remote file','Private SSH key','The private key is not an appropriate handoff artifact.'),
    ]],
  ],
  scripting: [
    ['Write the first Bash script','Read a short script and execute it in the disposable shell.',[
      p('Shebang',['route','Script file','Bash interpreter','Commands'],[
        n('cat health.sh','#!/bin/bash\necho ready'),
      ],'The shebang identifies an interpreter when a script is executed directly. A shell can also read a script file as input. Inspect unfamiliar scripts before running them.','Read scripts before executing them.','health.sh only prints ready in the simulated home directory.','What does #!/bin/bash select?','Bash interpreter','The script owner','Ownership is stored in filesystem metadata.'),
      p('Run and observe',['state','health.sh','bash health.sh','ready'],[
        n('bash health.sh','ready'),
      ],'Running bash with a script filename does not require its executable bit. The file must be readable. A direct invocation such as ./health.sh normally requires execute permission.','Differentiate explicit interpreter execution and direct execution.','The script prints ready, with no real process launched.','Which runs the file with an explicit interpreter?','bash health.sh','chmod 644 health.sh','chmod changes permission bits; it does not execute a script.'),
    ]],
    ['Variables and quoting','Set an environment variable and preserve a value containing spaces.',[
      p('Assign and export',['route','Value','Environment','Child command'],[
        n('export CAMPUS=media',''),
        n('printenv CAMPUS','media'),
      ],'A shell variable stores text. Export marks a variable to be inherited by child processes. Names are case-sensitive, and assignment syntax does not put spaces around the equals sign.','Export values only when child processes need them.','CAMPUS selects the media project for virtual commands.','Which command makes the value available to child processes?','export','unset','unset removes the variable.'),
      p('Quote expansion',['list','Value|Campus report','Double quotes|Expand','Single quotes|Literal'],[
        n('export REPORT="Campus report"',''),
        n('echo "$REPORT"','Campus report'),
        n("echo '$REPORT'",'$REPORT'),
      ],'Double quotes allow variable expansion while preserving the value as a word. Single quotes preserve literal characters. Quoting is important for spaces and shell metacharacters.','Quote variable expansions unless splitting is deliberate.','The title Campus report remains a single argument.','Which prints the literal text $REPORT?','Single quotes','Double quotes','Double quotes expand the variable.'),
    ]],
    ['Conditions and exit status','Read the conditional script and compare successful and failed checks.',[
      p('if / then / else',['tree','Condition','True branch','False branch'],[
        n('cat check.sh','#!/bin/bash\nif [ -f "$1" ]; then echo found; else echo missing; fi'),
      ],'An if statement tests the exit status produced by a command. The test command in square brackets requires spaces around its arguments. A false result chooses the else branch when present.','Branch on command success rather than printed text.','check.sh checks one supplied path, not the real filesystem.','What determines which branch runs?','Exit status','The command name','The conditional uses success or failure of the command.'),
      p('Both outcomes',['route','Path','File test','Result'],[
        c('bash check.sh report.txt','found'),
        c('bash check.sh missing.txt','missing'),
      ],'Test both branches before trusting a script. A missing file deserves an explicit outcome rather than a silent assumption. Quote the supplied argument to handle paths with spaces.','Verify expected success and expected failure.','Try a quoted path such as Campus report.txt in the virtual home.','Why should "$1" be quoted?','Preserve a path as one word','Make every file exist','Quotes do not create files.'),
    ]],
    ['Loops','Repeat a known bounded operation and inspect each result.',[
      p('For loop',['route','File list','One iteration','Next item'],[
        n('cat loop.sh','#!/bin/bash\nfor name in draft.txt report.txt; do\n  echo "$name"\ndone'),
      ],'A for loop runs its body once for every supplied item. The variable receives each item in turn. The done keyword closes the loop body.','Use a bounded list when practising repetitive work.','The example handles two fictional filenames only.','How many iterations are in this script?','Two','Unlimited','The explicit list has two items.'),
      p('Run the loop',['list','Iteration 1|draft.txt','Iteration 2|report.txt','End|done'],[
        c('bash loop.sh','draft.txt\nreport.txt'),
      ],'Observe the output order and ensure each expected item was processed. A while loop instead continues while its condition succeeds. Always provide a termination condition for repetitive work.','Test a small input before processing a larger list.','The two names print once each in the virtual session.','What prevents an unbounded while loop?','A terminating condition','A filename alone','The filename does not determine loop termination.'),
    ]],
    ['Functions and arguments','Read a reusable function and verify its quoted arguments.',[
      p('Reusable function',['tree','Function greet','Argument $1','Output'],[
        n('cat greet.sh','#!/bin/bash\ngreet() { echo "Hello, $1"; }\ngreet "$1"'),
      ],'A function groups commands under a name. Positional parameters inside a function refer to that function’s arguments. The last command normally supplies the function exit status.','Give a function a clear interface and one job.','The greeting function prints a supplied team name.','Inside greet(), what does $1 refer to?','First function argument','Always the first script argument','Functions receive their own positional arguments.'),
      p('Pass two inputs',['state','greet','Team argument','Greeting'],[
        c('bash greet.sh Ava','Hello, Ava'),
        c('bash greet.sh "Media Team"','Hello, Media Team'),
      ],'Test a function with simple and space-containing inputs. Quoted arguments remain one value. Functions make repeated behavior easier to review and reuse.','Verify that quoting protects multiword arguments.','The media team name stays intact in the second invocation.','What happens without suitable quoting?','The name may split','Bash always keeps it together','Unquoted words can split into multiple arguments.'),
    ]],
    ['Safer scripts','Validate syntax, inspect dry-run output and examine exit status.',[
      p('Read before running',['route','Script','Syntax check','Review'],[
        n('cat safe.sh','#!/bin/bash\nset -eu\nprintf "Would publish: %s\\n" "$1"'),
        c('bash -n safe.sh',''),
      ],'bash -n checks syntax without running the script. set -u errors on unset variables, and set -e exits on many command failures. Neither setting replaces explicit error handling or testing.','Validate syntax and handle important failures explicitly.','safe.sh only prints a proposed action in this training lesson.','Does bash -n guarantee correct business behavior?','No','Yes','Syntax checking cannot verify every runtime or logic error.'),
      p('Observe a dry run',['state','Report input','Dry run','No change'],[
        c('bash safe.sh report.txt','Would publish: report.txt'),
        c('echo $?','0'),
      ],'A dry run should describe actions without applying them. Scripts must deliberately implement dry-run behavior. Exit status offers a program-readable result, but success alone cannot prove business correctness.','Dry-run and review proposed actions before any real change.','The virtual script only prints a message; it never publishes.','Does the message Would publish mean publication happened?','No','Yes','A preview describes an intended action without performing it.'),
    ]],
    ['Script review recap','Inspect and run a small virtual health check before recording its result.',[
      p('Review script',['list','Interpreter|Bash','Command|echo','Effect|Print only'],[
        n('cat health.sh','#!/bin/bash\necho ready'),
        c('bash -n health.sh',''),
      ],'Review the interpreter, commands, inputs and expected side effects first. Check syntax and execute with a harmless fixture. Keep the original data unchanged during a trial.','Test a small, reviewed script before broad automation.','The fixture script prints one training readiness message.','Should you execute an unknown script to discover its effects?','No','Yes','Reviewing its content first helps identify unexpected actions.'),
      p('Confirm result',['route','Run check','Exit status','Record'],[
        n('bash health.sh','ready'),
        n('echo $?','0'),
      ],'Inspect both the script output and its exit status. A zero exit indicates the command reported success. Validate the expected result separately before a handoff.','Check the output as well as the reported success.','The expected outcome is ready and exit status zero.','Which evidence is stronger?','Expected output plus status','Just a zero exit status','Success status may not establish that the intended result occurred.'),
    ]],
  ],
  scheduling: [
    ['Jobs and schedulers','Check the virtual scheduler and choose recurring or one-time work.',[
      p('Recurring jobs',['route','Clock tick','cron daemon','Job'],[
        n('systemctl is-active cron','active'),
      ],'Cron compares the current time with recurring schedule entries. The daemon launches a job when the fields match. Job success must be checked separately from dispatch.','A running scheduler does not prove the last job succeeded.','The practice host has a fictional active cron daemon.','Which evidence says cron is available?','active','The script must have succeeded','Daemon state is different from job output.'),
      p('One-time jobs',['tree','Scheduling','Recurring cron','One-time at'],[
        n('atq',''),
      ],'The at queue stores pending one-time jobs. Cron schedules repeated calendar matches. systemd timers can activate service units according to calendar or monotonic triggers.','Choose the scheduler according to the required trigger.','The virtual at queue starts empty.','What suits a job that should run once?','at','Cron every minute','Cron entries recur unless removed or otherwise constrained.'),
    ]],
    ['User crontab','Inspect the current table, install a training entry and list it.',[
      p('Read the table',['list','Owner|alex','Table|crontab','Initial|Empty'],[
        n('crontab -l','! no crontab for alex',1),
      ],'Each user can have a crontab. The list option displays its current contents. In a real system, a missing crontab is normal for an account with no scheduled jobs.','Read existing entries before replacing or editing a table.','This disposable training account starts with an empty table.','What does crontab -l do?','List the table','Remove all jobs','The remove option is -r, not -l.'),
      p('Install entry',['state','Empty table','Install entry','Verified'],[
        n("echo '0 23 * * * /home/alex/backup.sh' | crontab -",''),
        n('crontab -l','0 23 * * * /home/alex/backup.sh'),
      ],'The first five fields specify minute, hour, day of month, month and weekday. The final field contains the command. Installing from standard input replaces the table, so only use this example in the disposable lab.','Validate and preserve real existing crontab entries.','The simulated command installs a daily 23:00 backup entry.','When is this virtual job scheduled?','Every day at 23:00','Every hour at minute 23','The second field specifies hour 23.'),
    ]],
    ['Cron expressions and logs','Read a schedule, validate its meaning and inspect recorded evidence.',[
      p('Fields and timing',['list','Minute|*/15','Hour|*','Weekday|1-5'],[
        n('cat cron.health','*/15 * * * 1-5 /home/alex/health.sh >> /home/alex/health.log 2>&1'),
        n('crontab cron.health',''),
        n('crontab -l','*/15 * * * 1-5 /home/alex/health.sh >> /home/alex/health.log 2>&1'),
      ],'The step expression */15 matches minutes 0, 15, 30 and 45. The weekday range 1-5 selects Monday through Friday in traditional cron. Know the scheduler’s timezone before planning a job.','Read every cron field and confirm the scheduler timezone.','The health check runs four times an hour on weekdays.','How often does */15 match within one hour?','Four times','Once an hour','It matches every 15-minute boundary in the minute field.'),
      p('Job output',['route','Cron match','Script runs','Log evidence'],[
        c('journalctl -u cron -n 3 --no-pager','Nov 25 09:15 web01 CRON[201]: (alex) CMD (health.sh)'),
        n('cat /home/alex/health.log','ready'),
      ],'A cron log may show that the scheduler dispatched a command. The script can still fail. Redirect normal output and errors to a suitable location and review that evidence.','Dispatch and successful completion are different events.','The clock advances from 09:14 to 09:15 after table verification; listing itself does not launch a job.','Which line shows the application reported readiness?','ready in health.log','CRON CMD alone','CMD indicates dispatch, not the health check result.'),
    ]],
    ['One-time work with at','Queue a harmless one-time job and verify its virtual queue entry.',[
      p('Create job',['route','Command','at queue','Scheduled time'],[
        n("echo '/home/alex/health.sh' | at 14:30 tomorrow",'warning: commands will be executed using /bin/sh\njob 1 at Thu Nov 26 14:30:00 2026'),
        n('atq','1\tThu Nov 26 14:30:00 2026 a alex'),
      ],'at submits a command for a future time. The daemon handles delivery. The job identifier lets you inspect or remove a pending job. The example never queues real work.','Verify the returned job identifier and intended schedule.','The fictional job 1 runs once tomorrow at 14:30.','Does atq show recurring cron entries?','No','Yes','It lists jobs waiting in the at queue.'),
      p('Cancel pending job',['state','Job 1','atrm 1','Queue empty'],[
        n('atrm 1',''),
        n('atq',''),
      ],'atrm removes a pending job by identifier. Inspect the queue first so you cancel the intended job. An already running command is not a pending queue entry.','Cancel only the confirmed pending job.','The simulation removes only its own fictional job 1.','Which identifies the intended queued job?','Job number 1','The current username alone','Multiple jobs can belong to the same user.'),
    ]],
    ['Systemd timers','Inspect the timer definition and the service responsible for the work.',[
      p('Timer and service',['tree','backup.timer','OnCalendar','backup.service'],[
        c('systemctl cat backup.timer','# /etc/systemd/system/backup.timer\n[Timer]\nOnCalendar=*-*-* 23:00:00\nPersistent=true\n[Install]\nWantedBy=timers.target'),
        c('systemctl cat backup.service','# /etc/systemd/system/backup.service\n[Service]\nType=oneshot\nUser=alex\nExecStart=/home/alex/backup.sh'),
      ],'A timer defines when another unit is activated. By default a same-named service is used unless Unit overrides it. The service defines the command and execution settings. User=alex avoids running the practice script as root.','Inspect both units before enabling a timer.','The daily timer activates the fictional backup.service.','Which unit contains the command to execute?','backup.service','backup.timer','The timer primarily defines the trigger.'),
      p('Verify next run',['route','Timer list','Service activated','Journal'],[
        c('systemctl list-timers --all','NEXT                 LEFT  UNIT          ACTIVATES\nWed 2026-11-25 23:00  9h    backup.timer  backup.service'),
        c('journalctl -u backup.service -n 2 --no-pager','Nov 24 23:00 web01 backup: dry-run only\nNov 24 23:00 web01 systemd[1]: Finished backup.service.'),
      ],'list-timers reports scheduling information including the next activation when available. A service journal records previous execution. Persistent calendar timers may catch up after downtime when activated.','Check the schedule and previous service outcome separately.','A recorded previous dry run does not prove an archive was created.','Which command verifies the timer’s next listed activation?','systemctl list-timers','journalctl alone','The journal records past events; it does not determine the next timer time.'),
    ]],
    ['Scheduling recap','Check a daily virtual backup schedule and distinguish a past dry run from next run.',[
      p('Recurring plan',['list','Minute|0','Hour|23','Days|Every day'],[
        n("echo '0 23 * * * /home/alex/backup.sh' | crontab -",''),
        n('crontab -l','0 23 * * * /home/alex/backup.sh'),
      ],'Use an absolute command path and define dependencies such as environment and permissions. The daemon may use a different environment from an interactive shell. Review timezone and output handling before handoff.','Make scheduled commands independent of interactive shell assumptions.','This simulated daily backup has an explicit absolute path.','Which path is safer for a predictable scheduled job?','Absolute script path','Assume the interactive current directory','A scheduler might run from another working directory.'),
      p('Verify last job',['route','Dispatch','Backup result','Handoff'],[
        c('journalctl -u cron -n 3 --no-pager','Nov 24 23:00 web01 CRON[401]: (alex) CMD (/home/alex/backup.sh)\nNov 24 23:00 web01 backup: dry-run only'),
      ],'Record the schedule and the previous virtual dry run separately. The newly installed table has not run yet. A backup is stronger evidence when restoration has also been tested. The scheduler itself cannot establish backup correctness.','Verify the output and restoration plan, not only dispatch.','The prior dry run created no archive; the next daily job remains scheduled.','What demonstrates a reliable backup more strongly?','A tested restore','Only a cron entry','A schedule says when the job should start, not whether data can be restored.'),
    ]],
  ],
};

const subtitles = {
  networking: 'Trace the campus bulletin network from interfaces to application health.',
  ssh: 'Learn safe remote administration in a disposable fictional SSH environment.',
  scripting: 'Build predictable Bash scripts with small, verifiable examples.',
  scheduling: 'Schedule and verify recurring, one-time and timer-triggered work.',
};
const minutes = { networking: 65, ssh: 55, scripting: 60, scheduling: 45 };

function transcript(commands) {
  return commands.flatMap(({ command, output }) => ['$ ' + command, ...output.split('\n').filter(Boolean)]);
}

export const PARTS = Object.fromEntries(Object.entries(topics).map(([id, steps]) => [
  id, course(subtitles[id], minutes[id], steps.map(([title, goal, parts], index) =>
    step(title, goal, parts.map((data, j) => part(
      id + '-' + (index+1) + '-' + (j+1), data.label, title + ' · ' + data.label,
      data.visual, transcript(data.commands), data.explanation, data.key,
      data.example, data.prompt, data.answer, data.other, data.feedback,
    )), parts.map(data => quiz(data.prompt, data.answer, data.other, data.key))),
  )),
]));

const fixtures = {
  endpoints: { '203.0.113.20': { address: '203.0.113.20', body: 'Campus bulletin' } },
  files: {
    '/home/alex/health.sh': ['#!/bin/bash\necho ready\n', 'alex', 'rwxr-xr-x'],
    '/home/alex/check.sh': ['#!/bin/bash\nif [ -f "$1" ]; then echo found; else echo missing; fi\n', 'alex'],
    '/home/alex/loop.sh': ['#!/bin/bash\nfor name in draft.txt report.txt; do\n  echo "$name"\ndone\n', 'alex'],
    '/home/alex/greet.sh': ['#!/bin/bash\ngreet() { echo "Hello, $1"; }\ngreet "$1"\n', 'alex'],
    '/home/alex/safe.sh': ['#!/bin/bash\nset -eu\nprintf "Would publish: %s\\n" "$1"\n', 'alex'],
    '/home/alex/report.txt': ['Campus report\n', 'alex'],
    '/home/alex/backup.sh': ['#!/bin/bash\necho "dry-run only"\n', 'alex', 'rwxr-xr-x'],
    '/home/alex/cron.health': ['*/15 * * * 1-5 /home/alex/health.sh >> /home/alex/health.log 2>&1\n', 'alex'],
    '/home/alex/health.log': ['ready\n','alex'],
  },
};

// Stateful models handle network, SSH, scripts and the bounded virtual scheduler.
function makeLab(id, number) {
  const item = topics[id][number-1];
  if (!item) throw new RangeError('No exercise for ' + id + ' step ' + number);
  const [, goal, parts] = item;
  const actions = parts.flatMap(data => data.commands);
  const model = id === 'scheduling' ? schedulingLabModel(number) : lessonModel(id, number);
  const shell = model ? null : createShell({ fixtures: structuredClone(fixtures) });
  let next = 0;

  function run(input) {
    const cmd = String(input ?? '').trim();
    if (cmd !== actions[next]?.command) {
      const planned = actions.some(entry => entry.command === cmd);
      // An exploratory read or benign script never advances the ordered goal.
      // Rerun the required print-only script if another command displaced its
      // exit-status evidence, without counting the script a second time.
      const replay = planned && model?.replay?.(cmd, actions[next]?.command);
      const exploratory = !planned ? model?.execute(cmd, true) : replay ? model.execute(cmd) : null;
      if (exploratory) return { ...exploratory, solved: false,
        hint: replay ? 'Required print-only script rerun; check its exit status next.' : 'Exploratory virtual result; lesson progress is unchanged.' };
      return { code: planned ? 1 : 127, err: planned ? (next===actions.length?'Exercise already completed.':'Complete the preceding check first; previously displayed results are not replayed.') : 'Command is outside this training exercise.',
        hint: next < actions.length ? 'Next check: ' + actions[next].command : 'All checks are complete. Reset for another attempt.', solved: false };
    }
    const action = actions[next];
    if (model?.ready && !model.ready(cmd)) {
      const result = model.execute(cmd);
      return { ...result, solved: false, hint: 'This status follows a different command. Rerun the required print-only script before checking its status.' };
    }
    const result = model ? model.execute(cmd) :
      action.native ? shell.run(cmd) :
        { code: action.code, ...(action.output.startsWith('! ') ? { err: action.output.slice(2) } : { out: action.output }) };
    if (!result) return { code: 127, err: 'This command has no virtual model.', solved: false };
    const reported = action.output.startsWith('! ') ? result.err ?? '' : result.out ?? '';
    const expected = action.output.startsWith('! ') ? action.output.slice(2) : action.output;
    if (result.code !== action.code || (model && reported.trim() !== expected.trim()))
      return { ...result, solved: false, hint: 'The virtual result did not match this exercise. Reset and try again.' };
    next++;
    return { ...result, solved: next === actions.length, hint: next < actions.length ? 'Check ' + next + ' of ' + actions.length + ' recorded.' : '' };
  }
  return {
    goal: goal + ' All commands operate in the virtual lab.' + (model?.exploration ? ' ' + model.exploration : ''),
    commands: actions.map(({ command }) => command),
    status: () => model ? [...model.badges(), next === actions.length ? 'Verified' : 'Checks ' + next + '/' + actions.length] :
      ['Simulation', 'Checks ' + next + '/' + actions.length, next === actions.length ? 'Verified' : 'In progress'],
    run,
  };
}

export const LABS = Object.fromEntries(Object.keys(topics).map(id => [id, number => makeLab(id, number)]));
