# Web Server Management Masterclass

Learn to serve static files, configure Nginx and Apache, proxy application traffic, and manage TLS.

## 1. What is a web server?

A **web server** is software that receives HTTP requests from clients and sends HTTP responses.

Common Linux web servers include:

- **Nginx** — Web server, reverse proxy, HTTP load balancer, and TLS termination.
- **Apache HTTP Server** — Modular web server that also supports reverse proxying.
- **Caddy** — Web server and reverse proxy with convenient automatic HTTPS capabilities.

### 1.1 What happens when a user opens a website?

Suppose a user visits:

```
https://app.example.com/dashboard
```

A simplified request flow is:

```
1. Browser resolves app.example.com using DNS
                    |
2. Browser establishes a TCP connection
                    |
3. Browser negotiates TLS for HTTPS
                    |
4. Browser sends HTTP request
                    |
5. Nginx receives the request
                    |
6. Nginx serves a file or forwards to an application
                    |
7. Application processes the request
                    |
8. Nginx sends the response
                    |
9. Browser displays the page
```

HTTP/3 differs because it uses QUIC over UDP rather than the conventional HTTP/1.1 or HTTP/2-over-TCP path.

### 1.2 Example HTTP request

```
GET /dashboard HTTP/1.1
Host: app.example.com
Accept: text/html
```

The web server identifies which virtual host and route should handle the request.

A response might be:

```
HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 15

<h1>Welcome</h1>
```

### 1.3 What does a web server actually do?

| Responsibility     | Description                                               |
| ------------------ | --------------------------------------------------------- |
| Accept connections | Receive network traffic on configured addresses and ports |
| Serve static files | Deliver HTML, CSS, JavaScript, images, downloads          |
| Reverse proxy      | Forward requests to applications                          |
| TLS termination    | Handle encrypted HTTPS connections                        |
| Virtual hosting    | Serve multiple domains or websites                        |
| Load balancing     | Distribute requests across upstreams                      |
| Logging            | Record requests and server errors                         |
| Access control     | Restrict selected request paths or clients                |
| Compression        | Reduce response transfer size                             |
| Caching            | Reduce repeated work for cacheable content                |

**Important:** Nginx does not automatically execute Django or Flask application logic. The Python application usually runs through a separate application server such as Gunicorn or Uvicorn.

## 2. Web server vs application server vs database

These components solve different problems.

### 2.1 Typical production architecture

```
                  Internet
                     |
                 HTTPS :443
                     |
                     v
                   Nginx
                 Web Server
                     |
             Reverse Proxy
                     |
               HTTP :8000
                     |
                     v
               Gunicorn/Uvicorn
              Application Server
                     |
                     v
              Django / Flask
                     |
                     v
                  PostgreSQL
                   Database
```

### 2.2 Compare responsibilities

| Component             | Main purpose                            | Example           |
| --------------------- | --------------------------------------- | ----------------- |
| Web server            | HTTP handling, static content, proxying | Nginx             |
| Application server    | Executes application logic              | Gunicorn, Uvicorn |
| Application framework | Defines business logic and routes       | Django, Flask     |
| Database server       | Stores and retrieves structured data    | PostgreSQL        |
| Load balancer         | Distributes client traffic              | AWS ALB           |

### 2.3 Why use Nginx in front of Django?

Nginx can:

1. Accept public HTTP/HTTPS traffic.
2. Manage TLS certificates and encrypted connections.
3. Serve static assets efficiently.
4. Forward dynamic requests to Gunicorn.
5. Apply request-size limits and timeouts.
6. Balance requests across multiple backend processes or instances.
7. Record access and proxy errors.

The application server then focuses on running the Python application.

### 2.4 Does every application need Nginx?

No.

Examples:

- A small internal service may be served directly by an appropriate application server.
- Kubernetes environments often use ingress controllers or Gateway API implementations.
- AWS Application Load Balancer may handle public TLS and routing, allowing direct forwarding to suitable application targets.
- A standalone Caddy server may handle both static content and reverse proxying.

Use a separate Nginx layer when it provides a concrete operational benefit.

## 3. Nginx vs Apache HTTP Server

Both are mature production web servers.

| Feature                   | Nginx                                 | Apache                                           |
| ------------------------- | ------------------------------------- | ------------------------------------------------ |
| Architecture              | Event-driven worker model             | Configurable multiprocessing modules             |
| Static content            | Strong support                        | Strong support                                   |
| Reverse proxy             | Built-in modules                      | `mod_proxy` family                               |
| Virtual hosting           | `server` blocks                       | `<VirtualHost>`                                  |
| Configuration             | Directive-based                       | Directive-based                                  |
| Per-directory `.htaccess` | Not supported                         | Supported when enabled                           |
| HTTP load balancing       | Supported                             | Supported through proxy modules                  |
| Common use                | Reverse proxies, web serving, ingress | Traditional web hosting, enterprise applications |
| Linux service             | `nginx`                               | `apache2` or `httpd`                             |

### 3.1 Nginx internal architecture

Nginx typically uses a master process and worker processes.

```
Nginx master process
        |
        +-- Worker process 1
        |
        +-- Worker process 2
        |
        +-- Worker process N
```

Workers use event-driven processing to manage many network connections without allocating a dedicated operating-system process to every connection.

### 3.2 Apache internal architecture

Apache supports several Multi-Processing Modules (MPMs), including:

- `event`
- `worker`
- `prefork`

These influence the process/thread model used to handle requests.

Do not assume that Apache always creates one process per connection; its behavior depends on the selected MPM and configuration.

### When to choose

Use **Nginx** when you need a straightforward reverse proxy, static hosting, or edge HTTP server.

Use **Apache** when you have an existing Apache-based application, require particular Apache modules, or need compatibility with application-specific Apache configurations.

Neither is universally faster in every workload. Benchmark your actual application, TLS settings, modules, concurrency, and hardware before making performance claims.

## 4. Install and manage Nginx

We'll begin with Ubuntu, then cover Amazon Linux 2023.

### 4.1 Ubuntu installation

Update package information:

```
sudo apt update
```

Install:

```
sudo apt install -y nginx
```

Start and enable Nginx:

```
sudo systemctl enable --now nginx
```

Verify:

```
systemctl status nginx
```

Check version:

```
nginx -v
```

### 4.2 Amazon Linux 2023

Amazon Linux 2023 uses `dnf`, not `apt`.

Install:

```
sudo dnf install -y nginx
```

Enable and start:

```
sudo systemctl enable --now nginx
```

Verify:

```
systemctl status nginx
```

### 4.3 Verify the listener

```
sudo ss -lntp | grep ':80'
```

Expected result resembles:

```
LISTEN 0 511 0.0.0.0:80 ...
```

The exact listener address and process information depend on configuration.

### 4.4 Test locally

```
curl -I http://127.0.0.1/
```

A healthy response may be:

```
HTTP/1.1 200 OK
Server: nginx
Content-Type: text/html
```

The `Server` header may be absent or customized, and different site configurations can produce other valid HTTP status codes.

### 4.5 Essential Nginx service commands

| Command                   | Purpose                        |
| ------------------------- | ------------------------------ |
| `systemctl start nginx`   | Start server                   |
| `systemctl stop nginx`    | Stop server                    |
| `systemctl restart nginx` | Restart service                |
| `systemctl reload nginx`  | Reload configuration           |
| `systemctl enable nginx`  | Enable boot-time startup       |
| `systemctl disable nginx` | Disable boot-time startup      |
| `systemctl status nginx`  | Inspect state                  |
| `nginx -t`                | Validate configuration         |
| `nginx -T`                | Display expanded configuration |
| `nginx -v`                | Show version                   |

### 4.6 Reload vs restart

**Reload** asks Nginx to apply a new configuration while allowing existing connections to be handled gracefully under normal conditions.

**Restart** stops and starts the service, potentially interrupting active requests.

After changing configuration:

```
sudo nginx -t
```

Then:

```
sudo systemctl reload nginx
```

Nginx documents its configuration-test and graceful-reload behavior. 

[image](https://www.google.com/s2/favicons?domain=https://nginx.org\&sz=32)

Nginx+1



**Production rule:** Validate before reloading, and verify the actual application afterward. Syntax validation cannot prove that an upstream service is reachable.

## 5. Nginx configuration architecture

### 5.1 Important paths

| Location                      | Typical purpose                                 |
| ----------------------------- | ----------------------------------------------- |
| `/etc/nginx/nginx.conf`       | Main configuration                              |
| `/etc/nginx/conf.d/`          | Additional configuration files                  |
| `/etc/nginx/sites-available/` | Common Ubuntu convention for site definitions   |
| `/etc/nginx/sites-enabled/`   | Common Ubuntu convention for enabled site links |
| `/var/log/nginx/access.log`   | Access log                                      |
| `/var/log/nginx/error.log`    | Error log                                       |
| `/var/www/html/`              | Common default document root                    |

The `sites-available` and `sites-enabled` pattern is conventional on Ubuntu packages but isn't automatically present in every Nginx build or Linux distribution.

### 5.2 Major configuration contexts

Typical structure:

```
events {
    worker_connections 1024;
}

http {
    server {
        listen 80;
        server_name example.com;

        location / {
            root /var/www/example;
            index index.html;
        }
    }
}
```

Important contexts:

| Context     | Role                               |
| ----------- | ---------------------------------- |
| Main/global | Worker/process and global settings |
| `events`    | Connection handling options        |
| `http`      | HTTP-wide settings                 |
| `server`    | Virtual host configuration         |
| `location`  | URI matching and request handling  |
| `upstream`  | Named groups of backend servers    |

### 5.3 Where should a `server` block go?

On typical Ubuntu and Amazon Linux package installations, files included from `sites-enabled` or `conf.d/*.conf` are loaded within the `http` context.

Therefore, individual site files commonly contain only:

```
server {
    ...
}
```

They should not contain another top-level `http` block.

### 5.4 Inspect the effective configuration

```
sudo nginx -T
```

This helps discover duplicate listeners, conflicting server names, or forgotten included files.

Be cautious when sharing the output because configuration may contain internal paths or sensitive values.

## 6. Host a static website using Nginx

This is your first complete practical exercise.

### 6.1 Create the website

```
sudo mkdir -p /var/www/devops-demo
```

Create a page:

```
sudo tee /var/www/devops-demo/index.html > /dev/null <<'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>DevOps Web Server</title>
</head>
<body>
  <h1>Hello from Linux Nginx!</h1>
  <p>Module 28: Web Server Management</p>
</body>
</html>
EOF
```

### 6.2 Configure ownership

```
sudo chown -R root:root /var/www/devops-demo
sudo find /var/www/devops-demo -type d -exec chmod 755 {} +
sudo find /var/www/devops-demo -type f -exec chmod 644 {} +
```

This makes static files readable to the web server without allowing the web server worker identity to modify them.

### 6.3 Create an Ubuntu site configuration

```
sudo nano /etc/nginx/sites-available/devops-demo
```

Content:

```
server {
    listen 80;
    server_name demo.example.com;

    root /var/www/devops-demo;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    access_log /var/log/nginx/devops-demo.access.log;
    error_log /var/log/nginx/devops-demo.error.log;
}
```

Replace `demo.example.com` with a domain you control when deploying publicly.

### 6.4 Enable the Ubuntu site

```
sudo ln -s \
  /etc/nginx/sites-available/devops-demo \
  /etc/nginx/sites-enabled/devops-demo
```

If the link already exists, inspect it rather than blindly replacing it.

### 6.5 Amazon Linux 2023 configuration

Instead of using the Ubuntu `sites-available` convention, create a file included by the installed configuration, commonly:

```
sudo nano /etc/nginx/conf.d/devops-demo.conf
```

Place the same `server` block inside it.

Confirm the main Nginx configuration actually includes `/etc/nginx/conf.d/*.conf`.

### 6.6 Test and reload

```
sudo nginx -t
```

Then:

```
sudo systemctl reload nginx
```

### 6.7 Test without DNS changes

On the server:

```
curl -H 'Host: demo.example.com' \
  http://127.0.0.1/
```

Expected response contains:

```
<h1>Hello from Linux Nginx!</h1>
```

### 6.8 Why use `try_files`?

```
try_files $uri $uri/ =404;
```

Nginx checks whether the requested URI maps to an existing file or directory and returns 404 if neither exists.

For single-page applications such as React with client-side routing, a different fallback may be appropriate.

For example:

```
location / {
    try_files $uri $uri/ /index.html;
}
```

This supports application-controlled routes, but should not be applied indiscriminately to APIs or missing static resources.

## 7. Virtual hosting — Multiple websites on one server

Virtual hosting allows one web server to serve multiple domains or applications.

Example:

```
Single EC2 instance
       |
       +-- student.example.com
       |
       +-- admin.example.com
       |
       +-- api.example.com
```

Each domain can have its own configuration.

### 7.1 How Nginx chooses a virtual host

For an HTTP request, Nginx considers the listening address and port, then uses the requested hostname to select an appropriate server configuration.

For HTTPS, TLS certificate selection also involves the Server Name Indication (SNI) extension, with details depending on listener and protocol configuration.

### 7.2 Two virtual hosts

```
server {
    listen 80;
    server_name student.example.com;

    root /var/www/student;
    index index.html;
}

server {
    listen 80;
    server_name admin.example.com;

    root /var/www/admin;
    index index.html;
}
```

The same EC2 IP address can serve both domains.

### 7.3 What is the default server?

When a request does not match a configured hostname, Nginx selects the default server for the relevant listen address and port.

You can explicitly configure one:

```
server {
    listen 80 default_server;
    server_name _;

    return 444;
}
```

Nginx's nonstandard status 444 closes the connection without a conventional HTTP response.

This is an optional policy, not a universal recommendation. Make sure the default server does not interfere with load-balancer health checks or certificate validation.

### Common virtual-host failures

| Symptom                           | Possible cause                        |
| --------------------------------- | ------------------------------------- |
| Wrong website appears             | Default server or hostname mismatch   |
| Site returns 404                  | Wrong document root or route          |
| `conflicting server name` warning | Duplicate virtual-host configuration  |
| HTTPS shows wrong certificate     | SNI or listener/certificate mismatch  |
| Site works by IP but not hostname | DNS or virtual-host selection problem |

## 8. Nginx as a reverse proxy

A reverse proxy accepts requests on behalf of one or more backend applications.

### 8.1 Example: Nginx + Django

```
Browser
   |
HTTPS 443
   |
Nginx
   |
HTTP 127.0.0.1:8000
   |
Gunicorn
   |
Django
```

### 8.2 Run the backend locally

Assume your Python application is already configured with Gunicorn.

A development/lab invocation might be:

```
gunicorn --bind 127.0.0.1:8000 myproject.wsgi:application
```

For production, manage Gunicorn through systemd, a container runtime, or an orchestrator rather than leaving it attached to an interactive terminal.

### 8.3 Reverse proxy configuration

Create a server configuration:

```
server {
    listen 80;
    server_name app.example.com;

    location / {
        proxy_pass http://127.0.0.1:8000;

        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_connect_timeout 5s;
        proxy_read_timeout 60s;
    }
}
```

Here, `proxy_pass` forwards requests to the local application.

Nginx's official proxy documentation describes how `proxy_pass` selects an upstream and how `proxy_set_header` manages forwarded request headers. 

[image](https://www.google.com/s2/favicons?domain=https://docs.nginx.com\&sz=32)

NGINX Documentation+1



### 8.4 Understand the directives

| Directive               | Purpose                                          |
| ----------------------- | ------------------------------------------------ |
| `proxy_pass`            | Select backend                                   |
| `proxy_http_version`    | HTTP version for upstream connection             |
| `proxy_set_header Host` | Forward intended host information                |
| `X-Real-IP`             | Forward a client-address value                   |
| `X-Forwarded-For`       | Carry a client/proxy address chain               |
| `X-Forwarded-Proto`     | Communicate original request scheme              |
| `proxy_connect_timeout` | Limit backend connection establishment time      |
| `proxy_read_timeout`    | Limit periods waiting for upstream read activity |

### 8.5 Trusted proxy headers

Forwarded headers are security-sensitive.

For example, an application might use `X-Forwarded-Proto` to decide whether the original request used HTTPS.

If an untrusted client can supply arbitrary forwarded headers, the application may make incorrect security decisions.

Use trusted proxy configuration at every layer.

For Django, settings such as `SECURE_PROXY_SSL_HEADER` should only be enabled when the upstream proxy appropriately controls the forwarded value.

### 8.6 Important `proxy_pass` URI behavior

Compare:

```
location /api/ {
    proxy_pass http://127.0.0.1:8000;
}
```

with:

```
location /api/ {
    proxy_pass http://127.0.0.1:8000/;
}
```

These can produce different upstream paths.

With the first form, `/api/users` is generally forwarded as `/api/users`.

With the second form, Nginx replaces the matched `/api/` prefix, so the upstream receives `/users`.

The behavior depends on the applicable Nginx URI-processing rules.

This trailing-slash distinction is a frequent cause of HTTP 404 errors in production.

### 8.7 WebSocket support

Some applications need WebSocket connections.

A common Nginx configuration maps the Upgrade header:

```
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}
```

Then inside an appropriate proxy location:

```
proxy_http_version 1.1;

proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection $connection_upgrade;
```

The `map` directive belongs in the `http` context, not within a `server` block.

WebSocket timeouts, upstream compatibility, and newer protocol behavior require additional review for real deployments.

## 9. HTTPS and TLS certificate management

HTTPS encrypts HTTP traffic using TLS.

A production public website should normally serve traffic over HTTPS.

### 9.1 HTTP vs HTTPS

| Feature                                 | HTTP                                     | HTTPS                                |
| --------------------------------------- | ---------------------------------------- | ------------------------------------ |
| Transport security                      | No TLS encryption                        | TLS encryption                       |
| Typical port                            | 80                                       | 443                                  |
| Server identity verification            | Not built into HTTP                      | Certificate validation               |
| Protection against on-path modification | Not by itself                            | Provided by correctly configured TLS |
| Common production use                   | Redirects or internal controlled traffic | Public applications and secure APIs  |

### 9.2 What happens during HTTPS?

Simplified TLS flow:

```
Client connects to TCP 443
          |
Client and server negotiate TLS
          |
Server presents a certificate
          |
Client validates trust and hostname
          |
Session keys are established
          |
Encrypted HTTP communication begins
```

### 9.3 Requirements for a public certificate

Typically, you need:

- A domain you control.
- Correct DNS configuration.
- A reachable validation mechanism.
- A supported certificate authority and issuance method.
- A configured HTTPS listener.

### 9.4 Let's Encrypt and Certbot

Certbot can obtain and deploy certificates using supported validation methods.

On Ubuntu, follow the package or Snap installation approach supported by the relevant distribution and Certbot documentation.

For installations with the Nginx plugin:

```
sudo certbot --nginx -d app.example.com
```

This may update Nginx configuration automatically after successful domain validation.

**Do not execute it against **`app.example.com`** unless you actually control that domain.**

### 9.5 Test certificate renewal

```
sudo certbot renew --dry-run
```

The official Ubuntu guidance recommends testing renewal with this command. 

[image](https://www.google.com/s2/favicons?domain=https://ubuntu.com\&sz=32)

Ubuntu Server documentation



### 9.6 HTTPS server configuration

After a valid certificate is installed, a typical configuration resembles:

```
server {
    listen 443 ssl;
    server_name app.example.com;

    ssl_certificate /etc/letsencrypt/live/app.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.example.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

The actual TLS configuration must also follow current server and certificate-provider guidance, including supported protocol versions, cipher policy, and renewal handling.

Do not invent certificate files or reference paths that do not exist.

### 9.7 HTTP-to-HTTPS redirect

```
server {
    listen 80;
    server_name app.example.com;

    return 301 https://$host$request_uri;
}
```

A corresponding working HTTPS server block must exist.

### 9.8 Common TLS failures

| Symptom                          | Investigation                                 |
| -------------------------------- | --------------------------------------------- |
| Certificate expired              | Renewal process and certificate dates         |
| Certificate name mismatch        | DNS name vs certificate SAN                   |
| HTTPS times out                  | Firewall, listener, routing                   |
| HTTPS returns wrong site         | SNI and virtual-host configuration            |
| Browser reports mixed content    | HTTP resources within HTTPS page              |
| Certificate renewal fails        | DNS/HTTP validation, permissions, rate limits |
| TLS works at ALB but not backend | TLS termination architecture and forwarding   |

### 9.9 AWS ALB alternative

An AWS Application Load Balancer can terminate HTTPS using a certificate managed by AWS Certificate Manager.

Architecture:

```
Browser
   |
HTTPS
   |
AWS ALB + ACM certificate
   |
HTTP or HTTPS to target
   |
EC2 application
```

The ALB-to-target connection must be secured according to the network architecture and security requirements.

For many AWS applications, ACM-managed certificates with an ALB reduce instance-level certificate renewal work.

## 10. Serve a React frontend and Django backend

A common production architecture has a built React frontend and a Python backend.

### 10.1 Development vs production

During development, Vite often serves the frontend on port 5173.

That development server is not generally intended to be the public production serving layer.

For a conventional Vite SPA, generate static assets:

```
npm ci
npm run build
```

The build output commonly appears under:

```
dist/
```

Its exact location depends on the project configuration.

### 10.2 Production architecture

```
Internet
   |
HTTPS :443
   |
Nginx
   |
   +-- /          → React built static files
   |
   +-- /api/      → Django / Gunicorn :8000
```

### 10.3 Example Nginx site

Assume the React build has been deployed to `/var/www/job-portal`.

Assume Django expects API URLs to begin with `/api/`.

```
server {
    listen 80;
    server_name portal.example.com;

    root /var/www/job-portal;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:8000;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

This is an HTTP starting configuration. Add properly configured HTTPS before publishing a production website.

### 10.4 Why route `/api/` separately?

A React SPA often needs Nginx to return `index.html` for client-side navigation.

But an API request such as:

```
/api/students
```

should reach Django, not return the React HTML page.

That is why API routes must have appropriate proxy behavior.

### 10.5 Static files vs media uploads

For Django:

- **Static files** are versioned application assets such as CSS and JavaScript.
- **Media files** are user-generated uploads.

Treat them differently.

Production recommendations:

- Serve static assets through Nginx or suitable object storage/CDN mechanisms.
- Keep uploaded files in durable storage.
- Validate upload types and sizes.
- Avoid executing uploaded content.
- Protect private uploads with authorization controls.

## 11. Apache HTTP Server management

Apache remains important in enterprise Linux environments, particularly when supporting existing applications and modular web-server configurations.

### 11.1 Install on Ubuntu

```
sudo apt update
sudo apt install -y apache2
sudo systemctl enable --now apache2
```

Verify:

```
systemctl status apache2
```

### 11.2 Install on Amazon Linux 2023

```
sudo dnf install -y httpd
sudo systemctl enable --now httpd
```

Verify:

```
systemctl status httpd
```

**Important:** Nginx and Apache cannot both bind the same IP address and TCP port simultaneously. Use a separate VM or change the appropriate listener when comparing them.

### 11.3 Apache configuration locations

| Ubuntu                          | Amazon Linux 2023            |
| ------------------------------- | ---------------------------- |
| `/etc/apache2/apache2.conf`     | `/etc/httpd/conf/httpd.conf` |
| `/etc/apache2/sites-available/` | `/etc/httpd/conf.d/`         |
| `/etc/apache2/sites-enabled/`   | Configured included files    |
| `/var/log/apache2/`             | `/var/log/httpd/`            |
| Service: `apache2`              | Service: `httpd`             |

### 11.4 Apache virtual host

```
<VirtualHost *:80>
    ServerName demo.example.com
    DocumentRoot /var/www/devops-demo

    <Directory /var/www/devops-demo>
        Require all granted
        AllowOverride None
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/demo-error.log
    CustomLog ${APACHE_LOG_DIR}/demo-access.log combined
</VirtualHost>
```

This example assumes Ubuntu's conventional `APACHE_LOG_DIR` definition. On Amazon Linux, use its appropriate log paths.

Apache's `<VirtualHost>` provides host-specific configuration. 

[image](https://www.google.com/s2/favicons?domain=https://httpd.apache.org\&sz=32)

Apache HTTP Server Version 2.4



### 11.5 Enable a virtual host on Ubuntu

```
sudo a2ensite demo.conf
```

Test:

```
sudo apache2ctl configtest
```

Reload:

```
sudo systemctl reload apache2
```

### 11.6 Apache reverse proxy

With the necessary modules enabled, a virtual host can proxy to a Python backend.

Example:

```
<VirtualHost *:80>
    ServerName api.example.com

    ProxyRequests Off

    ProxyPass / http://127.0.0.1:8000/
    ProxyPassReverse / http://127.0.0.1:8000/
</VirtualHost>
```

On Ubuntu, enable appropriate modules:

```
sudo a2enmod proxy proxy_http
```

Validate and reload after changes.

Apache documents the `mod_proxy` family for reverse proxying. 

[image](https://www.google.com/s2/favicons?domain=https://httpd.apache.org\&sz=32)

Apache HTTP Server Version 2.4



### 11.7 What is `.htaccess`?

Apache can support per-directory configuration through `.htaccess` files when enabled.

This is useful in some shared hosting environments but can add configuration complexity and filesystem lookup overhead.

Nginx does not support `.htaccess`.

In managed production infrastructure, centralized, version-controlled server configuration is generally preferable when practical.

## 12. Nginx load balancing

When one application instance is insufficient, requests can be distributed across multiple backends.

### 12.1 Simple architecture

```
               Clients
                  |
                  v
                Nginx
                  |
       +----------+----------+
       |          |          |
       v          v          v
    App A       App B      App C
   :8001       :8002      :8003
```

### 12.2 Upstream configuration

Inside the `http` context:

```
upstream job_portal_backend {
    server 127.0.0.1:8001;
    server 127.0.0.1:8002;
    server 127.0.0.1:8003;
}

server {
    listen 80;
    server_name app.example.com;

    location / {
        proxy_pass http://job_portal_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Nginx Open Source supports load balancing across configured upstream servers.

### 12.3 Common balancing methods

| Method                | Behavior                                                                     |
| --------------------- | ---------------------------------------------------------------------------- |
| Round robin           | Requests distributed across servers according to configured weights          |
| Least connections     | Prefer backend with fewer active connections, considering configured weights |
| IP hash               | Use client-address hashing for backend selection                             |
| Weighted distribution | Assign different backend capacities                                          |

Actual behavior can be influenced by failure handling and upstream connection reuse.

### 12.4 Application considerations

Load balancing requires more than adding backend addresses.

You must also consider:

- Session storage.
- Shared database access.
- User uploads.
- Cache consistency.
- Application version compatibility.
- Health checks.
- Graceful shutdown.
- Backend timeouts.

For example, if users upload files to local storage on App A, another request may reach App B and fail to find the file.

Use shared durable storage or an architecture where each backend can access the required data.

### 12.5 Passive vs active health checking

Nginx Open Source supports passive upstream failure handling using relevant upstream settings.

Some advanced active health-check capabilities depend on product edition or separate implementations.

Do not assume every Nginx installation supports the same health-check directives.

### 12.6 When to use AWS ALB instead

For multiple EC2 instances or availability zones, AWS Application Load Balancer often provides a simpler managed edge load-balancing layer.

It supports target groups and health checks and reduces the need to maintain a single dedicated reverse proxy as an infrastructure bottleneck.

You may still run Nginx on individual EC2 instances when useful.

## 13. Nginx access logs and error logs

Web-server logs help diagnose user-facing problems.

### 13.1 Access logs

Typical path:

```
/var/log/nginx/access.log
```

Inspect:

```
sudo tail -n 100 /var/log/nginx/access.log
```

Follow new entries:

```
sudo tail -F /var/log/nginx/access.log
```

### 13.2 Error logs

Typical path:

```
/var/log/nginx/error.log
```

Inspect:

```
sudo tail -n 100 /var/log/nginx/error.log
```

### 13.3 Example log record

```
203.0.113.10 - - [29/Nov/2026:10:00:00 +0000] "GET /api/tasks HTTP/1.1" 502 157
```

Interpretation:

| Field          | Meaning                                     |
| -------------- | ------------------------------------------- |
| `203.0.113.10` | Recorded client address                     |
| Timestamp      | Request time                                |
| `GET`          | HTTP method                                 |
| `/api/tasks`   | Requested URI                               |
| `502`          | HTTP response status                        |
| `157`          | Response body bytes under the sample format |

An upstream proxy or load balancer can affect which address appears as the remote peer.

### 13.4 Analyze HTTP status codes

For Nginx's typical combined-log format where the status is field 9:

```
sudo awk '{count[$9]++}
END {
    for (code in count)
        print code, count[code]
}' /var/log/nginx/access.log | sort -n
```

This field assumption may not hold for customized log formats or requests containing unusual field structures.

### 13.5 Find recent 5xx errors

```
sudo grep -E '" 5[0-9][0-9] ' /var/log/nginx/access.log |
tail -n 30
```

This assumes the log format places the status immediately after the quoted request.

### 13.6 Structured logging

For richer production observability, define fields for:

```
timestamp
client_ip
method
host
request_uri
status
request_time
upstream_status
upstream_response_time
request_id
```

Structured records make it easier to correlate Nginx errors with application logs and traces.

### 13.7 Request timing

Nginx can log variables such as:

- `$request_time`
- `$upstream_response_time`
- `$upstream_status`

These help distinguish slow client/request handling from slow backend responses.

## 14. Web server performance and tuning

The purpose of tuning is not to maximize every numerical limit. It is to meet latency and throughput requirements efficiently.

### 14.1 Important performance concepts

| Metric                 | Meaning                                  |
| ---------------------- | ---------------------------------------- |
| Requests per second    | Request processing rate                  |
| Concurrency            | Simultaneous active requests             |
| Response latency       | Time per request                         |
| Throughput             | Data transferred per second              |
| Error rate             | Fraction of failed requests              |
| Connection count       | Current network connections              |
| Upstream response time | Time attributable to backend interaction |
| CPU and memory usage   | Host resource consumption                |

### 14.2 Worker processes

A common Nginx setting:

```
worker_processes auto;
```

This lets Nginx determine the worker count using its supported automatic behavior.

It is not a guarantee of optimal performance for every containerized or CPU-limited workload.

### 14.3 Worker connections

Inside `events`:

```
events {
    worker_connections 1024;
}
```

`worker_connections` is not equivalent to maximum user requests.

Reverse-proxied requests can involve both client and upstream connections, and file-descriptor limits also matter.

### 14.4 Keepalive

Persistent HTTP connections reduce some connection establishment overhead.

However, excessively long idle connections can consume resources, particularly under large client populations.

Choose timeouts based on load, client behavior, and resource limits.

### 14.5 Compression

Example gzip configuration:

```
gzip on;
gzip_types text/css application/javascript application/json;
```

Compression can reduce bandwidth for compressible content, but increases CPU use.

Measure the effect and review which content types are appropriate.

### 14.6 Static caching

Example for fingerprinted assets:

```
location /assets/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

Use long immutable caching only when filenames or URLs change with the asset content.

Do not apply it blindly to HTML entry points or sensitive dynamic responses.

### 14.7 Connection and backend timeouts

Examples:

```
proxy_connect_timeout 5s;
proxy_read_timeout 60s;
proxy_send_timeout 60s;
```

Changing timeouts can reduce certain errors but may also allow stuck requests to consume resources longer.

Always distinguish between:

- A genuinely slow operation.
- A broken downstream dependency.
- A request that should be asynchronous.
- A timeout that is incorrectly configured.

### 14.8 Performance testing

For controlled laboratory tests, tools such as `wrk`, `hey`, or `ab` can generate HTTP traffic.

Run load tests only against infrastructure you own or are authorized to test.

Record request rate, concurrency, latency distributions, error rates, and infrastructure resource usage.

A high requests-per-second figure is not useful if error rates or tail latency violate requirements.

## 15. Web server security hardening

A web server is often one of the first public-facing components attackers encounter.

### 15.1 Limit exposed ports

For a typical public Nginx server:

| Port | Purpose                 | Recommended exposure                                 |
| ---- | ----------------------- | ---------------------------------------------------- |
| 80   | HTTP and redirects      | Public only if needed                                |
| 443  | HTTPS                   | Public                                               |
| 22   | SSH                     | Approved administrators only                         |
| 8000 | Internal Python backend | Loopback/private only                                |
| 5432 | PostgreSQL              | Restricted application-to-database access            |
| 5173 | Vite development server | Not publicly exposed for ordinary production hosting |

### 15.2 Reduce unnecessary version information

Inside the Nginx `http` context:

```
server_tokens off;
```

This reduces some version disclosure in standard responses, but does not eliminate all server fingerprinting.

### 15.3 Restrict request-body size

For example:

```
client_max_body_size 10m;
```

This limits accepted request body sizes under the configured context.

An application allowing large uploads must use an appropriate value and account for storage, memory, timeout, and security requirements.

### 15.4 Block access to hidden files

For ordinary static hosting where hidden files are not intended to be served:

```
location ~ /\.(?!well-known(?:/|$)) {
    deny all;
}
```

The specific rule and its interaction with other location blocks must be reviewed and tested. Exceptions such as certificate-validation paths require attention.

### 15.5 Protect admin endpoints

Prefer authenticated application-level authorization over relying solely on IP filtering.

IP restrictions can still provide defense in depth for administrative tools.

### 15.6 Security headers

Relevant response headers may include:

- `Strict-Transport-Security`
- `Content-Security-Policy`
- `X-Content-Type-Options`
- `Referrer-Policy`

They should be configured according to the application, not copied from a generic checklist.

For example, HSTS has persistent browser implications and should only be enabled after HTTPS has been validated across the relevant domain scope.

### 15.7 Nginx is not a complete WAF

A reverse proxy can enforce useful HTTP rules, but it does not automatically provide comprehensive web application security.

For AWS deployments, AWS WAF may provide an additional managed application-layer filtering capability when attached to supported resources.

### 15.8 Additional controls

Use:

- Regular supported package updates.
- TLS certificate monitoring.
- Least-privilege filesystem permissions.
- Controlled upload locations.
- Firewall and security group restrictions.
- Access and error log retention.
- Rate limiting where justified.
- Secrets management.
- Backend authentication and authorization.
- Deployment configuration validation.

## 16. Web server troubleshooting — Production scenarios

### Incident 1 — Nginx fails to start

**Symptoms:**

```
nginx.service: Failed
```

Diagnose:

```
sudo nginx -t
```

```
sudo journalctl -u nginx -n 100 --no-pager
```

```
sudo ss -lntp
```

Possible causes include malformed configuration, missing certificate files, a port already in use, or file-access restrictions.

**Fix:** Correct the verified cause, validate the complete configuration, then restart or reload appropriately.

### Incident 2 — HTTP 502 Bad Gateway

**Symptoms:**

```
502 Bad Gateway
```

Check:

```
sudo tail -n 50 /var/log/nginx/error.log
```

```
sudo ss -lntp | grep ':8000'
```

```
curl -v http://127.0.0.1:8000/health
```

Example proxy error:

```
connect() failed (111: Connection refused) while connecting to upstream
```

This suggests Nginx could not establish a TCP connection to the configured upstream at that moment.

Possible causes:

- Backend service stopped.
- Incorrect upstream port.
- Backend bound to a different address.
- Container exited.
- Backend restart during deployment.

### Incident 3 — HTTP 504 Gateway Timeout

**Symptoms:**

```
504 Gateway Timeout
```

Possible causes:

- Backend processing takes too long.
- Database queries are slow.
- Application workers are saturated.
- External API is unresponsive.
- Upstream timeout is inappropriate.

Investigate backend logs, request timings, database latency, and resource pressure before raising timeouts.

### Incident 4 — HTTP 403 Forbidden

Possible causes include:

- Insufficient filesystem permissions.
- Missing directory index with directory listing disabled.
- Nginx access restrictions.
- SELinux or AppArmor policy.
- Application authorization decisions.

Inspect:

```
namei -l /var/www/devops-demo/index.html
```

```
sudo tail -n 50 /var/log/nginx/error.log
```

Do not fix a permission problem by indiscriminately setting `chmod -R 777`.

### Incident 5 — HTTP 404 Not Found

Possible causes:

- Wrong document root.
- Missing file.
- Wrong `location` match.
- Incorrect `proxy_pass` path rewriting.
- SPA fallback not configured.
- Backend route not defined.

Inspect the exact URL and test the selected virtual host.

### Incident 6 — Nginx serves the wrong website

Check:

```
sudo nginx -T
```

Look for:

- Duplicate server names.
- Unexpected default server.
- Wrong `listen` address/port.
- Missing `server_name`.
- Incorrect DNS target.

### Incident 7 — HTTPS certificate failure

Check:

```
curl -Iv https://app.example.com
```

Inspect certificate dates and identity:

```
openssl s_client \
  -connect app.example.com:443 \
  -servername app.example.com </dev/null
```

Use the output to investigate certificate chain, hostname, and expiration.

The diagnostic alone does not replace a complete trusted-hostname validation.

### Incident 8 — Site works locally but not externally

Check local service:

```
curl -I http://127.0.0.1/
```

Check listener:

```
sudo ss -lntp | grep ':80'
```

Then investigate AWS security groups, public addressing, route tables, NACLs, host firewall, and DNS.

If localhost works but the external connection times out, the application code may be perfectly healthy.

### Incident 9 — Docker app unreachable through Nginx

Check:

```
docker ps -a
```

```
docker port myapp
```

```
docker logs --tail 100 myapp
```

If Nginx runs on the host and the container is meant to be reached through localhost, a typical mapping is:

```
-p 127.0.0.1:8000:8000
```

If Nginx runs inside another container, `127.0.0.1` points to that container's own network namespace, not automatically to the backend container.

Use the appropriate container network and service name instead.

## 17. Production deployment with GitHub Actions

A useful design is to separate application image deployment from Nginx configuration management.

### Reference workflow

```
Developer pushes to GitHub
           |
           v
GitHub Actions CI
           |
           +-- Tests
           +-- Security checks
           +-- Docker build
           |
           v
Container registry
           |
           v
EC2 deployment
           |
           +-- Pull approved image
           +-- Start new application
           +-- Verify health
           +-- Update traffic / replace old release
           |
           v
Nginx reverse proxy
           |
           v
Public HTTPS application
```

### 17.1 Key deployment controls

A production pipeline should verify:

1. The expected image version was deployed.
2. The application container started.
3. The backend health endpoint responds.
4. Nginx configuration remains valid.
5. The public website responds correctly.
6. Critical application endpoints work.
7. Errors and latency remain within acceptable limits.
8. A rollback is available.

### 17.2 Example health gate

On the EC2 host:

```
curl --fail --silent --show-error \
  --retry 5 \
  --retry-delay 2 \
  http://127.0.0.1:8000/health
```

This is a basic HTTP readiness test. For reliable deployment gating, ensure the endpoint validates the conditions that matter to your application and has appropriate time limits.

### 17.3 Configuration as code

Nginx site configuration can be managed through:

- Ansible templates.
- Version-controlled configuration files.
- A reviewed deployment pipeline.
- Immutable machine images.
- Terraform for surrounding AWS networking and load-balancing resources.

Avoid manually modifying production web-server configuration without preserving the desired state in source control.

## 18. Hands-on Web Server Management labs

Use a disposable Ubuntu or Amazon Linux 2023 VM or EC2 instance. You can complete the initial labs entirely on localhost, without purchasing a domain or exposing services publicly.

### Lab 1 — HTTP fundamentals

- Trace a browser request through DNS, TCP and HTTP
- Compare a web server and application server
- Inspect HTTP request and response headers
- Test HTTP using curl
- Explain HTTP 200, 301, 403, 404, 500 and 502

### Lab 2 — Nginx installation

- Install Nginx
- Inspect the nginx systemd unit
- Identify listening ports
- Test localhost HTTP responses
- Practice configuration testing and reload

### Lab 3 — Static web hosting

- Create a disposable HTML website
- Configure the document root
- Create a server block
- Verify correct filesystem permissions
- Test using a Host request header

### Lab 4 — Virtual hosting

- Create two sample websites
- Configure separate server_name values
- Test both virtual hosts
- Inspect default-server behavior
- Diagnose a wrong-site response

### Lab 5 — Reverse proxy

- Start a test Python HTTP application
- Configure proxy_pass
- Forward required request headers
- Test application health through Nginx
- Diagnose a deliberate upstream port mismatch

### Lab 6 — HTTPS and certificates

- Inspect the TLS handshake
- Review a certificate's identity and expiry
- Understand HTTP-01 vs DNS-01 validation
- Set up HTTPS on a domain you control or a lab CA
- Test renewal and certificate monitoring

### Lab 7 — Apache HTTP Server

- Install Apache on a separate lab port or VM
- Create a VirtualHost
- Validate Apache configuration
- Configure a test reverse proxy
- Compare Apache with Nginx

### Lab 8 — Performance and logging

- Inspect access and error logs
- Calculate HTTP status distributions
- Measure request and upstream latency
- Review keepalive, worker and timeout settings
- Perform a small authorized load test

### Lab 9 — Security and AWS

- Design EC2 security group rules
- Restrict internal application ports
- Review TLS and web security headers
- Protect static and upload directories
- Configure monitoring and error alerts

### Lab 10 — Production capstone

- Deploy a React frontend and Python backend
- Configure Nginx reverse proxy
- Enable working HTTPS
- Create a GitHub Actions readiness gate
- Simulate and recover from a 502 incident

## 19. Web server interview questions

Use these questions to review the preceding chapters.

1. What is a web server?

2. What is the difference between a web server and application server?

3. What is Nginx?

4. What is Apache HTTP Server?

5. What is a reverse proxy?

6. What is a forward proxy?

7. What is a virtual host?

8. What is the purpose of server_name?

9. What is proxy_pass?

10. Why is the proxy_pass trailing slash important?

11. What is TLS termination?

12. What is SNI?

13. What is the difference between HTTP 502 and 504?

14. What causes HTTP 403?

15. What is the purpose of nginx -t?

16. What is the difference between restart and reload?

17. What does worker_processes control?

18. What is an Nginx upstream block?

19. What is the difference between round robin and least connections?

20. Why shouldn't Vite's development server be used as a normal production frontend?

21. How do you serve React and Django through one domain?

22. How would you investigate Nginx 502?

23. How do you protect a backend port on EC2?

24. What is the advantage of ALB with ACM?

25. How do you make web server configuration reproducible?

## 20. Essential command reference

| Task                     | Command                                    |
| ------------------------ | ------------------------------------------ |
| Install Nginx (Ubuntu)   | `sudo apt install nginx`                   |
| Install Nginx (AL2023)   | `sudo dnf install nginx`                   |
| Inspect service          | `systemctl status nginx`                   |
| Enable startup           | `systemctl enable --now nginx`             |
| Validate config          | `sudo nginx -t`                            |
| Inspect full config      | `sudo nginx -T`                            |
| Reload                   | `sudo systemctl reload nginx`              |
| Inspect listeners        | `sudo ss -lntp`                            |
| Test HTTP                | `curl -I http://127.0.0.1/`                |
| Test virtual host        | `curl -H 'Host: domain' http://127.0.0.1/` |
| Test backend             | `curl http://127.0.0.1:8000/health`        |
| Access logs              | `tail -F /var/log/nginx/access.log`        |
| Error logs               | `tail -F /var/log/nginx/error.log`         |
| Apache config test       | `apache2ctl configtest` or `httpd -t`      |
| Certificate renewal test | `certbot renew --dry-run`                  |
| Network connectivity     | `nc -vz HOST PORT`                         |
| TLS diagnostics          | `openssl s_client`                         |
| Firewall                 | `ufw`, `firewall-cmd`, `nft`               |
| Container status         | `docker ps -a`, `docker logs`              |

## 21. Final capstone — Production Web Server on AWS EC2

### Project goal

Build a production-style web hosting architecture that serves a React frontend, proxies API requests to a Dockerized Django backend, supports HTTPS, and deploys through GitHub Actions.

### Reference architecture

```
                     Internet users
                            |
                      DNS / Route 53
                            |
                       HTTPS :443
                            |
                     AWS EC2 instance
                            |
                       Nginx server
                            |
            +---------------+---------------+
            |                               |
         Route /                         Route /api/
            |                               |
       React static                    Django API
       build files                         |
                                       Gunicorn
                                           |
                                         Docker
                                           |
                                       PostgreSQL
                            |
                    Logs and monitoring
                            |
                    Deployment pipeline
```

For a real production deployment, the PostgreSQL database should use appropriate durable storage and restricted network access; it does not need to share the web server instance.

### Required project deliverables

| Deliverable        | Acceptance criteria                              |
| ------------------ | ------------------------------------------------ |
| Nginx installation | Starts correctly after reboot                    |
| Virtual host       | Routes the intended domain                       |
| Static website     | React assets served correctly                    |
| Reverse proxy      | Django API reachable through `/api/`             |
| TLS                | Valid certificate and successful HTTPS           |
| Networking         | Only necessary ports exposed                     |
| systemd/Docker     | Application starts reliably                      |
| CI/CD              | Deployments include readiness verification       |
| Logging            | Access and error records collected               |
| Monitoring         | HTTP errors and availability visible             |
| Troubleshooting    | Simulated 502 incident diagnosed                 |
| Rollback           | Previous healthy application version recoverable |

### Final production checklist

Your web server is ready for a serious production evaluation when you can demonstrate that:

- HTTP requests reach the intended virtual host.
- HTTPS certificates are valid and renewal is monitored.
- Public and private ports are appropriately separated.
- Reverse proxy paths and forwarded headers are correct.
- Static assets and API requests are routed independently.
- Application health is verified after each deployment.
- Logs support troubleshooting and incident analysis.
- Configuration changes are tested before reload.
- Sensitive files and credentials are protected.
- Infrastructure and application recovery are documented.

**Key engineering principle:** A web server is not just a process listening on port 80 or 443. It is an operational boundary between clients and applications that must be configured for availability, security, predictable routing, performance, and maintainability.

**Next module: Module 29 — Linux Automation & Configuration Management** — automating server provisioning, package installation, users, services, Nginx, security settings, and deployments through Bash, Ansible, and Infrastructure as Code.
