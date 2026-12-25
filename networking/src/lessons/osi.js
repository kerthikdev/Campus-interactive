import { SECTIONS } from '../sections.js';

// OSI Model. Each topic is split into parts, and every part has its own explanation and
// its own animation (`scene`, see ../scenes/osi.js).
// cast: { id: [device, label, x, y, size, { tip }] } places the devices for that part.
const [, title, subtitle, group, layer, , topics] = SECTIONS.find(([id]) => id === 'osi');
export const layers = ['Physical', 'Data Link', 'Network', 'Transport', 'Session', 'Presentation', 'Application'];

const part = (label, heading, scene, cast, body, key, example) => ({ label, title: heading, scene, cast, body, key, example });
const laptop = (x, y, size) => ({ laptop: ['browser', 'Asha’s laptop', x, y, size] });
const server = (x, y, size, label = 'Web server') => ({ server: ['server', label, x, y, size] });
const router = (x, y, size, label = 'Office router') => ({ router: ['router', label, x, y, size] });
const sw = (x, y, size) => ({ switch: ['switch', 'Switch', x, y, size] });
const printer = (x, y, size) => ({ printer: ['printer', 'Printer', x, y, size] });

const rows = [
  // 2.0
  [
    part('Seven jobs', 'Seven layers, seven jobs', 'tower', {},
      ['Sending data involves many jobs: making signals, finding a route, reaching the right program. The <b>OSI model</b> sorts them into seven <b>layers</b>.', 'Layer 1 is at the bottom, next to the cable. Layer 7 is at the top, next to the app.'],
      'Each layer has one job and a number.', 'Engineers say “layer 3 problem” and everyone knows they mean IP or routing.'),
    part('Down and up', 'Down one side, up the other', 'downAndUp', { ...laptop(-210, -155, 0.62), ...server(210, -155, 0.62) },
      ['On the sender, a message moves down through the layers. Each layer adds what it needs.', 'It crosses the link as signals. On the receiver it moves up, and each layer removes its part.'],
      'Down to send, across, then up to receive.', 'A reply makes the same trip in the other direction.'),
    part('Why learn it', 'It sends faults to the right team', 'tickets', {},
      ['“The internet is down” can mean a loose cable, a wrong route or a broken app. The layers help you tell which.', 'You check one job at a time and name the layer that fails. Then the right person can fix it.'],
      'Name the layer first. Then fix the fault.', 'This is a very common interview question for support and network jobs.'),
  ],
  // 2.1
  [
    part('Split the work', 'A big job becomes small steps', 'parcel', {},
      ['Think of posting a parcel. You write a letter, pack it, add an address and hand it to a driver.', 'Each person does one step and does not need to know the others. A network splits its work the same way.'],
      'Small, separate jobs are easier to build and check.', 'The driver never reads the letter. A switch never needs to read your web page.'),
    part('Swap one layer', 'Change the link, keep the page', 'swapLink', { ...laptop(-245, 100, 0.85), ...router(245, 100, 0.85, 'Home router') },
      ['Because layers are separate, you can replace one without touching the rest.', 'Move from cable to Wi-Fi, and only layers 1 and 2 change. The browser and the website stay exactly the same.'],
      'Change one layer and the others keep working.', 'Your phone moves from Wi-Fi to mobile data, yet you use the same apps.'),
    part('Ask below', 'Each layer uses the one below', 'floors', {},
      ['A layer passes its work to the layer directly below. It does not care how that layer does the job.', 'On the other device, the same layer reads what was added. So layer 4 talks to layer 4, and layer 3 to layer 3.'],
      'Use the layer below. Talk to the same layer opposite.', 'A TCP header written by the laptop is read by TCP on the server.'),
  ],
  // 2.2
  [
    part('Remember them', 'A sentence to remember the order', 'mnemonic', {},
      ['Use this sentence from layer 1 up to layer 7: <b>Please Do Not Throw Sausage Pizza Away</b>.', 'Each first letter gives you a layer: Physical, Data Link, Network, Transport, Session, Presentation, Application.'],
      'Learn the number and the name together.', 'In daily work you will mostly say “layer 2”, “layer 3”, “layer 4” and “layer 7”.'),
    part('Three groups', 'Who does each job', 'threeGroups', {},
      ['Layers 5 to 7 belong to the app. Layer 4 is the bridge and runs in the operating system.', 'Layers 1 to 3 move data between devices. Switches and routers work here.'],
      'App on top, network below, transport between them.', 'A slow website with a healthy network usually points above layer 4.'),
    part('Who reads what', 'How deep each device looks', 'readDepth', { switch: ['switch', 'Switch', -260, -168, 0.58], router: ['router', 'Router', -260, -58, 0.58], firewall: ['switch', 'Firewall', -260, 52, 0.58, { tip: 'A simple firewall allows or blocks traffic by IP address and port. Newer ones can also read the app data.' }], web: ['server', 'Web server', -260, 162, 0.58] },
      ['Devices open only the part they need. A switch reads the MAC address. A router reads the IP address.', 'A basic firewall also reads the port. The server reads everything, up to the web request.'],
      'A device is named after the highest layer it reads.', 'A “layer 3 switch” is a switch that can also route by IP address.'),
    part('The real world', 'OSI is the map, TCP/IP is the road', 'osiToTcp', {},
      ['Real networks run <b>TCP/IP</b>, which uses four layers. OSI is the shared language for describing the work.', 'Layers 5, 6 and 7 become one Application layer. Layers 1 and 2 become the Link layer.'],
      'Talk in OSI numbers. Build with TCP/IP.', 'ISO published OSI in 1984 as standard 7498. Section 03 covers TCP/IP.'),
  ],
  // 2.3
  [
    part('Bits to signals', 'Turning bits into signals', 'scope', {},
      ['A <b>bit</b> is a 0 or a 1. The network card turns bits into something that can travel: voltage, light or radio.', 'The receiver measures the signal and turns it back into bits. Real links use smarter patterns than this simple high and low.'],
      'Layer 1 moves bits. It does not know what they mean.', '01001000 is the letter H. Layer 1 sees only eight signals.'),
    part('Inside the cable', 'Eight wires in a network cable', 'rj45', {},
      ['A copper network cable holds eight wires in four <b>twisted pairs</b>. Twisting cancels much of the electrical noise.', 'The plug is called <b>RJ45</b>. The colour order shown is <b>T568B</b>, a common wiring standard.'],
      'Use the same colour order on both ends.', 'A Cat 5e cable carries 1 Gb/s for up to 100 metres.'),
    part('Hub', 'A hub repeats everything', 'hubFlood', { a: ['browser', 'Asha', -210, -100, 0.68], b: ['browser', 'Ravi', 210, -100, 0.68], c: ['browser', 'Meera', -210, 122, 0.68], d: ['browser', 'John', 210, 122, 0.68], hub: ['switch', 'Hub', 0, 5, 0.85, { tip: 'An old layer 1 device. It repeats every signal out of all other ports and reads no addresses.' }] },
      ['A <b>hub</b> is a layer 1 device. It copies each signal to every other port, because it cannot read addresses.', 'Everyone shares the same capacity, and two senders at once cause a <b>collision</b>.'],
      'Layer 1 has no addresses, so a hub cannot choose.', 'Switches replaced hubs. You may still meet hubs in old buildings.'),
    part('Check it', 'Is the link up?', 'linkLight', {},
      ['Start with the light beside the port. No light usually means no signal: a loose plug, a bad cable or a port that is off.', 'On Linux, <code>ip link</code> shows <code>NO-CARRIER</code> without a signal and <code>LOWER_UP</code> with one.'],
      'No link light? Fix layer 1 before anything else.', 'Try in this order: reseat the plug, swap the cable, try another port.'),
  ],
  // 2.4
  [
    part('The frame', 'What an Ethernet frame carries', 'frameTrain', {},
      ['Layer 2 puts data in a <b>frame</b>. Think of a train: the first cars say who it is for and who sent it.', 'The type says what the cargo is. The last car is a check number that reveals damage.'],
      'A frame carries data across one link.', '14 bytes in front, up to 1,500 bytes of cargo, then 4 bytes of check.'),
    part('MAC address', 'The name of a network card', 'macPlate', {},
      ['Every network card has a <b>MAC address</b> of 48 bits, written as six pairs of hex digits.', 'Traditionally the first half is the maker’s code and the second half is the card’s own code. Software can change it.'],
      'A MAC address works only on the local network.', 'Phones often use a random MAC on each Wi-Fi network, for privacy.'),
    part('ARP', 'Finding the MAC for an IP', 'arp', { laptop: ['browser', 'Asha’s laptop', -235, 5, 0.8], switch: ['switch', 'Switch', -10, 5, 0.75], phone: ['phone', 'Ravi’s phone', 215, -135, 0.72], router: ['router', 'Office router', 215, 5, 0.75], printer: ['printer', 'Printer', 215, 145, 0.72] },
      ['The laptop knows the router’s IP address but needs its MAC address. So it asks everyone: “Who has 192.168.1.1?”', 'This is <b>ARP</b>. Only the owner answers, and the laptop saves the result.'],
      'ARP turns a local IPv4 address into a MAC address.', 'See the saved list with <code>ip neigh</code> on Linux or <code>arp -a</code> on Windows.'),
    part('Damage check', 'Damaged frames are dropped', 'frameCheck', { ...laptop(-240, 0, 0.85), ...server(240, 0, 0.85) },
      ['The sender calculates a number from the frame and adds it at the end. This is the <b>FCS</b>.', 'The receiver calculates it again. If the numbers differ, the frame is dropped. Ethernet does not ask for a new copy; TCP does that later.'],
      'Layer 2 finds the damage. A higher layer sends again.', 'Rising CRC errors on a port often mean a bad cable or connector.'),
  ],
  // 2.5
  [
    part('Routing table', 'A router reads the signpost', 'signpost', { router: ['router', 'Router', -60, 62, 0.9], peer: ['browser', 'Office PC', 240, -135, 0.7], branch: ['server', 'Branch server', 240, 10, 0.7], internet: ['cloud', 'Internet', 240, 145, 0.7] },
      ['Layer 3 moves <b>packets</b> between networks. A router compares the destination IP with its <b>routing table</b>.', 'The most specific match wins. If nothing else matches, the packet follows the <b>default route</b>.'],
      'Routers choose a path by destination IP address.', 'Read the table with <code>ip route</code>. The default line is your way out.'),
    part('New frame each hop', 'Same packet, new truck', 'trucks', { laptop: ['browser', 'Asha’s laptop', -255, -75, 0.75], router: ['router', 'Office router', 0, -75, 0.85], isp: ['isp', 'Provider', 255, -75, 0.75] },
      ['A frame travels over one link only. At the router, the packet is taken out and put in a new frame.', 'The MAC addresses change at every router. The IP addresses stay the same, unless <b>NAT</b> changes them.'],
      'MAC gets you to the next hop. IP gets you there.', 'Interviewers love this one: “Which address changes at each hop?” The MAC.'),
    part('TTL', 'Packets cannot loop forever', 'ttlLoop', { r1: ['router', 'Router 1', -215, -115, 0.8], r2: ['router', 'Router 2', 215, -115, 0.8], r3: ['router', 'Router 3', 0, 112, 0.8] },
      ['Each packet carries a counter called <b>TTL</b>. Every router lowers it by one.', 'If wrong routes send a packet in circles, the counter reaches 0. The router drops it and normally tells the sender.'],
      'TTL stops lost packets from circling forever.', '“Time to live exceeded” in ping output often means a routing loop.'),
    part('Local or not', 'Direct, or through the gateway?', 'sameNetwork', { laptop: ['browser', 'Asha’s laptop', -255, 20, 0.75], printer: ['printer', 'Printer', 240, -105, 0.85], router: ['router', 'Gateway', 240, 120, 0.85] },
      ['Before sending, the laptop asks one question: is this address in my own network? The <b>subnet mask</b> gives the answer.', 'If yes, it sends directly. If no, it sends to the <b>default gateway</b>, which is the router.'],
      'Same network: go direct. Different network: use the gateway.', 'Local devices work but websites do not? Check the gateway setting.'),
  ],
  // 2.6
  [
    part('Ports', 'The port chooses the program', 'doors', { laptop: ['browser', 'Asha’s laptop', -245, 80, 0.85] },
      ['An IP address reaches the computer. A <b>port</b> number reaches the right program on it.', 'Web traffic uses 80 and 443. SSH uses 22. Your own side gets a temporary port, such as 51514.'],
      'IP finds the computer. The port finds the program.', '203.0.113.10:443 means port 443 on that server.'),
    part('Handshake', 'TCP builds a bridge first', 'bridge', { laptop: ['browser', 'Asha’s laptop', -242, -20, 0.75], server: ['server', 'Web server', 238, -20, 0.75] },
      ['<b>TCP</b> opens a connection before it sends data. It takes three messages: SYN, SYN-ACK and ACK.', 'After that, both sides know the other can hear them, and they agree on starting numbers.'],
      'SYN, SYN-ACK, ACK. Then data.', 'Stuck in SYN-SENT? A firewall may be silently dropping your packets.'),
    part('TCP or UDP', 'Complete, or on time?', 'tcpUdp', {},
      ['TCP numbers every byte, checks what arrived and sends missing pieces again. The data is complete and in order.', '<b>UDP</b> just sends. It is light and fast, but a lost piece stays lost unless the app handles it.'],
      'TCP for complete data. UDP when waiting is worse than losing.', 'Web pages over HTTP/1.1 and HTTP/2, email and SSH use TCP. DNS and live calls mostly use UDP.'),
    part('Flow control', 'Do not send too fast', 'tank', { laptop: ['browser', 'Asha’s laptop', -245, -5, 0.85] },
      ['The receiver keeps arriving data in a <b>buffer</b> until the program reads it. It keeps telling the sender how much room is left.', 'That number is the <b>window</b>. If it reaches zero, the sender waits.'],
      'The receiver sets the pace.', '“Zero window” in a packet capture means the receiving program is too slow.'),
  ],
  // 2.7
  [
    part('Open and close', 'A session works like a key card', 'keycard', { laptop: ['browser', 'Asha’s laptop', -235, 75, 0.85], server: ['server', 'Shop server', 235, 75, 0.85] },
      ['A <b>session</b> is a conversation that is remembered. You log in once and the server gives you a session ID, like a hotel key card.', 'Each request shows the card. When you log out, the card stops working.'],
      'Open it, use it, close it.', 'Logged out suddenly? The session probably expired or was removed on the server.'),
    part('Checkpoints', 'Continue instead of starting over', 'checkpoints', {},
      ['Long transfers can break. A <b>checkpoint</b> saves how far you got.', 'After reconnecting, the transfer continues from the last checkpoint. Without one, it starts from zero.'],
      'A checkpoint saves work when a connection breaks.', '<code>curl -C -</code> continues a broken download if the server supports it.'),
    part('Today', 'Who does this job now', 'sessionSplit', {},
      ['On real networks there is rarely a separate layer 5 program. The work is shared.', 'TCP tracks the connection, <b>TLS</b> can resume secure sessions, and the app remembers who is logged in.'],
      'Layer 5 is a job, not usually a separate program.', 'If login keeps failing, check cookies and the app’s session store, not the cable.'),
  ],
  // 2.8
  [
    part('Encoding', 'Letters become bytes', 'encodeText', {},
      ['Computers store numbers, not letters. <b>UTF-8</b> is the standard list that says which bytes mean which letter.', 'Plain English letters use one byte. Others, such as é, use two or more.'],
      'Both sides must use the same encoding.', 'Web servers say it in a header: <code>Content-Type: text/html; charset=utf-8</code>'),
    part('Compression', 'Make it smaller, then send', 'press', {},
      ['Text repeats a lot. <b>Compression</b> stores repeated parts once, so there is less to send.', 'The receiver restores the exact original. In this example a 100 KB page travels as 25 KB.'],
      'Smaller data arrives sooner.', 'Photos and videos are already compressed, so gzip hardly helps them.'),
    part('Encryption', 'Locked while it travels', 'padlock', { laptop: ['browser', 'Asha’s laptop', -245, 70, 0.75], server: ['server', 'Bank server', 245, 70, 0.75] },
      ['<b>Encryption</b> scrambles data so that only the right key can read it. Anyone listening on the way sees noise.', 'The web uses <b>TLS</b> for this. Books often place TLS at layer 6, but it really sits between TCP and the app.'],
      'Encryption hides the content while it travels.', 'HTTPS is HTTP protected by TLS.'),
    part('Wrong table', 'When text looks broken', 'wrongTable', {},
      ['The bytes arrived perfectly, but one program reads them with the wrong list. So é turns into Ã©.', 'The network is fine. The two sides disagree about the format.'],
      'Strange letters mean a format problem, not a network problem.', 'Fix it by setting UTF-8 in the file, the database and the web header.'),
  ],
  // 2.9
  [
    part('Protocols', 'Every app speaks a protocol', 'plugs', {},
      ['Layer 7 is not the app itself. It is the language the app uses on the network.', 'Browsers speak <b>HTTP</b>, mail servers speak <b>SMTP</b> and terminals speak <b>SSH</b>. Almost every app uses <b>DNS</b> to look up names.'],
      'The app is the speaker. The protocol is the language.', 'Chrome is an app. HTTP is the layer 7 protocol it speaks.'),
    part('Status codes', 'What the server’s answer means', 'statusBoard', {},
      ['Each HTTP answer starts with a <b>status code</b>. The first digit tells you the type.', '2 means success and 3 means look elsewhere. 4 means the request has a problem. 5 means the server has one.'],
      '4xx: check the request. 5xx: check the server.', 'Any status code at all proves that layers 1 to 4 are working.'),
    part('Layer 4 or 7', 'Choosing a server by address or by URL', 'urlRouter', { laptop: ['browser', 'Asha’s laptop', -255, 10, 0.72], lb: ['switch', 'Load balancer', -60, 10, 0.8, { tip: 'Shares requests between servers. A layer 4 one uses IP and port. A layer 7 one reads the web request.' }], images: ['server', 'Images', 235, -135, 0.7], web: ['server', 'Web pages', 235, 5, 0.7], api: ['server', 'API', 235, 145, 0.7] },
      ['A <b>load balancer</b> shares requests between servers. At layer 4 it sees only addresses and ports.', 'At layer 7 it opens the request and reads the URL. With HTTPS, it must decrypt the request first.'],
      'Layer 4 is simple and fast. Layer 7 is smarter.', 'On AWS: NLB works at layer 4 and ALB at layer 7. See section 22.'),
  ],
  // 2.10
  [
    part('Wrap it', 'Each layer adds a header', 'wrapDown', {},
      ['As data moves down, each layer adds its own <b>header</b> in front. This is <b>encapsulation</b>.', 'TCP adds ports, IP adds IP addresses, and Ethernet adds MAC addresses. Ethernet also adds a check at the end.'],
      'Every layer wraps what it gets from above.', 'Order from the outside in: Ethernet, IP, TCP, data.'),
    part('The cost', 'Headers take up room', 'loads', {},
      ['Wrapping costs 58 bytes per frame: 14 Ethernet, 20 IP, 20 TCP and 4 check. TCP and IP can be larger with options.', 'On a full packet that is tiny. When you send one key press, almost everything is wrapping.'],
      'Large packets waste less room than small ones.', '1,500 − 20 − 20 = 1,460 bytes of data in a full packet.'),
    part('Real capture', 'See the layers in real bytes', 'capture', {},
      ['A tool such as <b>Wireshark</b> records frames and shows every byte. The headers sit one after another.', 'Bytes 0 to 13 are Ethernet, then 20 bytes of IP and 20 of TCP. The rest is the web request.'],
      'The layers are real bytes that you can see.', 'Try <code>sudo tcpdump -X port 80</code> on a test machine you are allowed to use.'),
  ],
  // 2.11
  [
    part('Unwrap it', 'Check, remove, pass up', 'gates', { server: ['server', 'Web server', -270, 8, 0.75] },
      ['The receiver does the reverse, called <b>decapsulation</b>. Each layer checks its own header, removes it and passes the rest up.', 'The app gets only the data. It never sees the MAC address.'],
      'Each layer reads its header, removes it and passes up.', 'If one check fails, the layers above never see the data.'),
    part('Not for me', 'The network card filters frames', 'nicFilter', { laptop: ['browser', 'Asha’s laptop', 0, 130, 0.8] },
      ['The network card looks at the destination MAC first. It keeps frames for its own address and frames sent to everyone.', 'Other frames are normally ignored, so the computer does not waste time on them.'],
      'Wrong MAC address: the frame stops at layer 2.', 'Packet-capture tools can use <b>promiscuous mode</b> to keep every frame.'),
    part('Where next?', 'Each header names what is inside', 'sorter', {},
      ['How does the receiver know what to do next? Each header has a field that names its cargo.', 'The Ethernet type says IPv4 or ARP. The IP protocol number says TCP or UDP. The port names the program.'],
      'Type, then protocol, then port.', 'Worth knowing: 0x0800 is IPv4, 6 is TCP and 17 is UDP.'),
  ],
  // 2.12
  [
    part('The names', 'One message, five names', 'pduCards', {},
      ['The unit of data has a different name at each layer. The general term is <b>PDU</b>, protocol data unit.', 'Data becomes a segment, then a packet, then a frame, then bits. With UDP, the layer 4 unit is a <b>datagram</b>.'],
      'Segment, packet, frame, bits: from layer 4 down.', 'Say “frame” with MAC addresses and “packet” with IP addresses.'),
    part('How many?', '10,000 bytes on the wire', 'sevenPieces', {},
      ['TCP cuts large data into pieces. With 1,460 bytes each, 10,000 bytes need 7 segments.', 'Each segment goes in its own packet, and each packet in its own frame.'],
      'One segment, one packet, one frame.', '10,000 + 7 × 58 = 10,406 bytes. Times 8 is 83,248 bits.'),
    part('Quick test', 'Use the right word', 'flashcards', {},
      ['Using the right word shows which layer you mean. Watch each question and answer before the card turns.', 'Switches handle frames. Routers handle packets. TCP handles segments.'],
      'The word tells others which layer to check.', '“Dropped frames” points to a port or cable. “Dropped packets” is more general.'),
  ],
  // 2.13
  [
    part('Bottom up', 'Start at the cable and climb', 'climb', {},
      ['Test layer 1 first, then move up one layer at a time. Stop at the first test that fails.', 'Everything above a broken layer fails too, so there is no need to test it yet.'],
      'The first failure is where you work.', '<code>ip link</code> → <code>ip neigh</code> → <code>ping</code> → <code>nc -zv host 80</code> → <code>curl</code>'),
    part('Start in the middle', 'Halve the problem', 'halve', {},
      ['Climbing every layer takes time. A faster way is to start in the middle with <code>ping</code>.', 'If ping works, layers 1 to 3 are fine and you look higher. If it fails, look lower, but remember that some networks block ping.'],
      'One good test can rule out several layers.', 'A web page that loads by IP but not by name points to DNS.'),
    part('Error messages', 'Match the message to the layer', 'symptoms', {},
      ['Many error messages already name the layer. Learn the common ones and you save minutes on every fault.', '“Connection refused” means the server was reached, but nothing is listening on that port. A firewall can also answer this way.'],
      'Read the exact error before you test.', '“Timed out” is different from “refused”: no answer came back at all.'),
    part('Fix it', 'A real repair, step by step', 'repair', { server: ['server', 'Web server', -200, -140, 0.8] },
      ['Port 80 refused the connection. On the server, <code>ss</code> shows that nothing is listening there.', 'Start the web server program, check that it listens, then test from outside with <code>curl</code>.'],
      'Find the cause, fix it, then prove it.', 'Before you close the ticket, find out why it stopped: <code>journalctl -u nginx</code>'),
  ],
  // 2.14
  [
    part('The whole trip', 'Up and down along the way', 'skyline', { laptop: ['browser', 'Laptop', -258, 150, 0.6], switch: ['switch', 'Switch', -86, 150, 0.6], router: ['router', 'Router', 86, 150, 0.6], server: ['server', 'Server', 258, 150, 0.6] },
      ['The request goes down all seven layers on the laptop. The switch reads up to layer 2 and the router up to layer 3.', 'Only the server takes it all the way up to the web program.'],
      'Devices in the middle do not need the upper layers.', 'Draw this picture in an interview and explain each stop.'),
    part('The reply', 'Swap the addresses and return', 'replyLabel', {},
      ['For the reply, the server swaps the two addresses. The sender becomes the receiver.', 'The port matters too: 51514 brings the reply back to the right browser connection.'],
      'The reply uses the same addresses, swapped.', 'Two browser tabs can open the same site because their ports differ.'),
    part('With HTTPS', 'What others can still see', 'xray', {},
      ['With plain HTTP, anyone on the path can read the page. With <b>HTTPS</b>, the content is locked.', 'The addresses and port stay readable, because switches and routers need them. The site’s name is often visible too.'],
      'HTTPS hides the content, not the addresses.', 'Use HTTPS on every site, above all on public Wi-Fi.'),
    part('Remember this', 'The seven layers on one page', 'summary', {},
      ['Cover one column and try to say it from memory. Then switch columns.', 'If you can fill this table yourself, you know the OSI model well enough for daily work.'],
      'Number, name, unit, example. Know all four.', 'Next: section 03 shows how <a href="#/tcpip/1">TCP/IP</a> does this with four layers.'),
  ],
];

export default {
  id: 'osi', title, subtitle, group, layer, minutes: 50, level: 'Beginner',
  nodes: {}, metrics: [], legend: [],
  learn: topics.map(([text], i) => ({ text, at: i + 1 })),
  steps: rows.map((parts, i) => ({
    title: i ? topics[i - 1][0] : title,
    short: i ? topics[i - 1][0] : 'Overview',
    tag: i === 0 ? 'setup' : i === rows.length - 1 ? 'recap' : 'technique',
    parts, lessonMap: i === 0,
    body: parts.flatMap((p) => p.body), // used by search
  })),
};
