import { SECTIONS } from '../sections.js';

// TCP/IP Model. Each topic is split into parts, and every part has its own explanation and
// its own animation (`scene`, see ../scenes/tcpip.js).
// cast: { id: [device, label, x, y, size, { tip }] } places the devices for that part.
const [, title, subtitle, group, layer, , topics] = SECTIONS.find(([id]) => id === 'tcpip');

const part = (label, heading, scene, cast, body, key, example) => ({ label, title: heading, scene, cast, body, key, example });
const site = (label, x, y, tip) => ['server', label, x, y, 0.72, { tip }];

const rows = [
  // 3.0
  [
    part('Four parts', 'Four layers that work together', 'gears', {},
      ['<b>TCP/IP</b> is the set of rules the internet runs on. Its work is split into four layers: <b>Link</b>, <b>Internet</b>, <b>Transport</b> and <b>Application</b>.', 'Each layer does its own job and depends on the others. Remove one and nothing gets through.'],
      'Four layers, one working internet.', 'Laptops, phones, containers and cloud servers all use these same four layers.'),
    part('IP in the middle', 'Many apps, many links, one IP', 'hourglass', {},
      ['Look at the shape. There are many apps at the top and many kinds of link at the bottom. In the middle there is only <b>IP</b>.', 'A new app needs only IP below it. A new link needs only to carry IP. Neither has to know about the other.'],
      'Everything meets at IP.', 'When 5G arrived, websites did not need to change. 5G carries IP, so they just worked.'),
    part('Where it runs', 'It is already in your home', 'smartHome', { tablet: ['phone', 'Phone', -205, 6, 0.6], laptop: ['browser', 'Laptop', 205, 6, 0.6], printer: ['printer', 'Printer', -205, 128, 0.6], media: ['server', 'Media box', 205, 128, 0.6] },
      ['Your phone, laptop, printer and media box can come from different makers. They can still talk, because each one runs TCP/IP.', 'The same is true at work, from a door sensor to a server in the cloud.'],
      'Same rules, any maker, any device.', 'Try <code>ip addr</code> on Linux or <code>ipconfig</code> on Windows. You will see TCP/IP settings.'),
  ],
  // 3.1
  [
    part('First message', 'Two letters, then a crash', 'arpanet', { ucla: site('UCLA', -245, 95, 'University of California, Los Angeles. The first ARPANET site.'), sri: site('SRI', 95, -75, 'Stanford Research Institute. The second site.'), ucsb: site('UC Santa Barbara', -20, 118, 'The third site.'), utah: site('Utah', 270, 80, 'University of Utah. The fourth site.') },
      ['In 1969 a US research network called <b>ARPANET</b> linked its first two sites. The first message was meant to be LOGIN.', 'The system crashed after two letters, so the first message was “LO”. By December, four sites were connected.'],
      'The internet grew from a small research network.', 'ARPANET did not use TCP/IP yet. Its first rules were called NCP.'),
    part('Join networks', 'Different networks, one message', 'islands', {},
      ['By the 1970s there were radio, satellite and wired networks. Each worked in its own way, so they could not talk to each other.', 'In 1974 Vint Cerf and Bob Kahn described a fix: join them with <b>gateways</b> and use one common set of rules.'],
      'Internet means “between networks”.', 'Today we call those gateways <b>routers</b>. Your home router is one.'),
    part('Switch-over', 'The day everyone changed', 'flagDay', {},
      ['ARPANET moved from its old rules, NCP, to TCP/IP on <b>1 January 1983</b>. Computers that had not changed were cut off.', 'Engineers still use the name <b>flag day</b> for a change that everyone must make at the same time.'],
      '1 January 1983: ARPANET moved to TCP/IP.', 'Modern teams avoid flag days. IPv6 runs next to IPv4, so networks can move step by step.'),
    part('Public rules', 'Written down for everyone', 'bookshelf', {},
      ['TCP/IP rules are published in documents called <b>RFCs</b>. Anyone can read them for free and build something that follows them.', 'RFC 1122 describes the four layers. RFC 9293 is the current TCP standard and replaced RFC 793 from 1981.'],
      'An RFC is the final answer on how a protocol works.', 'Two products disagree? Look up the RFC at <code>rfc-editor.org</code>.'),
  ],
  // 3.2
  [
    part('The stack', 'From the cable up to the app', 'plates', {},
      ['Read it from the bottom. <b>Link</b> reaches the next device. <b>Internet</b> reaches the right computer.', '<b>Transport</b> reaches the right program. <b>Application</b> is what the two programs say to each other.'],
      'Next device, right computer, right program, the message.', 'Say this in an interview: Link, Internet, Transport, Application, with one protocol for each.'),
    part('In your laptop', 'Where each layer lives', 'insidePc', {},
      ['The Application layer is your program, such as a browser. TCP, UDP and IP are part of the <b>operating system</b>.', 'The network card and its driver do the Link work. A program reaches TCP/IP through an opening called a <b>socket</b>.'],
      'Programs use sockets. The system does the rest.', 'On Linux, <code>ss -tnp</code> lists TCP sockets and the programs that use them.'),
    part('Four questions', 'Each layer answers one question', 'shippingLabel', {},
      ['Before data can travel, four questions need an answer. What do you want? Which program? Which computer? Who is next?', 'Each layer fills in one line. If one answer is missing or wrong, the data does not arrive.'],
      'Request, port, IP address, MAC address.', 'A wrong port gives “connection refused”, even when the computer is reachable.'),
    part('Four or five?', 'Why some books show five', 'fourOrFive', {},
      ['The standard has four layers. Many courses split Link into <b>Data Link</b> and <b>Physical</b>, and call Internet the <b>Network</b> layer.', 'Both pictures describe the same internet. Only the drawing is different.'],
      'Four or five layers: same network, different drawing.', 'If an interviewer asks, say “four in RFC 1122, five in many books”.'),
  ],
  // 3.3
  [
    part('One link', 'It carries data one step only', 'relay', {},
      ['The <b>Link layer</b> moves data to the next device, and no further. Think of a relay race.', 'Each link has its own runner: Wi-Fi, then fibre, then Ethernet. The IP packet is the baton they pass on.'],
      'Link gets the packet to the next device.', 'Your Wi-Fi frame ends at your router. The router then makes a new frame for the next link.'),
    part('Any link', 'New wrapper, same packet', 'fourTubes', {},
      ['Each type of link has its own <b>frame</b>, which is the wrapper around the packet. Wi-Fi, Ethernet, fibre and 5G all do this differently.', 'The IP packet inside stays the same kind of packet. That is why one web page can cross all of them.'],
      'The frame changes on every link. The packet carries on.', 'You can move a server from copper to fibre without changing its IP address.'),
    part('Two addresses', 'Next stop and final stop', 'twoEnvelopes', {},
      ['A frame has a <b>MAC address</b> for the next device. The packet inside has an <b>IP address</b> for the final one.', 'For a website, the frame goes to your router, while the packet is addressed to the web server.'],
      'MAC is the next stop. IP is the final stop.', 'To see the router’s MAC address, use <code>ip neigh</code>. <b>ARP</b> finds it: section 16.'),
    part('Size limit', 'When a packet is too big', 'lowBridge', {},
      ['Every link has a largest packet size, called the <b>MTU</b>. On Ethernet it is normally 1,500 bytes. VPN links are often smaller.', 'If a packet is too big, a router can report the smaller size. The sender then uses smaller packets.'],
      'Too big for the link? Send smaller packets.', 'Small pages load but large downloads hang over the VPN? Check the MTU.'),
  ],
  // 3.4
  [
    part('Best effort', 'IP tries, but does not promise', 'balloons', {},
      ['The <b>Internet layer</b> sends each packet on its own. A packet can be lost, delayed or arrive out of order.', 'IP does not repair this. If the app needs every byte, TCP does the repair one layer up.'],
      'IP delivers packets. It does not guarantee them.', 'A little loss on a call is a short glitch. In a file download, TCP sends the missing part again.'),
    part('IP header', 'What a router can read', 'ipHeader', {},
      ['Every packet starts with a <b>header</b>. The basic IPv4 header is 20 bytes. You do not need to memorise every field.', 'Learn these first: source, destination, <b>TTL</b>, <b>protocol</b> and total length.'],
      'Source, destination, TTL and protocol matter most.', 'Protocol 6 means TCP is inside, 17 means UDP and 1 means ICMP.'),
    part('Next hop', 'Each router chooses one step', 'nextHop', { laptop: ['browser', 'Laptop', -278, 0, 0.6], r1: ['router', 'Router 1', -140, 0, 0.6], r2: ['router', 'Router 2', 0, -100, 0.6], r3: ['router', 'Router 3', 0, 110, 0.6], r4: ['router', 'Router 4', 140, 0, 0.6], web: ['server', 'Web server', 278, 0, 0.6] },
      ['No device needs to plan the whole trip. Each router reads the destination address and checks its <b>routing table</b>.', 'The table gives the <b>next hop</b>, which is the next router. That router then does the same.'],
      'Routing is one good step at a time.', 'Run <code>ip route</code> to see where your own computer sends its packets first.'),
    part('Ping', 'Asking “are you there?”', 'sonar', { laptop: ['browser', 'Laptop', -250, 10, 0.78], web: ['server', 'Web server', 250, -140, 0.6], off: ['server', 'Silent server', 250, 5, 0.6], far: ['server', 'Missing server', 250, 145, 0.6] },
      ['<b>ICMP</b> carries test and error messages for IP. <code>ping</code> sends an echo request and waits for an echo reply.', 'A reply proves the path works. An error comes from a device that could not deliver. Silence can mean many things.'],
      'No ping reply does not always mean it is down.', 'Many firewalls block ping. Test the port too: <code>nc -zv example.com 443</code>'),
  ],
  // 3.5
  [
    part('Shared line', 'Many programs, one connection', 'marbles', {},
      ['Your browser, mail and video call all use the same network link at the same time. Their packets are mixed together.', 'The <b>Transport layer</b> puts a <b>port number</b> on each piece, so it reaches the right program.'],
      'IP finds the computer. The port finds the program.', 'Web uses 443, sending mail uses 587 and SSH uses 22. Section 13 lists more.'),
    part('Count the bytes', 'TCP numbers every byte', 'byteRuler', { laptop: ['browser', 'Laptop', -225, 95, 0.8], server: ['server', 'Server', 225, 95, 0.8] },
      ['TCP gives every byte a <b>sequence number</b>. The receiver answers with an <b>ACK</b>, which names the next byte it wants.', 'If an ACK does not arrive in time, the sender sends that part again. This is how TCP repairs loss.'],
      'ACK 1461 means: I have 1 to 1460, send 1461.', 'Wireshark shows “TCP Retransmission” when this repair happens. Many of them mean packet loss.'),
    part('TCP or UDP', 'Tracked parcel or postcard', 'postcard', {},
      ['<b>UDP</b> is like a postcard. Its header is 8 bytes and it is sent without setting up a connection.', '<b>TCP</b> is like a tracked parcel. It needs 20 bytes or more, and in return it checks order and delivery.'],
      'UDP is light. TCP is reliable.', 'DNS lookups and live calls often use UDP. File transfers, databases and email use TCP.'),
    part('One connection', 'Four numbers make it unique', 'fourDials', {},
      ['A TCP connection is named by four values: your IP, your port, their IP and their port.', 'Two connections to the same site use a different port on your side. That is how replies never get mixed up.'],
      'Change one of the four and it is another connection.', 'One server on port 443 can serve thousands of users, because each user’s side is different.'),
    part('Closing', 'How a TCP connection ends', 'barriers', {},
      ['Each side closes its own direction. It sends <b>FIN</b> to say “I have finished”, and the other side answers with ACK.', 'The side that closes first waits in <b>TIME-WAIT</b> for a short time, in case late packets arrive.'],
      'Two directions, so two FINs and two ACKs.', 'Many sockets stuck in CLOSE-WAIT mean a program on that machine is not closing them.'),
  ],
  // 3.6
  [
    part('DNS', 'From a name to an address', 'phoneBook', {},
      ['People use names. The Internet layer needs an IP address. <b>DNS</b> connects the two, like a phone book.', 'DNS is an Application layer protocol. It usually uses UDP port 53, and TCP port 53 for larger answers.'],
      'DNS comes first. No address, no connection.', 'Site works by IP but not by name? Start with <code>dig example.com</code>.'),
    part('HTTPS', 'A protected tunnel for HTTP', 'pipeInPipe', {},
      ['Plain <b>HTTP</b> uses port 80 and can be read by anyone on the path. <b>HTTPS</b> uses port 443.', 'It adds <b>TLS</b>, which encrypts the data. TLS sits on top of TCP and below HTTP.'],
      'HTTPS is HTTP inside a TLS tunnel.', 'Newer HTTP/3 works differently. It runs over QUIC, which uses UDP port 443.'),
    part('Apps use HTTP', 'What a weather app really does', 'weatherApi', {},
      ['Browsers are not the only programs that use HTTP. A phone app asks a server for data with the same kind of request.', 'This is called an <b>API</b>. The answer is often <b>JSON</b>, which is plain text that programs can read easily.'],
      'An API call is an HTTP request between programs.', 'Test one yourself: <code>curl -i https://api.example.com/weather</code>. Status 200 means success.'),
    part('Test each step', 'Three commands to know', 'testBench', {},
      ['When a site fails, test in the same order the browser works. First the name, then the port, then the page.', 'The first command that fails shows you which part to fix.'],
      'dig, then nc, then curl.', 'All three work on Linux and macOS. On Windows use <code>nslookup</code> and <code>Test-NetConnection</code>.'),
  ],
  // 3.7
  [
    part('Seven into four', 'Put seven folders in four drawers', 'cabinet', {},
      ['OSI layers 1 and 2 go into <b>Link</b>. Layer 3 goes into <b>Internet</b>, and layer 4 into <b>Transport</b>.', 'Layers 5, 6 and 7 all go into <b>Application</b>.'],
      '1–2 Link, 3 Internet, 4 Transport, 5–7 Application.', 'This mapping is one of the most common networking interview questions.'),
    part('Why both exist', 'One was used, one was taught', 'timeline', {},
      ['TCP/IP was built and running by 1983. OSI was published as a full standard in 1984, with its own protocols.', 'TCP/IP was already working and free to use, so it spread. The OSI protocols are rare now, but its seven layers are still taught.'],
      'TCP/IP won in practice. OSI won as a language.', 'You will configure TCP/IP every day, and describe faults with OSI numbers.'),
    part('At work', 'How engineers mix the two', 'chat', {},
      ['In a real chat, people say “layer 3” or “layer 4”. Those are OSI numbers, even though the network runs TCP/IP.', 'So “layer 7” means Application in both models. There is no “layer 7” in TCP/IP’s own four.'],
      'Say the OSI number. Think of the TCP/IP protocol.', 'A layer 4 load balancer looks at ports. A layer 7 one can also read the HTTP request.'),
  ],
  // 3.8
  [
    part('Three tags', 'Which tag changes on the way', 'suitcase', {},
      ['Your data travels with three main tags: a MAC address, an IP address and a port.', 'Each router replaces the MAC tag for the next link. The destination IP and port normally stay the same.'],
      'MAC changes at every router. IP and port normally stay.', 'One exception is <b>NAT</b>. Your home router changes your private source address: section 19.'),
    part('TCP flags', 'Small switches with a big meaning', 'flagSwitches', {},
      ['The TCP header has <b>flags</b>, which are on or off. SYN starts a connection, ACK confirms, FIN ends it and RST stops it at once.', 'Packet tools show them as letters. In <code>tcpdump</code>, a dot means ACK.'],
      'S starts, a dot confirms, F ends, R refuses.', 'SYN out and RST back means the port is closed. SYN out and silence often means a firewall.'),
    part('MTU and MSS', 'How much data really fits', 'tape', {},
      ['On Ethernet a packet can be 1,500 bytes. The IP header takes 20 and the TCP header takes 20.', 'That leaves 1,460 bytes for data. This number is called the <b>MSS</b>. TCP options can use a little more space.'],
      'MSS = MTU − 40 for basic IPv4 and TCP headers.', 'On a VPN link with an MTU of 1,400, the MSS is 1,360.'),
    part('Read a capture', 'One tcpdump line, piece by piece', 'readDump', {},
      ['<code>tcpdump</code> prints the packets it sees. One line shows the time, who sent it, who gets it, and the TCP details.', 'This line is shortened to the parts you need first. Read it from left to right.'],
      'Who, to whom, which flags, how much data.', 'Add <code>-n</code> to show numbers instead of names. It is faster and clearer.'),
  ],
  // 3.9
  [
    part('Page load', 'Where the time goes', 'waterfall', {},
      ['Opening a page is several steps in a row: DNS, the TCP connection, TLS, then the HTTP request.', 'In this example the network trip takes 18 ms each time. The longest bar is the server preparing its answer.'],
      'Look at the longest bar first.', 'Press F12 in the browser, open Network, click a request and choose Timing.'),
    part('Four stamps', 'What each layer adds', 'passport', {},
      ['Before a request leaves your laptop, all four layers have added their part.', 'Application writes the request. Transport adds the port, Internet adds the IP address and Link adds the next stop.'],
      'No layer can be skipped.', 'Close your eyes and name all four stamps with one example each.'),
    part('Find the fault', 'Check one station at a time', 'metro', {},
      ['Use the layers as a line of stations: name, address, port, page. Stop at the first one that fails.', 'Here the name and address are fine, but the port is closed. Start the service, then carry on to the page.'],
      'Stop at the first red light and fix it there.', 'Next: section 04, <a href="#/ip-addressing/1">IP Addressing</a>, explains what 192.168.1.10 means.'),
  ],
];

export default {
  id: 'tcpip', title, subtitle, group, layer, minutes: 40, level: 'Beginner',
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
