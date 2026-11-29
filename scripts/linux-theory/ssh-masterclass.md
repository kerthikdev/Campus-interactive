# Linux Administration Masterclass — Module 14: SSH & Remote Access
Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**SSH (Secure Shell)** is a cryptographic network protocol used to securely access remote servers, execute commands, transfer files, and automate infrastructure management.

For DevOps and Cloud Engineers, SSH is a foundational skill. It is used to administer Linux servers, troubleshoot AWS EC2 instances, transfer deployment artifacts, access private infrastructure through bastion hosts, and support CI/CD automation.

This module moves beyond basic SSH commands to explain **how SSH works internally, how authentication and encryption function, how to secure remote access, and how to diagnose real-world SSH failures**.

## What you will learn
| Section | Topic                 | Skill outcome                                |
| ------- | --------------------- | -------------------------------------------- |
| 1       | SSH fundamentals      | Understand client-server communication       |
| 2       | SSH architecture      | Explain encryption and authentication        |
| 3       | OpenSSH installation  | Configure SSH client and server              |
| 4       | SSH commands          | Connect to and manage remote servers         |
| 5       | SSH keys              | Generate, install, and protect keys          |
| 6       | SSH configuration     | Manage `ssh_config` and `sshd_config`        |
| 7       | SSH security          | Harden access and prevent unauthorized login |
| 8       | SCP and SFTP          | Transfer files securely                      |
| 9       | SSH tunneling         | Local, remote, and dynamic forwarding        |
| 10      | Bastion hosts         | Access private infrastructure                |
| 11      | AWS EC2 SSH           | Diagnose cloud connectivity                  |
| 12      | Automation            | Use SSH in GitHub Actions and scripts        |
| 13      | Troubleshooting       | Identify and resolve failures                |
| 14      | Practical labs        | Develop production-ready skills              |
| 15      | Interview preparation | Explain SSH in technical interviews          |

## 1. SSH fundamentals
### 1.1 What problem does SSH solve?
Imagine you manage a Linux server running in an AWS data center, but you are working from your laptop.

You need to:

- Install Docker.
- Update system packages.
- Restart Nginx.
- Inspect application logs.
- Deploy new application versions.
- Diagnose network failures.

You cannot physically access the server, so you need a secure remote management mechanism.

SSH provides encrypted communication between your computer and the remote server.

### 1.2 SSH architecture
**Local computer — SSH client**

Linux / macOS / Windows PowerShell

ssh -i key.pem ubuntu\@SERVER_IP

Encrypted SSH connection over TCP

**Remote Linux server — SSH daemon**

sshd listens on TCP port 22 by default

### 1.3 SSH vs Telnet
| Feature                      | SSH                                             | Telnet                            |
| ---------------------------- | ----------------------------------------------- | --------------------------------- |
| Encryption                   | Yes                                             | No                                |
| Authentication               | Passwords, public keys, other supported methods | Typically passwords               |
| Default port                 | TCP 22                                          | TCP 23                            |
| Server identity verification | Yes                                             | No comparable built-in protection |
| Secure remote administration | Yes                                             | No                                |
| Recommended for production   | Yes                                             | No                                |

SSH protects confidentiality and integrity of the session and supports authentication of the server and user.

**Important:** SSH does not make a server secure by itself. Weak access controls, stolen keys, vulnerable software, and excessive privileges can still lead to compromise.

## 2. How SSH works internally
A typical SSH connection involves several stages.

1

TCP connection

Client contacts the SSH server, commonly on port 22

2

Protocol negotiation

Client and server identify SSH versions and compatible algorithms

3

Key exchange

Establish encrypted-session keys

4

Server authentication

Client verifies the server's host identity

5

User authentication

Server verifies the user's credentials or public-key proof

6

Session establishment

Shell, remote command, file transfer or forwarding begins

### 2.1 Encryption
SSH typically negotiates a key exchange algorithm, establishes shared session secrets, and uses symmetric cryptography to protect the data stream.

Modern SSH implementations support authenticated encryption algorithms such as ChaCha20-Poly1305 and AES-GCM.

The exact algorithms depend on client and server configuration.

### 2.2 SSH key exchange
Key exchange algorithms such as Curve25519-based methods allow the parties to establish a shared secret without transmitting that secret directly.

This is separate from public-key user authentication.

A useful distinction:

| Mechanism                    | Purpose                                    |
| ---------------------------- | ------------------------------------------ |
| Key exchange                 | Establish secure session keys              |
| Server host key              | Authenticate the remote server             |
| User private/public key pair | Authenticate a user or automation identity |
| Session encryption           | Protect transmitted commands and data      |

### 2.3 What is `sshd`?
`sshd` is the OpenSSH server daemon.

It listens for incoming SSH connections and handles authentication and session establishment.

Check it on Ubuntu:

```
sudo systemctl status ssh
```

On Amazon Linux 2023:

```
sudo systemctl status sshd
```

Check listening ports:

```
sudo ss -lntp | grep sshd
```

## 3. Installing and configuring OpenSSH
### 3.1 Ubuntu
Install the server:

```
sudo apt update
sudo apt install -y openssh-server
```

Start and enable:

```
sudo systemctl enable --now ssh
```

Verify:

```
systemctl status ssh
```

### 3.2 Amazon Linux 2023
Install if required:

```
sudo dnf install -y openssh-server
```

Start and enable:

```
sudo systemctl enable --now sshd
```

Verify:

```
systemctl status sshd
```

### 3.3 Important SSH files
| File                      | Purpose                                 |
| ------------------------- | --------------------------------------- |
| `/etc/ssh/sshd_config`    | Server configuration                    |
| `/etc/ssh/sshd_config.d/` | Additional server configuration         |
| `/etc/ssh/ssh_config`     | System-wide client configuration        |
| `~/.ssh/config`           | User-specific SSH client settings       |
| `~/.ssh/authorized_keys`  | Public keys permitted to authenticate   |
| `~/.ssh/known_hosts`      | Previously trusted SSH server host keys |
| `~/.ssh/id_ed25519`       | Example client private key              |
| `~/.ssh/id_ed25519.pub`   | Example client public key               |
| `/etc/ssh/ssh_host_*`     | SSH server host keys                    |

**Client configuration and server configuration are different.** A common beginner mistake is editing `/etc/ssh/ssh_config` when intending to change the SSH server.

## 4. Essential SSH commands
### 4.1 Basic connection
```
ssh username@SERVER_IP
```

Example:

```
ssh ubuntu@203.0.113.10
```

The address is for documentation.

### 4.2 Connect using a private key
```
ssh -i ~/.ssh/ec2-key.pem ubuntu@SERVER_IP
```

### 4.3 Connect to a custom port
```
ssh -p 2222 ubuntu@SERVER_IP
```

Notice lowercase `-p`.

### 4.4 Execute a remote command
```
ssh ubuntu@SERVER_IP 'hostname'
```

Run several commands:

```
ssh ubuntu@SERVER_IP 'uptime; df -h; free -h'
```

This is commonly used for lightweight administration and troubleshooting.

### 4.5 Enable verbose debugging
```
ssh -v ubuntu@SERVER_IP
```

More detailed:

```
ssh -vvv ubuntu@SERVER_IP
```

Verbose logs are essential for diagnosing authentication, network, and protocol-negotiation failures.

### 4.6 Keepalive options
```
ssh -o ServerAliveInterval=30 \
    -o ServerAliveCountMax=3 \
    ubuntu@SERVER_IP
```

These settings help detect unresponsive SSH connections.

They do not guarantee that an unstable connection will remain established.

### 4.7 Close an SSH session
```
exit
```

Or press `Ctrl+D` in a normal shell session.

## 5. SSH key-based authentication
SSH public-key authentication is one of the most important skills for managing Linux servers.

Instead of transmitting a reusable password for authentication, the client proves possession of a private key.

### 5.1 Public vs private keys
| Public key                  | Private key                               |
| --------------------------- | ----------------------------------------- |
| Can be shared               | Must remain secret                        |
| Stored in `authorized_keys` | Stored securely on client                 |
| Used to verify signatures   | Used to produce authentication signatures |
| Typically ends in `.pub`    | Usually has no `.pub` extension           |

A public key alone cannot be used to log in as its owner.

### 5.2 Generate an SSH key pair
On Linux or macOS:

```
ssh-keygen -t ed25519 -a 100 \
  -f ~/.ssh/devops_admin \
  -C "devops-admin"
```

For Windows PowerShell:

```
ssh-keygen -t ed25519 -a 100 -f "$HOME\.ssh\devops_admin"
```

Use a strong passphrase for interactive administration keys.

Files created:

```
devops_admin       Private key
devops_admin.pub   Public key
```

### 5.3 Inspect the public key
Linux:

```
cat ~/.ssh/devops_admin.pub
```

PowerShell:

```
Get-Content "$HOME\.ssh\devops_admin.pub"
```

Example:

```
ssh-ed25519 AAAAC3Nza... devops-admin
```

### 5.4 Authorize a public key on a Linux server
If you already have legitimate access:

```
mkdir -p ~/.ssh
chmod 700 ~/.ssh
```

Using a trusted source for the public key:

```
cat devops_admin.pub >> ~/.ssh/authorized_keys
```

Then:

```
chmod 600 ~/.ssh/authorized_keys
```

Check ownership:

```
ls -ld ~/.ssh
ls -l ~/.ssh/authorized_keys
```

On systems with SELinux, you may also need to verify and restore the correct security contexts.

Alternatively, from a client where password-based or another approved authentication method is already available:

```
ssh-copy-id -i ~/.ssh/devops_admin.pub user@SERVER_IP
```

### 5.5 Test authentication
```
ssh -o IdentitiesOnly=yes \
  -i ~/.ssh/devops_admin \
  user@SERVER_IP
```

`IdentitiesOnly=yes` limits the identities SSH offers to those configured or explicitly specified.

### 5.6 Private-key security
On Linux:

```
chmod 600 ~/.ssh/devops_admin
chmod 700 ~/.ssh
```

Windows uses ACL-based file permissions instead of Linux `chmod` semantics.

Avoid copying private keys between servers unnecessarily. Prefer separate identities for administration, CI/CD, and service automation.

### 5.7 SSH agent
`ssh-agent` can securely hold unlocked authentication identities for the client session.

```
ssh-add ~/.ssh/devops_admin
```

List loaded identities:

```
ssh-add -l
```

Remove identities:

```
ssh-add -D
```

The agent makes repeated authentication convenient, but access to its socket must remain protected.

## 6. SSH client and server configuration
### 6.1 Client configuration
Instead of repeatedly typing:

```
ssh -i ~/.ssh/devops_admin -p 22 ubuntu@SERVER_IP
```

configure an alias:

```
nano ~/.ssh/config
```

Example:

```
Host dev-ec2
    HostName 203.0.113.10
    User ubuntu
    Port 22
    IdentityFile ~/.ssh/devops_admin
    IdentitiesOnly yes
    ServerAliveInterval 30
```

Connect:

```
ssh dev-ec2
```

View the computed client configuration:

```
ssh -G dev-ec2
```

### 6.2 Server configuration
Server settings are usually in:

```
/etc/ssh/sshd_config
/etc/ssh/sshd_config.d/
```

Common settings:

| Directive                      | Purpose                                      |
| ------------------------------ | -------------------------------------------- |
| `Port`                         | Listening TCP port                           |
| `PermitRootLogin`              | Controls direct root login                   |
| `PubkeyAuthentication`         | Controls public-key authentication           |
| `PasswordAuthentication`       | Controls password authentication             |
| `KbdInteractiveAuthentication` | Controls keyboard-interactive authentication |
| `AllowUsers`                   | Restricts eligible usernames                 |
| `MaxAuthTries`                 | Limits attempts per connection               |
| `LoginGraceTime`               | Authentication time limit                    |
| `AllowTcpForwarding`           | Controls SSH TCP forwarding                  |
| `X11Forwarding`                | Controls X11 forwarding                      |

### 6.3 Example SSH hardening
An illustrative key-only configuration:

```
PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitEmptyPasswords no
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
```

Do not disable password authentication until you've verified the required public-key logins from a second session.

Before reload:

```
sudo sshd -t
```

Inspect effective settings:

```
sudo sshd -T
```

For settings subject to `Match` rules, provide connection details with `sshd -T -C`.

OpenSSH configuration has ordering and first-value semantics, so a later drop-in does not always override an earlier setting.

### 6.4 Apply changes safely
Keep your existing SSH session open.

On Ubuntu:

```
sudo systemctl reload ssh
```

On Amazon Linux 2023:

```
sudo systemctl reload sshd
```

Test a **new** connection before closing the existing one.

For cloud instances, ensure you have a working recovery method, such as an approved console or Systems Manager access.

## 7. SSH security in production
### 7.1 Restrict source IPs
The most effective first defense for an administrative SSH service is often reducing who can reach it.

For example, in an AWS security group:

| Rule     | Value                                                         |
| -------- | ------------------------------------------------------------- |
| Protocol | TCP                                                           |
| Port     | 22                                                            |
| Source   | Trusted administrator IP `/32` or approved management network |

A security group allowing SSH from `0.0.0.0/0` makes the service reachable from anywhere with internet routing. It is usually unnecessary for private administration.

### 7.2 Host firewall
Ubuntu UFW example:

```
sudo ufw allow from 203.0.113.10 \
  to any port 22 proto tcp
```

Confirm existing rules before enabling or changing the firewall.

### 7.3 Authentication hardening
Production practices include:

- Prefer public-key or identity-based authentication.
- Avoid direct root SSH login.
- Require appropriate MFA where supported by the access architecture.
- Restrict accounts and privileges.
- Rotate or revoke compromised keys.
- Keep OpenSSH patched.
- Monitor successful and failed authentication events.

### 7.4 Host key verification
SSH needs to verify that the remote server is really the intended host.

On first connection, a host-key fingerprint may appear.

Verify the fingerprint through a trusted channel before accepting it.

Known server keys are stored in:

```
~/.ssh/known_hosts
```

Do not make this a standard automation setting:

```
-o StrictHostKeyChecking=no
```

It weakens protection against server impersonation.

For automation, provision trusted host keys or use an approved host-certificate infrastructure.

## 8. SCP — Secure file copying
SCP is useful for transferring deployment artifacts, configuration files, and diagnostic files.

### 8.1 Upload a file
```
scp -i ~/.ssh/devops_admin \
  app.tar.gz \
  ubuntu@SERVER_IP:/home/ubuntu/
```

### 8.2 Download a file
```
scp -i ~/.ssh/devops_admin \
  ubuntu@SERVER_IP:/var/tmp/app.log \
  ./app.log
```

### 8.3 Copy a directory
```
scp -r -i ~/.ssh/devops_admin \
  ./project \
  ubuntu@SERVER_IP:/home/ubuntu/
```

### 8.4 Custom port
```
scp -P 2222 file.txt user@SERVER_IP:/tmp/
```

SSH uses lowercase `-p` for the port, while `scp` uses uppercase `-P`.

Modern OpenSSH `scp` commonly uses SFTP internally by default, though behavior can depend on version and compatibility settings.

## 9. SFTP — SSH File Transfer Protocol
SFTP supports interactive file transfer operations over SSH.

Connect:

```
sftp -i ~/.ssh/devops_admin ubuntu@SERVER_IP
```

Common interactive commands:

| Command | Purpose                  |
| ------- | ------------------------ |
| `pwd`   | Remote working directory |
| `lpwd`  | Local working directory  |
| `ls`    | Remote file listing      |
| `lls`   | Local file listing       |
| `cd`    | Remote directory change  |
| `lcd`   | Local directory change   |
| `put`   | Upload a file            |
| `get`   | Download a file          |
| `mkdir` | Create remote directory  |
| `bye`   | Exit                     |

Example:

```
sftp> cd uploads
sftp> put application.tar.gz
sftp> ls
sftp> get output.log
sftp> bye
```

### SCP vs SFTP vs rsync
| Tool    | Best suited for                                    |
| ------- | -------------------------------------------------- |
| `scp`   | Simple secure file copying                         |
| `sftp`  | Interactive or programmatic remote file management |
| `rsync` | Repeated synchronization of large file trees       |

For production deployments, a CI/CD artifact or container registry is often more repeatable than manually copying entire project directories.

## 10. SSH tunneling and port forwarding
SSH tunneling allows you to forward TCP connections through an encrypted SSH connection.

This is useful for securely accessing internal services without opening them directly to the public internet.

Three common forms are:

- Local port forwarding (`-L`)
- Remote port forwarding (`-R`)
- Dynamic port forwarding (`-D`)

### 10.1 Local port forwarding
Suppose a database is accessible from an SSH server but not publicly accessible from your laptop.

Run:

```
ssh -N \
  -L 127.0.0.1:15432:127.0.0.1:5432 \
  user@SERVER_IP
```

This forwards your laptop's local TCP port `15432` to TCP port `5432` on the remote server's loopback interface.

Then your local database client can connect to:

```
127.0.0.1:15432
```

The remote database must exist and allow the connection.

**Laptop**

127.0.0.1:15432

**Encrypted SSH tunnel**

**Remote server**

127.0.0.1:5432

`-N` tells SSH not to execute a remote command; it is convenient for a tunnel-only connection.

### 10.2 Remote port forwarding
```
ssh -N -R 127.0.0.1:9000:127.0.0.1:8000 user@SERVER_IP
```

This makes a service on your local port 8000 accessible via port 9000 on the SSH server's loopback interface, subject to server forwarding policy.

Be cautious: SSH forwarding can bypass intended network segmentation if not controlled.

### 10.3 Dynamic port forwarding
```
ssh -N -D 127.0.0.1:1080 user@SERVER_IP
```

This creates a local SOCKS proxy.

Applications configured to use the proxy can forward supported traffic through SSH.

### 10.4 Port-forwarding security
Use local loopback bindings unless broader access is explicitly needed. Restrict forwarding permissions in `sshd_config` and with account-level controls.

A tunnel does not replace application authentication, authorization, or a properly designed private network.

## 11. Bastion hosts and private server access
A bastion host, also called a jump host, is an intermediary system used to access infrastructure that is not directly reachable from your workstation.

### 11.1 Example AWS architecture
**Administrator laptop**

**Public subnet**

Bastion EC2

SSH restricted to approved sources

**Private subnet**

Application EC2

No direct public SSH exposure

### 11.2 Connect with ProxyJump
Assume your SSH client config contains:

```
Host bastion
    HostName 203.0.113.10
    User ec2-user
    IdentityFile ~/.ssh/bastion_key

Host private-app
    HostName 10.0.2.50
    User ec2-user
    IdentityFile ~/.ssh/private_app_key
    ProxyJump bastion
```

Then:

```
ssh private-app
```

Or directly:

```
ssh -J ec2-user@BASTION_IP ec2-user@PRIVATE_IP
```

`ProxyJump` avoids having to copy your private SSH key onto the bastion host.

The private instance must permit SSH from the bastion's network identity, and the bastion must have a network route to the private instance.

### 11.3 Bastion vs VPN vs AWS Systems Manager
| Method                              | Advantages                                          | Limitations                                                                            |
| ----------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Bastion host                        | Simple SSH workflow, established tools              | Requires patching and monitoring another host                                          |
| VPN                                 | Provides controlled network connectivity            | Requires VPN infrastructure and routing                                                |
| AWS Systems Manager Session Manager | Can avoid public SSH exposure and inbound SSH rules | Requires suitable agent, IAM permissions, and connectivity to Systems Manager services |
| Identity-aware access gateway       | Centralized access policy and auditing              | May require additional infrastructure or service integration                           |

For AWS-native administration, Session Manager is often worth evaluating before deploying a traditional bastion.

## 12. SSH with AWS EC2
### 12.1 Typical default usernames
| AMI family         | Common SSH username             |
| ------------------ | ------------------------------- |
| Ubuntu             | `ubuntu`                        |
| Amazon Linux 2023  | `ec2-user`                      |
| Some Debian images | `admin`                         |
| RHEL               | `ec2-user` on common AWS images |

These are conventions, not guarantees. Check the AMI documentation or image configuration.

### 12.2 Connect to Ubuntu EC2
```
ssh -i my-key.pem ubuntu@PUBLIC_IP
```

### 12.3 Connect to Amazon Linux 2023
```
ssh -i my-key.pem ec2-user@PUBLIC_IP
```

### 12.4 Prerequisites for public SSH connectivity
For a normal publicly reachable EC2 instance:

- Instance running and healthy.
- Appropriate public IPv4 address, or suitable public IPv6 configuration.
- Subnet routing to the relevant internet gateway.
- Security group permitting inbound SSH from the client's source.
- Network ACL allowing required traffic.
- Host firewall permitting SSH.
- SSH daemon listening.
- Correct username and authorized key.

A public IP alone does not guarantee SSH access.

### 12.5 EC2 connection failure analysis
| Error                                    | Likely investigation area                                     |
| ---------------------------------------- | ------------------------------------------------------------- |
| `Connection timed out`                   | Network path, firewall, security group, instance availability |
| `Connection refused`                     | SSH listener, host filtering, wrong port                      |
| `Permission denied (publickey)`          | Username, key, authorized_keys, permissions                   |
| `UNPROTECTED PRIVATE KEY FILE`           | Local key permissions                                         |
| `REMOTE HOST IDENTIFICATION HAS CHANGED` | Host key identity and trust                                   |
| `No route to host`                       | Routing or network-layer reachability                         |
| `Could not resolve hostname`             | DNS or host naming                                            |

These are diagnostic indicators, not absolute proof of a particular cause.

### 12.6 Useful EC2 troubleshooting sequence
Start with basic reachability:

```
nc -vz -w 5 PUBLIC_IP 22
```

If the TCP connection succeeds, attempt verbose SSH:

```
ssh -vvv -i my-key.pem ec2-user@PUBLIC_IP
```

If you can access the instance through an authorized alternative channel, inspect:

```
sudo systemctl status sshd
sudo ss -lntp
sudo journalctl -u sshd -n 100
```

For Ubuntu, the service unit is commonly `ssh`.

## 13. SSH automation in CI/CD
SSH is frequently used in GitHub Actions to deploy applications to EC2.

A typical workflow is:

```
Developer pushes code
        ↓
GitHub Actions workflow
        ↓
Build and test
        ↓
Authenticate to deployment target
        ↓
Deploy application
        ↓
Verify application health
```

### 13.1 Using a dedicated deployment account
Avoid using a general-purpose administrator account for CI/CD when possible.

Create an identity such as `deploy` with only the permissions necessary for the deployment.

For a Docker-based deployment, evaluate the security impact of Docker access: membership in the Docker group can effectively grant root-level control of the host.

### 13.2 GitHub Actions SSH deployment example
This example invokes a server-side script already installed and permissioned for deployment.

```
name: Deploy to EC2

on:
  push:
    branches:
      - main
  workflow_dispatch:

permissions:
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Configure SSH identity
        env:
          SSH_PRIVATE_KEY: ${{ secrets.EC2_SSH_KEY }}
          SSH_KNOWN_HOSTS: ${{ secrets.EC2_KNOWN_HOSTS }}
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$SSH_PRIVATE_KEY" > ~/.ssh/id_ed25519
          chmod 600 ~/.ssh/id_ed25519
          printf '%s\n' "$SSH_KNOWN_HOSTS" > ~/.ssh/known_hosts
          chmod 600 ~/.ssh/known_hosts

      - name: Deploy
        env:
          EC2_HOST: ${{ secrets.EC2_HOST }}
          EC2_USER: ${{ secrets.EC2_USER }}
        run: |
          ssh -o BatchMode=yes \
              -o StrictHostKeyChecking=yes \
              "$EC2_USER@$EC2_HOST" \
              '/usr/local/bin/deploy-app.sh'
```

Required GitHub secrets in this example are `EC2_SSH_KEY`, `EC2_KNOWN_HOSTS`, `EC2_HOST`, and `EC2_USER`.

`EC2_KNOWN_HOSTS` must contain the verified SSH host-key record obtained through a trusted process. Merely trusting an unverified `ssh-keyscan` result is not equivalent to authenticating the server.

### Production considerations
For real deployments, also address:

- GitHub environment approval and access controls.
- Dedicated deployment identity.
- Restricted SSH permissions.
- Dependency and artifact integrity.
- Atomic releases and rollback.
- Post-deployment health verification.
- Secret rotation.
- Deployment audit logs.

A stronger architecture may avoid SSH-based deployments altogether, using an approved agent, container orchestration, or cloud-native deployment service.

## 14. Advanced SSH troubleshooting
Troubleshooting should follow the connection sequence.

### Stage 1 — DNS resolution
```
getent hosts server.example.com
```

If the hostname does not resolve, investigate DNS before examining authentication.

### Stage 2 — Network reachability
```
ip route get SERVER_IP
```

```
nc -vz -w 5 SERVER_IP 22
```

If TCP port 22 is unreachable, inspect routing, firewalls, instance state, and the SSH listener.

### Stage 3 — SSH negotiation
```
ssh -vvv user@SERVER_IP
```

Possible failure:

```
Unable to negotiate with ... no matching host key type found
```

This indicates an algorithm compatibility problem.

Prefer updating unsupported or outdated clients and server configurations rather than permanently enabling deprecated cryptography.

### Stage 4 — Authentication
```
ssh -vvv -i ~/.ssh/devops_admin user@SERVER_IP
```

Look for messages indicating whether the key was offered, accepted, or rejected.

On the server:

```
sudo journalctl -u sshd -n 100 --no-pager
```

### Stage 5 — Account and filesystem permissions
Check the user's account:

```
id username
```

Inspect the authorized key directory:

```
sudo namei -l /home/username/.ssh/authorized_keys
```

Check the key file:

```
sudo ls -l /home/username/.ssh/authorized_keys
```

On SELinux-enabled systems, inspect file contexts and AVC denials.

### Stage 6 — Session establishment
A client might authenticate successfully but fail to open a shell.

Possible causes include:

- Invalid login shell.
- Broken shell startup files.
- Account restrictions.
- Resource exhaustion.
- PAM session failures.
- Full disk or unavailable home directory.

Useful checks:

```
df -h
df -i
```

```
sudo journalctl -u sshd --since "15 minutes ago"
```

### Root-cause-analysis table
| Symptom                       | Diagnostic command           | Common corrective action                      |
| ----------------------------- | ---------------------------- | --------------------------------------------- |
| Timeout                       | `nc -vz HOST 22`             | Correct network route or access policy        |
| Refused                       | `ss -lntp`                   | Start listener or correct target port         |
| Wrong key                     | `ssh -vvv -i KEY`            | Install correct public key                    |
| Bad permissions               | `namei -l`                   | Fix ownership or permissions                  |
| Host key changed              | Inspect verified fingerprint | Validate new host identity                    |
| Login works but commands fail | `id`, shell logs             | Fix account or shell configuration            |
| Disconnects after idle period | SSH debug logs               | Diagnose network timeout and keepalive policy |

**Do not modify several unrelated settings simultaneously.** Change one cause at a time and verify the result.

## 15. Hands-on SSH and remote access labs
These exercises are designed for a disposable Linux VM or non-production EC2 instance.

**SSH practical lab tracker**

0/45 tasks

Lab 1 — SSH fundamentals

Install and inspect OpenSSH

Identify SSH client and server processes

Check port 22 listening status

Connect to a test Linux server

Inspect SSH server logs

Lab 2 — SSH key authentication

Generate an Ed25519 key pair

Inspect and compare public/private keys

Install the public key on a test account

Authenticate using the private key

Verify file ownership and permissions

Lab 3 — Client configuration

Create an SSH config alias

Configure the intended username and identity

Use a custom SSH port on a lab server

Inspect effective client configuration with ssh -G

Test a remote command

Lab 4 — SSH server hardening

Inspect the effective sshd configuration

Disable root SSH login in a lab

Test key-only authentication

Validate and reload SSH safely

Verify a second session before closing the first

Lab 5 — SCP and SFTP

Upload a file with scp

Download a file with scp

Transfer a directory

Open an SFTP session

Verify transferred file checksums

Lab 6 — SSH tunneling

Create a local TCP tunnel

Connect to a test service through the tunnel

Create a dynamic SOCKS proxy

Inspect active SSH connections

Close tunnels and verify cleanup

Lab 7 — Bastion architecture

Create or identify a lab bastion host

Verify private-host network access

Configure ProxyJump

Connect without copying private keys to the bastion

Review access restrictions and logs

Lab 8 — AWS EC2 SSH

Identify the correct AMI username

Review instance addressing and subnet routing

Restrict SSH in the security group

Connect using the EC2 private key

Verify a recovery path for lockout scenarios

Lab 9 — Automation and incident response

Create a dedicated SSH automation identity

Validate host key verification

Run a non-destructive remote command

Simulate a public-key authentication failure

Write a root-cause analysis and prevention checklist

Open next practical lab 

## 16. SSH interview questions
Select a question to reveal the answer.

01What is SSH?

02What is the default SSH port?

03What is the difference between ssh and sshd?

04How does SSH establish a secure connection?

05What is public-key authentication?

06What is authorized_keys?

07What is known_hosts?

08Why should private keys have restricted permissions?

09What is ssh-agent?

10What is ProxyJump?

11What is the difference between SCP and SFTP?

12What is local SSH port forwarding?

13What is remote SSH port forwarding?

14What is dynamic port forwarding?

15Why might SSH time out?

16What causes Permission denied (publickey)?

17How do you debug SSH authentication?

18What is the difference between SSH authentication and authorization?

19How do you secure SSH access to EC2?

20Why use Session Manager instead of SSH?

## 17. Essential SSH command reference
| Command                 | Purpose                                             |
| ----------------------- | --------------------------------------------------- |
| `ssh user@host`         | Connect to a remote host                            |
| `ssh -i KEY user@host`  | Specify private key                                 |
| `ssh -p PORT user@host` | Connect to a custom port                            |
| `ssh -vvv user@host`    | Debug connection                                    |
| `ssh -G HOST`           | Inspect effective client settings                   |
| `ssh-keygen -t ed25519` | Generate a key pair                                 |
| `ssh-copy-id`           | Install a public key                                |
| `ssh-add`               | Manage agent identities                             |
| `sshd -t`               | Validate server configuration                       |
| `sshd -T`               | Inspect effective server settings                   |
| `ssh -J BASTION TARGET` | Connect using a jump host                           |
| `ssh -L ...`            | Local port forwarding                               |
| `ssh -R ...`            | Remote port forwarding                              |
| `ssh -D ...`            | Dynamic SOCKS forwarding                            |
| `scp`                   | Secure file copy                                    |
| `sftp`                  | Secure file transfer                                |
| `journalctl -u sshd`    | Inspect SSH server logs on applicable distributions |
| `ss -lntp`              | Inspect listening TCP ports                         |

## 18. Final capstone — Secure EC2 remote management architecture
Design an AWS environment containing:

- A management entry point using an approved bastion host or Systems Manager.
- A private application EC2 instance with no direct public SSH access.
- Individual administrative identities.
- Restricted security group rules.
- Automated deployment using a dedicated identity or deployment agent.
- Centralized authentication logs.
- A tested recovery and access-revocation procedure.

**Administrator / CI/CD identity**

Approved authentication and authorization

**Secure management entry**

Bastion / Systems Manager / private connectivity

**Private EC2 application server**

Restricted ingress, hardened SSH where used

**Audit logs**

Access and change records

**Recovery controls**

Revocation and access restoration

### Capstone acceptance criteria
Your implementation is complete when you can securely access a private EC2 instance, verify SSH host identity, use separate accounts and authentication keys, transfer a file, execute an approved remote command, diagnose a simulated authentication failure, and revoke access without disrupting unrelated users.

You should also be able to explain why the chosen access architecture is more secure and maintainable than exposing SSH directly to the entire internet.

**Key engineering principle:** Secure remote access requires trusted server identity, strong user authentication, least-privilege authorization, restricted network reachability, monitoring, and reliable recovery.

**Next module: Module 15 — Linux Performance Monitoring & Troubleshooting** — CPU, memory, swap, disk I/O, network diagnostics, `top`, `vmstat`, `iostat`, `sar`, performance bottlenecks, and real production incident investigation.
