import { adminLesson } from './_admin-stage.js';

const browser = ['b','client','Browser',null,0,0];
const web = ['w','server','Web server',null,124,0];
const config = ['c','file','Candidate config',null,0,-71,'schedule'];
const test = ['t','gateway','Config test',null,124,-71,'filter'];

const webserver = adminLesson('webserver', 'Trace an HTTP request, a safe reload and a TLS connection.', [
  ['A browser sends an HTTP request to a server. The server can serve a file directly or forward the request to an application.', 'Check the response and the server logs when diagnosing a request.',
   [browser,web,['f','file','Document',null,249,0],['l','log','Access log',null,124,105]],
   [['Request','The browser sends an HTTP request to a listening server.','Request received','b w','b w','GET /','curl -i http://127.0.0.1/'],
    ['Read','The server finds the configured document for this path.','Document selected','b w f','w f','open document'],
    ['Respond','The server sends the HTTP response back to the client.','Response sent','b w f','f w b','HTTP response',null,'response'],
    ['Log','If configured, the server records the request in its access log.','Request recorded','w l','w l','access entry']]],
  ['Nginx uses server blocks to group site configuration. Package, paths and service names vary by distribution. Inspect the active configuration before editing.', 'Run nginx -t before reloading, then verify a fresh request.',
   [browser,web,config,test,['o','file','Active config',null,250,0,'schedule']],
   [['Inspect','Check the service and locate its configuration.','Service inspected','b w','b w','status','systemctl status nginx'],
    ['Test','Test syntax and whether referenced files can be opened.','Test requested','c t','c t','candidate','sudo nginx -t'],
    ['Fail','A failed test should stop the change. Existing workers keep serving the old configuration.','Old config retained','c t w o','c t','invalid config',null,'fail','t','Test failed'],
    ['Pass','After correcting the candidate, test it again.','Config passes','c t','c t','valid config','sudo nginx -t','response','t','Test passed'],
    ['Reload','Reload the tested configuration, then confirm a request against the lab server.','New config served','b w o','o w b','new response','sudo systemctl reload nginx\ncurl -i http://127.0.0.1/','response']]],
  ['Apache first determines the virtual hosts applicable to a connection address and port, then uses the requested name. Debian-family packages often use apache2 and RHEL-family packages use httpd.', 'Run apachectl configtest before reload. .htaccess directives apply only when permitted by AllowOverride or AllowOverrideList.',
   [browser,['w','server','Apache',null,114,0],['a','dir','Site A','a.example.com',238,-74],['d','dir','Site B','b.example.com',238,59],['f','file','.htaccess',null,346,59]],
   [['Inspect','Display the parsed virtual host mapping.','Hosts inspected','w a d','w a','vhost map','sudo apachectl -S'],
    ['Select A','At this address and port, the request name selects Site A.','Site A selected','b w a d','b w a','a.example.com',"curl -H 'Host: a.example.com' http://127.0.0.1/"],
    ['Select B','The same listener can select Site B using its different name.','Site B selected','b w a d','b w d','b.example.com',"curl -H 'Host: b.example.com' http://127.0.0.1/"],
    ['Override','A per-directory .htaccess file is effective only for allowed directives.','Overrides checked','w d f','f d','allowed directives'],
    ['Config test','Validate the main configuration before reloading the correct service.','Syntax check','w a d','d w','test configuration','sudo apachectl configtest']]],
  ['A reverse proxy receives client requests and forwards matching requests to an upstream. It can forward the response without exposing the upstream as a public listener.', 'Test the upstream independently and validate the proxy config before reloading.',
   [browser,['p','gateway','Reverse proxy',null,127,0,'netRouter'],['a','server','Application','Loopback backend',254,0],['l','log','Error log',null,127,104]],
   [['Receive','The browser contacts the proxy address.','Proxy receives','b p','b p','HTTP request','curl -i http://127.0.0.1/'],
    ['Forward','The request matches a proxy route and is sent to the backend.','Upstream request','b p a','p a','forward request'],
    ['Backend reply','The backend returns its HTTP response to the proxy.','Upstream responds','p a','a p','upstream response',null,'response'],
    ['Client reply','The proxy sends its response to the original client.','Response returned','b p a','p b','client response',null,'response'],
    ['Failure','If the backend cannot be reached, inspect proxy errors and test that backend from the proxy host.','Upstream unavailable','p a l','p a','connection failed',null,'fail','a','Unavailable']]],
  ['A public certificate authority requires proof of control over each requested name. Let’s Encrypt supports ACME challenges, such as HTTP-01 and DNS-01. The server keeps its private key secret.', 'Renew before expiration and reload or otherwise activate the renewed certificate. Verify the certificate actually served.',
   [browser,web,['a','server','Certificate authority',null,262,-70],['d','file','Domain proof',null,124,-86],['c','file','Certificate chain',null,262,46,'schedule']],
   [['Validate','An ACME client satisfies a challenge for a domain it controls. Names here are illustrative.','Domain validated','d a','d a','challenge proof'],
    ['Issue','After validation and order finalization, the authority issues a certificate.','Certificate issued','a c','a c','signed certificate',null,'response'],
    ['Install','Configure the server with the issued chain and the corresponding private key kept on the server.','Certificate installed','c w','c w','certificate chain'],
    ['Handshake','The browser checks the certificate chain, hostname and validity dates.','Identity checked','b w c','w b','certificate chain',null,'response'],
    ['Encrypt','After a successful handshake, application data is protected on the browser-to-server connection.','Encrypted HTTP','b w','b w','TLS application data'],
    ['Renew','Renew before expiry and confirm the renewed certificate is active. This Certbot command tests renewal in staging.','Renewal test','w a c','w a','renewal challenge','sudo certbot renew --dry-run']]],
  ['Changes to server configuration should be planned, checked and verified against a real request. Save a known-good revision for rollback.', 'Use the correct configuration test and service name for the server and distribution.',
   [browser,web,config,test],
   [['Configure','Prepare a small candidate change in the lab.','Candidate ready','c w','c w','candidate'],
    ['Test','Validate before reloading. For Apache, use apachectl configtest.','Test requested','c t','c t','syntax and files','sudo nginx -t'],
    ['Reload','After a successful test, reload the appropriate service.','Reload requested','t w','t w','tested config','sudo systemctl reload nginx'],
    ['Verify','Make a fresh request and verify the expected site and response.','Response checked','b w','w b','HTTP response','curl -i http://127.0.0.1/','response']]],
]);
export default { webserver };
