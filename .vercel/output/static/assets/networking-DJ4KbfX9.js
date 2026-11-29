const e=[{id:"m01",number:1,title:"Network foundations",parts:[{id:"p1",title:"OSI & TCP/IP models",topics:[{route:"m01/p1/s1",title:"OSI & TCP/IP models",words:211,minutes:2}]},{id:"p2",title:"IPv4, IPv6 & CIDR",topics:[{route:"m01/p2/s1",title:"IPv4, IPv6 & CIDR",words:211,minutes:2}]},{id:"p3",title:"TCP, UDP & ports",topics:[{route:"m01/p3/s1",title:"TCP, UDP & ports",words:211,minutes:2}]}],topics:3,minutes:4},{id:"m02",number:2,title:"Linux networking",parts:[{id:"p1",title:"Interfaces & addresses",topics:[{route:"m02/p1/s1",title:"Interfaces & addresses",words:195,minutes:2}]},{id:"p2",title:"Routing & gateways",topics:[{route:"m02/p2/s1",title:"Routing & gateways",words:195,minutes:2}]},{id:"p3",title:"DNS resolution",topics:[{route:"m02/p3/s1",title:"DNS resolution",words:190,minutes:2}]}],topics:3,minutes:4},{id:"m03",number:3,title:"Connectivity & security",parts:[{id:"p1",title:"Socket inspection",topics:[{route:"m03/p1/s1",title:"Socket inspection",words:194,minutes:2}]},{id:"p2",title:"Host & cloud firewalls",topics:[{route:"m03/p2/s1",title:"Host & cloud firewalls",words:204,minutes:2}]},{id:"p3",title:"TLS & certificates",topics:[{route:"m03/p3/s1",title:"TLS & certificates",words:199,minutes:2}]}],topics:3,minutes:4},{id:"m04",number:4,title:"Network troubleshooting",parts:[{id:"p1",title:"Packet loss & latency",topics:[{route:"m04/p1/s1",title:"Packet loss & latency",words:194,minutes:2}]},{id:"p2",title:"Proxies & load balancing",topics:[{route:"m04/p2/s1",title:"Proxies & load balancing",words:194,minutes:2}]},{id:"p3",title:"Network incident lab",topics:[{route:"m04/p3/s1",title:"Network incident lab",words:189,minutes:2}]}],topics:3,minutes:4}],o={"m01/p1/s1":{markdown:`# OSI & TCP/IP models

## Learning goal
Understand osi & tcp/ip models as part of Networking: network foundations.

## Core concepts
Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.

## Topics in this module
- OSI & TCP/IP models
- IPv4, IPv6 & CIDR
- TCP, UDP & ports

## Guided practice
Draw the path from a client to a web service and label address, port, transport and each dependency.

For this topic, focus your notes on **OSI & TCP/IP models**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for osi & tcp/ip models. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does osi & tcp/ip models solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-osi-tcp-ip-models">OSI &amp; TCP/IP models</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand osi &amp; tcp/ip models as part of Networking: network foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>OSI &amp; TCP/IP models</li>
<li>IPv4, IPv6 &amp; CIDR</li>
<li>TCP, UDP &amp; ports</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw the path from a client to a web service and label address, port, transport and each dependency.</p>
<p>For this topic, focus your notes on <strong>OSI &amp; TCP/IP models</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for osi &amp; tcp/ip models. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does osi &amp; tcp/ip models solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-osi-tcp-ip-models",label:"OSI & TCP/IP models",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m1_l1",sourceHash:"a7aac71babdce0a0001e4bb6a69d29fde6b57bd94ca169bcb0918eb11c13c554"},"m01/p2/s1":{markdown:`# IPv4, IPv6 & CIDR

## Learning goal
Understand ipv4, ipv6 & cidr as part of Networking: network foundations.

## Core concepts
Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.

## Topics in this module
- OSI & TCP/IP models
- IPv4, IPv6 & CIDR
- TCP, UDP & ports

## Guided practice
Draw the path from a client to a web service and label address, port, transport and each dependency.

For this topic, focus your notes on **IPv4, IPv6 & CIDR**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ipv4, ipv6 & cidr. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does ipv4, ipv6 & cidr solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-ipv4-ipv6-cidr">IPv4, IPv6 &amp; CIDR</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand ipv4, ipv6 &amp; cidr as part of Networking: network foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>OSI &amp; TCP/IP models</li>
<li>IPv4, IPv6 &amp; CIDR</li>
<li>TCP, UDP &amp; ports</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw the path from a client to a web service and label address, port, transport and each dependency.</p>
<p>For this topic, focus your notes on <strong>IPv4, IPv6 &amp; CIDR</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ipv4, ipv6 &amp; cidr. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does ipv4, ipv6 &amp; cidr solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-ipv4-ipv6-cidr",label:"IPv4, IPv6 & CIDR",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m1_l2",sourceHash:"55952660656287b906b1aacd5de8c4b253f42742934833e300bf6b3f325ecbea"},"m01/p3/s1":{markdown:`# TCP, UDP & ports

## Learning goal
Understand tcp, udp & ports as part of Networking: network foundations.

## Core concepts
Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.

## Topics in this module
- OSI & TCP/IP models
- IPv4, IPv6 & CIDR
- TCP, UDP & ports

## Guided practice
Draw the path from a client to a web service and label address, port, transport and each dependency.

For this topic, focus your notes on **TCP, UDP & ports**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tcp, udp & ports. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does tcp, udp & ports solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-tcp-udp-ports">TCP, UDP &amp; ports</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand tcp, udp &amp; ports as part of Networking: network foundations.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>OSI &amp; TCP/IP models</li>
<li>IPv4, IPv6 &amp; CIDR</li>
<li>TCP, UDP &amp; ports</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Draw the path from a client to a web service and label address, port, transport and each dependency.</p>
<p>For this topic, focus your notes on <strong>TCP, UDP &amp; ports</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tcp, udp &amp; ports. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does tcp, udp &amp; ports solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-tcp-udp-ports",label:"TCP, UDP & ports",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m1_l3",sourceHash:"4140efb0e9a00c325748de11e1f4c8d0b503c99d30965b19dce211073683d4cc"},"m02/p1/s1":{markdown:`# Interfaces & addresses

## Learning goal
Understand interfaces & addresses as part of Networking: linux networking.

## Core concepts
Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.

## Topics in this module
- Interfaces & addresses
- Routing & gateways
- DNS resolution

## Guided practice
Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.

For this topic, focus your notes on **Interfaces & addresses**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for interfaces & addresses. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does interfaces & addresses solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-interfaces-addresses">Interfaces &amp; addresses</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand interfaces &amp; addresses as part of Networking: linux networking.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Interfaces &amp; addresses</li>
<li>Routing &amp; gateways</li>
<li>DNS resolution</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.</p>
<p>For this topic, focus your notes on <strong>Interfaces &amp; addresses</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for interfaces &amp; addresses. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does interfaces &amp; addresses solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-interfaces-addresses",label:"Interfaces & addresses",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m2_l1",sourceHash:"85df063d22662ffcacfe1febfc68d3852198139d0ad299d22261a3d676c0e984"},"m02/p2/s1":{markdown:`# Routing & gateways

## Learning goal
Understand routing & gateways as part of Networking: linux networking.

## Core concepts
Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.

## Topics in this module
- Interfaces & addresses
- Routing & gateways
- DNS resolution

## Guided practice
Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.

For this topic, focus your notes on **Routing & gateways**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & gateways. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does routing & gateways solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-routing-gateways">Routing &amp; gateways</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand routing &amp; gateways as part of Networking: linux networking.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Interfaces &amp; addresses</li>
<li>Routing &amp; gateways</li>
<li>DNS resolution</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.</p>
<p>For this topic, focus your notes on <strong>Routing &amp; gateways</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing &amp; gateways. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does routing &amp; gateways solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-routing-gateways",label:"Routing & gateways",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m2_l2",sourceHash:"beddf1a60f0e6361deb4aead68eb263f87cb86e3f6471d1cbbc553ad44c23480"},"m02/p3/s1":{markdown:`# DNS resolution

## Learning goal
Understand dns resolution as part of Networking: linux networking.

## Core concepts
Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.

## Topics in this module
- Interfaces & addresses
- Routing & gateways
- DNS resolution

## Guided practice
Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.

For this topic, focus your notes on **DNS resolution**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dns resolution. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does dns resolution solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-dns-resolution">DNS resolution</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand dns resolution as part of Networking: linux networking.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Interfaces &amp; addresses</li>
<li>Routing &amp; gateways</li>
<li>DNS resolution</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM.</p>
<p>For this topic, focus your notes on <strong>DNS resolution</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dns resolution. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does dns resolution solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-dns-resolution",label:"DNS resolution",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m2_l3",sourceHash:"d447775d1f0f401b7ca0f4297d0b873842c6fabbe9a93ec4c84ffedaf2d12e0b"},"m03/p1/s1":{markdown:`# Socket inspection

## Learning goal
Understand socket inspection as part of Networking: connectivity & security.

## Core concepts
A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.

## Topics in this module
- Socket inspection
- Host & cloud firewalls
- TLS & certificates

## Guided practice
Inspect a local test server with ss and curl; explain one listener, routing and certificate failure.

For this topic, focus your notes on **Socket inspection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for socket inspection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does socket inspection solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-socket-inspection">Socket inspection</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand socket inspection as part of Networking: connectivity &amp; security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Socket inspection</li>
<li>Host &amp; cloud firewalls</li>
<li>TLS &amp; certificates</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Inspect a local test server with ss and curl; explain one listener, routing and certificate failure.</p>
<p>For this topic, focus your notes on <strong>Socket inspection</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for socket inspection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does socket inspection solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-socket-inspection",label:"Socket inspection",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m3_l1",sourceHash:"86e9ae46c1e6387750f2e9fef36a7c7e09a2eb35adfe2002e39e1c470c7ea6a9"},"m03/p2/s1":{markdown:`# Host & cloud firewalls

## Learning goal
Understand host & cloud firewalls as part of Networking: connectivity & security.

## Core concepts
A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.

## Topics in this module
- Socket inspection
- Host & cloud firewalls
- TLS & certificates

## Guided practice
Inspect a local test server with ss and curl; explain one listener, routing and certificate failure.

For this topic, focus your notes on **Host & cloud firewalls**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for host & cloud firewalls. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does host & cloud firewalls solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-host-cloud-firewalls">Host &amp; cloud firewalls</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand host &amp; cloud firewalls as part of Networking: connectivity &amp; security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Socket inspection</li>
<li>Host &amp; cloud firewalls</li>
<li>TLS &amp; certificates</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Inspect a local test server with ss and curl; explain one listener, routing and certificate failure.</p>
<p>For this topic, focus your notes on <strong>Host &amp; cloud firewalls</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for host &amp; cloud firewalls. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does host &amp; cloud firewalls solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-host-cloud-firewalls",label:"Host & cloud firewalls",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m3_l2",sourceHash:"34ede371db12a93c81d02f540f5294061c874f62d5be0fae5f96d2801ab8ddde"},"m03/p3/s1":{markdown:`# TLS & certificates

## Learning goal
Understand tls & certificates as part of Networking: connectivity & security.

## Core concepts
A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.

## Topics in this module
- Socket inspection
- Host & cloud firewalls
- TLS & certificates

## Guided practice
Inspect a local test server with ss and curl; explain one listener, routing and certificate failure.

For this topic, focus your notes on **TLS & certificates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tls & certificates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does tls & certificates solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-tls-certificates">TLS &amp; certificates</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand tls &amp; certificates as part of Networking: connectivity &amp; security.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Socket inspection</li>
<li>Host &amp; cloud firewalls</li>
<li>TLS &amp; certificates</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Inspect a local test server with ss and curl; explain one listener, routing and certificate failure.</p>
<p>For this topic, focus your notes on <strong>TLS &amp; certificates</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tls &amp; certificates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does tls &amp; certificates solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-tls-certificates",label:"TLS & certificates",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m3_l3",sourceHash:"6dbf9856ddc69a4d69314f9dbaea20d83680c403fd63732f092f8cdb1728ea45"},"m04/p1/s1":{markdown:`# Packet loss & latency

## Learning goal
Understand packet loss & latency as part of Networking: network troubleshooting.

## Core concepts
Use a layer-by-layer hypothesis and bounded observations before changing a network path.

## Topics in this module
- Packet loss & latency
- Proxies & load balancing
- Network incident lab

## Guided practice
Write a runbook that distinguishes DNS failure, closed port and slow application response.

For this topic, focus your notes on **Packet loss & latency**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for packet loss & latency. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does packet loss & latency solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-packet-loss-latency">Packet loss &amp; latency</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand packet loss &amp; latency as part of Networking: network troubleshooting.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Use a layer-by-layer hypothesis and bounded observations before changing a network path.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Packet loss &amp; latency</li>
<li>Proxies &amp; load balancing</li>
<li>Network incident lab</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a runbook that distinguishes DNS failure, closed port and slow application response.</p>
<p>For this topic, focus your notes on <strong>Packet loss &amp; latency</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for packet loss &amp; latency. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does packet loss &amp; latency solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-packet-loss-latency",label:"Packet loss & latency",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m4_l1",sourceHash:"2d21301b2204c1ea6c8f3baf8914561a1cd396ea0d15886711aea8712cdcd6d1"},"m04/p2/s1":{markdown:`# Proxies & load balancing

## Learning goal
Understand proxies & load balancing as part of Networking: network troubleshooting.

## Core concepts
Use a layer-by-layer hypothesis and bounded observations before changing a network path.

## Topics in this module
- Packet loss & latency
- Proxies & load balancing
- Network incident lab

## Guided practice
Write a runbook that distinguishes DNS failure, closed port and slow application response.

For this topic, focus your notes on **Proxies & load balancing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for proxies & load balancing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does proxies & load balancing solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-proxies-load-balancing">Proxies &amp; load balancing</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand proxies &amp; load balancing as part of Networking: network troubleshooting.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Use a layer-by-layer hypothesis and bounded observations before changing a network path.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Packet loss &amp; latency</li>
<li>Proxies &amp; load balancing</li>
<li>Network incident lab</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a runbook that distinguishes DNS failure, closed port and slow application response.</p>
<p>For this topic, focus your notes on <strong>Proxies &amp; load balancing</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for proxies &amp; load balancing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does proxies &amp; load balancing solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-proxies-load-balancing",label:"Proxies & load balancing",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m4_l2",sourceHash:"3884b3196c2a9c108fc9998e814939fed386d2c577d31da3db95f3b9d3226f5b"},"m04/p3/s1":{markdown:`# Network incident lab

## Learning goal
Understand network incident lab as part of Networking: network troubleshooting.

## Core concepts
Use a layer-by-layer hypothesis and bounded observations before changing a network path.

## Topics in this module
- Packet loss & latency
- Proxies & load balancing
- Network incident lab

## Guided practice
Write a runbook that distinguishes DNS failure, closed port and slow application response.

For this topic, focus your notes on **Network incident lab**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.

## Verify your result
Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for network incident lab. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.

## Review
1. What problem does network incident lab solve in this workflow?
2. Which evidence would confirm the intended behavior?
3. What assumption would you check before making a change?

## Official reference
[Networking documentation](https://www.redhat.com/en/topics/networking)
`,html:`<h3 id="theory-network-incident-lab">Network incident lab</h3><h4 id="theory-learning-goal">Learning goal</h4><p>Understand network incident lab as part of Networking: network troubleshooting.</p>
<h4 id="theory-core-concepts">Core concepts</h4><p>Use a layer-by-layer hypothesis and bounded observations before changing a network path.</p>
<h4 id="theory-topics-in-this-module">Topics in this module</h4><ul>
<li>Packet loss &amp; latency</li>
<li>Proxies &amp; load balancing</li>
<li>Network incident lab</li>
</ul>
<h4 id="theory-guided-practice">Guided practice</h4><p>Write a runbook that distinguishes DNS failure, closed port and slow application response.</p>
<p>For this topic, focus your notes on <strong>Network incident lab</strong>. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources.</p>
<h4 id="theory-verify-your-result">Verify your result</h4><p>Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for network incident lab. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded.</p>
<h4 id="theory-review">Review</h4><ol>
<li>What problem does network incident lab solve in this workflow?</li>
<li>Which evidence would confirm the intended behavior?</li>
<li>What assumption would you check before making a change?</li>
</ol>
<h4 id="theory-official-reference">Official reference</h4><p><a href="https://www.redhat.com/en/topics/networking" target="_blank" rel="noopener noreferrer">Networking documentation</a></p>
`,headings:[{id:"theory-network-incident-lab",label:"Network incident lab",depth:1},{id:"theory-learning-goal",label:"Learning goal",depth:2},{id:"theory-core-concepts",label:"Core concepts",depth:2},{id:"theory-topics-in-this-module",label:"Topics in this module",depth:2},{id:"theory-guided-practice",label:"Guided practice",depth:2},{id:"theory-verify-your-result",label:"Verify your result",depth:2},{id:"theory-review",label:"Review",depth:2},{id:"theory-official-reference",label:"Official reference",depth:2}],sourceId:"c2_m4_l3",sourceHash:"7784918cf59e04a7aad36f5fdfc90f43d56fce05d238e5329916f6f142422f3b"}},n=[{route:"m01/p1/s1",title:"OSI & TCP/IP models",body:"# OSI & TCP/IP models ## Learning goal Understand osi & tcp/ip models as part of Networking: network foundations. ## Core concepts Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening. ## Topics in this module - OSI & TCP/IP models - IPv4, IPv6 & CIDR - TCP, UDP & ports ## Guided practice Draw the path from a client to a web service and label address, port, transport and each dependency. For this topic, focus your notes on **OSI & TCP/IP models**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for osi & tcp/ip models. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does osi & tcp/ip models solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m01/p2/s1",title:"IPv4, IPv6 & CIDR",body:"# IPv4, IPv6 & CIDR ## Learning goal Understand ipv4, ipv6 & cidr as part of Networking: network foundations. ## Core concepts Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening. ## Topics in this module - OSI & TCP/IP models - IPv4, IPv6 & CIDR - TCP, UDP & ports ## Guided practice Draw the path from a client to a web service and label address, port, transport and each dependency. For this topic, focus your notes on **IPv4, IPv6 & CIDR**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for ipv4, ipv6 & cidr. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does ipv4, ipv6 & cidr solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m01/p3/s1",title:"TCP, UDP & ports",body:"# TCP, UDP & ports ## Learning goal Understand tcp, udp & ports as part of Networking: network foundations. ## Core concepts Separate link, address, transport and application behavior. CIDR describes a network prefix; an open route alone does not prove a service is listening. ## Topics in this module - OSI & TCP/IP models - IPv4, IPv6 & CIDR - TCP, UDP & ports ## Guided practice Draw the path from a client to a web service and label address, port, transport and each dependency. For this topic, focus your notes on **TCP, UDP & ports**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tcp, udp & ports. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does tcp, udp & ports solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m02/p1/s1",title:"Interfaces & addresses",body:"# Interfaces & addresses ## Learning goal Understand interfaces & addresses as part of Networking: linux networking. ## Core concepts Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings. ## Topics in this module - Interfaces & addresses - Routing & gateways - DNS resolution ## Guided practice Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM. For this topic, focus your notes on **Interfaces & addresses**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for interfaces & addresses. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does interfaces & addresses solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m02/p2/s1",title:"Routing & gateways",body:"# Routing & gateways ## Learning goal Understand routing & gateways as part of Networking: linux networking. ## Core concepts Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings. ## Topics in this module - Interfaces & addresses - Routing & gateways - DNS resolution ## Guided practice Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM. For this topic, focus your notes on **Routing & gateways**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for routing & gateways. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does routing & gateways solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m02/p3/s1",title:"DNS resolution",body:"# DNS resolution ## Learning goal Understand dns resolution as part of Networking: linux networking. ## Core concepts Interface addresses, routing decisions and DNS are separate configuration layers. Inspect the active network manager before changing persistent settings. ## Topics in this module - Interfaces & addresses - Routing & gateways - DNS resolution ## Guided practice Compare ip -br addr, ip route and getent hosts localhost on a disposable Linux VM. For this topic, focus your notes on **DNS resolution**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for dns resolution. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does dns resolution solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m03/p1/s1",title:"Socket inspection",body:"# Socket inspection ## Learning goal Understand socket inspection as part of Networking: connectivity & security. ## Core concepts A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners. ## Topics in this module - Socket inspection - Host & cloud firewalls - TLS & certificates ## Guided practice Inspect a local test server with ss and curl; explain one listener, routing and certificate failure. For this topic, focus your notes on **Socket inspection**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for socket inspection. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does socket inspection solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m03/p2/s1",title:"Host & cloud firewalls",body:"# Host & cloud firewalls ## Learning goal Understand host & cloud firewalls as part of Networking: connectivity & security. ## Core concepts A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners. ## Topics in this module - Socket inspection - Host & cloud firewalls - TLS & certificates ## Guided practice Inspect a local test server with ss and curl; explain one listener, routing and certificate failure. For this topic, focus your notes on **Host & cloud firewalls**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for host & cloud firewalls. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does host & cloud firewalls solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m03/p3/s1",title:"TLS & certificates",body:"# TLS & certificates ## Learning goal Understand tls & certificates as part of Networking: connectivity & security. ## Core concepts A timeout, refusal and TLS validation error point to different failure classes. Firewalls permit traffic but do not start listeners. ## Topics in this module - Socket inspection - Host & cloud firewalls - TLS & certificates ## Guided practice Inspect a local test server with ss and curl; explain one listener, routing and certificate failure. For this topic, focus your notes on **TLS & certificates**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for tls & certificates. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does tls & certificates solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m04/p1/s1",title:"Packet loss & latency",body:"# Packet loss & latency ## Learning goal Understand packet loss & latency as part of Networking: network troubleshooting. ## Core concepts Use a layer-by-layer hypothesis and bounded observations before changing a network path. ## Topics in this module - Packet loss & latency - Proxies & load balancing - Network incident lab ## Guided practice Write a runbook that distinguishes DNS failure, closed port and slow application response. For this topic, focus your notes on **Packet loss & latency**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for packet loss & latency. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does packet loss & latency solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m04/p2/s1",title:"Proxies & load balancing",body:"# Proxies & load balancing ## Learning goal Understand proxies & load balancing as part of Networking: network troubleshooting. ## Core concepts Use a layer-by-layer hypothesis and bounded observations before changing a network path. ## Topics in this module - Packet loss & latency - Proxies & load balancing - Network incident lab ## Guided practice Write a runbook that distinguishes DNS failure, closed port and slow application response. For this topic, focus your notes on **Proxies & load balancing**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for proxies & load balancing. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does proxies & load balancing solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"},{route:"m04/p3/s1",title:"Network incident lab",body:"# Network incident lab ## Learning goal Understand network incident lab as part of Networking: network troubleshooting. ## Core concepts Use a layer-by-layer hypothesis and bounded observations before changing a network path. ## Topics in this module - Packet loss & latency - Proxies & load balancing - Network incident lab ## Guided practice Write a runbook that distinguishes DNS failure, closed port and slow application response. For this topic, focus your notes on **Network incident lab**. Start from the linked official documentation, identify the relevant configuration or observation, and explain its role in the module exercise. Use a disposable environment; these lesson notes do not execute any command or provision resources. ## Verify your result Record the actual inputs, configuration and observations. Explain what would count as success and one plausible failure for network incident lab. If a tool or environment is unavailable, record that prerequisite instead of claiming the lab succeeded. ## Review 1. What problem does network incident lab solve in this workflow? 2. Which evidence would confirm the intended behavior? 3. What assumption would you check before making a change? ## Official reference [Networking documentation](https://www.redhat.com/en/topics/networking)"}],i={modules:e,pages:o,search:n};export{i as default,e as modules,o as pages,n as search};
