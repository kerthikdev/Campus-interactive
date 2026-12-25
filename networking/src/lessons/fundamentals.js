import { SECTIONS } from '../sections.js';

// Networking Fundamentals. Each topic is split into parts, and every part has its own
// explanation and its own animation (`scene`, see ../scenes/fundamentals.js).
// cast: { id: [device, label, x, y, size] } places the devices for that part.
const [, title, subtitle, group, layer, , topics] = SECTIONS.find(([id]) => id === 'fundamentals');

const part = (label, heading, scene, cast, body, key, example) => ({ label, title: heading, scene, cast, body, key, example });
const laptop = (x, y, size) => ({ laptop: ['browser', 'Asha’s laptop', x, y, size] });
const peer = (x, y, size) => ({ peer: ['browser', 'Ravi’s laptop', x, y, size] });
const phone = (x, y, size) => ({ phone: ['phone', 'Ravi’s phone', x, y, size] });
const server = (x, y, size, label = 'Office server') => ({ server: ['server', label, x, y, size] });
const sw = (x, y, size) => ({ switch: ['switch', 'Switch', x, y, size] });
const router = (x, y, size, label = 'Office router') => ({ router: ['router', label, x, y, size] });
const isp = (x, y, size) => ({ isp: ['isp', 'Provider', x, y, size] });
const internet = (x, y, size) => ({ internet: ['cloud', 'Internet', x, y, size] });
const web = (x, y, size) => ({ web: ['server', 'example.com', x, y, size] });
const printer = (x, y, size) => ({ printer: ['printer', 'Printer', x, y, size] });
const corners = (size = 0.68) => Object.fromEntries([['a', 'Asha', -210, -95], ['b', 'Ravi', 210, -95], ['c', 'Meera', -210, 125], ['d', 'John', 210, 125]].map(([id, name, x, y]) => [id, ['browser', name, x, y, size]]));
const square = (size = 0.68) => { const { a, b, c, d } = corners(size); return { a, b, c: [...d.slice(0, 1), 'Meera', ...d.slice(2)], d: [...c.slice(0, 1), 'John', ...c.slice(2)] }; };

const rows = [
  // 1.0
  [
    part('The problem', 'Two devices, one photo', 'problem', { ...laptop(-210, 40, 1), ...server(210, 40, 1) },
      ['Asha has a photo on her laptop. The office server needs a copy.', 'Without a connection, the photo cannot move. A <b>network</b> gives the two devices a path and shared rules for using it.'],
      'A network lets devices exchange data.', 'Every app you use, from chat to maps, depends on this one idea.'),
    part('The office', 'One office, one local network', 'officeBuild', { ...laptop(-230, -90), ...server(230, -90), ...sw(0, 15, 0.95), ...printer(-230, 130), ...phone(230, 130) },
      ['An office rarely has just two devices. Each one connects to a <b>switch</b>, the meeting point of the local network.', 'Once connected, any device can reach any other without a cable between every pair.'],
      'Connect each device once, and it can reach them all.', '4 devices need 4 connections to a switch. Cabling every pair directly would need 6.'),
    part('The whole trip', 'From your laptop to a website', 'wholeTrip', { ...laptop(-230, -120, 0.8), ...sw(0, -120, 0.8), ...router(230, -120, 0.8), ...isp(230, 125, 0.8), ...internet(0, 125, 0.8), ...web(-230, 125, 0.8) },
      ['A request to a website leaves the office through a <b>router</b>. An internet provider and other networks carry it to the web server.', 'The rest of this section explains each stop on this trip.'],
      'Learn the path first. Every later topic explains one piece of it.', 'Laptop → switch → router → provider → internet → web server'),
  ],
  // 1.1
  [
    part('Cable', 'A wired connection', 'plugIn', { ...laptop(-255, 40, 0.9), ...peer(255, 40, 0.9) },
      ['The simplest network is two devices and one cable. When both ends are plugged in, each side detects a signal and the <b>link</b> comes up.', 'Small lights beside the port usually show it. No light often means a cable or port problem.'],
      'No link means nothing else can work. Check it first.', 'On Linux, <code>ip link</code> shows <code>state UP</code> when the link works.'),
    part('Wi-Fi', 'A wireless connection', 'radio', { ...router(0, 30, 0.95, 'Wi-Fi router'), ...phone(-245, 60, 0.85), ...laptop(245, 60, 0.85) },
      ['Wi-Fi replaces the cable with radio. The phone sends radio waves and the <b>access point</b>, often built into the router, receives them.', 'Radio is shared. Nearby devices take turns, so a busy room feels slower than a cable.'],
      'Wi-Fi is a link too. It uses radio instead of wire.', 'Walls, distance and other Wi-Fi networks all weaken the signal.'),
    part('Shared rules', 'Being connected is not enough', 'sameRules', { ...laptop(-220, 60, 0.9), ...peer(220, 60, 0.9) },
      ['Both devices must also follow the same rules. These rules are called <b>protocols</b>.', 'If one side sends data in a format the other does not know, the bits arrive but mean nothing.'],
      'Network = devices + links + shared rules.', 'Ethernet and Wi-Fi carry data on the link. IP addresses it. Topic 1.13 covers protocols.'),
  ],
  // 1.2
  [
    part('Before networks', 'Files used to travel by hand', 'sneakernet', { ...laptop(-240, 20, 0.9), ...peer(240, 20, 0.9) },
      ['Before offices had networks, people copied files to a disk and walked it to the next desk.', 'That is slow, and it leaves many copies. Soon nobody knows which copy is the newest.'],
      'Networks save time and keep one correct copy.', 'People still joke about this method. They call it “sneakernet”.'),
    part('Share a printer', 'One printer for everyone', 'printQueue', { ...laptop(-240, -100, 0.8), ...peer(-240, 110, 0.8), ...sw(-20, 5, 0.8), ...printer(205, 40, 0.95) },
      ['With a network, one printer can serve the whole office. Jobs from several people arrive together.', 'They wait in a <b>queue</b> and print one after another, so pages never mix.'],
      'Sharing hardware means buying less of it.', 'One shared printer replaces one printer per desk.'),
    part('Share files', 'One copy that everyone opens', 'sharedFolder', { ...server(0, -75, 0.85, 'File server'), ...laptop(-225, 110, 0.8), ...phone(0, 140, 0.75), ...peer(225, 110, 0.8) },
      ['The file lives on the server. Each person opens it from there.', 'The server also decides who may read or change it, and one backup covers everyone.'],
      'One stored copy gives everyone the same version.', 'Cloud drives such as Google Drive use the same idea across the internet.'),
    part('Share internet', 'One connection, many users', 'sharedUplink', { ...laptop(-250, -140, 0.7), ...phone(-250, 5, 0.7), ...peer(-250, 150, 0.7), ...router(-10, 5, 0.95), ...internet(250, 5, 0.95) },
      ['An office usually pays for one internet connection. The router sends everyone’s traffic through it.', 'Data from all users is mixed together on that link. When one person downloads a huge file, others may notice.'],
      'A shared link saves money, but its capacity is shared too.', 'Three people on a 90 Mb/s line get about 30 Mb/s each if all download at once.'),
  ],
  // 1.3
  [
    part('End devices', 'Where data starts and ends', 'endNodes', { ...laptop(-230, -80, 0.85), ...server(230, -80, 0.85), ...sw(0, 25, 0.8), ...phone(-230, 125, 0.8), ...printer(230, 125, 0.85) },
      ['A <b>node</b> is any device on the network. Laptops, phones, servers and printers are <b>end nodes</b>, also called hosts.', 'They create data or use it. Everything else exists to move data between them.'],
      'End nodes create and use data.', 'A camera, a smart TV and a cloud virtual machine are end nodes too.'),
    part('In between', 'How a switch chooses the right port', 'macTable', { ...laptop(-240, -110, 0.85), ...sw(0, -110, 0.95), ...server(240, -110, 0.85) },
      ['Switches and routers are nodes that <b>forward</b> data. A switch keeps a table of which device is on which port.', 'It reads the destination address of each frame, finds the port, and sends the frame only there. If the address is not in the table, it sends the frame to all other ports.'],
      'A switch learns addresses, then forwards precisely.', 'A switch connects devices in one network. A router connects different networks.'),
    part('Links', 'Copper, fibre and radio', 'media', {},
      ['A <b>link</b> joins two nodes. It can carry bits in three ways.', '<b>Copper</b> uses electrical signals. It is cheap and common at desks. <b>Fibre</b> uses light, so it goes far and ignores electrical noise. <b>Radio</b> needs no cable, but it is shared and easily disturbed.'],
      'The medium decides distance, speed and cost.', 'Typical choice: copper to desks, fibre between buildings, Wi-Fi for phones.'),
  ],
  // 1.4
  [
    part('Listening', 'A server waits for requests', 'listening', { ...laptop(-240, 70, 0.95), ...server(235, 70, 0.95) },
      ['A <b>server</b> is a program that waits for requests. It <b>listens</b> on a numbered <b>port</b>, like a numbered door.', 'If you knock on a port where no program is listening, the computer normally answers “connection refused”.'],
      'No program listening means no service on that port.', 'Check on Linux with <code>ss -tln</code>. Common ports: 443 HTTPS, 80 HTTP, 22 SSH.'),
    part('Ask and answer', 'Request, work, response', 'askAnswer', { ...laptop(-225, 60, 1), ...server(225, 60, 1) },
      ['The <b>client</b> starts the exchange with a request. The server does the work and sends a response.', 'The server does not start this exchange. It answers when asked.'],
      'Clients ask first. Servers answer.', 'If a page is slow, find out which step is slow: asking, working or answering.'),
    part('Many clients', 'One server, many clients', 'manyClients', { ...laptop(-245, -130, 0.72), ...phone(-245, 15, 0.72), ...peer(-245, 160, 0.72), ...server(190, 20, 1) },
      ['A server handles many clients. Requests that arrive together may wait in a line.', 'As the line grows, every user waits longer. Teams then add more servers and share the work between them.'],
      'A growing queue is the first sign of an overloaded server.', 'A <b>load balancer</b> spreads requests across several servers. Section 22 covers it.'),
    part('Roles can change', 'A server can also be a client', 'roleSwap', { ...laptop(-240, 40, 0.9), web: ['server', 'Web server', 0, 40, 0.9], db: ['server', 'Database', 240, 40, 0.9] },
      ['Client and server are <b>roles</b>, not types of machine. The web server answers the laptop.', 'To build that answer, it asks a database. For that moment, the web server is the client.'],
      'Whoever starts the request is the client.', 'Real systems are chains of these exchanges: browser → web → API → database.'),
  ],
  // 1.5
  [
    part('Both roles', 'Peers ask and answer', 'swapFiles', { ...laptop(-215, 40, 1), ...peer(215, 40, 1) },
      ['In a <b>peer-to-peer</b> network, every device can be both client and server.', 'Asha and Ravi send files straight to each other. No central server stores them.'],
      'A peer is a client and a server at once.', 'AirDrop and many video calls send data directly between devices when they can.'),
    part('Swarm', 'Many peers share the work', 'swarm', corners(0.7),
      ['A large file is cut into pieces. Each peer downloads the pieces it misses and uploads the pieces it has.', 'More peers bring more upload capacity, so popular files can get faster.'],
      'In a swarm, every downloader also helps upload.', 'BitTorrent uses this method. Many Linux systems offer their installers this way.'),
    part('Peers leave', 'When a peer goes offline', 'peerLeaves', { ...laptop(-215, 40, 0.95), peer: ['browser', 'Ravi’s laptop', 215, -95, 0.8], third: ['browser', 'Meera’s laptop', 215, 125, 0.8] },
      ['Peers are ordinary devices, so they come and go. If the only copy leaves, the file is gone.', 'Peer networks survive by keeping several copies. A central server is easier to back up, secure and control.'],
      'Peers give resilience only when copies exist elsewhere.', 'Offices usually choose servers because access, backups and logs stay in one place.'),
  ],
  // 1.6
  [
    part('PAN', 'Personal area network', 'pan', { ...phone(0, 10, 0.95), earbuds: ['earbuds', 'Earbuds', 225, 90, 0.75], watch: ['browser', 'Laptop', -225, 90, 0.75] },
      ['A <b>PAN</b> connects the devices around one person, usually over Bluetooth.', 'The range is short, often about 10 metres. That saves battery and limits who can listen in.'],
      'PAN: one person, a few metres.', 'Phone with earbuds, watch with phone, wireless mouse with laptop.'),
    part('LAN', 'Local area network', 'lan', { ...sw(0, -20, 0.8), ...laptop(-190, -40, 0.72), ...server(190, -40, 0.75), ...printer(0, 105, 0.75) },
      ['A <b>LAN</b> covers one place, such as a home, office or school floor. One owner controls it.', 'Distances are short, so it is fast. 1 Gb/s to each desk is common, with delays below a millisecond.'],
      'LAN: one place, one owner, high speed.', 'Your home Wi-Fi and the devices on it form a LAN.'),
    part('MAN', 'Metropolitan area network', 'man', { west: ['isp', 'West office', -205, 95, 0.7], east: ['isp', 'East office', 205, 95, 0.7], dc: ['server', 'Data centre', 0, 134, 0.7] },
      ['A <b>MAN</b> links several sites across one city. A provider or city usually runs the fibre.', 'Many are built as a ring. If the fibre is cut in one place, traffic can go the other way.'],
      'MAN: many sites, one city.', 'A university with campuses across town, or a city’s traffic-camera network.'),
    part('WAN', 'Wide area network', 'wan', { office: ['browser', 'Chennai', -255, 100, 0.8], web: ['server', 'London', 255, 100, 0.8] },
      ['A <b>WAN</b> connects networks across countries. Companies rent these links from providers.', 'Distance adds delay you cannot remove. Light in fibre covers about 200,000 km each second.'],
      'WAN: long distance, and distance costs time.', '8,200 km ÷ 200,000 km/s = 41 ms one way. Real routes are longer, so expect more.'),
  ],
  // 1.7
  [
    part('Your provider', 'How you join the internet', 'tiers', { h1: ['router', 'Home', -215, 155, 0.7], h2: ['router', 'Office', 0, 155, 0.7], h3: ['router', 'School', 215, 155, 0.7], isp: ['isp', 'Provider', 0, 12, 0.85], internet: ['cloud', 'Internet', 0, -155, 0.8] },
      ['An <b>ISP</b>, or internet service provider, connects homes and offices to the wider internet.', 'The link between you and the provider is called the <b>last mile</b>. It is often the slowest part of the path.'],
      'Your ISP is your way in. It is not the internet itself.', 'Last-mile options: fibre, cable TV line, phone line, mobile or satellite.'),
    part('Joined networks', 'A network of networks', 'netOfNets', { ...laptop(-258, 95, 0.68), ...web(258, 95, 0.68) },
      ['The internet is tens of thousands of separate networks that agree to connect.', 'Each has its own owner. Routers tell each other which addresses they can reach using a protocol called <b>BGP</b>.'],
      'Nobody owns the whole internet.', 'Each network has an AS number. Networks often meet in shared buildings called internet exchanges.'),
    part('Finding a way', 'Traffic can go around a failure', 'reroute', { ...laptop(-265, 5, 0.7), r1: ['router', 'Router 1', -100, -115, 0.7], r2: ['router', 'Router 2', 100, -115, 0.7], r3: ['router', 'Router 3', -100, 125, 0.7], r4: ['router', 'Router 4', 100, 125, 0.7], ...server(265, 5, 0.7, 'Web server') },
      ['There are many paths between two places. When a link fails, routers tell each other and choose another path.', 'Some packets may be lost during the change. Protocols such as TCP send them again.'],
      'Many paths make the internet hard to break.', 'Switching paths can take less than a second inside one network, or minutes between networks.'),
  ],
  // 1.8
  [
    part('Bandwidth', 'How much a link can carry', 'pipes', {},
      ['<b>Bandwidth</b> is the most data a link can carry each second. We measure it in <b>bits per second</b>.', 'A bigger link does not make each bit travel faster. It lets more bits travel side by side.'],
      'Bandwidth is the width of the road, not the speed limit.', '100 MB = 800 megabits. At 10 Mb/s that takes 80 s. At 100 Mb/s it takes 8 s.'),
    part('Throughput', 'How much really arrives', 'speedometer', {},
      ['<b>Throughput</b> is the rate you really get. It is always lower than the bandwidth.', 'Headers use some capacity. Other users, lost packets and busy devices use more.'],
      'Bandwidth is promised. Throughput is measured.', 'Measure it with <code>iperf3</code> between two machines, or with a speed test.'),
    part('Bottleneck', 'The slowest link decides', 'bottleneck', {},
      ['A path has many links. The slowest one, called the <b>bottleneck</b>, limits the whole path.', 'Packets pile up in front of it. When the waiting space is full, new packets are dropped.'],
      'Upgrade the slowest link. Upgrading others changes nothing.', '1,000 → 100 → 1,000 Mb/s gives you at most 100 Mb/s end to end.'),
    part('Bits and bytes', 'Why downloads look 8 times slower', 'bitsBytes', {},
      ['One <b>byte</b> is 8 <b>bits</b>. Links are sold in megabits (Mb). Files are shown in megabytes (MB).', 'So divide the link speed by 8 to estimate your best download speed.'],
      'Small b means bits. Big B means bytes. 8 bits = 1 byte.', '100 Mb/s ÷ 8 = 12.5 MB/s. Seeing 11 MB/s on that link is healthy.'),
  ],
  // 1.9
  [
    part('Round trip', 'Latency is waiting time', 'stopwatch', { ...laptop(-230, 70, 0.95), ...server(230, 70, 0.95, 'example.com') },
      ['<b>Latency</b> is how long data takes to arrive. <b>Round-trip time</b> (RTT) measures there and back.', '<code>ping</code> sends a small probe and reports the round-trip time.'],
      'Ping shows the time for a full round trip.', '<code>ping -c 4 example.com</code> → <code>time=18.2 ms</code>'),
    part('Four causes', 'Where the time goes', 'delayParts', { r1: ['router', 'Router 1', -215, 5, 0.9], r2: ['router', 'Router 2', 230, 5, 0.9] },
      ['Every hop adds four small delays: <b>processing</b> the address, <b>queueing</b> behind others, <b>transmission</b> onto the link, and <b>propagation</b> over the distance.', 'Only queueing changes from moment to moment, so it causes most sudden slowness.'],
      'Distance sets the minimum. Queues add the surprises.', 'A 1,500-byte packet needs 0.12 ms to enter a 100 Mb/s link: 12,000 bits ÷ 100,000,000.'),
    part('Jitter', 'When delay keeps changing', 'jitter', {},
      ['<b>Jitter</b> is how much the delay changes from packet to packet.', 'Calls and games suffer most, because sound and movement must arrive at an even pace. Apps hold a small buffer to hide it.'],
      'Steady 40 ms is better for a call than 10 to 90 ms.', 'Changes here: 6.6, 5.7 and 12.4 ms. Their average is 8.2 ms.'),
    part('Not bandwidth', 'Fast links can still feel slow', 'satellite', { ...laptop(-230, 80, 0.85), ...server(230, 80, 0.85, 'Web server') },
      ['A high-orbit satellite link can have plenty of bandwidth, yet each round trip takes about 600 ms.', 'A web page needs several round trips. High latency makes it feel slow, however wide the link is.'],
      'Buying more bandwidth does not fix high latency.', 'Low-orbit satellites fly at about 550 km, so their round trips are often 25 to 60 ms.'),
  ],
  // 1.10
  [
    part('Cut into pieces', 'Data travels in small pieces', 'slice', {},
      ['Networks do not send a photo in one block. The sender cuts it into small pieces called <b>packets</b>.', 'Small pieces let many users share a link. If one piece is lost, only that piece is sent again.'],
      'Small pieces are easy to share and cheap to repeat.', '5,840 bytes ÷ 1,460 bytes per piece = 4 packets.'),
    part('Inside a packet', 'Headers are the labels', 'headerView', {},
      ['Each packet carries your data, the <b>payload</b>, plus <b>headers</b> that say where it goes and where it fits.', 'Ethernet normally carries packets of up to 1,500 bytes. This limit is the <b>MTU</b>.'],
      'Header = delivery details. Payload = your data.', '1,500 − 20 (IP) − 20 (TCP) = 1,460 bytes of data in each packet.'),
    part('Put in order', 'Pieces can arrive out of order', 'reorder', { ...laptop(-245, 0, 0.8), ...server(245, 0, 0.8) },
      ['Packets are independent, so a later piece can arrive first.', 'TCP numbers the data. The receiver uses the numbers to put it back in the right order.'],
      'Order numbers rebuild the original data.', 'Arrived: 3, 1, 2, 4 → delivered to the program: 1, 2, 3, 4.'),
    part('Send again', 'What happens when a piece is lost', 'retransmit', { ...laptop(-235, 40, 0.95), ...server(235, 40, 0.95) },
      ['Busy routers sometimes drop packets. The receiver tells the sender what it is still missing.', 'TCP then sends the missing piece again. UDP does not, so live calls simply skip it.'],
      'TCP repeats lost data. UDP leaves that to the app.', 'Loss above about 1% is often noticeable. Check it with <code>ping</code> or <code>mtr</code>.'),
  ],
  // 1.11
  [
    part('Reserved line', 'Circuit switching', 'circuit', { ...phone(-265, 5, 0.75), s1: ['switch', 'Exchange 1', -90, 5, 0.75], s2: ['switch', 'Exchange 2', 90, 5, 0.75], phone2: ['phone', 'Office phone', 265, 5, 0.75] },
      ['Old telephone networks reserved a full path for each call. This is <b>circuit switching</b>.', 'Quality is steady, but silence still uses the line. When every line is taken, new callers hear a busy tone.'],
      'Reserved capacity is steady but often wasted.', 'A classic phone call reserved 64 kb/s in each direction, even during silence.'),
    part('Shared line', 'Why packets waste less', 'slots', {},
      ['With <b>packet switching</b>, nobody owns a turn. Whoever has data uses the next space.', 'People rarely send all the time, so the same link serves many more users. The cost is that packets sometimes wait.'],
      'Sharing fills the gaps that reserving leaves empty.', 'The internet uses packet switching. Modern phone calls are carried as packets too.'),
    part('Separate paths', 'Packets can take different routes', 'twoPaths', { ...laptop(-255, 5, 0.8), r1: ['router', 'Router A', 0, -110, 0.85], r2: ['router', 'Router B', 0, 120, 0.85], ...server(255, 5, 0.8) },
      ['Each packet carries its own address, so routers can send packets over different paths.', 'Routers usually keep one conversation on one path. When paths change, packets can arrive out of order.'],
      'Every packet can find its own way.', 'Sent 1, 2, 3, 4. Arrived 1, 3, 4, 2. TCP restores the order.'),
  ],
  // 1.12
  [
    part('Bus', 'Bus: one shared cable', 'bus', { a: ['browser', 'Asha', -220, -110, 0.65], b: ['browser', 'Ravi', -60, 115, 0.65], c: ['browser', 'Meera', 130, -110, 0.65], d: ['browser', 'John', 230, 115, 0.65] },
      ['Every device taps into one cable, and every device hears every signal. Only one can send at a time.', 'A break leaves the cable without its end pieces. Signals bounce back and the whole bus usually stops.'],
      'Bus: cheap and simple, but one break stops everyone.', 'Early Ethernet worked this way. Cars still use a bus called CAN.'),
    part('Star', 'Star: everyone meets at a switch', 'star', { ...corners(0.72), hub: ['switch', 'Switch', 0, 15, 0.9] },
      ['Each device has its own cable to a central switch. One broken cable affects one device.', 'The switch is the weak point. If it fails, everyone is offline.'],
      'Star: easy to fix, but protect the centre.', 'Nearly every office and home network is a star.'),
    part('Ring', 'Ring: a closed loop', 'ring', square(0.72),
      ['Each device connects to two neighbours, and data travels around the loop.', 'In a simple ring, one break stops the traffic. Modern rings notice the break and send data the other way.'],
      'Ring: one break is survivable if traffic can turn around.', 'Used for city fibre and factory networks.'),
    part('Mesh', 'Mesh: many paths', 'mesh', square(0.72),
      ['In a <b>full mesh</b>, every device links to every other. If a link fails, traffic uses another.', 'The cost grows quickly. The number of links is n × (n − 1) ÷ 2.'],
      'Mesh: the most reliable, and the most cabling.', '4 devices need 6 links. 10 devices need 45. So real networks mesh only key routers.'),
    part('Hybrid', 'Hybrid: combine them', 'hybrid', { a: ['browser', 'Asha', -225, -130, 0.58], b: ['browser', 'Ravi', -225, 145, 0.58], c: ['browser', 'Meera', 225, -130, 0.58], d: ['browser', 'John', 225, 145, 0.58], s1: ['switch', 'Floor 1', -165, 0, 0.78], s2: ['switch', 'Floor 2', 165, 0, 0.78] },
      ['Real networks mix layouts. Each floor is a star, and two links join the floors.', 'The spare link is used if the first one fails. A protocol called <b>STP</b> stops frames from looping between them.'],
      'Hybrid: simple at the desk, spare paths in the core.', 'Ask of any design: what stops working if this link fails?'),
  ],
  // 1.13
  [
    part('What it defines', 'A protocol is an agreed conversation', 'ladder', { ...laptop(-205, -125, 0.72), ...server(205, -125, 0.72) },
      ['A <b>protocol</b> sets three things: the <b>format</b> of messages, their <b>order</b>, and what to do about <b>errors</b>.', 'Both sides follow the same script, so each knows what comes next.'],
      'Protocol = format + order + error handling.', 'TCP starts with a three-step greeting: SYN, SYN-ACK, ACK.'),
    part('Working together', 'Protocols wrap each other', 'nesting', {},
      ['One request uses several protocols. Each does one job and wraps the one above it.', 'So you can change one without touching the rest. The same web page works over cable or Wi-Fi.'],
      'Each protocol does one job.', 'The <a href="#/osi/1">OSI model</a> in section 02 gives these jobs names and numbers.'),
    part('Who decides', 'Standards let any brand work together', 'standards', {},
      ['Standards groups publish the rules, so a laptop from one company works with a router from another.', 'The <b>IETF</b> writes internet rules called RFCs. The <b>IEEE</b> defines Ethernet and Wi-Fi.'],
      'Open standards let equipment from any brand connect.', 'RFCs are free to read at rfc-editor.org.'),
    part('Real messages', 'A protocol you can read', 'httpTalk', {},
      ['<b>HTTP/1.1</b> is plain text, so you can see the format yourself.', 'The browser names a method, a page and a website. The server answers with a status code, details and the page.'],
      'Status 200 means success. 404 means not found.', 'Try <code>curl -v http://example.com</code> to see both sides of the conversation.'),
  ],
  // 1.14
  [
    part('Leave the office', 'From laptop to office router', 'rewrite', { ...laptop(-250, -95, 0.72), ...sw(-90, -95, 0.72), ...router(85, -95, 0.78), isp: ['isp', 'Provider', 250, -95, 0.72] },
      ['The laptop first uses <b>DNS</b> to turn example.com into an IP address. The server is in another network, so it sends the packet to its router.', 'The switch forwards it by <b>MAC address</b>. The router then replaces the MAC addresses for the next link and lowers the <b>TTL</b> by one.'],
      'MAC addresses change at every router. The destination IP stays the same.', 'Home and office routers also change your private source IP. This is NAT, covered in section 19.'),
    part('Cross the internet', 'Router to router', 'acrossInternet', { ...router(-255, 20, 0.85), ...isp(-85, 20, 0.85), ...internet(85, 20, 0.85), ...web(255, 20, 0.85) },
      ['Each router reads the destination IP and passes the packet to the next hop. No router knows the whole path in advance.', 'Small delays add up along the way.'],
      'Every router decides only the next hop.', 'One way here takes about 9.1 ms, half of the 18.2 ms round trip you measured.'),
    part('Trace it', 'See the path with traceroute', 'traceroute', { ...laptop(-255, -100, 0.75), ...router(-85, -100, 0.75), ...isp(85, -100, 0.75), ...web(255, -100, 0.75) },
      ['<b>Traceroute</b> sends probes with a small hop limit. TTL 1 expires at the first router, which reports back.', 'TTL 2 reaches the second router, and so on. Each reply reveals one hop.'],
      'Traceroute finds each hop by letting probes expire.', 'A row of <code>* * *</code> often means that router does not answer probes. Traffic may still pass.'),
    part('The page appears', 'The reply comes home', 'pageLoads', {},
      ['The server’s reply is cut into packets and returns to the laptop. TCP puts the data in order.', 'The browser reads it and draws the page. You now know every stop on the trip.'],
      'Devices, links, packets and protocols work together every time.', 'Next: section 02 gives each of these jobs a layer.'),
  ],
];

export default {
  id: 'fundamentals', title, subtitle, group, layer, minutes: 45, level: 'Beginner',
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
