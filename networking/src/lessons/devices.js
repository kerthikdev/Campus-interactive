import { SECTIONS } from '../sections.js';

// Network Devices. Each topic is split into parts, and every part has its own explanation and
// its own animation (`scene`, see ../scenes/devices.js). Topics 6.1 to 6.15 end with practice
// questions, and 6.16 has "Build it" (see mountDevicePractice in ../device-view.js).
// cast: { id: [device, label, x, y, size, { tip }] } places the devices for that part.
const [id, title, subtitle, group, layer, , topics] = SECTIONS.find(([key]) => key === 'devices');

const part = (label, heading, scene, cast, body, key, example) => ({ label, title: heading, scene, cast, body, key, example });

// ---------------------------------------------------------------- how the devices decide (used by the practice answers)
/** Ports a hub or switch sends to. destination = the learned port, or null when it is unknown or a broadcast. */
export const egress = (ingress, destination, ports = [1, 2, 3, 4]) =>
  ports.filter((port) => port !== ingress && (destination === null || port === destination));
export const routes = [
  ['192.168.10.128/26', 'Sales', 128, 191],
  ['192.168.10.192/27', 'HR', 192, 223],
  ['192.168.10.224/28', 'Servers', 224, 239],
];
export const routeTo = (lastOctet) => routes.find(([, , first, last]) => lastOctet >= first && lastOctet <= last)?.[1] ?? 'WAN';
export const rules = [
  { action: 'Allow', destination: '192.168.10.230', port: 443 },
  { action: 'Allow', destination: '192.168.10.231', port: 25 },
  { action: 'Deny', destination: 'Any', port: null },
];
export const matchRule = (destination, port) => rules.findIndex((rule) =>
  (rule.destination === 'Any' || rule.destination === destination) && (rule.port === null || rule.port === port));

const quiz = (prompt, options, answer, why) => ({ prompt, options, answer, why });
const PORTS = ['Port 3', 'Ports 2, 3 and 4', 'Port 1 only'];
const portLabel = (ports) => (ports.length === 1 ? `Port ${ports[0]}` : `Ports ${ports.slice(0, -1).join(', ')} and ${ports.at(-1)}`);
const PRACTICE = {
  1: [quiz('Which address belongs to the network card?', ['MAC address', 'IP address', 'Port number'], 'MAC address', 'The maker writes a MAC address into every card.'),
    quiz('The link light is off. What do you check first?', ['The cable', 'The DNS server', 'The website'], 'The cable', 'No light means no physical link, so start at layer 1.')],
  2: [quiz('Longest copper Ethernet cable without help?', ['100 m', '500 m', '2 km'], '100 m', 'Most copper Ethernet standards allow 100 metres.'),
    quiz('Two buildings are 800 m apart. What do you use?', ['Fibre', 'One long copper cable', 'A hub'], 'Fibre', 'Single-mode fibre reaches kilometres, and copper only 100 m.')],
  3: [quiz('A frame enters a hub on port 1. Where does it go?', PORTS, portLabel(egress(1, null)), 'A hub copies the signal to every other port.'),
    quiz('Why did switches replace hubs?', ['No collisions, better privacy', 'They need no power', 'They give out IP addresses'], 'No collisions, better privacy', 'A switch gives each port its own link and sends a frame only where it must go.')],
  4: [quiz('PC-1 and PC-2 are both on side A. What does the bridge do?', ['Keeps the frame on side A', 'Sends it to side B', 'Changes the IP address'], 'Keeps the frame on side A', 'The bridge knows both are on the same side.'),
    quiz('Which address does a bridge learn from?', ['Source MAC', 'Destination MAC', 'Destination IP'], 'Source MAC', 'The source tells where the sender is.')],
  5: [quiz('The address is not in the MAC table. Where does the frame go?', PORTS, portLabel(egress(1, null)), 'An unknown address is sent to all other ports in the same VLAN.'),
    quiz('The address was learned on port 3. Where does it go?', PORTS, portLabel(egress(1, 3)), 'A known address uses only its own port.'),
    quiz('A broadcast enters port 1. Where does it go?', PORTS, portLabel(egress(1, null)), 'A broadcast goes to every other port in the same VLAN.')],
  6: [230, 195, 135].map((n) => quiz(`Which exit for 192.168.10.${n}?`, routes.map((r) => r[1]), routeTo(n), `It is inside ${routes.find((r) => r[1] === routeTo(n))[0]}.`)),
  7: [quiz('Best choice for fast traffic between VLANs in one office?', ['Layer 3 switch', 'Modem', 'Hub'], 'Layer 3 switch', 'It routes between VLANs in hardware.'),
    quiz('What is an SVI?', ['A router address for a VLAN', 'A type of cable', 'A Wi-Fi name'], 'A router address for a VLAN', 'Devices in the VLAN use it as their gateway.')],
  8: [quiz('Which box ends a fibre line at home?', ['ONT', 'DSL modem', 'Hub'], 'ONT', 'The optical network terminal changes light into an Ethernet signal.'),
    quiz('The signal light on the modem is red. Who can fix it?', ['The provider', 'The web team', 'The DNS admin'], 'The provider', 'The fault is on the line outside.')],
  9: [quiz('What is the name of a Wi-Fi network called?', ['SSID', 'SVI', 'MAC table'], 'SSID', 'The SSID is the name you see in the list.'),
    quiz('Three access points are close together on 2.4 GHz. Which channels?', ['1, 6 and 11', '1, 2 and 3', 'All on 6'], '1, 6 and 11', 'These three do not overlap.')],
  10: [quiz('Who decides when a phone moves to another access point?', ['The phone', 'The router', 'The DNS server'], 'The phone', 'The phone decides. The controller only helps.'),
    quiz('What is the main reason to use a controller?', ['One place to manage all access points', 'Faster internet', 'Longer cables'], 'One place to manage all access points', 'Channels, power and passwords are set once.')],
  11: [[443, '192.168.10.230', 'web'], [23, '192.168.10.230', 'web'], [443, '192.168.10.231', 'mail']].map(([port, host, name]) => {
    const n = matchRule(host, port);
    return quiz(`Port ${port} to the ${name} server?`, ['Allow', 'Deny'], rules[n].action, `Rule ${n + 1} is the first one that matches.`);
  }),
  12: [quiz('Server 2 fails its health check. What happens?', ['New requests skip it', 'All servers stop', 'Users must wait for it'], 'New requests skip it', 'The balancer sends work only to healthy servers.'),
    quiz('/images and /api must go to different servers. Which layer?', ['Layer 7', 'Layer 4', 'Layer 2'], 'Layer 7', 'Only layer 7 can read the address of the page.')],
  13: [quiz('Which proxy stands in front of web servers?', ['Reverse proxy', 'Forward proxy', 'No proxy'], 'Reverse proxy', 'It receives visitors and passes requests to the servers.'),
    quiz('A company wants to filter the sites its staff visit. Which one?', ['Forward proxy', 'Reverse proxy', 'Hub'], 'Forward proxy', 'It goes out to the internet for the users.')],
  14: [quiz('Which one can stop an attack by itself?', ['IPS', 'IDS'], 'IPS', 'An IPS stands in the path. An IDS sees only a copy.'),
    quiz('An IPS blocks a normal customer. What is this called?', ['False positive', 'Health check', 'Collision'], 'False positive', 'It was an alarm without an attack, so the rule needs tuning.')],
  15: [quiz('“Gateway: 192.168.1.1” in your settings means…', ['The router', 'An IoT translator', 'An API service'], 'The router', 'It is the default gateway, the way out of your network.'),
    quiz('Zigbee sensors must send data to a web service. What do you need?', ['IoT gateway', 'Hub', 'Repeater'], 'IoT gateway', 'It translates between Zigbee and IP.')],
};

/** "Build it" on the last page: [network, job, device]. */
export const buildSlots = [
  ['Home', 'Connect to the provider line', 'Modem'], ['Home', 'Connect home devices and give Wi-Fi', 'Home router'],
  ['Office', 'Allow or block traffic from outside', 'Firewall'], ['Office', 'Route between VLANs', 'Layer 3 switch'],
  ['Office', 'Connect Wi-Fi devices', 'Access point'], ['Office', 'Share web requests between servers', 'Load balancer'],
];

const rows = [
  // 6.0
  [
    part('The boxes', 'What a network is built from', 'rackBuild', {},
      ['Networks are built from a small number of device types. In an office, they often sit together in a <b>rack</b>.', 'This section shows each device: what it does, where you meet it, and what to check when it fails.'],
      'Learn the one main job of each box.', 'In a job interview, expect: “What is the difference between a hub, a switch and a router?”'),
    part('What it reads', 'How deep each device looks', 'fieldLight', {},
      ['Data travels with a MAC address, an IP address, a port and the content. Each device reads as far as it needs to.', 'A switch needs only the MAC address. A router needs the IP address. A proxy reads the content.'],
      'Switch: MAC. Router: IP. Firewall: port. Proxy: content.', 'Modern firewalls can read the content too. They are called next-generation firewalls.'),
    part('All in one', 'Your home router is five devices', 'explodedRouter', {},
      ['The box at home is usually a router, a switch, an access point and a firewall together. Often the modem is inside too.', 'Offices use separate boxes, because each one must be stronger and easier to replace.'],
      'One box at home. Separate boxes at work.', 'When someone says “the router is down”, ask which of the five jobs has stopped.'),
  ],
  // 6.1
  [
    part('What it does', 'The loading dock of a computer', 'loadingDock', {},
      ['A <b>network interface card</b>, or NIC, connects a device to a network. It can be for cable or for Wi-Fi.', 'It packs data into frames and sends them out as a signal. For incoming frames it does the reverse.'],
      'No network card, no network.', 'Servers often have two or more cards, so that one can fail without an outage.'),
    part('MAC address', 'An address from the factory', 'laserEtch', {},
      ['The maker gives every card a <b>MAC address</b>. The first half shows the maker and the second half shows the card.', 'Software can use a different address. Phones do this on Wi-Fi to protect your privacy.'],
      'MAC = maker + card number.', 'On Linux, <code>ip link</code> shows it. On Windows, use <code>ipconfig /all</code>.'),
    part('Check it', 'Is the link up?', 'ethtoolPort', {},
      ['Look at the lights first. A steady link light means the cable works, and a blinking light means data is moving.', '<code>ethtool eth0</code> shows the speed, the duplex mode and if a link is detected.'],
      'No link light? Check the cable first.', 'A 1 Gb/s port that runs at 100 Mb/s often has a damaged cable.'),
  ],
  // 6.2
  [
    part('The problem', 'Signals get weak', 'fadingWave', {},
      ['A signal loses strength along a cable and picks up noise. At some point the other side cannot read it.', 'For copper Ethernet, the limit is normally <b>100 metres</b>.'],
      'Copper Ethernet: 100 m.', 'The 100 m include the cables at the desk and in the rack, not only the cable in the wall.'),
    part('Fresh copy', 'Receive, then send it new', 'beacons', {},
      ['A <b>repeater</b> reads the weak signal and sends a new, clean one. It does not only make it louder.', 'It works at layer 1. It never looks at addresses.'],
      'A repeater makes the signal new again.', 'A Wi-Fi extender does this by radio. If it has only one radio, the speed is often cut in half.'),
    part('Far away', 'Choose the right cable', 'distanceRace', {},
      ['Today we rarely add repeaters. For long distances we use <b>fibre</b>, which carries light.', 'At 10 Gb/s, multi-mode fibre reaches about 300 m. Single-mode fibre reaches 10 km and more.'],
      'More than 100 m? Use fibre.', 'Between two buildings, use fibre too. It does not carry electricity, so lightning is less of a risk.'),
  ],
  // 6.3
  [
    part('Copy to all', 'It works like a photocopier', 'photocopier', {},
      ['A <b>hub</b> connects several devices. What comes in on one port goes out on all the others.', 'It does not know who the data is for. Every device must look at it and throw away what is not its own.'],
      'One in, copies to everyone.', 'A hub is a repeater with many ports, so it also works at layer 1.'),
    part('Collisions', 'Everyone shares one road', 'crossroad', {},
      ['On a hub only one device can send at a time. If two send together, there is a <b>collision</b> and both frames are lost.', 'Both wait for a random time and try again. More devices mean more waiting.'],
      'A hub is one collision domain.', 'The method is called CSMA/CD. Full-duplex switch links do not need it.'),
    part('Why it is gone', 'Everyone can listen', 'hubSpy', { a: ['browser', 'PC-A', -244, -66, 0.72], hub: ['hub', 'Hub', -10, -60, 0.8], c: ['server', 'Server', 238, -66, 0.72], e: ['eve', 'Attacker', 238, 84, 0.62, { tip: 'Someone on the same hub who records all traffic.' }] },
      ['Each device on a hub receives all the traffic. An attacker only has to listen.', 'Switches are faster, safer and cheap, so nobody buys hubs now.'],
      'Do not use hubs. Know them for exams.', 'To capture traffic on a switch, engineers set up a <b>mirror port</b>. It copies traffic to one port on purpose.'),
  ],
  // 6.4
  [
    part('Two sides', 'Cross only when needed', 'doorman', {},
      ['A <b>bridge</b> joins two parts of a network. It reads the destination MAC address of each frame.', 'If the receiver is on the same side, the frame stays there. If not, it may cross.'],
      'A bridge keeps local traffic local.', 'A broadcast always crosses, because it is for everyone.'),
    part('It learns', 'Who came from which side', 'guestBook', {},
      ['Nobody has to teach a bridge. It reads the <b>source address</b> of each frame and notes the side it came from.', 'If it does not know a receiver yet, it sends the frame across to be safe.'],
      'Learn from the source. Decide by the destination.', 'A switch works in the same way. A switch is a bridge with many ports.'),
    part('Today', 'Bridges made of software', 'virtualBridge', {},
      ['You rarely see a bridge as a box now. But they are in every server that runs <b>virtual machines</b> or containers.', 'On Linux, a bridge such as <code>br0</code> connects them to each other and to the real network.'],
      'Virtual machines plug into a software bridge.', 'Docker creates one called <code>docker0</code>. See bridges with <code>ip link show type bridge</code>.'),
  ],
  // 6.5
  [
    part('Learn', 'Building the MAC table', 'learnPorts', {},
      ['A <b>switch</b> connects the devices of one network. For each frame it notes the source MAC address and the port.', 'This list is the <b>MAC address table</b>. Entries that are not used disappear, often after 5 minutes.'],
      'Source address + port = one table entry.', 'On a Cisco switch, use <code>show mac address-table</code> to find the port of a device.'),
    part('Forward', 'Send it to one port only', 'floodThenKnow', { a: ['browser', 'PC-A', -235, -78, 0.7], b: ['browser', 'PC-B', -235, 96, 0.7], sw: ['switch', 'Switch', 0, 10, 0.85], c: ['browser', 'PC-C', 235, -78, 0.7], d: ['browser', 'PC-D', 235, 96, 0.7] },
      ['If the switch does not know the receiver, it sends the frame to all other ports. This is called <b>flooding</b>.', 'The reply teaches it the right port. From then on, the frame goes to that port only.'],
      'Unknown: flood. Known: one port.', 'A few floods are normal. All the time means a problem, such as a loop.'),
    part('Own road', 'No more collisions', 'privateLanes', {},
      ['Every port has its own link, so devices do not disturb each other.', 'With <b>full duplex</b>, a device can send and receive at the same time.'],
      'Each port is its own collision domain.', 'All ports are still one broadcast domain, unless you create VLANs.'),
    part('Power too', 'One cable for data and power', 'poeLights', {},
      ['A <b>PoE</b> switch sends electric power through the network cable. PoE means Power over Ethernet.', 'Access points, cameras and desk phones then need no power socket.'],
      'PoE: data and power in one cable.', 'Before you buy, add up the watts. A switch has a total PoE limit for all its ports.'),
  ],
  // 6.6
  [
    part('Choose an exit', 'Sorting by IP address', 'baggage', {},
      ['A <b>router</b> joins different networks. It reads the destination IP address and looks in its <b>routing table</b>.', 'The table says which exit leads to which network.'],
      'A switch works inside a network. A router works between networks.', 'See the table of your own computer with <code>ip route</code> or <code>route print</code>.'),
    part('Broadcasts stop', 'A limit for noise', 'dominoes', {},
      ['A broadcast runs through the whole local network. At the router it stops.', 'So each network behind a router is its own <b>broadcast domain</b>.'],
      'Routers do not pass on broadcasts.', 'DHCP starts with a broadcast. If the DHCP server is in another network, the router needs a DHCP relay.'),
    part('Best match', 'Which route wins?', 'parachute', {},
      ['Often several routes match one address. The router takes the most exact one, with the longest prefix.', 'For 10.0.5.9, the route 10.0.5.0/24 wins over 10.0.0.0/8 and over 0.0.0.0/0.'],
      'Longest prefix wins.', '0.0.0.0/0 is the <b>default route</b>. It is used only when nothing else matches.'),
  ],
  // 6.7
  [
    part('Why', 'Avoid the long way round', 'detour', {},
      ['Teams in different VLANs need routing to reach each other. With a separate router, all that traffic goes there and back.', 'A <b>Layer 3 switch</b> routes right where the teams connect, in fast hardware.'],
      'Layer 3 switch = switch + routing.', 'Sending every VLAN to a router over one cable is called “router on a stick”. It is fine for small offices.'),
    part('How', 'A router address for each VLAN', 'innerRouter', {},
      ['Inside the switch, each VLAN gets a virtual interface with an IP address. It is called an <b>SVI</b>.', 'Devices in the VLAN use that address as their gateway.'],
      'One SVI per VLAN. It is the gateway.', 'On Cisco: <code>interface vlan 10</code>, then <code>ip address 192.168.10.129 255.255.255.192</code>.'),
    part('Which one', 'Layer 3 switch or router?', 'swissKnife', {},
      ['A Layer 3 switch is very fast and has many ports. It is made for traffic inside the building.', 'A router has more tools for the outside: WAN links, NAT and VPN.'],
      'Inside: Layer 3 switch. To the outside: router.', 'Many offices use both: a Layer 3 switch in the core and a router or firewall at the edge.'),
  ],
  // 6.8
  [
    part('Translate', 'From bits to waves and back', 'modulate', {},
      ['The line from your provider does not carry Ethernet. A <b>modem</b> changes your bits into the signal for that line.', 'For data that comes in, it does the reverse.'],
      'Modem = modulator + demodulator.', 'A modem works at layers 1 and 2. It does not choose routes.'),
    part('Three lines', 'DSL, cable and fibre', 'threeLines', {},
      ['<b>DSL</b> uses the telephone line. <b>Cable</b> uses the TV line. <b>Fibre</b> uses light.', 'Each needs its own box. For fibre the box is called an <b>ONT</b>.'],
      'The line decides the box.', 'A modem for one type does not work on another. Check the line type before you order.'),
    part('Read the lights', 'Is it us or the provider?', 'modemLights', {},
      ['The lights show where the fault is. If the signal light is red, the problem is outside your building.', 'If all lights are fine, look at your router, Wi-Fi and devices.'],
      'Red signal light: call the provider.', 'Connect a laptop directly to the modem. If that works, the problem is in your own network.'),
  ],
  // 6.9
  [
    part('What it does', 'From radio to cable', 'apCeiling', {},
      ['An <b>access point</b>, or AP, talks to laptops and phones by radio. Behind it is a normal network cable.', 'So Wi-Fi devices and wired devices can be in the same network.'],
      'An access point joins Wi-Fi to the wired network.', 'All devices on one access point share its speed. For many users, add access points.'),
    part('Join', 'Name, password, encryption', 'joinWifi', {},
      ['The name you see in the list is the <b>SSID</b>. You choose it and type the password.', 'The access point checks it, and then both sides encrypt the data with <b>WPA2</b> or <b>WPA3</b>.'],
      'Use WPA3, or WPA2 if a device is too old.', 'Give guests their own SSID in their own VLAN, away from the office computers.'),
    part('Placement', 'Good coverage, no disturbance', 'coverageMap', {},
      ['Walls make radio weaker. Place access points so that every room has a good signal.', 'Neighbouring access points must use different <b>channels</b>. In the 2.4 GHz band, use 1, 6 and 11.'],
      'Cover every room. Separate the channels.', 'Engineers walk through the building with a measuring tool. This is a <b>site survey</b>.'),
  ],
  // 6.10
  [
    part('One leader', 'Many access points, one plan', 'conductor', {},
      ['A large office can have a hundred access points. If each one chooses for itself, they disturb each other.', 'A <b>wireless LAN controller</b>, or WLC, sets the channel and power for all of them.'],
      'The controller manages. The access points send.', 'Many access points talk to the controller with a protocol called CAPWAP.'),
    part('Roaming', 'Walk without losing the call', 'roamWalk', {},
      ['When you walk through a building, your phone moves from one access point to the next. This is called <b>roaming</b>.', 'The network name stays the same, so you notice nothing.'],
      'Same SSID everywhere, so devices can move.', 'The phone decides when to move. If it holds on to a far access point, engineers call it a “sticky client”.'),
    part('Save time', 'Change it once', 'oneByOne', {},
      ['Without a controller, you log in to every access point for each change. With one, you change it once.', 'You also see all users, faults and signal values in one place.'],
      'One change for all access points.', 'Many controllers now run in the cloud, such as Cisco Meraki.'),
  ],
  // 6.11
  [
    part('Rules', 'First match wins', 'ruleLadder', {},
      ['A <b>firewall</b> has a list of rules. It compares each new connection with the rules, from top to bottom.', 'The first rule that matches decides. The last rule blocks everything else. This is called <b>default deny</b>.'],
      'Top to bottom. First match. Then deny.', 'A new rule does not work? Check if a rule above it already matches.'),
    part('Memory', 'Replies may come back', 'handStamp', {},
      ['A <b>stateful</b> firewall remembers the connections that started inside.', 'The replies come back in without an extra rule. A stranger who starts from outside is stopped.'],
      'Stateful = it remembers connections.', 'In AWS, a security group is stateful. A network ACL is not, so replies there need their own rule.'),
    part('Zones', 'Two walls are better', 'castle', {},
      ['Put servers for the public in their own zone, the <b>DMZ</b>. Behind it comes a second check.', 'If an attacker takes over the web server, the internal data is still protected.'],
      'Internet, DMZ, internal: three zones.', 'Allow the web server to reach the database on one port only, and nothing else.'),
  ],
  // 6.12
  [
    part('Share', 'Send each user to a server', 'cashiers', {},
      ['A <b>load balancer</b> gives many servers one address. It shares the requests between them.', 'Taking turns is called <b>round robin</b>. Another way is to choose the server with the fewest connections.'],
      'One address in front, many servers behind.', 'Need more power? Add a server behind the load balancer. Users notice nothing.'),
    part('Health', 'Skip servers that are ill', 'heartbeats', {},
      ['Every few seconds, the balancer asks each server if it is well. This is a <b>health check</b>.', 'If a server does not answer, it gets no new users until it is back.'],
      'Only healthy servers get requests.', 'Health checks also help with updates: take one server out, update it, put it back.'),
    part('L4 or L7', 'Closed box or open box', 'openOrClosed', {},
      ['A <b>layer 4</b> balancer sees only addresses and ports. It is simple and very fast.', 'A <b>layer 7</b> balancer reads the request. It can send /images to one group and /api to another.'],
      'L4 looks at the port. L7 reads the request.', 'In AWS, the Network Load Balancer is layer 4 and the Application Load Balancer is layer 7.'),
    part('A spare', 'What if the balancer fails?', 'spareTyre', {},
      ['If all users go through one box, that box is a <b>single point of failure</b>.', 'So use two. One works and the other waits. If the first stops, the second takes over its address.'],
      'Always plan two of the important boxes.', 'The same is true for firewalls, core switches and internet lines.'),
  ],
  // 6.13
  [
    part('For users', 'It goes out for you', 'butler', {},
      ['A <b>forward proxy</b> stands in front of the users. It visits websites for them.', 'The website sees the proxy and not the user. A company can filter sites and keep a record here.'],
      'Forward proxy: works for the users.', 'If only the browser has no internet at work, check the proxy settings.'),
    part('For servers', 'It receives the visitors', 'restaurant', {},
      ['A <b>reverse proxy</b> stands in front of the servers. Visitors talk to it and never to the servers.', 'It can also handle the encryption, so that the servers do not have to.'],
      'Reverse proxy: works for the servers.', 'NGINX, HAProxy and Envoy are popular ones. You will meet them in most DevOps jobs.'),
    part('Cache', 'Keep a copy close', 'nearShelf', {},
      ['A proxy can keep copies of pages and images. This is a <b>cache</b>.', 'The second user gets the copy at once, and the server has less work.'],
      'A cache saves time and load.', 'A CDN is the same idea with copies in many cities. An old page still shows? Clear the cache.'),
  ],
  // 6.14
  [
    part('IDS', 'It sees and warns', 'watchCamera', {},
      ['An <b>IDS</b>, or intrusion detection system, looks at a copy of the traffic. It works like a camera.', 'If something looks like an attack, it sends an alert. It does not stop it.'],
      'IDS detects. A person must act.', 'It gets its copy from a mirror port on a switch.'),
    part('IPS', 'It sees and blocks', 'slamGate', {},
      ['An <b>IPS</b>, or intrusion prevention system, stands in the path. All traffic goes through it.', 'If a packet matches a known attack, the IPS drops it at once.'],
      'IPS detects and blocks.', 'Today it is often one function inside a next-generation firewall.'),
    part('False alarms', 'Tune it to your network', 'toastAlarm', {},
      ['Sometimes normal traffic looks like an attack. That is a <b>false positive</b>.', 'Too many false alarms, and people stop looking. So adjust the rules to your network.'],
      'Good alarms are few and real.', 'Start an IPS in alert-only mode. Turn on blocking when the false alarms are gone.'),
  ],
  // 6.15
  [
    part('Translate', 'Two sides, two languages', 'interpreter', {},
      ['Some systems do not speak the same protocol. A <b>gateway</b> translates between them.', 'Here a sensor speaks Zigbee, and the server expects data over IP.'],
      'A gateway translates protocols.', 'Factories use gateways to bring data from old machines into modern systems.'),
    part('Many meanings', 'Ask which gateway', 'gatewayWheel', {},
      ['People use the word “gateway” for different things. In your IP settings, the <b>default gateway</b> is just a router.', 'An IoT, VPN or API gateway does another job.'],
      'Default gateway = router.', 'When a ticket says “the gateway is down”, ask which one before you start.'),
    part('In real life', 'A smart greenhouse', 'greenhouse', {},
      ['The sensor sends the temperature by low-power radio. The gateway passes it to a server.', 'When it gets too hot, the server sends a command back and the fan starts.'],
      'Data goes out, commands come back.', 'If the internet fails, a good gateway stores the data and can still act on its own.'),
  ],
  // 6.16
  [
    part('Home', 'Two boxes do everything', 'homeCutaway', { isp: ['isp', 'Provider', -262, 78, 0.62], modem: ['modem', 'Modem', -80, 84, 0.66], home: ['router', 'Home router', 92, 84, 0.7], tv: ['server', 'Storage', 256, 84, 0.58, { tip: 'A small home server for photos and films, connected by cable.' }], phone: ['phone', 'Phone', 92, -66, 0.62] },
      ['At home, a modem and a home router are enough. The router box also does switching, Wi-Fi and firewall.', 'It is cheap and easy, but if it fails, everything stops.'],
      'Home: simple and all in one.', 'Use the “Build it” exercise below. Choose the right device for each job.'),
    part('Office', 'One box for each job', 'officeStack', { net: ['cloud', 'Internet', -276, -120, 0.62], fw: ['firewall', 'Firewall', -140, -60, 0.62], core: ['l3switch', 'Core switch', 10, 0, 0.66], acc: ['switch', 'Access switch', -120, 82, 0.62], pc: ['browser', 'Laptop', -270, 130, 0.58], ap: ['ap', 'Access point', 24, 134, 0.58], lb: ['lb', 'Load balancer', 146, -72, 0.62], s1: ['server', 'Server 1', 276, -132, 0.58], s2: ['server', 'Server 2', 276, 24, 0.58] },
      ['An office uses separate devices. The firewall is at the edge, and the core switch joins everything.', 'Follow the packet. Inside traffic never touches the firewall here. Traffic from outside always does.'],
      'Edge, core, access: know the three places.', 'Practise drawing this plan from memory. Interviewers often ask for it.'),
    part('Find the fault', 'How many people are offline?', 'outageMap', {},
      ['Before you touch anything, ask who has the problem. The answer points to the device.', 'One person: cable or card. One floor: that switch. Everybody: firewall, router or provider.'],
      'The size of the problem shows the place.', 'Next: section 07, <a href="#/ethernet/1">Ethernet and Data Link Layer</a>, looks inside the frames that these devices move.'),
  ],
];

export default {
  id, title, subtitle, group, layer, minutes: 70, level: 'Beginner',
  nodes: {}, metrics: [], legend: [],
  learn: topics.map(([text], i) => ({ text, at: i + 1 })),
  steps: rows.map((parts, i) => ({
    title: i ? topics[i - 1][0] : title,
    short: i ? topics[i - 1][0] : 'Overview',
    tag: i === 0 ? 'setup' : i === rows.length - 1 ? 'recap' : 'technique',
    parts, lessonMap: i === 0,
    deviceQuestions: PRACTICE[i],
    buildDevices: i === rows.length - 1,
    body: parts.flatMap((p) => p.body), // used by search
  })),
};
