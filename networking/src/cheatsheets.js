// Networking cheat sheets: [title, section to link, rows of [term, meaning]].
export const CHEATS = [
  ['OSI layers', 'osi', [
    ['7 Application', 'HTTP, DNS, SSH: what programs use'], ['6 Presentation', 'formats, encoding, encryption'], ['5 Session', 'open, keep and close conversations'],
    ['4 Transport', 'TCP, UDP: ports, segments'], ['3 Network', 'IP: addresses, routing, packets'], ['2 Data Link', 'Ethernet, Wi-Fi: MAC, frames'], ['1 Physical', 'cables, light, radio: bits'],
  ]],
  ['Common ports', 'ports-protocols', [
    ['20, 21 TCP', 'FTP data, control'], ['22 TCP', 'SSH, SFTP, SCP'], ['23 TCP', 'Telnet (not encrypted, avoid)'], ['25 / 587 TCP', 'SMTP server-to-server / mail sending'],
    ['53 UDP, TCP', 'DNS'], ['67, 68 UDP', 'DHCP server, client'], ['80 / 443 TCP', 'HTTP / HTTPS (443 UDP for HTTP/3)'], ['123 UDP', 'NTP time'],
    ['161, 162 UDP', 'SNMP queries, traps'], ['3389 TCP', 'RDP remote desktop'],
  ]],
  ['Subnet sizes', 'subnetting', [
    ['/24', '255.255.255.0, 254 hosts'], ['/25', '255.255.255.128, 126 hosts'], ['/26', '255.255.255.192, 62 hosts'], ['/27', '255.255.255.224, 30 hosts'],
    ['/28', '255.255.255.240, 14 hosts'], ['/29', '255.255.255.248, 6 hosts'], ['/30', '255.255.255.252, 2 hosts'], ['/16', '255.255.0.0, 65,534 hosts'],
    ['Usable hosts', '2^(32 − prefix) − 2'],
  ]],
  ['Special IPv4 ranges', 'ip-addressing', [
    ['10.0.0.0/8', 'private'], ['172.16.0.0/12', 'private'], ['192.168.0.0/16', 'private'], ['127.0.0.0/8', 'loopback: this computer'],
    ['169.254.0.0/16', 'link-local: often means DHCP failed'], ['224.0.0.0/4', 'multicast'], ['0.0.0.0/0', 'default route: everything else'],
  ]],
  ['TCP or UDP', 'tcp-udp', [
    ['TCP', 'connection, ordered, resends lost data'], ['UDP', 'no connection, no resend, low overhead'], ['Use TCP for', 'web pages, files, email, SSH'],
    ['Use UDP for', 'live voice, games, DNS queries'], ['Open a connection', 'SYN → SYN-ACK → ACK'], ['Close', 'FIN and ACK in each direction'], ['RST', 'connection refused or cut off'],
  ]],
  ['Units and speed', 'fundamentals', [
    ['8 bits (b)', '1 byte (B)'], ['100 Mb/s', '12.5 MB/s at best'], ['1 Gb/s', '125 MB/s at best'], ['Bandwidth', 'most a link can carry'], ['Throughput', 'what really arrives'],
    ['Latency', 'delay, measured in ms'], ['Jitter', 'how much delay changes'], ['MTU', '1,500 bytes on Ethernet'],
  ]],
  ['DNS records', 'dns', [
    ['A / AAAA', 'name to IPv4 / IPv6'], ['CNAME', 'alias to another name'], ['MX', 'mail server for the domain'], ['NS', 'name servers for the domain'],
    ['TXT', 'text: SPF, domain checks'], ['PTR', 'address back to name'], ['TTL', 'seconds an answer may be cached'],
  ]],
  ['Test the path', 'troubleshooting', [
    ['ip addr', 'my addresses and link state'], ['ip route', 'my gateway and routes'], ['ip neigh', 'IP to MAC table (ARP)'], ['ping -c 4 host', 'reachable? how long?'],
    ['traceroute host', 'routers on the path'], ['mtr host', 'live loss and delay per hop'], ['dig example.com', 'DNS answer'], ['nc -zv host 443', 'is the port open?'], ['curl -v https://host', 'full web exchange'],
  ]],
  ['See traffic', 'troubleshooting', [
    ['ss -tulpn', 'listening ports and programs'], ['ss -tn state established', 'open TCP connections'], ['tcpdump -ni eth0 port 53', 'watch DNS packets'], ['tcpdump -w file.pcap', 'save for Wireshark'],
    ['ip -s link', 'errors and drops per interface'], ['ethtool eth0', 'link speed and duplex'], ['iperf3 -c host', 'measure throughput'],
  ]],
  ['Windows commands', 'troubleshooting', [
    ['ipconfig /all', 'addresses, gateway, DNS'], ['ipconfig /release, /renew', 'get a new DHCP address'], ['ipconfig /flushdns', 'clear cached DNS answers'], ['tracert host', 'routers on the path'],
    ['nslookup name', 'DNS lookup'], ['netstat -ano', 'connections and process IDs'], ['Test-NetConnection host -Port 443', 'port test in PowerShell'],
  ]],
  ['Troubleshoot in order', 'troubleshooting', [
    ['1. Link', 'light on? ip link shows UP?'], ['2. Address', 'ip addr: right IP and prefix?'], ['3. Gateway', 'ping the default gateway'], ['4. Internet', 'ping 1.1.1.1'],
    ['5. DNS', 'dig example.com'], ['6. Port', 'nc -zv host 443'], ['7. Application', 'curl -v, then the server logs'],
  ]],
  ['Topologies', 'fundamentals', [
    ['Bus', 'one cable, one break stops all'], ['Star', 'central switch, most common'], ['Ring', 'loop, can turn around a break'], ['Mesh', 'n × (n − 1) ÷ 2 links'], ['Hybrid', 'stars joined by spare links'],
  ]],
];
