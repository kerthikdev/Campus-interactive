import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as ip from '../src/ip-strip.js';

test('IPv4 octets, masks and subnet boundaries round-trip',()=>{
 for(const n of [0,1,10,127,128,168,192,255]) assert.equal(ip.fromBinary(ip.toBinary('192.168.1.'+n)),'192.168.1.'+n);
 for(let n=0;n<=32;n++) assert.equal(ip.maskToPrefix(ip.prefixToMask(n)),n);
 assert.equal(ip.prefixToMask(24),'255.255.255.0');
 assert.equal(ip.networkAddress('192.168.1.10',24),'192.168.1.0');
 assert.equal(ip.broadcastAddress('192.168.1.10',24),'192.168.1.255');
 for(const [n,count] of [[24,254],[30,2],[31,2],[32,1]]) assert.equal(ip.usableHosts(n),count);
 assert.throws(()=>ip.maskToPrefix('255.0.255.0'));
 assert.throws(()=>ip.toBinary('192.168.1.300'));
 assert.throws(()=>ip.prefixToMask(33));
});
test('common IPv4 address types and boundary cases',()=>{
 for(const [address,type] of Object.entries({'192.168.1.10/24':'private','10.20.30.40':'private','172.20.0.5':'private','203.0.113.10':'public-doc','127.0.0.1':'loopback','169.254.37.5':'link-local','192.168.1.255/24':'broadcast','224.0.0.251':'multicast','172.15.0.1':'public','172.32.0.1':'public','100.64.0.1':'shared-cgnat','255.255.255.255':'broadcast','192.168.1.0/24':'network','192.168.1.0/31':'private'})) assert.equal(ip.classify(address),type);
});
test('IPv6 compression preserves values and takes the first longest zero run',()=>{
 for(const [address,type] of Object.entries({'2001:db8:1::10':'documentation','::1':'loopback','::':'unspecified','fe80::1':'link-local','fd12:3456:789a::1':'unique-local','ff02::1':'multicast','2001:db9::1':'global'})){
  assert.equal(ip.compressIPv6(ip.expandIPv6(address)),address);
  assert.equal(ip.classifyIPv6(address),type);
 }
 assert.equal(ip.compressIPv6('2001:db8:0:0:1:0:0:1'),'2001:db8::1:0:0:1');
 assert.throws(()=>ip.expandIPv6('2001::1::10'));
 assert.throws(()=>ip.addressInfo('::1/129'));
});

test('subnet calculations cover boundaries, allocation and route gaps', async () => {
  const ip = await import('../src/ip-strip.js');
  for(let prefix=0;prefix<=32;prefix++) {
    assert.equal(ip.maskToPrefix(ip.prefixToMask(prefix)),prefix);
    assert.equal(ip.totalAddresses(prefix),2**(32-prefix));
  }
  assert.throws(()=>ip.maskToPrefix('255.255.255.191'));
  for(const [i,hosts] of [254,126,62,30,14,6,2,2,1].entries()) {
    assert.equal(ip.hostsPerSubnet(24+i),hosts);
    assert.equal(ip.blockSize(24+i).size,256>>i);
  }
  for(const [parent,child,count,first,last] of [
    ['192.168.10.0/24',26,4,'192.168.10.0','192.168.10.192'],
    ['192.168.10.0/24',27,8,'192.168.10.0','192.168.10.224'],
    ['10.0.0.0/16',20,16,'10.0.0.0','10.0.240.0'],
  ]) {
    const result=ip.splitSubnets(parent,child);
    assert.equal(result.length,count);
    assert.equal(result[0].network,first);
    assert.equal(result.at(-1).network,last);
  }
  assert.deepEqual(ip.hostRange('192.168.10.77/27'),{network:'192.168.10.64',broadcast:'192.168.10.95',first:'192.168.10.65',last:'192.168.10.94'});
  assert.deepEqual(ip.hostRange('10.0.0.1/31'),{network:'10.0.0.0',broadcast:null,first:'10.0.0.0',last:'10.0.0.1'});
  assert.deepEqual(ip.hostRange('10.0.0.1/32'),{network:'10.0.0.1',broadcast:null,first:'10.0.0.1',last:'10.0.0.1'});
  assert.equal(ip.sameSubnet('192.168.10.70','192.168.10.90',27).same,true);
  assert.equal(ip.sameSubnet('192.168.10.70','192.168.10.100',27).same,false);
  assert.equal(ip.sameSubnet('192.168.3.250','192.168.4.1',22).same,false);
  const {base,needs}=await import('../src/lessons/subnetting.js');
  const plan=ip.vlsmPlan(base,needs);
  assert.deepEqual(plan.allocations.map(a=>a.cidr),['192.168.10.0/25','192.168.10.128/26','192.168.10.192/27','192.168.10.224/28','192.168.10.240/30']);
  assert.equal(plan.freeFirst,'192.168.10.244');
  assert.throws(()=>ip.vlsmPlan(base, needs.map(n=>({...n,hosts:100}))),/do not fit/);
  const routes=[0,1,2,3].map(n=>`192.168.${n}.0/24`);
  assert.equal(ip.summarize(routes).cidr,'192.168.0.0/22');
  assert.equal(ip.summarize(routes).exact,true);
  assert.equal(ip.summarize([routes[0],routes[3]]).exact,false);
});
