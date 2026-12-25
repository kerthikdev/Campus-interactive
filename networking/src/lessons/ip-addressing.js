import { SECTIONS } from '../sections.js';

// IP Addressing. Each topic is split into parts, and every part has its own explanation and
// its own animation (`scene`, see ../scenes/ip-addressing.js).
// cast: { id: [device, label, x, y, size, { tip }] } places the devices for that part.
const [, title, subtitle, group, layer, , topics] = SECTIONS.find(([id]) => id === 'ip-addressing');

/** Examples offered by the address checker on the last page. */
export const presets = ['192.168.1.10/24', '10.20.30.40', '172.20.0.5', '203.0.113.10', '127.0.0.1', '169.254.37.5', '192.168.1.255/24', '224.0.0.251', '2001:db8:1::10', 'fe80::1', 'fd12:3456:789a::1', '::1'];

const part = (label, heading, scene, cast, body, key, example) => ({ label, title: heading, scene, cast, body, key, example });

const rows = [
  // 4.0
  [
    part('Why addresses', 'Every device needs an address', 'street', {},
      ['A letter needs a street and a house number. Data needs an <b>IP address</b>.', 'The first part finds the network, like the street. The last part finds the device, like the house.'],
      'No address, no delivery.', 'Your phone gets an IP address each time it joins a Wi-Fi network.'),
    part('Read one', 'Three pieces to look for', 'addressBlocks', {},
      ['Engineers write an address like <code>192.168.1.10/24</code>. It has three pieces.', 'The <b>network part</b> says which network. The <b>host part</b> says which device. The <b>prefix</b> says where one ends and the other begins.'],
      'Network, host, prefix. Look for all three.', 'You will see this format in Linux, in routers and in every cloud console.'),
    part('Four settings', 'What a device needs to get online', 'settingsForm', {},
      ['An IP address is not enough on its own. A device also needs a <b>subnet mask</b>, a <b>gateway</b> and a <b>DNS server</b>.', 'If one of them is wrong, part of the network stops working. This section explains each one.'],
      'Address, mask, gateway, DNS.', 'See yours with <code>ipconfig /all</code> on Windows, or <code>ip addr</code> and <code>ip route</code> on Linux.'),
  ],
  // 4.1
  [
    part('On the card', 'The address belongs to the network card', 'interfaces', {},
      ['We say “the laptop’s IP address”. In fact, the address belongs to a network <b>interface</b>, such as the Wi-Fi card.', 'A laptop on Wi-Fi and cable at the same time has two interfaces, so it has two addresses.'],
      'One address per interface, not per device.', 'A router has at least two: one inside your network and one outside.'),
    part('IP and MAC', 'New network, new IP address', 'moveHouse', {},
      ['An IP address tells where a device is. Move to another network and it gets another IP address.', 'The <b>MAC address</b> tells which network card it is. It normally stays the same.'],
      'IP says where. MAC says which card.', 'Phones now use a random MAC address on each Wi-Fi network, to protect your privacy.'),
    part('Conflict', 'Two devices with the same address', 'duplicate', { switch: ['switch', 'Switch', 0, -90, 0.8], a: ['browser', 'Asha', -215, 95, 0.78], b: ['browser', 'Ravi', 215, 95, 0.78] },
      ['Inside one network, every address must be different. If two devices use the same one, replies go to the wrong place.', 'This is called an <b>IP conflict</b>. The connection works, stops, and works again.'],
      'One address, one device in a network.', 'It often happens when someone types an address that DHCP also gives out.'),
  ],
  // 4.2
  [
    part('32 bits', 'Four numbers made from 32 bits', 'bricks', {},
      ['An IPv4 address is 32 <b>bits</b>. Nobody wants to read 32 ones and zeros, so we split them into four groups of 8.', 'Each group is called an <b>octet</b>. We write it as a normal number and put dots between them.'],
      '4 octets × 8 bits = 32 bits.', '32 bits give 4,294,967,296 possible addresses.'),
    part('0 to 255', 'Why no number is above 255', 'gauge', {},
      ['Eight bits can make 256 different values. Counting starts at 0, so the biggest value is 255.', 'If you see 256 or more in an address, someone made a typing mistake.'],
      'Each octet is 0 to 255.', '8 bits all set to 1 is 11111111, which is 255.'),
    part('Valid or not', 'Check an address in seconds', 'inspector', {},
      ['A valid IPv4 address has exactly four numbers, and each is from 0 to 255.', 'Look for the common mistakes: a number that is too big, one number missing, or one too many.'],
      'Four numbers, three dots, nothing above 255.', 'Many “network” tickets are only a wrong digit. Read the address again first.'),
  ],
  // 4.3
  [
    part('Bit values', 'Each place has a weight', 'balance', {},
      ['The eight bits in an octet have fixed values: 128, 64, 32, 16, 8, 4, 2 and 1.', 'To make 192 you need 128 and 64. Those two bits are 1 and the rest are 0.'],
      '128, 64, 32, 16, 8, 4, 2, 1. Learn this row.', 'Each value is half of the one before it, so you can always rebuild the row.'),
    part('To decimal', 'Add the bits that are on', 'bulbs', {},
      ['Think of eight light bulbs. A 1 means the bulb is on, and a 0 means it is off.', 'Add the values of the bulbs that are on. For 00001010, that is 8 + 2 = 10.'],
      'Binary to decimal: add the ones.', 'Try 10101000. That is 128 + 32 + 8 = 168.'),
    part('To binary', 'Subtract the biggest value', 'stairsDown', {},
      ['Start with the number, such as 168. Subtract the biggest value that fits and write a 1 for it.', 'Repeat with what is left, until you reach 0. Every value you did not use gets a 0.'],
      'Decimal to binary: subtract until zero.', 'Do this by hand for exams. At work, a calculator in programmer mode does it.'),
  ],
  // 4.4
  [
    part('Two parts', 'The building and the flat', 'apartment', {},
      ['Every IP address has two parts. The <b>network part</b> is like the building. The <b>host part</b> is like the flat number.', 'All devices in one network share the network part. Each has its own host part.'],
      'Same network part, different host part.', '192.168.1.10 and 192.168.1.20 are in the same building when the prefix is /24.'),
    part('Where to split', 'The prefix moves the line', 'slider', {},
      ['The <b>prefix</b>, such as /24, tells how many bits belong to the network. The rest belong to devices.', 'More network bits mean fewer addresses for devices. The line can sit at any bit, not only at a dot.'],
      'Longer prefix, smaller network.', '/24 has 256 addresses and /16 has 65,536. AWS lets a VPC network be from /16 to /28.'),
    part('Near or far', 'Is it in my network?', 'compare', {},
      ['Before sending, your device compares the network part of its own address with the destination.', 'If they match, it sends directly. If they are different, it sends to the router.'],
      'Same network part: direct. Different: router.', 'Your device does this check for every new destination, thousands of times a day.'),
  ],
  // 4.5
  [
    part('What it does', 'A sheet with a window', 'stencil', {},
      ['The <b>subnet mask</b> is the older way to write the prefix. Its ones cover the network part and its zeros cover the host part.', '<code>255.255.255.0</code> has 24 ones, so it means the same as /24.'],
      'Ones mean network. Zeros mean host.', 'Windows asks for the mask. Linux and cloud tools show the prefix.'),
    part('Find the network', 'How the mask gives the answer', 'andMachine', {},
      ['Put the address and the mask together, one number at a time. Where the mask is 255, the number passes. Where it is 0, the result is 0.', 'Computers do this with an operation called <b>AND</b>. The result is the <b>network address</b>.'],
      'Address AND mask = network address.', '192.168.1.10 with 255.255.255.0 gives 192.168.1.0.'),
    part('Three to know', 'Three common masks', 'pies', {},
      ['Three masks end exactly at a dot: <b>/8</b>, <b>/16</b> and <b>/24</b>. They are the easiest to read.', 'Other masks, such as 255.255.255.192, split inside a number. Section 05 shows how to work with those.'],
      '/8, /16 and /24 end at a dot.', 'A wrong mask is hard to spot: some devices work and others do not.'),
  ],
  // 4.6
  [
    part('Five classes', 'The first number decided the size', 'spectrum', {},
      ['Before 1993, the first number of an address decided its <b>class</b>, and the class decided the size of the network.', 'A, B and C were for normal networks. D is for multicast, and E is reserved.'],
      'A is /8, B is /16, C is /24.', 'Exams still ask this. The numbers 0 and 127 are special and are not normal networks.'),
    part('The problem', 'Too small or much too big', 'shoeBoxes', {},
      ['Only three sizes existed. A company with 500 devices was too big for a class C and far too small for a class B.', 'It took a class B and wasted more than 65,000 addresses. The internet was running out.'],
      'Three sizes do not fit everyone.', 'Today that company would get a /23, which has room for 510 devices.'),
    part('Today', 'Classes ended in 1993', 'museum', {},
      ['<b>CIDR</b> replaced classes in 1993. Now the prefix is always written, and a network can be any size.', 'You will still hear “class C” from some people. They usually mean a /24.'],
      'Never guess from the class. Read the prefix.', '10.1.1.0/24 starts with 10, but it is a /24 network, not a /8.'),
  ],
  // 4.7
  [
    part('Three ranges', 'Addresses for inside use', 'threePools', {},
      ['Three ranges are set aside for <b>private</b> networks. Anyone can use them inside, without asking.', 'They are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. The rule is in RFC 1918.'],
      'Starts with 10, 172.16 to 172.31, or 192.168.', 'Homes mostly use 192.168. Cloud networks often use 10.'),
    part('The 172 trap', 'Not every 172 address is private', 'trap172', {},
      ['Only 172.16 to 172.31 is private. So 172.15 and 172.32 are public addresses that belong to someone.', 'This mistake is common in firewall rules, and in interviews.'],
      '172.16 to 172.31. Nothing outside it.', 'Docker’s default network is usually 172.17.0.0/16, which is private.'),
    part('Used again', 'Many homes, same address', 'twinHomes', { t1: ['browser', 'Asha', -212, 52, 0.66], t2: ['browser', 'Ravi', 212, 52, 0.66], cloud: ['cloud', 'Internet', 0, -120, 0.75] },
      ['Millions of homes use 192.168.1.10 at the same time. That is fine, because each one is in a separate network.', 'From outside, each home is seen by the <b>public address</b> of its router.'],
      'Private addresses can repeat in separate networks.', 'It becomes a problem when you join two companies by VPN and both use 192.168.1.0/24.'),
    part('Going online', 'Why private needs NAT', 'passControl', {},
      ['Routers on the internet do not carry private addresses. So how does your laptop reach a website?', 'Your router swaps the private address for its public one. This is called <b>NAT</b>.'],
      'Private inside. NAT at the door. Public outside.', 'Section 19 shows how the router brings the replies back to the right device.'),
  ],
  // 4.8
  [
    part('Who gives them', 'From the world down to you', 'cake', {},
      ['Public addresses must be unique, so one organisation manages them all: <b>IANA</b>.', 'IANA gives large blocks to five regional registries, such as APNIC for Asia Pacific. They give blocks to providers, and your provider gives one to you.'],
      'IANA, then region, then provider, then you.', 'Look up who holds an address with <code>whois</code>, followed by the address.'),
    part('Your public IP', 'What a website sees', 'mirror', { laptop: ['browser', 'Laptop', -246, 20, 0.8], router: ['router', 'Router', -76, 20, 0.8] },
      ['Your laptop shows a private address. A “what is my IP” website shows a different one.', 'Both are right. The website sees the public address of your router, after NAT.'],
      'Inside you see private. Outside they see public.', 'When you ask someone to allow your IP in a firewall, give them the public one.'),
    part('Stay safe', 'Public means anyone can knock', 'knocks', { web: ['server', 'Your server', 236, 0, 0.95] },
      ['A server with a public address can be reached from anywhere. Automatic scans usually find it within minutes.', 'Open only the ports people need. Keep admin ports, such as 22 for SSH, closed to the world.'],
      'Reachable by users also means reachable by attackers.', 'In the cloud, never allow port 22 or 3389 from 0.0.0.0/0. Use a VPN or your own IP.'),
  ],
  // 4.9
  [
    part('Talk to yourself', 'It never leaves the device', 'boomerang', { laptop: ['browser', 'Laptop', -205, 20, 0.95], switch: ['switch', 'Switch', 216, 10, 0.8] },
      ['<b>127.0.0.1</b> always means “this same device”. The data goes into the network software and comes straight back.', 'It is called <b>loopback</b>, and its name is <b>localhost</b>. It works even with no cable and no Wi-Fi.'],
      '127.0.0.1 is always me.', 'The whole 127.0.0.0/8 range is loopback. In IPv6 it is <code>::1</code>.'),
    part('127 or 0.0.0.0', 'Who can reach your app?', 'innerDoor', {},
      ['An app that listens on 127.0.0.1 can only be reached from the same computer.', 'An app that listens on <b>0.0.0.0</b> can be reached through every network card, so others can connect too.'],
      '127.0.0.1 is private. 0.0.0.0 is open to all.', '“Works on my machine only”? Check the listen address with <code>ss -tln</code>.'),
    part('In containers', 'Each container has its own localhost', 'containers', {},
      ['Inside a container, 127.0.0.1 is the container itself. It is not your laptop and not another container.', 'To reach the database container, use its name. Docker’s own networks can turn that name into an address.'],
      'Localhost in a container is only that container.', '“Connection refused” to localhost:5432 inside Docker is almost always this mistake.'),
  ],
  // 4.10
  [
    part('No DHCP', 'The address you get when nobody answers', 'dispenser', { phone: ['phone', 'Phone', -200, 50, 0.95] },
      ['Most devices ask a <b>DHCP</b> server for an address. If nobody answers, some pick one themselves from 169.254.0.0/16.', 'This is a <b>link-local</b> address. Windows calls it APIPA.'],
      '169.254 usually means: DHCP did not answer.', 'Seeing 169.254 in <code>ipconfig</code> is a clue, not a normal setting.'),
    part('How far it goes', 'Neighbours only', 'pond', { phone: ['phone', 'Phone', -215, 62, 0.75], laptop: ['browser', 'Laptop', -28, 62, 0.75], router: ['router', 'Router', 156, -14, 0.65], web: ['cloud', 'Internet', 284, -14, 0.5] },
      ['Devices with link-local addresses can talk to neighbours on the same link.', 'Routers never forward these addresses, so there is no internet.'],
      'Link-local stays on the link.', 'AWS, Azure and Google Cloud use 169.254.169.254 to give a server information about itself.'),
    part('Fix it', 'Find out why DHCP failed', 'clipboard', {},
      ['Do not type an address by hand. Find out why the device got no answer.', 'Check the cable or Wi-Fi first. Then see if other devices have the same problem, and check the DHCP server.'],
      'One device: check the device. All devices: check DHCP.', 'Ask again with <code>ipconfig /release</code> and then <code>ipconfig /renew</code> on Windows.'),
  ],
  // 4.11
  [
    part('Two reserved', 'First and last are not for devices', 'parkingLot', {},
      ['In every normal subnet, two addresses are reserved. The first is the <b>network address</b>, which names the network.', 'The last is the <b>broadcast address</b>, which reaches everyone. Devices use the ones between.'],
      'First names it. Last reaches all.', 'In 192.168.1.0/24, devices can use .1 to .254. Clouds reserve a few more.'),
    part('All 0, all 1', 'Why those two are special', 'flags8', {},
      ['Look at the host bits. In the network address they are all 0. In the broadcast address they are all 1.', 'Any mix in between is a normal device address. This rule works for every subnet size.'],
      'All zeros: network. All ones: broadcast.', 'So in a /25, the first network ends at .127, not .255.'),
    part('How many fit', 'Count the usable addresses', 'calculator', {},
      ['Take 2 and raise it to the number of host bits. Then subtract 2 for the reserved addresses.', 'A /24 has 8 host bits, so 2<sup>8</sup> − 2 = 254 devices.'],
      'Usable = 2^host bits − 2.', 'Two exceptions: /31 for a link between two routers, and /32 for a single address.'),
  ],
  // 4.12
  [
    part('Unicast', 'One sender, one receiver', 'spotlight', {},
      ['<b>Unicast</b> goes to one device. Most of your traffic is unicast: web pages, email, video calls and SSH.', 'Other devices on the switch normally do not receive it.'],
      'Unicast: one to one.', 'The destination is a normal device address, such as 192.168.1.20.'),
    part('Broadcast', 'One sender, everyone in the network', 'megaphone', {},
      ['<b>Broadcast</b> goes to every device in the local network. Each one must stop and look at it.', 'Routers do not pass it on. That is one reason to split a big network into smaller ones.'],
      'Broadcast: one to all, inside one network.', 'DHCP and ARP use broadcast. IPv6 has no broadcast at all and uses multicast.'),
    part('Multicast', 'One sender, only the members', 'radioClub', {},
      ['<b>Multicast</b> goes to a group. Devices that want the data join the group’s address.', 'IPv4 groups use 224.0.0.0 to 239.255.255.255.'],
      'Multicast: one to those who joined.', '224.0.0.251 is used by mDNS, which helps your laptop find a printer nearby.'),
  ],
  // 4.13
  [
    part('Static', 'You set it and it stays', 'stone', {},
      ['A <b>static</b> address is typed by hand. It stays the same until someone changes it.', 'It is useful for devices that others must always find, but you must write it down and avoid repeats.'],
      'Static: set by hand, never moves.', 'Keep a list of static addresses. Many teams use an IPAM tool for this.'),
    part('Dynamic', 'You borrow it from DHCP', 'hotelKey', {},
      ['With <b>DHCP</b>, a server gives each device an address for a limited time. That time is called a <b>lease</b>.', 'It takes four messages: Discover, Offer, Request and Ack. Together they are called <b>DORA</b>.'],
      'Dynamic: borrowed, then renewed.', 'The device normally asks to renew when half of the lease time has passed. See section 15.'),
    part('Which to use', 'Sort your devices', 'sortBins', {},
      ['Ask one question: do other devices need to find this one? If yes, its address should not change.', 'Routers, servers and printers stay fixed. Phones, laptops and guests use DHCP.'],
      'Found by others: fixed. Only a user: DHCP.', 'Best of both: a DHCP reservation. The server always gives that device the same address.'),
  ],
  // 4.14
  [
    part('The way out', 'The door of your network', 'cityGate', { laptop: ['browser', 'Laptop', -245, -52, 0.75], server: ['server', 'Office server', -90, 92, 0.7], router: ['router', 'Gateway', 92, -10, 0.8], web: ['server', 'Website', 268, -10, 0.7] },
      ['Your device can reach its own network directly. For everything else it needs the <b>default gateway</b>.', 'The gateway is a router with one side in your network. In a home, it is your Wi-Fi router.'],
      'Not local? Send it to the gateway.', 'It is often the first or last usable address, such as 192.168.1.1 or 192.168.1.254.'),
    part('Choose a track', 'Direct or gateway', 'railSwitch', {},
      ['For each destination, the device checks its <b>routing table</b>. Local addresses go directly.', 'If no better entry matches, the <b>default route</b> is used, and it points to the gateway.'],
      'The default route is for everything else.', 'In <code>ip route</code>, look for the line that starts with <code>default via</code>.'),
    part('When it is wrong', 'Local works, internet does not', 'brokenBridge', {},
      ['A wrong gateway gives a clear sign. You can reach devices next to you, but nothing outside.', 'The gateway must be in the same network as your device. If it is not, the device cannot reach it.'],
      'Local yes, internet no: check the gateway.', 'Ping the gateway first, then an outside address, then a name. Stop at the first failure.'),
  ],
  // 4.15
  [
    part('IPv4 is full', 'More devices than addresses', 'fullBus', {},
      ['IPv4 has about 4.3 billion addresses. That looked like plenty in the 1980s. Today there are far more devices.', 'IANA gave out its last free blocks in February 2011.'],
      'IPv4 ran out in 2011. NAT keeps it going.', 'Public IPv4 addresses are now bought and sold. AWS charges for each one, every hour.'),
    part('How much bigger', '128 bits instead of 32', 'rocket', {},
      ['<b>IPv6</b> addresses have 128 bits. Every extra bit doubles the total, so the number grows very quickly.', 'There is enough for every device to have its own global address, without NAT.'],
      'IPv4 has 32 bits. IPv6 has 128.', 'One normal IPv6 network, a /64, holds more addresses than the whole IPv4 internet.'),
    part('Both together', 'IPv4 and IPv6 run next to each other', 'dualRoads', { laptop: ['browser', 'Laptop', -268, 0, 0.75], web: ['server', 'Website', 268, 0, 0.75] },
      ['IPv6 cannot talk directly to IPv4. So most networks run both at the same time. This is called <b>dual stack</b>.', 'Your device usually tries IPv6 first. If that does not work, it quickly uses IPv4.'],
      'Dual stack: both, side by side.', 'Test each one: <code>curl -4 https://example.com</code> and <code>curl -6 https://example.com</code>'),
  ],
  // 4.16
  [
    part('Eight groups', 'How it is written', 'hexTiles', {},
      ['An IPv6 address has eight groups with colons between them. Each group is four <b>hex</b> digits.', 'Hex uses 0 to 9 and then a to f. One hex digit is 4 bits, so <code>d</code> is 1101.'],
      '8 groups × 16 bits = 128 bits.', 'In a normal network, the first four groups are the network part and the last four are the device.'),
    part('Cut zeros', 'Rule 1: remove leading zeros', 'scissors', {},
      ['Zeros at the start of a group can be removed. So <code>0db8</code> becomes <code>db8</code> and <code>0001</code> becomes <code>1</code>.', 'Zeros at the end must stay. <code>0010</code> becomes <code>10</code>, never <code>1</code>.'],
      'Cut zeros in front, never at the end.', 'A group of four zeros becomes a single 0.'),
    part('Use ::', 'Rule 2: press zero groups together', 'accordion', {},
      ['One run of all-zero groups can be replaced by <b>::</b>. Choose the longest run.', 'You can use it only once. With two, nobody could tell how many zeros each one stands for.'],
      'Use :: once, for the longest run of zeros.', 'To expand it, count the groups you can see. The :: fills the rest, up to eight.'),
  ],
  // 4.17
  [
    part('How far', 'From this device to the whole world', 'orbits', {},
      ['IPv6 addresses differ in how far they can go. Some never leave the device. Some work across the whole internet.', 'Most interfaces have more than one: a <b>link-local</b> address, and usually a <b>global</b> one too.'],
      'Loopback, link, company, world.', 'An fe80 address needs the interface name: <code>ping fe80::1%eth0</code>'),
    part('Read the start', 'The first digits tell the type', 'keyRack', {},
      ['You do not need to read the whole address. The first digits show the type.', 'Learn these: 2 or 3 is global, fe80 is link-local, fc or fd is private, and ff is multicast.'],
      '2 or 3 global, fe80 link, fd private, ff group.', 'Seeing only an fe80 address means the device has no global IPv6 yet.'),
    part('Anycast', 'Many servers, one address', 'anycast', { s1: ['server', 'Chennai', -235, -70, 0.7], s3: ['server', 'London', 0, -96, 0.7], s2: ['server', 'New York', 235, -70, 0.7], u1: ['phone', 'User in India', -150, 118, 0.75], u2: ['phone', 'User in the US', 150, 118, 0.75] },
      ['With <b>anycast</b>, several servers in different places use the same address. The network sends you to one that is near.', '“Near” means the best route, which is usually but not always the closest city.'],
      'One address, many places, nearest answers.', 'Public DNS services such as 1.1.1.1 and 8.8.8.8 work this way, also with IPv4.'),
  ],
  // 4.18
  [
    part('What type?', 'Sort any address', 'plinko', {},
      ['Look at the first numbers and name the type. This is the fastest check in any network problem.', 'Try the <b>address checker</b> below. Type any address and see what it is.'],
      '127 is me. 169.254 means no DHCP. 224 to 239 is a group.', 'Practise until you can name the type in two seconds.'),
    part('Find the mistake', 'Read the settings like an engineer', 'spotMistake', {},
      ['Check the settings together, not one by one. With this mask, the first three numbers must match.', 'Here the gateway is 192.168.2.1, but the laptop is in 192.168.1.0/24. It cannot reach that gateway.'],
      'Address and gateway must share one network.', 'This is a favourite interview question. Say what is wrong, why, and how you would fix it.'),
    part('The full picture', 'A small office with its addresses', 'officePlan', { switch: ['switch', 'Switch', 20, 40, 0.62], laptop: ['browser', 'Laptop', -225, -128, 0.62], phone: ['phone', 'Phone', -225, 40, 0.62], printer: ['printer', 'Printer', 20, -128, 0.62], server: ['server', 'Server', 235, -128, 0.62], router: ['router', 'Router', 235, 40, 0.62] },
      ['Here is everything together. One network, one gateway, fixed addresses for the devices that others must find.', 'Phones and laptops borrow their addresses from DHCP.'],
      'You can now read and plan a small network.', 'Next: section 05, <a href="#/subnetting/1">Subnetting</a>, splits one network into many.'),
  ],
];

export default {
  id: 'ip-addressing', title, subtitle, group, layer, minutes: 65, level: 'Beginner',
  nodes: {}, metrics: [], legend: [],
  learn: topics.map(([text], i) => ({ text, at: i + 1 })),
  steps: rows.map((parts, i) => ({
    title: i ? topics[i - 1][0] : title,
    short: i ? topics[i - 1][0] : 'Overview',
    tag: i === 0 ? 'setup' : i === rows.length - 1 ? 'recap' : 'technique',
    parts, lessonMap: i === 0,
    classifier: i === rows.length - 1, // the interactive address checker
    body: parts.flatMap((p) => p.body), // used by search
  })),
};
