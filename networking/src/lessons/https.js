const ip = '203.0.113.10';
const client = '192.168.1.10';
const pair = ['browser', 'server'];
const back = [...pair].reverse();
const observed = [...pair, 'eve'];

const node = (kind, label, x, y, extra = {}) => ({
  kind, label, x: (x / 29.44 + y / 17) / 2, y: (y / 17 - x / 29.44) / 2, art: true, ...extra,
});
const wire = (path, cargo, kind = 'request') => ({
  edges: [{ from:path[0], to:path[1], label:cargo, route:'straight' }],
  flows: [{ path, cargo, kind, dur:1500, period:3100 }],
});
const badge = (id, text, tone = 'good', icon) => ({ badges:{ [id]:{ text, tone, icon } } });
const watch = (title, lines) => ({ at:[0,0], dx:-135, dy:-153, title, lines });
const scene = (label, caption, show, phase, lines, result = '—', visual = {}) => ({
  label, caption, show, edges:[], flows:[], badges:{}, artStates:{}, requestPath:null, ...visual,
  panels:[{ term:true, title:'HTTPS · illustrative trace', lines }, ...(visual.paper ? [visual.paper] : [])],
  metrics:{
    layer:phase==='TCP'?'L4 Transport':phase==='TLS'?'L6 TLS':'L7 Application',
    phase,
    result:{ v:result, tone:result==='Certificate rejected'?'bad':result==='—'||result==='Readable'?'warn':'good' },
  },
  dnsDetails: [
    ['Client', client], ['Server', ip + ':443'], ['Channel', phase === 'TLS' ? 'TLS 1.3' : phase],
  ],
});

const facts = [
  ['Default port', '443'], ['Transport here', 'TCP'],
  ['Application', 'HTTP/1.1 over TLS 1.3'], ['Server proof', 'Certificate and signature'],
  ['Standards', 'RFC 9110 · RFC 8446 · RFC 5280 · RFC 9525'],
];
const rows = [
  ['HTTPS at a glance', [
    '<b>HTTPS</b> is HTTP protected by <b>TLS</b>, the security layer for this connection.',
    '<b>Encryption</b> hides content. <b>Integrity</b> detects changes. <b>Authentication</b> verifies the server’s identity.',
    'This example uses TCP and the default HTTPS port, 443.',
  ], 'TLS protects your messages while they travel.', 'The request becomes unreadable to an observer.', [
    scene('Readable HTTP','An observer can read the login path in a plain HTTP request.',observed,'HTTP',['# Plain HTTP comparison','GET /login HTTP/1.1','Host: example.com'],'Readable',{
      ...wire(pair,'GET /login'), paper:watch('Observer sees',['GET /login HTTP/1.1','Host: example.com']),
    }),
    scene('Protected HTTPS','With TLS established, the observer sees encrypted records instead of the request text.',observed,'HTTPS',['# Browser sees its own request','GET /login HTTP/1.1'],'Protected',{
      ...wire(pair,'TLS Application Data','encrypted'), paper:watch('Observer sees',['TLS Application Data','b3 07 e2 …']), ...badge('browser','TLS active','good','lock'),
    }),
  ]],
  ['Read the secure URL',[
    'The <b>scheme</b> is https. It directs your browser to use TLS.',
    'The <b>host</b> is example.com. The <b>path</b> is /login.',
    'A secure address still needs a successful TLS handshake.',
  ],'The URL requests protection. The handshake establishes it.','The browser selects HTTPS and prepares to connect.',[
    scene('Read URL','Your browser reads the secure address and separates the host from the path.',['browser'],'URL',['https://example.com/login'],'—',{artStates:{browser:{address:'example.com/login'}}}),
    scene('Choose port','The omitted port defaults to 443. Server identity is still unchecked.',['browser'],'URL',['# Scheme HTTPS · default port 443'],'—',badge('browser','TLS pending','warn')),
  ]],
  ['Resolve the host',[
    '<b>DNS</b> looks up an address for the name. An <b>A record</b> contains an IPv4 address.',
    'Ordinary DNS over UDP port 53 can reveal the name before TLS starts.',
    'See <a href="#/doh/1">DNS over HTTPS</a> for an encrypted DNS transport.',
  ],'HTTPS protects HTTP traffic. Ordinary DNS is a separate exchange.','The browser learns the server’s address.',[
    scene('DNS query','Your system asks its DNS resolver for the IPv4 address of example.com.',['browser','resolver','eve'],'DNS',['# A query: example.com'],'—',{...wire(['browser','resolver'],'A? example.com'),paper:watch('Observer sees',['DNS question: example.com'])}),
    scene('DNS reply','The resolver returns the example address. Your browser can now connect.',['browser','resolver','eve'],'DNS',['# Example A response',ip],'Address found',wire(['resolver','browser'],ip,'response')),
  ]],
  ['Connect to port 443',[
    '<b>TCP</b> opens a connection with a three-message <b>handshake</b>.',
    'SYN starts it. SYN-ACK answers. ACK confirms.',
  ],'TCP opens the path. TLS supplies protection afterward.','TCP connects to the server on port 443.',[
    scene('SYN','Your browser asks to open a TCP connection on port 443.',pair,'TCP',['→ SYN · 52411 → 443'],'—',wire(pair,'SYN','handshake')),
    scene('SYN-ACK','The server acknowledges the SYN and sends its own SYN.',pair,'TCP',['← SYN, ACK · 443 → 52411'],'—',wire(back,'SYN-ACK','handshake')),
    scene('ACK','Your browser acknowledges the server. TCP is ready for TLS.',pair,'TCP',['→ ACK · 52411 → 443'],'Connected',wire(pair,'ACK','handshake')),
  ]],
  ['Offer TLS settings',[
    '<b>ClientHello</b> offers versions, algorithms, and a public <b>key share</b>.',
    '<b>SNI</b> names the site. It is usually visible unless <b>ECH</b> encrypts the inner hello.',
    '<b>ALPN</b> offers application protocols, such as HTTP/2 and HTTP/1.1.',
  ],'The ClientHello contains public setup information. It contains no login request.','The browser offers the parameters for a secure session.',[
    scene('ClientHello','Your browser offers TLS settings and a public key share.',observed,'TLS',['ClientHello · supported_versions: TLS 1.3','TLS_AES_128_GCM_SHA256','TLS_AES_256_GCM_SHA384','TLS_CHACHA20_POLY1305_SHA256','key_share: X25519MLKEM768, X25519','ALPN: h2, http/1.1'],'—',wire(pair,'ClientHello','handshake')),
    scene('Visible server name','Without ECH, an observer can read example.com in the ClientHello.',observed,'TLS',['ClientHello · SNI: example.com','ALPN offered: h2, http/1.1'],'—',{...wire(pair,'ClientHello','handshake'),paper:watch('Observer sees',['SNI: example.com'])}),
  ]],
  ['Check the server’s identity',[
    '<b>ServerHello</b> selects a cipher suite and supplies the server’s public key share.',
    'The encrypted <b>certificate</b> identifies the server. <b>CertificateVerify</b> proves possession of its private key.',
    'Check the name in <b>SAN</b>, the dates, and the chain’s signatures.',
    'A trusted <b>certificate authority</b> anchors the chain locally. The stamp represents that local check.',
  ],'The browser validates the certificate chain before sending HTTP.', 'The browser checks the server name, certificate dates, and trust chain.',[
    scene('ServerHello','The server selects the cipher suite and returns its public key share.',pair,'TLS',['ServerHello · TLS 1.3','TLS_AES_256_GCM_SHA384','key_share: X25519MLKEM768'],'—',wire(back,'ServerHello','handshake')),
    scene('Encrypted server proof','The first protected server flight includes the certificate, signature, and Finished message.',pair,'TLS',['EncryptedExtensions · ALPN: http/1.1','Certificate · SAN: example.com','CertificateVerify','Server Finished'],'—',wire(back,'Encrypted certificate','certificate')),
    scene('Check local trust','The browser checks the name, dates, signatures, and chain against local trust.',[...pair,'ca'],'TLS',['# SAN matches example.com · dates valid','# Chain and signatures verified against local trust'],'Server verified',badge('ca','Trusted locally','good','check')),
  ]],
  ['Finish the handshake',[
    '<b>ECDHE</b> combines private values with public shares to derive a matching secret.',
    'The selected <b>hybrid group</b> also uses ML-KEM, a post-quantum mechanism.',
    '<b>Finished</b> verifies the handshake. TLS 1.3 usually takes one round trip after TCP connects.',
    'A full TLS 1.2 handshake typically takes two round trips.',
  ],'The public shares travel. The derived secret stays with the endpoints.','The client confirms the handshake and can send protected HTTP.',[
    scene('Derive keys','Both endpoints derive their traffic keys from the exchange.',pair,'TLS',['# Matching traffic keys derived locally'],'—',badge('server','Keys derived','good','lock')),
    scene('Client Finished','The client confirms the handshake. The channel can now carry application data.',pair,'TLS',['Optional compatibility ChangeCipherSpec · ignored by TLS 1.3 peer','Encrypted Client Finished'],'Ready',{...wire(pair,'Client Finished','encrypted'),...badge('browser','TLS ready','good','lock')}),
  ]],
  ['Exchange protected messages',[
    '<b>Application Data</b> records carry the HTTP messages after encryption.',
    'Your browser reads the plaintext locally. An observer sees record lengths and ciphertext.',
    'A <b>session ticket</b> may help the client resume a future connection.',
  ],'The HTTP method, path, headers, and body are protected in transit.', 'The request and response travel as encrypted TLS records.',[
    scene('Encrypted request','Your browser encrypts the GET request before it sends the TLS record.',observed,'HTTPS',['# Browser view before encryption','GET /login HTTP/1.1','Host: example.com'],'—',{...wire(pair,'TLS Application Data','encrypted'),requestPath:'/login',paper:watch('Observer sees',['TLS Application Data · 517 B','b3 07 e2 … (example)'])}),
    scene('Session tickets','The server can issue encrypted session tickets before the response.',observed,'TLS',['Encrypted NewSessionTicket ×2 · illustrative'],'—',wire(back,'Session tickets','encrypted')),
    scene('Encrypted response','The server encrypts its response. Your browser decrypts it at the endpoint.',observed,'HTTPS',['# Browser view after decryption','HTTP/1.1 200 OK','Content-Type: text/html','Strict-Transport-Security: max-age=31536000'],'200 OK',{...wire(back,'TLS Application Data','encrypted'),requestPath:'/login',paper:watch('Observer sees',['TLS Application Data','a9 41 6f … (example)'])}),
  ]],
  ['Render or stop',[
    'After decryption, your browser renders the page.',
    '<b>HSTS</b> tells browsers to use HTTPS for future visits during the specified period.',
    'An invalid certificate stops this example before any HTTP request.',
    'HTTPS protects content. The destination IP and unencrypted SNI may still reveal the site.',
  ],'Inspect certificate errors before continuing. Never treat a warning as proof of identity.','A valid connection renders the page. A failed check stops the exchange.',[
    scene('Render the login page','Your browser renders the protected response and marks the connection secure.',pair,'HTTPS',['# Browser renders /login after decrypting the response'],'Page loaded',{...badge('browser','Secure connection','good','lock'),artStates:{browser:{page:'complete'}}}),
    scene('Inspect with local tools','Verbose tools display connection and certificate details at the endpoint.',pair,'TLS',['$ curl -v https://example.com/login','# Illustrative output','* Connected to example.com (203.0.113.10) port 443','* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384','* Server certificate:','*  subject: CN=example.com','*  issuer: CN=Example Issuing CA','> GET /login HTTP/1.1','$ openssl s_client -connect example.com:443 -servername example.com'],'Verified'),
    scene('Reject an expired certificate','In a separate attempt, an expired certificate stops TLS before the login request.',pair,'TLS',['! Your connection is not private','NET::ERR_CERT_DATE_INVALID','# Other examples: NET::ERR_CERT_COMMON_NAME_INVALID','# NET::ERR_CERT_AUTHORITY_INVALID','# No HTTP request sent'],'Certificate rejected',badge('browser','Certificate rejected','bad')),
  ]],
];

export default {
  id:'https', title:'HTTPS', subtitle:'Follow a login request through a verified, encrypted connection.',
  group:'security', layer:7, minutes:20, level:'Layer 7',
  metrics:[{ id:'layer',label:'OSI layer',icon:'layers' },{ id:'phase',label:'Phase',icon:'list' },{ id:'result',label:'Result',icon:'check' }],
  legend:[{kind:'request',label:'outgoing'},{kind:'response',label:'incoming'},{kind:'handshake',label:'TLS / TCP'}],
  nodes:{
    browser:node('browser','Your browser',-235,0,{address:'example.com'}),
    server:node('server','Web server :443',235,0),
    resolver:node('dns','DNS resolver',235,0),
    eve:node('eve','On-path observer',155,165),
    ca:node('ca','Local trust store',0,155),
  },
  learn:rows.slice(1).map(([text],i)=>({text,at:i+1})),
  steps:rows.map(([title,body,text,change,frames],i)=>({
    title,short:title,body,callout:{type:'key',text},changes:[{op:i===0?'+':'~',text:change}],
    tag:i===0?'setup':i===8?'recap':'technique',facts:i===0?facts:undefined,lessonMap:i===0,
    ...frames[0],reveal:frames.slice(1).map((beat,j)=>({...beat,after:(j+1)*3000})),
  })),
};
