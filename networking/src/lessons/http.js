const host = (kind, name, ip, px, py, real = false) => ({
  kind, name, ip, real, art: true, label: ip ? name + ' / ' + ip : name,
  x: (px / 29.44 + py / 17) / 2, y: (py / 17 - px / 29.44) / 2,
});
const hosts = {
  client: host('browser', 'Client', '192.168.1.10', -245, 14),
  resolver: host('dns', 'DNS Resolver', '8.8.8.8', 245, -94, true),
  server: host('server', 'Web Server', '203.0.113.10', 245, 112),
  router: host('router', 'Router', '192.168.1.1', 0, 110),
  internet: host('cloud', 'Internet', '', 0, -124),
};
const { client, resolver, server } = hosts;

const capture = [
  ['0.000s', client, resolver, 'DNS', 'Standard query A www.example.com', '75 B', 'dns', 'DNS query', ['A? www.example.com']],
  ['0.012s', resolver, client, 'DNS', 'Standard query response A 203.0.113.10', '91 B', 'dns', 'DNS reply', ['A 203.0.113.10']],
  ['0.024s', client, server, 'TCP', '52344 → 80 [SYN] Seq=0', '66 B', 'tcp', 'SYN'],
  ['0.041s', server, client, 'TCP', '80 → 52344 [SYN, ACK] Seq=0 Ack=1', '66 B', 'tcp', 'SYN-ACK'],
  ['0.058s', client, server, 'TCP', '52344 → 80 [ACK] Seq=1 Ack=1', '60 B', 'tcp', 'ACK'],
  ['0.058s', client, server, 'HTTP', 'GET / HTTP/1.1', '484 B', 'request', 'GET /', ['GET / HTTP/1.1', 'Host: www.example.com']],
  ['0.076s', server, client, 'HTTP', 'HTTP/1.1 200 OK (text/html), 9 segments', '12.8 KB', 'response', '200 OK', ['HTTP/1.1 200 OK', 'Content-Type: text/html']],
].map(([t, source, destination, proto, info, size, kind, label, payload = [info]], i) => ({
  no: i + 1, t, src: source.ip, dst: destination.ip, proto, info, size, kind, label, payload,
}));

const overview = {
  intro: ['With HTTP, a browser can ask a server for a resource such as an HTML document. The server replies with a status, headers, and often content. In HTTP/1.1, you can read the request line and headers as text.'],
  facts: [['LAYER', 'Application (Layer 7)'], ['DEFAULT PORT', '80 (HTTPS: 443)'], ['TRANSPORT', 'TCP'],
    ['DATA FORMAT', 'Text (headers + optional body)'], ['COMMON METHODS', 'GET, POST, PUT, DELETE, HEAD'], ['DEFINED IN', 'RFC 9110, RFC 9112']],
};

const topics = [
  {
    title: 'Client Request', subtitle: 'Prepare the browser’s request',
    body: ['You enter http://www.example.com/. The browser prepares a GET for the root path. Before it can send that request, it needs the server’s address. The router forwards traffic beyond the local network. This example deliberately uses plain HTTP.'],
    details: [['URL', 'http://www.example.com/'], ['METHOD', 'GET'], ['NEXT HOP', 'Router 192.168.1.1']],
    packets: [], show: ['client', 'router'],
  },
  {
    title: 'DNS Resolution', subtitle: 'Turn the name into an address',
    body: ['The browser needs an IPv4 address for www.example.com. It asks the resolver at 8.8.8.8 for an A record using UDP port 53. The resolver already has the answer cached, so it returns 203.0.113.10 without asking another DNS server. An IPv6 lookup would use an AAAA record.'],
    details: [['RESOLVER', '8.8.8.8 (had it cached)'], ['TRANSPORT', 'UDP, port 53'], ['ANSWER', 'A 203.0.113.10']],
    packets: [1, 2], show: ['client', 'router', 'resolver'],
  },
  {
    title: 'TCP Connection', subtitle: 'Open the connection to port 80',
    body: ['Before sending HTTP, the client opens a TCP connection from temporary port 52344 to server port 80. The client sends SYN, the server replies with SYN-ACK, and the client confirms with ACK.'],
    details: [['SERVER PORT', '80'], ['CLIENT PORT', '52344 (ephemeral)'], ['HANDSHAKE', 'SYN → SYN-ACK → ACK']],
    packets: [3, 4, 5], show: ['client', 'router', 'server'],
  },
  {
    title: 'HTTP Exchange', subtitle: 'Send the GET and receive the HTML',
    body: ['The browser sends GET / and identifies the site in the Host header. The server returns 200 OK with a 12.2 KB HTML body. TCP carries the response across nine segments, represented by one grouped entry in this trace. The trace uses a 1,460-byte segment payload limit.'],
    details: [['STATUS', '200 OK'], ['BODY', 'text/html, 12.2 KB'], ['SENT AS', '9 TCP segments']],
    packets: [6, 7], show: ['client', 'router', 'server'],
  },
  {
    title: 'Page Rendering', subtitle: 'Draw the page from the response',
    body: ['The browser parses the received HTML and displays the page. It can request referenced stylesheets, scripts, and images next. When possible, those requests use the same open TCP connection.'],
    details: [['DOCUMENT', 'text/html, 12.2 KB'], ['CONNECTION', 'Kept open for reuse'], ['TOTAL TIME', '0.094 s']],
    packets: [], show: ['client', 'router', 'server'],
  },
];
const steps = [
  { title: 'Overview', subtitle: 'Hypertext Transfer Protocol', body: overview.intro, details: overview.facts, packets: [], show: Object.keys(hosts) },
  ...topics,
].map((step, i) => ({ ...step, short: step.title, tag: i === 0 ? 'setup' : i === topics.length ? 'recap' : 'technique' }));

export default {
  id: 'http', title: 'HTTP', fullName: 'Hypertext Transfer Protocol', tagline: 'Follow a browser’s first request and response.',
  group: 'application', layer: 7, minutes: 12, level: 'Layer 7',
  subtitle: 'Hypertext Transfer Protocol',
  overview, hosts, nodes: hosts, capture, steps,
  sequence: ['client', 'resolver', 'server'],
  transit: ['router'],
  footnote: 'Data ACKs not shown',
  legend: [{ kind: 'dns', label: 'DNS' }, { kind: 'tcp', label: 'TCP' }, { kind: 'request', label: 'Request' }, { kind: 'response', label: 'Response' }],
  learn: topics.map(({ title }, i) => ({ text: title, at: i + 1 })),
};

export const httpSubtopics = topics.map(({ title, subtitle }) => [title, subtitle]);
