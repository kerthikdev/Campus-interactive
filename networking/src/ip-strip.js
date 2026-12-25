function octets(ip) {
  const parts = String(ip).split('.');
  if (parts.length !== 4 || !parts.every(part => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255)) throw new Error('Enter four IPv4 octets from 0 to 255.');
  return parts.map(Number);
}
const prefixBits = (n, max) => {
  if (!Number.isInteger(n) || n < 0 || n > max) throw new Error('Prefix must be from 0 to ' + max + '.');
  return '1'.repeat(n) + '0'.repeat(max-n);
};
export const toBinary = ip => octets(ip).map(n=>n.toString(2).padStart(8,'0')).join('.');
export function fromBinary(bits) {
  const raw = /^(?:[01]{8}\.){3}[01]{8}$/.test(bits) ? bits.replaceAll('.','') : bits;
  if (!/^[01]{32}$/.test(raw)) throw new Error('Enter 32 binary digits.');
  return raw.match(/.{8}/g).map(part=>parseInt(part,2)).join('.');
}
export const prefixToMask = n => fromBinary(prefixBits(n,32));
export function maskToPrefix(mask) {
  const bits = toBinary(mask).replaceAll('.','');
  if (!/^1*0*$/.test(bits)) throw new Error('A subnet mask needs consecutive ones.');
  return bits.indexOf('0') < 0 ? 32 : bits.indexOf('0');
}
const boundary = (ip,n,host) => {
  prefixBits(n,32);
  return fromBinary(toBinary(ip).replaceAll('.','').slice(0,n)+host.repeat(32-n));
};
export const networkAddress = (ip,n) => boundary(ip,n,'0');
export const broadcastAddress = (ip,n) => boundary(ip,n,'1');
// RFC 3021 permits both addresses on a point-to-point /31.
export function usableHosts(n) {
  prefixBits(n,32);
  return n >= 31 ? 2**(32-n) : 2**(32-n)-2;
}
export function classify(input, prefix) {
  const [ip, suffix, extra] = String(input).split('/');
  if (extra !== undefined || suffix !== undefined && !/^\d{1,2}$/.test(suffix)) throw new Error('Invalid IPv4 prefix.');
  const n = suffix === undefined ? prefix : Number(suffix);
  const [a,b,c,d] = octets(ip);
  if (n !== undefined) prefixBits(n,32);
  if (a===255&&b===255&&c===255&&d===255) return 'broadcast';
  if (a===127) return 'loopback';
  if (a===169&&b===254) return 'link-local';
  if (a>=224&&a<=239) return 'multicast';
  if (a===0||a>=240) return 'reserved';
  if (n!==undefined&&n<31&&ip===broadcastAddress(ip,n)) return 'broadcast';
  if (n!==undefined&&n<31&&ip===networkAddress(ip,n)) return 'network';
  if (a===10||a===172&&b>=16&&b<=31||a===192&&b===168) return 'private';
  if (a===100&&b>=64&&b<=127) return 'shared-cgnat';
  if (a===192&&b===0&&c===2||a===198&&b===51&&c===100||a===203&&b===0&&c===113) return 'public-doc';
  return 'public';
}
export function expandIPv6(address) {
  let raw = String(address).toLowerCase();
  if (raw.includes('.')) {
    const colon = raw.lastIndexOf(':');
    const [a,b,c,d] = octets(raw.slice(colon+1));
    if (colon < 0) throw new Error('Enter an IPv6 address.');
    raw = raw.slice(0,colon+1) + (a*256+b).toString(16) + ':' + (c*256+d).toString(16);
  }
  const halves = raw.split('::');
  const groups = halves.map(half=>half ? half.split(':') : []);
  const count = groups.flat().length;
  if (halves.length>2 || !groups.flat().every(group=>/^[0-9a-f]{1,4}$/.test(group))
    || (halves.length===1 ? count!==8 : count>=8)) throw new Error('Enter eight IPv6 groups or use :: once.');
  return [...groups[0],...(halves.length===2 ? Array(8-count).fill('0') : []),...(groups[1] ?? [])].map(group=>group.padStart(4,'0')).join(':');
}
export function compressIPv6(address) {
  const groups = expandIPv6(address).split(':').map(group=>parseInt(group,16).toString(16));
  let start=0, length=1;
  for(let i=0;i<groups.length;i++){
    let end=i;
    while(groups[end]==='0') end++;
    if(end-i>length){start=i;length=end-i;}
  }
  return length===1 ? groups.join(':') : groups.slice(0,start).join(':')+'::'+groups.slice(start+length).join(':');
}
export function classifyIPv6(address) {
  const groups = expandIPv6(address).split(':');
  const first = parseInt(groups[0],16);
  if(groups.slice(0,7).every(group=>group==='0000')){
    if(groups[7]==='0000') return 'unspecified';
    if(groups[7]==='0001') return 'loopback';
  }
  if (first===0x2001&&groups[1]==='0db8') return 'documentation';
  if ((first&0xffc0)===0xfe80) return 'link-local';
  if ((first&0xfe00)===0xfc00) return 'unique-local';
  if ((first&0xff00)===0xff00) return 'multicast';
  return (first&0xe000)===0x2000 ? 'global' : 'reserved';
}

export function addressInfo(input) {
  const [address, suffix, extra] = input.trim().split('/');
  const v6=address.includes(':');
  if(extra!==undefined || suffix!==undefined && !/^\d{1,3}$/.test(suffix)) throw new Error('Enter a valid prefix after /.');
  const prefix=suffix===undefined ? undefined : Number(suffix);
  if(prefix!==undefined) prefixBits(prefix,v6?128:32);
  const full=v6 ? expandIPv6(address) : toBinary(address);
  return {address, prefix, version:v6?6:4, full, type:v6?classifyIPv6(address):classify(address,prefix)};
}

export function renderAddressStrip(container, {address,prefix,bits=false,borrowFrom,short=false,trimmed=false}) {
  const info=addressInfo(address+(prefix===undefined?'':'/'+prefix));
  const v6=info.version===6;
  const parts=v6 ? (short ? compressIPv6(address).match(/::|[\da-f]+/g) : info.full.split(':')) : address.split('.');
  const fragment=document.createDocumentFragment();
  const list=document.createElement('div');
  list.className='ip-tiles';
  let offset=0;
  for(const [i,part] of parts.entries()){
    const tile=document.createElement(v6?'span':'button');
    tile.className='ip-tile';
    const binary=v6 ? null : Number(part).toString(2).padStart(8,'0');
    const width=v6 ? part==='::' ? (9-parts.length)*16 : 16 : 8;
    const start=offset;
    const paint=showBits=>{
      tile.replaceChildren();
      const text=showBits ? binary : trimmed&&v6&&part!=='::' ? parseInt(part,16).toString(16) : part;
      for(const [j,char] of [...text].entries()){
        const digit=document.createElement('span');
        digit.textContent=char;
        if(prefix!==undefined) digit.dataset.part=(start+(showBits?j:0))>=prefix?'host':start+width>prefix&&!showBits?'mixed':showBits&&start+j>=borrowFrom?'borrowed':'network';
        tile.append(digit);
      }
      if(!v6) tile.setAttribute('aria-pressed',String(showBits));
    };
    if(!v6){
      tile.type='button';
      tile.setAttribute('aria-label','Octet '+(i+1)+', '+part+', binary '+binary);
      tile.onclick=()=>paint(tile.getAttribute('aria-pressed')!=='true');
    }
    paint(bits&&!v6);
    offset+=width;
    list.append(tile);
  }
  fragment.append(list);
  const legend=document.createElement('small');
  legend.textContent=prefix===undefined ? 'IPv'+info.version+' · '+info.type : '/'+prefix+(v6?'':' · '+prefixToMask(prefix))+' · Network / Host';
  if(prefix!==undefined) {
    legend.className='ip-legend';
    for(const part of (borrowFrom === undefined ? ['network','host'] : ['network','borrowed','host'])){
      const chip=document.createElement('span');chip.dataset.part=part;chip.textContent=part;
      legend.append(chip);
    }
  }
  fragment.append(legend);
  container.replaceChildren(fragment);
}

const ipv4Number = ip => octets(ip).reduce((value, octet) => (value << 8 | octet) >>> 0, 0);
const dotted = value => [24, 16, 8, 0].map(shift => (value >>> shift) & 255).join('.');

export function parseCidr(value) {
  const match = String(value).trim().match(/^([^/]+)\/(\d{1,2})$/);
  if (!match) throw new Error('Enter an IPv4 address followed by /0 through /32.');
  const [, ip, suffix] = match;
  octets(ip);
  return { ip, prefix: checkedPrefix(Number(suffix)) };
}
function checkedPrefix(prefix) {
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) throw new Error('Prefix must be from 0 to 32.');
  return prefix;
}
export const totalAddresses = prefix => 2 ** (32 - checkedPrefix(prefix));
export const hostsPerSubnet = usableHosts;
export function blockSize(prefix) {
  const n = checkedPrefix(prefix);
  const octet = Math.min(3, Math.floor(n / 8));
  return { size: 2 ** (8 - (n - octet * 8)), octet };
}
export function subnetCount(fromPrefix, toPrefix) {
  const borrowed = checkedPrefix(toPrefix) - checkedPrefix(fromPrefix);
  if (borrowed < 0) throw new Error('The child prefix must be at least as long as the parent prefix.');
  return 2 ** borrowed;
}
function bounds(ip, prefix) {
  const size = totalAddresses(prefix);
  const mask = (0xffffffff - (size - 1)) >>> 0;
  const start = (ipv4Number(ip) & mask) >>> 0;
  return [start, start + size - 1];
}
function range(start, end, prefix) {
  const reserved = prefix < 31 ? 1 : 0;
  return { network: dotted(start), broadcast: reserved ? dotted(end) : null,
    first: dotted(start + reserved), last: dotted(end - reserved) };
}
export function hostRange(cidr) {
  const { ip, prefix } = parseCidr(cidr);
  return range(...bounds(ip, prefix), prefix);
}
export function splitSubnets(cidr, newPrefix) {
  const { ip, prefix } = parseCidr(cidr);
  const count = subnetCount(prefix, newPrefix);
  if (count > 65536) throw new Error('Use subnetCount for splits larger than 65,536 subnets.');
  const [start] = bounds(ip, prefix);
  const size = totalAddresses(newPrefix);
  return Array.from({ length: count }, (_, index) => ({
    ...range(start + size * index, start + size * (index + 1) - 1, newPrefix),
    hosts: hostsPerSubnet(newPrefix),
  }));
}
export function sameSubnet(ipA, ipB, prefix) {
  const netA = dotted(bounds(ipA, prefix)[0]);
  const netB = dotted(bounds(ipB, prefix)[0]);
  return { same: netA === netB, netA, netB };
}
export function vlsmPlan(baseCidr, needs) {
  const { ip, prefix } = parseCidr(baseCidr);
  const [start, end] = bounds(ip, prefix);
  let next = start;
  for (const { name, hosts } of needs) {
    if (!String(name ?? '').trim() || !Number.isInteger(hosts) || hosts < 1 || hosts > hostsPerSubnet(0)) {
      throw new Error('Each department needs a name and a whole, positive host count within IPv4 capacity.');
    }
  }
  const allocations = [...needs].sort((a, b) => b.hosts - a.hosts).map(({ name, hosts }) => {
    // Use ordinary subnets for the planner, including a /30 for the two-host WAN.
    const size = 2 ** Math.ceil(Math.log2(hosts + 2));
    const child = 32 - Math.log2(size);
    const first = Math.ceil(next / size) * size;
    next = first + size;
    if (next > end + 1) throw new Error('The requested subnets do not fit in this base network.');
    return { name, requested: hosts, prefix: child, size, cidr: dotted(first) + '/' + child,
      ...range(first, next - 1, child), hosts: hostsPerSubnet(child) };
  });
  return { allocations, total: totalAddresses(prefix), free: end + 1 - next,
    freeFirst: next <= end ? dotted(next) : null, freeLast: next <= end ? dotted(end) : null };
}
export function summarize(cidrs) {
  if (!cidrs.length) throw new Error('Enter at least one route.');
  const intervals = cidrs.map(value => {
    const { ip, prefix } = parseCidr(value);
    return bounds(ip, prefix);
  }).sort(([a], [b]) => a - b);
  const start = intervals[0][0];
  let end = start - 1;
  let covered = 0;
  for (const [left, right] of intervals) {
    covered += Math.max(0, right - Math.max(left, end + 1) + 1);
    end = Math.max(end, right);
  }
  const prefix = Math.clz32((start ^ end) >>> 0);
  const network = dotted(bounds(dotted(start), prefix)[0]);
  return { cidr: network + '/' + prefix, network, prefix, exact: covered === totalAddresses(prefix) };
}
