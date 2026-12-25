// Hand-built walkthroughs for Course 1 · Section 3: "IT vs OT Security".
// One plant, split into an IT zone (back left) and an OT zone (front right) by an IT/OT
// firewall, so every comparison happens on the same picture. Values are illustrative.

const edge = (from, to, label, style) => ({ from, to, route: 'straight', heads: 'end', ...(label ? { label } : {}), ...(style ? { style } : {}) });
const transfer = (path, label, kind = 'request', labelAt = 0.5) => ({ path, kind, dur: 4800, period: 6500, count: 1, label, labelAt });

export const nodes = {
  attacker: { kind: 'otAttacker', x: 0, y: 0, label: 'Attacker', sub: 'internet' },
  scanner: { kind: 'otServer', x: 0, y: 0, label: 'IT scanner', sub: 'active sweep' },
  laptop: { kind: 'client', x: 0, y: 0, label: 'Office PC' },
  itsrv: { kind: 'otServer', x: 0, y: 0, label: 'Email · ERP', sub: '' },
  vendor: { kind: 'otPerson', x: 0, y: 0, label: 'Vendor', sub: 'remote support' },
  fw: { kind: 'otFirewall', x: 0, y: 0, label: 'IT/OT firewall', sub: '' },
  hmi: { kind: 'client', x: 0, y: 0, label: 'Operator HMI' },
  ews: { kind: 'otEWS', x: 0, y: 0, label: 'Engineering WS', sub: '' },
  plc: { kind: 'otPLC', x: 0, y: 0, label: 'PLC', sub: 'control logic' },
  valve: { kind: 'otValve', x: 0, y: 0, label: 'Inlet valve', sub: 'OPEN 40%' },
  tank: { kind: 'otTank', x: 0, y: 0, label: 'Tank · 60%', sub: '' },
  sis: { kind: 'otPLC', x: 0, y: 0, label: 'Safety system', sub: 'independent trip' },
  otmon: { kind: 'otIDS', x: 0, y: 0, label: 'OT monitor', sub: 'passive sensor' },
};

// IT on the left, the IT/OT firewall in the middle, the plant (OT) on the right.
export const layout = {
  wide: {
    attacker: [-560, -400], scanner: [-560, -400], laptop: [-560, -130], itsrv: [-560, 140],
    fw: [-280, -130], vendor: [-280, 160],
    hmi: [0, -300], ews: [0, 40], plc: [270, -130], otmon: [270, -430],
    valve: [540, -300], tank: [760, -40], sis: [270, 230],
  },
  compact: {
    attacker: [-115, -1120], scanner: [-115, -1120], laptop: [115, -1120], itsrv: [115, -900], vendor: [-115, -900],
    fw: [0, -680],
    hmi: [-115, -460], ews: [115, -460], plc: [0, -240], otmon: [230, -240], valve: [-115, -20], tank: [115, -20], sis: [0, 200],
  },
};

const zoned = (list) => list.map((b) => ({ tankLevel: 60, ...b }));

const IT = ['laptop', 'itsrv'];
const OT = ['hmi', 'ews', 'plc', 'valve', 'tank'];
const otEdges = () => [edge('hmi', 'plc'), edge('ews', 'plc'), edge('plc', 'valve'), edge('valve', 'tank')];

export const beats = {
  // 1 · Different Missions
  0: zoned([
    {
      short: 'IT protects information', title: 'IT’s mission: protect information and the business',
      fx: [{ t: 'lock', node: 'itsrv', text: 'data' }],
      show: [...IT], edges: [edge('laptop', 'itsrv')], flows: [transfer(['laptop', 'itsrv'], 'email · invoices')],
      body: 'Business IT runs email, ERP, finance, HR and customer systems. Its security job is to keep business data confidential, correct and available to staff. The worst day in IT is usually a data breach or a business outage: painful, expensive and embarrassing — but no one is physically hurt.',
      callout: 'IT’s worst case: data stolen, systems down, money lost.',
      example: 'IT assets: laptops, email, ERP, file servers, cloud apps · measured in data and business hours',
      tag: 'IT mission',
    },
    {
      short: 'OT controls a process', title: 'OT’s mission: keep a physical process safe and running',
      fx: [{ t: 'gear', node: 'plc', text: 'process' }],
      show: OT, edges: otEdges(), flows: [transfer(['plc', 'valve'], 'OPEN 40%')],
      body: 'OT runs the plant itself: the PLC opens the valve, the tank fills, operators watch from the HMI and engineers change the logic from an engineering workstation. Its security job is to keep that process safe, available and correct. The worst day in OT can mean injuries, a chemical release, damaged equipment or a town without water.',
      callout: 'OT’s worst case is physical: people, environment, equipment, production.',
      example: 'OT assets: PLCs, HMIs, engineering workstations, field devices, safety systems',
      tag: 'OT mission',
    },
    {
      short: 'Same tech, different job', title: 'Same technology, very different consequences',
      fx: [{ t: 'lock', node: 'itsrv' }, { t: 'gear', node: 'plc' }],
      show: [...IT, 'fw', ...OT], edges: [edge('laptop', 'itsrv'), edge('itsrv', 'fw'), edge('fw', 'hmi'), ...otEdges()],
      flows: [transfer(['plc', 'hmi', 'fw', 'itsrv'], 'production totals', 'response')],
      body: 'Both sides may run Windows, Ethernet and TCP/IP, and they exchange data through the IT/OT firewall. That is why IT security knowledge transfers to OT — and also why copying IT habits blindly is dangerous. Every OT security decision starts with one question: what could physically happen?',
      callout: 'Similar computers, different job: judge OT risk by physical consequence.',
      example: 'Ask for every OT asset: if this fails or is misused, what happens to people, the process and the plant?',
      tag: 'IT vs OT', labels: { itsrv: 'ERP · production data' },
    },
  ]),
  // 2 · CIA vs AIC
  1: zoned([
    {
      short: 'IT: CIA', title: 'IT usually ranks confidentiality first',
      fx: [{ t: 'lock', node: 'itsrv', text: 'confidential' }],
      show: [...IT], edges: [edge('laptop', 'itsrv', 'encrypted')], flows: [transfer(['laptop', 'itsrv'], 'customer records')],
      body: 'Security is often described with three goals: Confidentiality, Integrity and Availability (CIA). In most IT systems the biggest concern is confidentiality — stopping customer records, finances or secrets from leaking. Encryption, access control and data-loss prevention are typical first controls.',
      callout: 'In IT, a leak is often the worst outcome.',
      example: 'IT priority (typical): Confidentiality → Integrity → Availability',
      tag: 'CIA', labels: { itsrv: 'Customer data' },
    },
    {
      short: 'OT: AIC', title: 'OT ranks availability and integrity first',
      fx: [{ t: 'pulse', node: 'plc', text: 'available' }],
      show: OT, edges: otEdges(), flows: [transfer(['plc', 'hmi'], 'level 60% · 1 s', 'response', 0.5)],
      reveal: [{ after: 3200, flows: [transfer(['plc', 'valve'], 'OPEN 40%')] }],
      body: 'In OT the order flips. The control system must keep running (availability) and every reading and command must be correct (integrity). A tank level being seen by an outsider is rarely the main harm; a level that is wrong, late or missing can be. Most OT teams describe it as safety first, then availability, integrity and confidentiality.',
      callout: 'OT priority: Safety → Availability → Integrity → Confidentiality.',
      example: 'Some data is still confidential in OT — recipes, PLC programs and network diagrams help attackers.',
      tag: 'AIC',
    },
    {
      short: 'Integrity matters', title: 'An integrity failure can hide a real problem',
      fx: [{ t: 'deny', node: 'hmi', text: 'shows 50%' }, { t: 'alarm', node: 'tank', at: 1500, text: 'really 90%' }],
      show: OT, edges: [edge('hmi', 'plc', 'false value', 'hot'), edge('ews', 'plc'), edge('plc', 'valve'), edge('valve', 'tank')],
      flows: [transfer(['plc', 'hmi'], '50% (false)', 'fail', 0.5)],
      body: 'Imagine the HMI shows 50% while the real tank is at 90%. Nothing was stolen, nothing is offline — but the operator now trusts a lie and will not react in time. Manipulated values were central to Stuxnet, where operators saw normal readings while equipment was being damaged.',
      callout: 'Wrong data can be more dangerous than missing data.',
      example: 'Integrity controls: signed logic, change detection, cross-checking independent sensors',
      tag: 'Integrity', tankLevel: 90, labels: { tank: 'Tank · 90% (real)', hmi: 'HMI shows 50%' },
    },
  ]),
  // 3 · Safety First
  2: zoned([
    {
      short: 'Safety outranks all', title: 'People and the environment come before everything',
      fx: [{ t: 'check', node: 'sis', text: 'safe state' }],
      show: ['plc', 'valve', 'tank', 'sis'], edges: [edge('plc', 'valve'), edge('valve', 'tank'), edge('sis', 'valve', 'trip')],
      flows: [transfer(['sis', 'valve'], 'stand by', 'response')],
      body: 'In a plant, health, safety and environment (HSE) rules outrank production and security. A safety instrumented system watches for dangerous conditions and forces the process to a safe state on its own. Security exists to protect that safety — a security control must never weaken or disable a safety function.',
      callout: 'Security serves safety, never the other way round.',
      example: 'Plant order of priorities: people → environment → equipment → production → data',
      tag: 'Safety first', tankLevel: 60,
    },
    {
      short: 'Attacks on safety', title: 'Attackers have targeted safety systems',
      fx: [{ t: 'bug', from: 'laptop', to: 'ews' }, { t: 'alarm', node: 'sis', at: 3500, text: 'targeted' }],
      show: ['attacker', 'laptop', 'fw', 'ews', 'sis'], edges: [{ ...edge('attacker', 'laptop', 'phishing', 'hot'), labelAt: 0.62 }, edge('laptop', 'fw', '', 'hot'), edge('fw', 'ews', '', 'hot'), edge('ews', 'sis', '', 'hot')],
      flows: [{ ...transfer(['attacker', 'laptop', 'fw', 'ews', 'sis'], 'intrusion', 'fail', 0.5), labelSeg: 2 }],
      body: 'In 2017 the TRITON (TRISIS) malware was found in a petrochemical plant’s safety controllers. The attackers had worked their way in from the IT network to an engineering workstation and tried to reprogram the safety system. A fault tripped the plant safely and exposed them. It showed that safety systems are real targets.',
      callout: 'Keep safety systems separate, monitored and tightly controlled.',
      example: 'Controls: dedicated SIS network, key-switch in RUN, no casual engineering access, alert on any SIS change',
      tag: 'Safety under attack', states: { sis: 'hot' },
    },
    {
      short: 'Respond safely', title: 'Security responses must be safe too',
      fx: [{ t: 'people', node: 'hmi', count: 2, text: 'ops + security' }],
      show: ['laptop', 'fw', 'hmi', 'plc', 'valve', 'tank'], edges: [edge('laptop', 'fw', 'isolate?'), edge('fw', 'hmi'), edge('hmi', 'plc'), edge('plc', 'valve'), edge('valve', 'tank')],
      flows: [transfer(['laptop', 'fw', 'hmi'], 'disconnect HMI?', 'fail')],
      body: 'An IT analyst who sees malware usually isolates the machine at once. Unplugging an operator HMI during production can blind the people running a hazardous process. In OT, response decisions are made together with operations: first make the process safe, then contain.',
      callout: 'Make the process safe first, then contain — together with operations.',
      example: 'Before isolating an OT host: Who is using it? Can operators run locally or manually? What happens if it goes dark?',
      tag: 'Safe response', labels: { laptop: 'IT analyst' },
    },
  ]),
  // 4 · Asset Lifetimes
  3: zoned([
    {
      short: 'IT: 3–5 years', title: 'IT hardware is replaced every few years',
      fx: [{ t: 'clock', node: 'itsrv', text: '3–5 yrs' }],
      show: [...IT], edges: [edge('laptop', 'itsrv')], flows: [transfer(['laptop', 'itsrv'], 'refresh cycle')],
      body: 'Office laptops and servers are typically refreshed every three to five years, and their operating systems are kept current. When a product reaches end of support, IT plans a migration and moves on.',
      callout: 'IT lifecycles are short and predictable.',
      example: 'Laptop bought 2024 → replaced 2028 · OS upgraded during its life',
      tag: 'IT lifecycle', subs: { laptop: 'bought 2024 → replace 2028', itsrv: 'refresh 2028' },
    },
    {
      short: 'OT: 15–30 years', title: 'OT systems run for decades',
      fx: [{ t: 'counter', node: 'plc', value: 20, tone: 'amber', text: 'years running', info: 'Installed 2006 and still controlling the process' }],
      show: OT, edges: otEdges(), flows: [transfer(['plc', 'valve'], 'still running')],
      body: 'A PLC, DCS or safety system is often expected to run for 15 to 30 years. Replacing it can mean re-engineering, re-testing and stopping production. It is normal to find controllers from the early 2000s next to an HMI that still runs an old Windows version.',
      callout: 'In OT, “old” is normal — security must work with it.',
      example: 'PLC installed 2006 · HMI on Windows 7 · plant expected to run until 2035',
      tag: 'OT lifecycle', subs: { plc: 'installed 2006', hmi: 'Windows 7', ews: 'Windows 7', valve: 'installed 1998' },
    },
    {
      short: 'What that means', title: 'Old systems were built before today’s threats',
      fx: [{ t: 'unlock', node: 'hmi', text: 'old OS' }],
      show: ['fw', ...OT], edges: [edge('fw', 'hmi', 'only what’s needed'), ...otEdges()],
      flows: [transfer(['fw', 'hmi'], 'allowed traffic only')],
      body: 'Devices designed twenty years ago often have no authentication, no encryption and little logging. You cannot add those features to a controller that does not support them, so you protect it from outside: strict segmentation, tight firewall rules, monitoring and controlled access.',
      callout: 'When you can’t fix the device, protect the network around it.',
      example: 'Compensating controls: segmentation · allowlist firewall rules · passive monitoring · locked-down access',
      tag: 'Compensating controls',
    },
  ]),
  // 5 · Patching and Change Windows
  4: zoned([
    {
      short: 'IT: patch monthly', title: 'IT patches quickly and often',
      fx: [{ t: 'check', node: 'laptop', text: 'patched' }],
      show: [...IT], edges: [edge('itsrv', 'laptop', 'patch')], flows: [transfer(['itsrv', 'laptop'], 'monthly updates')],
      reveal: [{ after: 3600, labels: { laptop: 'Office PC · rebooted' } }],
      body: 'IT pushes security updates every month — often automatically — and restarts machines overnight. A short reboot is an inconvenience at worst.',
      callout: 'In IT, patching fast is the default.',
      example: 'Patch released → tested on a pilot group → deployed to all laptops within days',
      tag: 'IT patching', labels: { itsrv: 'Patch server' },
    },
    {
      short: 'OT: wait for outage', title: 'OT patches are tested, approved and scheduled',
      fx: [{ t: 'clock', node: 'hmi', text: 'next shutdown' }],
      show: ['ews', 'hmi', 'plc', 'valve', 'tank'], edges: [edge('ews', 'hmi', 'patch'), edge('hmi', 'plc'), edge('plc', 'valve'), edge('valve', 'tank')],
      flows: [transfer(['ews', 'hmi'], 'next shutdown', 'slow')],
      body: 'An HMI patch can break the vendor’s software or force a reboot while operators need the screen. OT patches are checked against the vendor’s approved list, tested on a spare system, approved through management of change, and installed during a planned outage — sometimes only once or twice a year.',
      callout: 'Test, approve, schedule: patches wait for a safe window.',
      example: 'Vendor approves patch → tested on spare HMI → change approved → installed in the planned shutdown',
      tag: 'OT patching', subs: { hmi: 'patch pending' },
    },
    {
      short: 'Meanwhile', title: 'Until the patch, reduce exposure',
      fx: [{ t: 'bug', from: 'attacker', to: 'laptop' }, { t: 'block', node: 'fw', at: 2500, text: 'DENY' }],
      show: ['attacker', 'laptop', 'fw', 'hmi', 'plc'], edges: [edge('attacker', 'laptop', '', 'hot'), edge('laptop', 'fw', '', 'hot'), edge('fw', 'hmi'), edge('hmi', 'plc')],
      flows: [{ ...transfer(['attacker', 'laptop', 'fw'], 'exploit', 'fail', 0.62), labelSeg: 0 }],
      reveal: [{ after: 4200, subs: { fw: 'DENY · logged' }, states: { fw: 'ok' } }],
      body: 'While a vulnerable system waits for its patch window, you shrink the paths to it: block the vulnerable service at the firewall, remove unneeded access, and watch for exploitation attempts. This is how most OT vulnerabilities are actually managed.',
      callout: 'Patch when it is safe; until then, block, restrict and monitor.',
      example: 'Vulnerable HMI service → firewall rule denies it from IT → alert on any attempt',
      tag: 'Risk reduction', states: { fw: 'ok' },
    },
  ]),
  // 6 · Real-Time and Determinism
  5: zoned([
    {
      short: 'Timing matters', title: 'Control traffic runs on a strict rhythm',
      fx: [{ t: 'pulse', node: 'plc', text: 'every scan' }],
      show: OT, edges: otEdges(), flows: [transfer(['hmi', 'plc'], 'poll · 1 s'), { ...transfer(['plc', 'valve'], 'every scan', 'request', 0.45), dur: 2400, period: 2600 }],
      body: 'A PLC reads inputs, runs its logic and writes outputs every scan — often every 10 to 100 milliseconds. Field networks and HMI polls are designed so that messages arrive on time, every time. That predictability is called determinism.',
      callout: 'In control networks, late is as bad as lost.',
      example: 'PLC scan 20 ms · I/O update 10 ms · HMI poll 1 s (illustrative)',
      tag: 'Determinism',
    },
    {
      short: 'Delay breaks control', title: 'Network delay can stop a process',
      fx: [{ t: 'clock', node: 'hmi', tone: 'red', text: 'late' }, { t: 'deny', node: 'plc', at: 2500, text: 'timeout' }],
      show: ['laptop', 'fw', 'hmi', 'plc', 'valve'], edges: [edge('laptop', 'fw', 'big backup', 'hot'), edge('fw', 'hmi', '', 'hot'), edge('hmi', 'plc'), edge('plc', 'valve')],
      flows: [transfer(['laptop', 'fw', 'hmi'], 'bulk transfer', 'slow'), transfer(['hmi', 'plc'], 'poll timed out', 'fail')],
      body: 'If a large file transfer or a broadcast storm floods the control network, time-critical messages arrive late. Remote I/O faults, HMIs freeze and some controllers drive outputs to their safe state. A network glitch that IT would barely notice can trip a production line.',
      callout: 'Keep bulk IT traffic off control networks.',
      example: 'Backup job crosses into OT → HMI poll times out → line stops on communication fault',
      tag: 'Latency', states: { hmi: 'hot' }, subs: { hmi: 'comms fault' },
    },
    {
      short: 'Security without delay', title: 'Security controls must not add risk to timing',
      fx: [{ t: 'eye', node: 'otmon', text: 'passive' }],
      show: ['fw', ...OT, 'otmon'], edges: [edge('fw', 'hmi'), ...otEdges(), edge('plc', 'otmon', 'mirror port')],
      flows: [transfer(['plc', 'otmon'], 'copy of traffic', 'response')],
      body: 'Inline tools that inspect or encrypt traffic must be sized and tested so they never slow control messages. For visibility, OT teams prefer passive monitoring: a copy of the traffic from a switch port, analysed out of band, so nothing sits in the control path.',
      callout: 'Watch passively; never put fragile inspection in the control path.',
      example: 'SPAN / mirror port → OT monitoring sensor · no packets added to the PLC network',
      tag: 'Passive monitoring',
    },
  ]),
  // 7 · Legacy and Unsupported Systems
  6: zoned([
    {
      short: 'Old operating systems', title: 'Unsupported Windows is still common',
      fx: [{ t: 'unlock', node: 'ews', text: 'Windows 7' }],
      show: OT, edges: otEdges(), flows: [transfer(['hmi', 'plc'], 'still in production', 'response', 0.52)],
      body: 'HMI and engineering software is certified by the vendor on a specific operating system. Upgrading Windows may mean buying a new software version, re-engineering screens and re-testing the plant — so many sites still run versions that no longer receive security updates.',
      callout: 'Unsupported does not mean easy to replace.',
      example: 'Common finds: Windows XP / 7 HMIs, old SQL servers, outdated Java on engineering tools',
      tag: 'Legacy OS', subs: { hmi: 'Windows XP', ews: 'Windows 7' },
    },
    {
      short: 'Insecure by design', title: 'Many industrial protocols trust anyone',
      fx: [{ t: 'unlock', node: 'plc', text: 'no auth' }],
      show: ['laptop', 'fw', 'ews', 'plc', 'valve'], edges: [edge('ews', 'plc', 'write'), edge('plc', 'valve'), edge('laptop', 'fw', '', 'hot'), edge('fw', 'plc', 'same command', 'hot')],
      flows: [transfer(['ews', 'plc'], 'write coil 1'), transfer(['laptop', 'fw', 'plc'], 'write coil 1', 'fail', 0.5)],
      body: 'Older protocols such as Modbus were designed for closed networks: there is no login and no check of who sent a command. If a rogue machine can reach the PLC, its command looks exactly like the engineer’s. The PLC has no way to tell them apart.',
      callout: 'If it can reach the controller, it can usually command it.',
      example: 'Modbus/TCP port 502: no authentication, no encryption — still widely used',
      tag: 'Insecure protocols', labels: { laptop: 'Rogue device' },
    },
    {
      short: 'Protect what you can’t fix', title: 'Wrap legacy systems in layers',
      fx: [{ t: 'block', node: 'fw', text: 'shield it' }],
      show: ['fw', 'hmi', 'ews', 'plc'], edges: [edge('fw', 'hmi', 'allowlist'), edge('fw', 'ews', 'allowlist'), edge('hmi', 'plc'), edge('ews', 'plc')],
      flows: [transfer(['fw', 'ews'], 'approved only')],
      body: 'For legacy hosts: put them in their own zone, allow only the exact connections they need, use application allowlisting, disable USB and unused services, back them up, and monitor them closely. These measures lower risk without touching the vendor’s software.',
      callout: 'Isolate, allowlist, harden, back up, monitor.',
      example: 'Legacy HMI zone · firewall allowlist · app allowlisting · USB blocked · offline backups',
      tag: 'Legacy protection', states: { fw: 'ok' },
    },
  ]),
  // 8 · Vendor Ownership and Warranties
  7: zoned([
    {
      short: 'Vendor-certified', title: 'The vendor defines what is supported',
      fx: [{ t: 'doc', node: 'hmi', text: 'certified' }],
      show: ['vendor', 'fw', 'hmi', 'ews', 'plc'], edges: [edge('vendor', 'fw'), { ...edge('fw', 'hmi', 'supported'), labelAt: 0.5 }, edge('hmi', 'plc'), edge('ews', 'plc')],
      flows: [transfer(['vendor', 'fw', 'hmi'], 'approved patch list', 'response')],
      body: 'Control system vendors test their software with specific patches, antivirus products and settings. Installing something they have not approved can break the system — and may void support or warranty. OT security work therefore starts by checking the vendor’s guidance.',
      callout: 'Check the vendor’s approved list before changing anything.',
      example: 'Vendor security guide · approved antivirus · qualified Windows patches · supported firewall ports',
      tag: 'Vendor support',
    },
    {
      short: 'Remote vendor access', title: 'Vendor remote access is a common way in',
      fx: [{ t: 'key', from: 'vendor', to: 'ews' }, { t: 'block', node: 'fw', at: 2500 }],
      show: ['vendor', 'attacker', 'fw', 'ews', 'plc'], edges: [edge('vendor', 'fw', 'remote session'), edge('attacker', 'fw', 'stolen login', 'hot'), edge('fw', 'ews'), edge('ews', 'plc')],
      flows: [transfer(['vendor', 'fw', 'ews'], 'support session'), transfer(['attacker', 'fw'], 'reused password', 'fail')],
      body: 'Vendors often need remote access for support. A permanent, always-on connection with a shared password is a favourite path for attackers. Good practice: access through a secure jump host, multi-factor authentication, sessions enabled only when needed, approved by the site and recorded.',
      callout: 'Vendor access: on request, MFA, through a jump host, recorded.',
      example: 'Vendor requests session → site approves → MFA → jump host → session recorded → access closed',
      tag: 'Third-party access',
    },
  ]),
  // 9 · People and Culture
  8: zoned([
    {
      short: 'Different teams', title: 'Three teams, three priorities',
      fx: [{ t: 'people', node: 'laptop', count: 2, text: 'IT' }, { t: 'people', node: 'ews', count: 2, text: 'OT' }],
      show: ['laptop', 'hmi', 'ews'], edges: [], flows: [],
      body: 'IT focuses on security and standard processes. Operators focus on running the plant safely and hitting production. Control engineers focus on reliable logic and equipment. Each team is right about its own priority — friction appears when one team changes something the others depend on.',
      callout: 'Most OT security problems are also people problems.',
      example: 'IT team · operations · control/automation engineering · plus HSE and vendors',
      tag: 'Teams', labels: { laptop: 'IT team', hmi: 'Operators', ews: 'Control engineers' }, subs: { laptop: 'security · standards', hmi: 'safety · production', ews: 'reliability · logic' },
    },
    {
      short: 'One team', title: 'Working as one team',
      fx: [{ t: 'people', node: 'fw', count: 3, text: 'one team' }],
      show: ['laptop', 'fw', 'hmi', 'ews', 'plc'], edges: [edge('laptop', 'fw'), edge('fw', 'hmi'), edge('fw', 'ews'), edge('hmi', 'plc'), edge('ews', 'plc')],
      flows: [transfer(['laptop', 'fw', 'ews'], 'joint change plan'), transfer(['ews', 'plc'], 'approved change')],
      body: 'Effective OT security has shared ownership: a joint change board, an incident plan that operations helped write, regular walk-downs of the plant and training in both directions. A security person who understands the process earns the trust that makes controls stick.',
      callout: 'Build trust: learn the process, involve operations, agree changes together.',
      example: 'Practices: joint MOC board · OT incident playbooks · plant walk-downs · cross-training',
      tag: 'Collaboration', labels: { laptop: 'IT security', hmi: 'Operators', ews: 'Control engineers' },
    },
  ]),
  // 10 · Why IT Tools Can Break OT
  9: zoned([
    {
      short: 'Active scans', title: 'An aggressive scan can crash a controller',
      fx: [{ t: 'radar', node: 'scanner', tone: 'red', text: 'scanning' }, { t: 'deny', node: 'plc', at: 3500, text: 'controller faulted', info: 'The PLC network stack is overwhelmed and the CPU stops; outputs go to their fail-safe state' }],
      show: ['scanner', 'fw', 'hmi', 'plc', 'valve'], edges: [edge('scanner', 'fw', 'full port sweep', 'hot'), edge('fw', 'plc', '', 'hot'), edge('hmi', 'plc'), edge('plc', 'valve')],
      flows: [transfer(['scanner', 'fw', 'plc'], 'thousands of probes', 'fail', 0.5)],
      reveal: [{ after: 4600, states: { plc: 'down' }, subs: { plc: 'FAULT · stopped' }, valveState: 'FAIL-SAFE CLOSED' }],
      body: 'Many controllers have small network stacks. A full-speed port scan or vulnerability scan that is routine in IT has been known to freeze PLCs and other embedded devices, stopping the process. Never point IT scanning tools at a live control network without OT approval and testing.',
      callout: 'Active scanning in OT needs approval, testing and a safe window.',
      example: 'Safer: passive discovery, vendor-approved tools, scan a spare device first, low-rate queries only',
      tag: 'Scanning risk',
    },
    {
      short: 'Agents and reboots', title: 'Agents and automatic reboots disrupt operators',
      fx: [{ t: 'clock', node: 'hmi', tone: 'red', text: 'reboot' }],
      show: ['itsrv', 'fw', 'hmi', 'plc'], edges: [edge('itsrv', 'fw', 'auto-update'), edge('fw', 'hmi', '', 'hot'), edge('hmi', 'plc')],
      flows: [transfer(['itsrv', 'fw', 'hmi'], 'install + reboot', 'fail')],
      reveal: [{ after: 4400, states: { hmi: 'down' }, subs: { hmi: 'rebooting · no view' } }],
      body: 'IT endpoint agents, heavy antivirus scans and forced reboots can freeze an HMI or restart it in the middle of a shift. Operators then lose their view of the process. OT hosts need their own policies: no automatic reboots, vendor-approved security software and updates only in agreed windows.',
      callout: 'No surprise reboots on OT hosts.',
      example: 'OT policy: updates staged manually · reboots scheduled with operations · antivirus excluded from control files',
      tag: 'Agents & reboots', labels: { itsrv: 'IT patch server' },
    },
    {
      short: 'The OT way', title: 'Use OT-safe tools and methods',
      fx: [{ t: 'eye', node: 'otmon', text: 'listen only' }],
      show: ['fw', 'hmi', 'ews', 'plc', 'otmon'], edges: [edge('fw', 'hmi'), edge('hmi', 'plc'), edge('ews', 'plc'), edge('plc', 'otmon', 'mirror copy')],
      flows: [transfer(['plc', 'otmon'], 'passive · read-only', 'response')],
      body: 'OT security uses tools designed for control networks: passive monitoring that only listens, asset discovery that reads what devices already broadcast, and careful queries agreed with engineers. The goal is visibility without ever touching the process.',
      callout: 'Listen first; touch the process only with permission.',
      example: 'OT monitoring platforms · passive asset inventory · protocol-aware anomaly detection',
      tag: 'OT-safe tools',
    },
  ]),
  // 11 · Recap: Same Incident, Different Response
  10: zoned([
    {
      short: 'Malware on an office PC', title: 'Malware on an office PC: isolate fast',
      fx: [{ t: 'bug', from: 'laptop', to: 'itsrv' }, { t: 'block', node: 'laptop', at: 3400, text: 'isolated · reimage', info: 'IT cuts the PC off the network at once, then rebuilds it' }],
      show: ['laptop', 'itsrv', 'fw'], edges: [edge('laptop', 'itsrv', 'cut off', 'hot'), edge('laptop', 'fw', 'blocked')],
      flows: [transfer(['laptop', 'itsrv'], 'malware spreading', 'fail')],
      body: 'An infected office PC: the IT team isolates it from the network, collects evidence, reimages it and restores the user’s files. The user loses a few hours of work. Speed is the priority.',
      callout: 'IT: contain immediately, rebuild, restore.',
      example: 'Detect → isolate → collect evidence → reimage → restore → lessons learned',
      tag: 'IT response', states: { laptop: 'hot' },
    },
    {
      short: 'Malware on an HMI', title: 'Malware on an HMI: make the process safe first',
      fx: [{ t: 'pulse', node: 'plc', text: 'keep running' }],
      show: ['fw', 'hmi', 'ews', 'plc', 'valve', 'tank'], edges: [edge('fw', 'hmi', 'tighten'), edge('hmi', 'plc', '', 'hot'), edge('ews', 'plc'), edge('plc', 'valve'), edge('valve', 'tank')],
      flows: [transfer(['plc', 'valve'], 'manual control', 'request', 0.5)],
      body: 'The same malware on an HMI: operations confirms the process is safe and switches to a backup HMI, local panels or manual control. Only then is the HMI isolated. Evidence is preserved, and the system is restored from a known-good backup with the vendor — all coordinated with the plant.',
      callout: 'OT: safety first, keep control, then contain and recover with operations.',
      example: 'Make safe → keep control (backup HMI / local) → isolate → evidence → restore from known-good → verify process',
      tag: 'OT response', states: { hmi: 'hot' }, subs: { hmi: 'infected · isolate after handover' },
    },
    {
      short: 'IT vs OT summary', title: 'Recap: what changes when you move from IT to OT',
      fx: [{ t: 'lock', node: 'itsrv' }, { t: 'pulse', node: 'plc' }],
      show: [...IT, 'fw', ...OT, 'sis'], edges: [edge('laptop', 'itsrv'), edge('itsrv', 'fw'), edge('fw', 'hmi'), ...otEdges(), edge('sis', 'valve')],
      flows: [transfer(['plc', 'hmi', 'fw', 'itsrv'], 'data out, never control in', 'response', 0.5)],
      body: 'The threats are often the same; the priorities and consequences are not. OT puts safety and availability first, keeps systems for decades, patches in planned windows, depends on vendors and real-time networks, and needs IT tools used with care. Respect the process, and your controls will be trusted.',
      callout: 'Same threats, different priorities: think safety, availability and physical consequence.',
      example: 'IT: CIA · 3–5 yrs · patch monthly · isolate fast   |   OT: Safety+AIC · 15–30 yrs · patch in outages · make safe first',
      tag: 'Recap',
    },
  ]),
};
