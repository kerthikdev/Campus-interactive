import { SECTIONS } from '../sections.js';
import { blockSize, hostRange, hostsPerSubnet, maskToPrefix, prefixToMask, sameSubnet, subnetCount, summarize, toBinary, vlsmPlan } from '../ip-strip.js';

// Subnetting. Each topic is split into parts, and every part has its own explanation and
// its own animation (`scene`, see ../scenes/subnetting.js). Topics 5.2 to 5.12 end with practice
// questions, and 5.13 has the office subnet planner (see mountSubnetPractice in ../ip-lesson-view.js).
// cast: { id: [device, label, x, y, size, { tip }] } places the devices for that part.
const [id, title, subtitle, group, layer, , topics] = SECTIONS.find(([key]) => key === 'subnetting');

/** The office network and its needs: used by the planner and by the lesson. */
export const base = '192.168.10.0/24';
export const needs = [['Engineering', 100], ['Sales', 50], ['HR', 20], ['Servers', 10], ['WAN link', 2]].map(([name, hosts]) => ({ name, hosts }));
export const plan = vlsmPlan(base, needs);
const office = '192.168.10.';
const routes = [0, 1, 2, 3].map((n) => `192.168.${n}.0/24`);

const part = (label, heading, scene, cast, body, key, example) => ({ label, title: heading, scene, cast, body, key, example });

// ---------------------------------------------------------------- practice: answers are calculated, not typed
const question = (prompt, answer, working) => ({ prompt, answer: String(answer), working });
const maskQuestion = (prefix, reverse) => {
  const mask = prefixToMask(prefix);
  return question(reverse ? `Prefix for ${mask}?` : `Mask for /${prefix}?`, reverse ? maskToPrefix(mask) : mask, `${toBinary(mask)} has ${prefix} ones.`);
};
const blockQuestion = (prefix) => question(`Block size for /${prefix}?`, blockSize(prefix).size, `The mask ends in ${prefixToMask(prefix).split('.')[3]}. 256 − ${prefixToMask(prefix).split('.')[3]} = ${blockSize(prefix).size}.`);
const FIELD = { network: 'Network', broadcast: 'Broadcast', first: 'First usable', last: 'Last usable' };
const rangeQuestion = (cidr, field) => {
  const r = hostRange(cidr);
  return question(`${FIELD[field]} address for ${cidr}?`, r[field], `Block size ${blockSize(Number(cidr.split('/')[1])).size}. The network is ${r.network} and the broadcast is ${r.broadcast}.`);
};
const PRACTICE = {
  2: [16, 24, 26].map((n) => question(`How many host bits are left in /${n}?`, 32 - n, `32 − ${n} = ${32 - n}.`)),
  3: [maskQuestion(24, true), maskQuestion(26), maskQuestion(22, true)],
  4: [27, 28, 29].map(blockQuestion),
  5: [25, 28, 30].map((n) => question(`Usable hosts in a /${n}?`, hostsPerSubnet(n), `${32 - n} host bits. 2^${32 - n} − 2 = ${hostsPerSubnet(n)}.`)),
  6: [[24, 27], [16, 20], [24, 26]].map(([a, b]) => question(`How many /${b} subnets fit in a /${a}?`, subnetCount(a, b), `Borrow ${b - a} bits. 2^${b - a} = ${subnetCount(a, b)}.`)),
  7: [rangeQuestion(`${office}77/27`, 'network'), rangeQuestion(`${office}100/27`, 'broadcast'), rangeQuestion(`${office}140/26`, 'network')],
  8: [rangeQuestion(`${office}77/27`, 'first'), rangeQuestion(`${office}77/27`, 'last'), rangeQuestion(`${office}140/26`, 'last')],
  9: [[70, 90, 27], [70, 100, 27], [130, 150, 26]].map(([a, b, n]) => {
    const { same, netA, netB } = sameSubnet(office + a, office + b, n);
    return question(`Same or different: .${a} and .${b} with /${n}?`, same ? 'same' : 'different', `The networks are ${netA} and ${netB}.`);
  }),
  10: [0, 1, 3].map((i) => { const a = plan.allocations[i]; return question(`Smallest prefix for ${a.requested} devices?`, a.prefix, `${a.requested} + 2 = ${a.requested + 2}. The next block size is ${a.size}, so keep ${32 - a.prefix} host bits.`); }),
  11: [[0, 1], [0, 3], [2, 3]].map(([a, b]) => { const some = routes.slice(a, b + 1); return question(`One route for 192.168.${a}.0/24 to 192.168.${b}.0/24?`, summarize(some).cidr, `${some.length} networks need ${Math.log2(some.length)} fewer network bits: 24 − ${Math.log2(some.length)} = ${summarize(some).prefix}.`); }),
  12: [31, 32, 30].map((n) => question(`How many usable addresses in a /${n}?`, hostsPerSubnet(n), n === 31 ? 'Two addresses, and both are used on a link between two routers.' : n === 32 ? 'No host bits, so there is exactly one address.' : '4 addresses − 2 reserved = 2.')),
};

const rows = [
  // 5.0
  [
    part('The idea', 'Break one network into pieces', 'chocolate', {},
      ['A <b>subnet</b> is a smaller network cut from a bigger one. <b>Subnetting</b> means choosing where to cut.', 'Here one /24 with 256 addresses becomes four /26 subnets with 64 addresses each.'],
      'One block of addresses, many small networks.', 'An office can give Sales, HR, servers and guests a subnet each.'),
    part('Four moves', 'The method for every question', 'stepStones', {},
      ['Every subnet question uses the same four steps: <b>prefix</b>, <b>block size</b>, <b>network</b>, <b>range</b>.', 'This section teaches them one by one. After some practice you need less than a minute.'],
      'Prefix, block size, network, range.', 'For 192.168.10.77/26 the answers are 64, .64, and .65 to .126.'),
    part('At work', 'Where you will use it', 'vpcMap', { net: ['cloud', 'Internet', -266, 0, 0.72], web: ['server', 'Web server', -50, 0, 0.72], db: ['server', 'Database', 198, 0, 0.72] },
      ['Every cloud network starts with subnetting. The web server goes in a <b>public subnet</b> and the database in a <b>private subnet</b>.', 'People on the internet can reach the first one, but not the second one.'],
      'Cloud, office and data centre all use subnets.', 'In AWS, Azure and Google Cloud, choosing the address ranges is one of the first steps.'),
  ],
  // 5.1
  [
    part('Less noise', 'Keep broadcasts small', 'openOffice', {},
      ['A <b>broadcast</b> goes to every device in the network. In one large network, everyone must stop and listen.', 'Subnets are like walls. A broadcast stays in its own room, called a <b>broadcast domain</b>.'],
      'One subnet, one broadcast domain.', 'Keep a normal office subnet to about 250 devices, which is a /24.'),
    part('Security', 'Stop trouble from spreading', 'bulkheads', {},
      ['A ship has walls inside, so one hole does not sink it. Subnets do the same for a network.', 'Traffic between subnets goes through a router or firewall, and that is where you set the rules.'],
      'Subnets give you a place to put rules.', 'A subnet alone blocks nothing. You need firewall rules between them too.'),
    part('Order', 'Know the team from the address', 'drawers', {},
      ['When each team has its own range, an address tells you where a device belongs.', 'This makes logs, rules and fault finding much faster.'],
      'A clear plan saves time every day.', 'You see 192.168.10.140 in a log. With this plan, you know at once that it is a server.'),
  ],
  // 5.2
  [
    part('Read it', 'What the slash number means', 'brickWall', {},
      ['<b>CIDR notation</b> is an address followed by a slash and a number, such as <code>192.168.10.77/26</code>.', 'The number counts the network bits from the left. The other bits are for devices.'],
      '/26 = 26 network bits and 6 host bits.', 'Say “slash twenty-six”. People write CIDR and say “cider”.'),
    part('Big or small', 'A bigger number is a smaller network', 'dolls', {},
      ['This confuses many beginners. A /28 is much smaller than a /16, because fewer bits are left for devices.', 'Small networks fit inside bigger ones, like these dolls.'],
      'Bigger prefix, smaller network.', 'A cloud network is often a /16, with many /24 subnets inside it.'),
    part('Half each time', 'One bit more, half the size', 'foldPaper', {},
      ['Add 1 to the prefix and the network becomes half the size. Take 1 away and it doubles.', 'Start from /24 = 256, which you already know, and count from there.'],
      '/24 = 256, /25 = 128, /26 = 64, /27 = 32.', 'To find a /22, double twice: 256, 512, 1,024 addresses.'),
  ],
  // 5.3
  [
    part('Nine values', 'The only numbers in a mask', 'abacus', {},
      ['In a mask, the ones always come first, from the left. So each number in it can have only nine values.', 'They are 0, 128, 192, 224, 240, 248, 252, 254 and 255. Learn them.'],
      'Ones first, then zeros. Never mixed.', '255.255.0.255 is not a valid subnet mask, because a one comes after a zero.'),
    part('Mask to prefix', 'Count the ones', 'coinStacks', {},
      ['To change a mask into a prefix, count the ones in each number and add them.', '255 has 8 ones. 192 has 2 ones. So 255.255.255.192 is 8 + 8 + 8 + 2 = 26.'],
      'Mask to prefix: add up the ones.', 'You need this when a Windows screen shows a mask and the cloud asks for a prefix.'),
    part('Prefix to mask', 'Fill from the left', 'fillJars', {},
      ['To change a prefix into a mask, fill four numbers with ones. Each number holds up to 8.', 'For /26 you fill three completely, and 2 ones are left for the last. Two ones make 192.'],
      'Prefix to mask: 8 at a time, from the left.', 'For /20 it is 8 + 8 + 4, so the mask is 255.255.240.0.'),
  ],
  // 5.4
  [
    part('The jump', 'Subnets start at equal steps', 'frogJump', {},
      ['The <b>block size</b> is the distance from one subnet to the next. For /26 it is 64.', 'Begin at 0 and keep adding it: .0, .64, .128, .192. Those are all the subnets.'],
      'Start at 0 and add the block size.', 'Once you have this list, every other answer is easy to read from it.'),
    part('Find it', '256 minus the mask number', 'sawPlank', {},
      ['Take the last mask number that is not 0, and subtract it from 256.', 'For /26 the mask ends in 192, and 256 − 192 = 64.'],
      'Block size = 256 − mask number.', 'For /28 the mask ends in 240, so the block size is 16.'),
    part('Other numbers', 'When number three changes', 'elevator', {},
      ['With a prefix from /17 to /24, the third number changes and not the last one.', 'For /20 the mask is 255.255.240.0. The block size is 16, so the subnets start at 10.0.0.0, 10.0.16.0 and so on.'],
      'First find which number changes.', 'Many exam mistakes come from adding the block size to the wrong number.'),
  ],
  // 5.5
  [
    part('Doubling', 'Each host bit doubles the total', 'doubling', {},
      ['One bit has two values. Each extra host bit doubles the number of addresses: 2, 4, 8, 16, 32, 64.', 'A /26 leaves 6 host bits, so it has 2^6 = 64 addresses.'],
      'Addresses = 2^host bits.', 'Host bits are 32 minus the prefix.'),
    part('Minus two', 'Two addresses are reserved', 'cinema', {},
      ['In a normal subnet, the first address names the network and the last one is for broadcast.', 'So a /27 has 32 addresses but only 30 for devices.'],
      'Usable hosts = 2^host bits − 2.', 'The router needs one too. A /27 with a gateway leaves 29 for other devices.'),
    part('In the cloud', 'Cloud providers keep more', 'eggTray', {},
      ['AWS keeps <b>five</b> addresses in every subnet: the first four and the last one.', 'So a /28 gives you 11 usable addresses and not 14. That is also the smallest subnet AWS allows.'],
      'AWS: total − 5.', 'Azure also keeps five. Google Cloud keeps four in the main range.'),
  ],
  // 5.6
  [
    part('Borrow bits', 'Turn host bits into subnet bits', 'magnet', {},
      ['To cut a network, take some host bits and use them as network bits. This is called <b>borrowing bits</b>.', 'Borrow 2 bits from a /24 and it becomes a /26.'],
      'Borrowed bits number the subnets.', 'You always borrow from the left side of the host part.'),
    part('Four paths', 'What the borrowed bits can be', 'binaryTree', {},
      ['Each borrowed bit is 0 or 1. Two bits give four combinations: 00, 01, 10 and 11.', 'Each combination is one subnet: .0, .64, .128 and .192.'],
      'Subnets = 2^borrowed bits.', 'Need 6 subnets? 2 bits give 4, which is too few. Borrow 3 bits to get 8.'),
    part('The balance', 'More subnets, fewer devices', 'loaf', {},
      ['The loaf does not grow when you cut it. More slices mean smaller slices.', 'Before you cut, ask two questions: how many subnets, and how many devices in the biggest one?'],
      'Check both numbers before you choose.', 'Four /26 subnets hold 62 devices each. If one team has 80 people, that is too small.'),
  ],
  // 5.7
  [
    part('Find the start', 'Which block is it in?', 'pigeonhole', {},
      ['Take 192.168.10.77/27. The block size is 32, so the blocks start at 0, 32, 64, 96 and so on.', '77 is between 64 and 95. The block starts at 64, so the <b>network address</b> is 192.168.10.64.'],
      'Go down to the nearest block start.', 'If the number is exactly a block start, such as .64, it is the network address itself.'),
    part('Find the end', 'One before the next network', 'stepBack', {},
      ['The next subnet starts at 64 + 32 = 96. Step back one and you are at 95.', 'That is the <b>broadcast address</b>: 192.168.10.95.'],
      'Broadcast = next network − 1.', 'For the last block, the next start is 256, so the broadcast is .255.'),
    part('Why it works', 'All zeros and all ones', 'levers', {},
      ['Keep the network bits. Set all host bits to 0 and you get the network address, .64.', 'Set all host bits to 1 and you get the broadcast address, .95.'],
      'Host bits 0: network. Host bits 1: broadcast.', 'Block size is the fast way. Binary shows why it is right.'),
  ],
  // 5.8
  [
    part('First to last', 'Everything between the ends', 'bookends', {},
      ['Usable addresses sit between the network and the broadcast address.', 'First usable = network + 1. Last usable = broadcast − 1. Here that is .65 to .94.'],
      'Add one at the start, take one at the end.', 'Give .64 or .95 to a laptop in this subnet and most systems refuse it.'),
    part('Plan it', 'Who gets which address', 'lockers', {},
      ['Use the same plan in every subnet. The first address is for the <b>gateway</b> and the next few are for fixed devices.', 'The rest is the <b>DHCP pool</b> for phones and laptops.'],
      'Same plan in every subnet.', 'Some teams put the gateway on the last address. Either is fine, but choose one.'),
    part('Check it', 'Use a tool to be sure', 'ipcalcTerm', {},
      ['On Linux, <code>ipcalc</code> shows the network, range and broadcast. Work it out yourself first, then compare.', 'You may have to install it, and the output looks different on some systems.'],
      'Calculate, then check.', 'Python can do it too, with its <code>ipaddress</code> module.'),
  ],
  // 5.9
  [
    part('The test', 'Same mask on both addresses', 'stampCheck', {},
      ['Work out the network address of both devices with the same mask.', 'With /27, .70 and .90 both give .64. They are in the same subnet. But .100 gives .96, so it is in another one.'],
      'Same network address, same subnet.', 'Quick way: are both numbers inside the same block?'),
    part('What happens', 'Switch or router', 'twoLans', { a: ['browser', 'Laptop .70', -262, -66, 0.68], b: ['printer', 'Printer .90', -262, 84, 0.68], sw: ['switch', 'Switch', -80, 10, 0.68], r: ['router', 'Router', 90, 10, 0.72], c: ['server', 'Server .100', 241, 10, 0.72] },
      ['In the same subnet, the switch delivers the data directly.', 'In another subnet, the device sends to its gateway, and the router passes it on.'],
      'Same: direct. Different: through the router.', 'Plugging two devices into the same switch does not put them in the same subnet.'),
    part('Wrong mask', 'A fault that is hard to see', 'flashlight', {},
      ['A device with a mask that is too wide thinks far devices are near. It looks for them directly and gets no answer.', 'So some addresses work and others do not. That is a clue to check the mask.'],
      'Some work, some do not? Check the mask.', 'Compare <code>ip addr</code> on a good device and a bad one in the same room.'),
  ],
  // 5.10
  [
    part('The problem', 'Equal pieces waste addresses', 'buckets', {},
      ['Teams have different sizes. Four equal /26 subnets hold 62 devices each.', 'Engineering has 100 and does not fit. The servers need 10 and waste the rest. The WAN link gets nothing.'],
      'Equal cuts fit nobody well.', 'Older routing protocols such as RIP version 1 allowed only one size.'),
    part('Biggest first', 'A right size for each team', 'tetris', {},
      ['<b>VLSM</b> means Variable Length Subnet Mask. Each subnet gets its own prefix.', 'Sort the teams from biggest to smallest. Give each the smallest block that fits, one after the other.'],
      'Biggest first. Smallest block that fits.', 'Count devices + 2, then go up to the next power of two. 50 + 2 = 52, so take 64.'),
    part('Alignment', 'A block cannot start anywhere', 'crane', {},
      ['A block must start at a multiple of its size. A 64-block can start at 0, 64, 128 or 192, but not at 32.', 'If you go from biggest to smallest, this happens by itself.'],
      'Start = a multiple of the block size.', 'Terraform and cloud consoles reject a range such as 192.168.10.32/26.'),
  ],
  // 5.11
  [
    part('Fewer routes', 'Many networks, one line', 'signsMerge', {},
      ['Subnetting cuts networks. <b>Summarization</b> does the opposite: it joins neighbours into one route.', 'Other routers then keep one line in their table and not four.'],
      'One short route for many networks.', 'A branch office can advertise one /22 to head office for its four /24 networks.'),
    part('Find it', 'Keep the bits that match', 'commonBits', {},
      ['Write the networks in binary, one under another. Count from the left until they differ.', 'Here the first two numbers match, and 6 bits of the third. 8 + 8 + 6 = 22.'],
      'Matching bits = the new prefix.', 'Faster: 4 networks = 2 bits less. 24 − 2 = 22.'),
    part('The trap', 'Do not take too much', 'fishNet', {},
      ['A summary can cover networks that are not yours. Then traffic for them comes to you and gets lost.', 'For .1, .2 and .3, a /22 also takes .0. Use one /24 and one /23, which fit exactly.'],
      'Advertise only what you own.', 'Neighbours join well only if the first one starts at a multiple of the new size.'),
  ],
  // 5.12
  [
    part('/31', 'A link with only two ends', 'tinCans', {},
      ['A cable between two routers needs only two addresses. A <b>/31</b> has exactly two, and both are used.', 'There is no network or broadcast address here. The standard is called RFC 3021.'],
      '/31: two addresses, both usable.', 'The older way is a /30, which uses four addresses for the same link.'),
    part('/32', 'Exactly one address', 'dart', {},
      ['A <b>/32</b> has no host bits, so it means a single address.', 'Use it in firewall rules and routes when you mean one device and nothing else.'],
      '/32 = one device.', 'To let only your office log in to a cloud server, allow its public address with /32.'),
    part('/0', 'The opposite: everyone', 'shutter', {},
      ['<b>0.0.0.0/0</b> has no network bits, so it matches every IPv4 address.', 'In a route table it means “everything else”. In a firewall rule it means the whole internet can come in.'],
      '/0 = every address. Be careful.', 'SSH or a database open to 0.0.0.0/0 is one of the most common cloud security mistakes.'),
  ],
  // 5.13
  [
    part('The plan', 'One /24 for the whole office', 'blueprint', {},
      ['Four teams and one WAN link share 192.168.10.0/24. Each has a subnet that fits, and 12 addresses are still free.', 'Try the <b>planner</b> below. Change the numbers and see the new plan.'],
      'Biggest first, aligned, with space left.', 'Real teams grow. Many engineers plan for about twice the devices they have today.'),
    part('Test it', 'From Sales to the servers', 'teamTraffic', { pc: ['browser', 'Sales laptop', -246, 30, 0.62], sales: ['switch', 'Sales', -123, 30, 0.62], r: ['router', 'Router', 0, 30, 0.68], srv: ['switch', 'Servers', 123, 30, 0.62], web: ['server', 'Server', 246, 30, 0.62] },
      ['The laptop is .130 in the Sales subnet. The server is .226 in the Servers subnet.', 'The networks differ, so the laptop sends to its gateway, .129. The router passes it to the server.'],
      'Different subnet, so use the gateway.', 'To check, run <code>ping 192.168.10.226</code> and then <code>traceroute</code>. You should see the router.'),
    part('Interview', 'Solve one from start to finish', 'chalkboard', {},
      ['“Give me the network, broadcast and range of 172.16.5.200/26.” This is a very common question.', 'Use the four moves and explain each step as you go.'],
      'Explain the steps, not only the answer.', 'Next: section 06, <a href="#/devices/1">Network Devices</a>, shows the machines that join these subnets.'),
  ],
];

export default {
  id, title, subtitle, group, layer, minutes: 60, level: 'Beginner',
  nodes: {}, metrics: [], legend: [],
  learn: topics.map(([text], i) => ({ text, at: i + 1 })),
  steps: rows.map((parts, i) => ({
    title: i ? topics[i - 1][0] : title,
    short: i ? topics[i - 1][0] : 'Overview',
    tag: i === 0 ? 'setup' : i === rows.length - 1 ? 'recap' : 'technique',
    parts, lessonMap: i === 0,
    questions: PRACTICE[i],
    planner: i === rows.length - 1,
    body: parts.flatMap((p) => p.body), // used by search
  })),
};
