# Linux Administration Masterclass — Module 19: Security Management & Server Hardening

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Linux Security Management** is the practice of protecting operating systems, applications, accounts, networks, and data against unauthorized access, vulnerabilities, and malicious activity.

In Module 11, we covered SSH security, firewalls, SELinux, AppArmor, and Fail2ban.

In **Module 19**, we will go deeper into production-grade Linux security: threat modeling, access control, OS hardening, auditing, vulnerability management, container security, cloud security, and incident response.

The goal is to become capable of **securing, auditing, troubleshooting, and maintaining Linux servers running real applications on AWS EC2 and other production infrastructure**.

## Module roadmap

| Section | Topic                              | Engineering outcome                      |
| ------- | ---------------------------------- | ---------------------------------------- |
| 1       | Linux security architecture        | Understand threats and security layers   |
| 2       | User and identity security         | Apply least privilege                    |
| 3       | SSH hardening                      | Secure administrative access             |
| 4       | Filesystem security                | Protect files and sensitive data         |
| 5       | Linux permissions and capabilities | Reduce privileged access                 |
| 6       | Firewall and network security      | Restrict attack surfaces                 |
| 7       | SELinux and AppArmor               | Enforce mandatory access control         |
| 8       | PAM and password policies          | Control authentication                   |
| 9       | Security auditing                  | Investigate security events              |
| 10      | Patch and vulnerability management | Maintain secure software                 |
| 11      | Kernel and system hardening        | Reduce OS attack surfaces                |
| 12      | Docker and container security      | Protect containerized workloads          |
| 13      | AWS EC2 security                   | Implement cloud defense in depth         |
| 14      | Secrets management                 | Secure application credentials           |
| 15      | Incident response                  | Detect, contain, investigate and recover |
| 16      | Automation and compliance          | Standardize security controls            |
| 17      | Hands-on labs                      | Practice production security             |
| 18      | Interview preparation              | Apply security knowledge                 |

## 1. Linux security fundamentals

Linux security is built around several fundamental principles.

### 1.1 The CIA triad

**Confidentiality**

Prevent unauthorized disclosure of information.

**Integrity**

Prevent unauthorized modification of systems and data.

**Availability**

Keep systems reliable and accessible.

For example, imagine a Linux server hosting a Django application.

- An attacker steals database credentials: confidentiality failure.
- An attacker modifies application code: integrity failure.
- An attacker exhausts memory and crashes the application: availability failure.

A secure architecture must address all three.

### 1.2 Defense in depth

Security should not depend on a single control.

```
                  INTERNET
                     |
              AWS SECURITY GROUP
                     |
                HOST FIREWALL
                     |
              SSH / HTTPS ACCESS
                     |
               USER AUTHENTICATION
                     |
                 AUTHORIZATION
                     |
             SELINUX / APPARMOR
                     |
            APPLICATION SECURITY
                     |
               DATA ENCRYPTION
                     |
           AUDITING AND MONITORING
```

These controls complement one another rather than forming one mandatory execution sequence.

For example, an AWS security group can block unauthorized network traffic before it reaches the instance, while SELinux can restrict what a compromised application process can access.

### 1.3 Important security principles

| Principle            | Meaning                                           | Example                                    |
| -------------------- | ------------------------------------------------- | ------------------------------------------ |
| Least privilege      | Grant only required access                        | Application runs without root              |
| Defense in depth     | Use independent security controls                 | Security group + firewall + authentication |
| Secure defaults      | Deny unnecessary access                           | No public database port                    |
| Separation of duties | Divide sensitive responsibilities                 | Developer cannot modify backup retention   |
| Zero trust           | Verify access rather than trusting location alone | Identity-aware authorization               |
| Auditability         | Record security-relevant operations               | SSH and sudo logs                          |
| Recoverability       | Restore trusted operations after an incident      | Tested immutable backups                   |

### 1.4 Threat modeling

Before hardening a server, ask:

1. What assets are we protecting?
2. Who or what might attack them?
3. Which services are exposed?
4. What privileges would a compromised process have?
5. How would we detect malicious behavior?
6. How would we restore a trusted state?

This avoids applying controls without understanding the actual risks.

## 2. Linux user and identity security

Every process runs under a security identity.

Poor account design can allow one compromised application to affect the entire server.

### 2.1 Inspect users

```
cat /etc/passwd
```

Find the current identity:

```
id
```

Inspect a specific user:

```
id deploy
```

### 2.2 Create a dedicated service user

Example:

```
sudo useradd \
  --system \
  --home-dir /var/lib/myapp \
  --create-home \
  --shell /usr/sbin/nologin \
  myapp
```

This creates a service account without an interactive login shell.

Verify:

```
id myapp
```

The nologin shell is only one control; other mechanisms can still execute processes under that account.

### 2.3 Why should services not run as root?

Root can usually access and modify nearly every resource on the system.

If an application running as root has a remote code execution vulnerability, the impact can be catastrophic.

Run services using dedicated identities whenever practical.

Example systemd unit:

```
[Service]
User=myapp
Group=myapp
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/python3 /opt/myapp/app.py
```

The `myapp` group must exist before using it.

For production, ensure application code and executable files cannot be modified by the service's own unprivileged identity unless explicitly required.

### 2.4 Least-privilege sudo

Inspect sudo permissions:

```
sudo -l
```

Edit sudoers safely:

```
sudo visudo
```

For a dedicated policy file:

```
sudo visudo -f /etc/sudoers.d/deploy
```

Example:

```
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart myapp.service
```

This grants the `deploy` account permission to execute one specified administrative command.

**Security limitation:** A narrowly specified sudo command is not always harmless. If the user can modify the service's unit file, executable, or environment, the restart permission may become a privilege-escalation path.

Never grant permissions based only on a command's appearance. Analyze what the command can control.

### 2.5 Root access review

Check UID 0 accounts:

```
awk -F: '$3 == 0 {print $1}' /etc/passwd
```

Ordinarily, only approved privileged identities should have UID 0.

Review sudo-enabled users and groups regularly.

## 3. SSH hardening

SSH is a common administrative entry point into Linux servers.

Securing SSH reduces the risk of unauthorized access.

### 3.1 Important SSH files

```
/etc/ssh/sshd_config
/etc/ssh/sshd_config.d/
~/.ssh/authorized_keys
~/.ssh/known_hosts
```

### 3.2 Validate SSH configuration

```
sudo sshd -t
```

Inspect effective settings:

```
sudo sshd -T
```

### 3.3 Example hardened configuration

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

These are example controls, not universally appropriate settings.

Before disabling an authentication mechanism, confirm that all required administrators and automation accounts have a working approved alternative.

SSH configuration precedence, included files, and `Match` blocks can affect the effective configuration.

### 3.4 Protect authorized SSH keys

```
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

Check ownership:

```
ls -ld ~/.ssh
ls -l ~/.ssh/authorized_keys
```

Public keys can be listed in `authorized_keys`, but private keys should remain protected on the client or approved automation system.

### 3.5 Inspect authentication logs

Ubuntu:

```
sudo journalctl -u ssh --since "24 hours ago"
```

Amazon Linux 2023:

```
sudo journalctl -u sshd --since "24 hours ago"
```

### 3.6 Production recommendation

For EC2 administration, consider AWS Systems Manager Session Manager where its prerequisites and access model fit your environment.

It can reduce the need for publicly reachable SSH and long-lived instance SSH credentials.

If you do use SSH, restrict network sources and maintain a tested recovery path.

**Never change SSH authentication and firewall policies simultaneously on a remote server without validating alternative access.**

## 4. Linux filesystem security

Filesystem permissions determine who can read, modify, or execute files.

### 4.1 Standard permissions

```
ls -l /etc/passwd
```

Example:

```
-rw-r--r-- 1 root root 2400 /etc/passwd
```

The permission groups are:

```
Owner | Group | Others
 rw-     r--      r--
```

### 4.2 Numeric permissions

| Value | Permission             |
| ----- | ---------------------- |
| 4     | Read                   |
| 2     | Write                  |
| 1     | Execute                |
| 7     | Read + write + execute |
| 6     | Read + write           |
| 5     | Read + execute         |

Example:

```
chmod 640 config.ini
```

This gives the owner read/write and the group read-only access.

### 4.3 Ownership

```
sudo chown root:myapp /etc/myapp/config.ini
```

```
sudo chmod 640 /etc/myapp/config.ini
```

This configuration assumes the service is legitimately allowed to read the file through the `myapp` group.

### 4.4 Sensitive files

| File                      | Security consideration                   |
| ------------------------- | ---------------------------------------- |
| `/etc/shadow`             | Password hash storage; highly restricted |
| `/etc/sudoers`            | Privilege policy; use `visudo`           |
| `~/.ssh/authorized_keys`  | Authorized SSH identities                |
| SSH private keys          | Must remain secret                       |
| Application configuration | May contain connection information       |
| Backup archives           | May contain sensitive application data   |
| `/etc/ssh/ssh_host_*_key` | Server host private keys                 |

### 4.5 Special permissions

Linux provides special mode bits.

| Permission | Purpose                                                          |
| ---------- | ---------------------------------------------------------------- |
| SUID       | Execute with file owner's effective identity in applicable cases |
| SGID       | Execute with group identity or inherit directory group ownership |
| Sticky bit | Restrict deletion or renaming in shared directories              |

Find SUID executables:

```
sudo find /usr /bin /sbin \
  -type f -perm -4000 -print 2>/dev/null
```

SUID is not automatically malicious. Many legitimate utilities use it.

Security investigations should compare findings against a known-good system baseline.

### 4.6 ACLs

Access Control Lists provide more granular permissions than the traditional owner/group/other model.

Inspect:

```
getfacl /srv/myapp
```

Grant read access to an approved user:

```
sudo setfacl -m u:auditor:r /srv/myapp/report.txt
```

Remove the specific ACL entry:

```
sudo setfacl -x u:auditor /srv/myapp/report.txt
```

Avoid using world-readable permissions merely to give one user access.

## 5. Linux capabilities and privilege separation

Traditionally, Linux processes were often classified as privileged root processes or unprivileged processes.

Linux capabilities allow many privileged operations to be separated into individually controlled permissions.

Examples include:

| Capability             | Purpose                                            |
| ---------------------- | -------------------------------------------------- |
| `CAP_NET_BIND_SERVICE` | Bind to privileged network ports                   |
| `CAP_NET_ADMIN`        | Perform selected network administration operations |
| `CAP_SYS_ADMIN`        | Broad set of privileged system operations          |
| `CAP_CHOWN`            | Change file ownership                              |
| `CAP_DAC_OVERRIDE`     | Bypass certain discretionary access checks         |
| `CAP_KILL`             | Bypass selected signal permission checks           |

### 5.1 Inspect capabilities

If the `libcap` utilities are installed:

```
getcap /usr/bin/ping
```

Inspect a process's capability sets:

```
grep '^Cap' /proc/1234/status
```

Decode a capability mask:

```
capsh --decode=0000000000000400
```

The hexadecimal value above is illustrative.

### 5.2 Reduce capabilities in systemd

A systemd service can restrict its capabilities:

```
[Service]
User=myapp
NoNewPrivileges=true
CapabilityBoundingSet=
AmbientCapabilities=
```

This example removes capabilities from the service's bounding and ambient sets.

Some applications legitimately need particular capabilities. Test the restrictions before deploying them.

### 5.3 Why capabilities matter in Docker

A container running as root may still have access to several Linux capabilities.

Dropping unnecessary capabilities reduces the consequences of a compromised container.

Example:

```
docker run --rm \
  --cap-drop=ALL \
  alpine:latest \
  id
```

This illustrates capability reduction; it does not prove a container is fully isolated.

Avoid `--privileged` unless the workload has a carefully justified requirement.

## 6. Firewall and network security

A firewall controls allowed network traffic.

Linux commonly uses netfilter through tools such as nftables, UFW, firewalld, or iptables-compatible interfaces.

### 6.1 Find exposed services

```
sudo ss -tulnp
```

Example:

```
LISTEN 0 128 0.0.0.0:22
LISTEN 0 128 0.0.0.0:80
LISTEN 0 128 0.0.0.0:443
```

A service listening on `0.0.0.0` binds to all IPv4 interfaces, but actual reachability still depends on routing and firewall policy.

### 6.2 UFW on Ubuntu

Check:

```
sudo ufw status verbose
```

Allow HTTPS:

```
sudo ufw allow 443/tcp
```

Restrict SSH to an approved source:

```
sudo ufw allow from 203.0.113.10 \
  to any port 22 proto tcp
```

Configure the default inbound policy:

```
sudo ufw default deny incoming
```

Review SSH connectivity and existing rules before enabling UFW remotely.

### 6.3 firewalld

Where firewalld is installed:

```
sudo firewall-cmd --get-active-zones
```

List active rules:

```
sudo firewall-cmd --list-all
```

Allow HTTPS:

```
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 6.4 Host firewall vs AWS security group

| Feature                         | Host firewall                       | AWS security group                                    |
| ------------------------------- | ----------------------------------- | ----------------------------------------------------- |
| Enforced at                     | Linux host                          | AWS VPC networking layer                              |
| Controls                        | Traffic reaching or leaving host    | Traffic allowed to/from associated network interfaces |
| Stateful                        | Depends on rules and implementation | Yes                                                   |
| Managed by                      | OS administrator/automation         | AWS IAM-controlled APIs                               |
| Protects before host processing | Not in the same way                 | Yes                                                   |
| Works outside AWS               | Yes                                 | No                                                    |

Use both when justified by your organization's threat model.

### 6.5 Secure web architecture

For a Django application:

```
Internet
    |
HTTPS 443
    |
AWS Load Balancer / Nginx
    |
Private application port
    |
Django application
    |
Restricted database connection
```

Avoid exposing Django development ports or database ports publicly when they are intended only for internal use.

## 7. SELinux and AppArmor

Both SELinux and AppArmor implement Mandatory Access Control.

They provide additional controls beyond standard Unix permissions.

### 7.1 SELinux

Check status:

```
getenforce
```

```
sestatus
```

Common modes:

- Enforcing
- Permissive
- Disabled

Inspect file contexts:

```
ls -Z /var/www/html
```

Inspect audit denials where available:

```
sudo ausearch -m AVC,USER_AVC -ts recent
```

### Example SELinux troubleshooting

A web server reports permission denied while accessing `/srv/website`.

Check ordinary permissions first:

```
namei -l /srv/website/index.html
```

Inspect labels:

```
ls -Z /srv/website/index.html
```

On a system with an appropriate SELinux web policy and management utilities, you might define the required file context:

```
sudo semanage fcontext -a \
  -t httpd_sys_content_t \
  '/srv/website(/.*)?'
```

Apply it:

```
sudo restorecon -Rv /srv/website
```

The appropriate type depends on the application and installed SELinux policy.

### 7.2 AppArmor

AppArmor is common on Ubuntu systems.

Inspect:

```
sudo aa-status
```

Inspect relevant kernel logs:

```
sudo journalctl -k -b | grep -i apparmor
```

AppArmor profiles commonly reside under:

```
/etc/apparmor.d/
```

### 7.3 Comparison

| SELinux                            | AppArmor                                        |
| ---------------------------------- | ----------------------------------------------- |
| Primarily label-based policy model | Primarily path-based profiles                   |
| Common on RHEL-family systems      | Common on Ubuntu                                |
| Supports detailed type enforcement | Supports application-specific confinement       |
| Policies can be complex            | Profiles are often easier to approach initially |

**Production practice:** Investigate an access denial and fix the underlying policy issue instead of disabling MAC enforcement as a permanent workaround.

## 8. PAM and password security

PAM stands for **Pluggable Authentication Modules**.

It provides a framework for integrating authentication, account checks, password policy, and session management into supported Linux services.

### 8.1 PAM architecture

```
User attempts login
        |
        v
Application: login / sudo / sshd
        |
        v
PAM configuration
        |
        +--> Authentication modules
        |
        +--> Account restrictions
        |
        +--> Password management
        |
        +--> Session management
        |
        v
Allow or deny based on policy
```

### 8.2 PAM configuration

Common files:

```
/etc/pam.d/
/etc/login.defs
```

Inspect:

```
ls /etc/pam.d/
```

Examples include service-specific policies for `sudo`, `login`, and `sshd`.

**Important:** Incorrect PAM changes can lock out administrators. Test changes on disposable infrastructure and maintain recovery access.

### 8.3 Password policies

On distributions with `pam_pwquality`, configuration may be found at:

```
/etc/security/pwquality.conf
```

Illustrative policy:

```
minlen = 14
```

Actual enforcement requires a correctly configured PAM password stack. A setting in this file alone does not guarantee it applies to all accounts or authentication paths.

Modern password policy should prioritize long, unique passwords, appropriate breach resistance, and MFA over arbitrary complexity rules alone.

### 8.4 Inspect account aging

```
sudo chage -l username
```

Lock an account's password authentication:

```
sudo passwd -l username
```

This does not necessarily disable SSH public-key authentication or every other way of using the account.

If you need to revoke access fully, review keys, sessions, credentials, sudo permissions, and other authentication mechanisms.

## 9. Security logging and auditing

Security controls are incomplete without visibility into suspicious behavior.

### 9.1 Authentication records

Ubuntu:

```
sudo journalctl -u ssh --since "24 hours ago"
```

Amazon Linux:

```
sudo journalctl -u sshd --since "24 hours ago"
```

### 9.2 Inspect login history

```
last
```

Check failed login accounting where supported:

```
sudo lastb
```

### 9.3 auditd

The Linux Audit subsystem can record security-relevant events.

Check:

```
sudo systemctl status auditd
```

Inspect recent events:

```
sudo ausearch -ts recent
```

Generate an audit summary:

```
sudo aureport
```

### 9.4 Example: Audit changes to sudoers

Where auditd supports it, a rule can monitor writes and attribute changes to the sudoers file:

```
sudo auditctl -w /etc/sudoers -p wa -k sudoers_changes
```

View matching events:

```
sudo ausearch -k sudoers_changes
```

This runtime rule is not necessarily persistent across reboot.

A production configuration should use supported persistent audit rule files and reload procedures.

Audit rules must be designed carefully to avoid excessive event volume.

### 9.5 File integrity monitoring

File integrity monitoring detects unexpected changes to important files.

Tools include AIDE and other security monitoring platforms.

AIDE maintains a baseline of selected filesystem attributes and checks for differences later.

A typical workflow:

```
Trusted server baseline
        |
        v
Record file metadata and hashes
        |
        v
Scheduled integrity checks
        |
        v
Investigate unexpected changes
```

A baseline created after compromise is not trustworthy.

### 9.6 Centralized security logs

Collect important evidence externally so it remains available if a host is lost or compromised.

Production requirements include:

- Secure transmission.
- Restricted access.
- Appropriate retention.
- Accurate timestamps.
- Monitoring for collection failures.
- Tamper-resistant storage where necessary.

## 10. Vulnerability management and patching

An unpatched Linux server can remain vulnerable even if SSH authentication and firewall rules are configured correctly.

Vulnerability management is the process of identifying, prioritizing, fixing, and verifying security weaknesses.

### 10.1 Check package updates

Ubuntu:

```
sudo apt update
apt list --upgradable
```

Amazon Linux 2023:

```
sudo dnf check-update
```

These commands inspect package updates; they do not automatically prove whether a particular installed package is vulnerable.

### 10.2 Apply updates

Ubuntu:

```
sudo apt upgrade
```

Amazon Linux 2023:

```
sudo dnf upgrade
```

In production, upgrades should follow change management, maintenance windows, testing, and rollback procedures appropriate to the environment.

### 10.3 Check whether reboot is required

On Ubuntu, this file is commonly used:

```
test -f /var/run/reboot-required \
  && echo "Reboot may be required"
```

On other distributions, relevant tooling and kernel version comparisons may be needed.

### 10.4 Kernel version inspection

```
uname -r
```

Installed kernel packages may differ from the currently running kernel.

A kernel update does not necessarily take effect until the appropriate new kernel is booted.

### 10.5 Vulnerability scanning

Tools and services include:

- OpenSCAP for supported compliance and security assessments.
- Lynis for Linux security auditing and hardening assessments.
- Amazon Inspector for supported AWS workloads and resources.
- Image scanners such as Trivy for container images and dependencies.

### 10.6 Patch prioritization

A good remediation strategy considers more than a vulnerability's severity score.

| Factor                   | Why it matters                               |
| ------------------------ | -------------------------------------------- |
| Exploitability           | Can the weakness realistically be exploited? |
| Exposure                 | Is the affected service internet-facing?     |
| Business impact          | What happens if the asset is compromised?    |
| Available mitigations    | Can exposure be reduced before patching?     |
| Patch risk               | Could the change disrupt services?           |
| Evidence of exploitation | Is the weakness being actively exploited?    |

### 10.7 Production patch workflow

```
Identify vulnerable component
            |
            v
Determine affected assets
            |
            v
Assess exposure and severity
            |
            v
Test patch in staging
            |
            v
Prepare rollback or replacement
            |
            v
Deploy through automation
            |
            v
Verify version and application health
            |
            v
Record remediation evidence
```

For immutable EC2 infrastructure, replacing instances using patched images can be more reliable than manually updating every server.

## 11. Kernel and system hardening

System hardening reduces unnecessary functionality, privileges, and exposure.

### 11.1 Remove unnecessary services

List active services:

```
systemctl list-units --type=service --state=running
```

List listening sockets:

```
sudo ss -tulnp
```

Before disabling a service, determine whether it is required by the operating system or an application.

### 11.2 sysctl configuration

`sysctl` manages supported kernel parameters.

Inspect:

```
sysctl -a
```

Read a specific setting:

```
sysctl net.ipv4.ip_forward
```

To disable IPv4 forwarding temporarily on a host that does not require routing:

```
sudo sysctl -w net.ipv4.ip_forward=0
```

For a permanent, reviewed configuration:

```
/etc/sysctl.d/90-local-hardening.conf
```

Example:

```
net.ipv4.ip_forward = 0
```

This setting is inappropriate for servers that must forward packets, including certain container hosts, routers, and VPN gateways.

**Do not apply generic internet hardening lists blindly.** Kernel settings can break Docker, Kubernetes, VPNs, networking, or other legitimate services.

### 11.3 Filesystem mount options

Common mount options include:

| Option   | Effect                                                              |
| -------- | ------------------------------------------------------------------- |
| `nodev`  | Prevent interpreting device files on the mount                      |
| `nosuid` | Disable SUID/SGID privilege behavior and relevant file capabilities |
| `noexec` | Restrict direct execution from the mounted filesystem               |
| `ro`     | Mount read-only                                                     |

These settings can reduce risk on appropriate filesystems, but can also disrupt applications.

### 11.4 Secure temporary directories

Shared temporary directories often use the sticky bit:

```
ls -ld /tmp
```

Typical permissions:

```
drwxrwxrwt
```

The sticky bit helps prevent users from deleting or renaming files owned by others within the shared directory, subject to normal privilege exceptions.

For individual services, systemd can provide isolated temporary directories:

```
[Service]
PrivateTmp=true
```

### 11.5 systemd security features

For a suitable application:

```
[Service]
User=myapp
Group=myapp

NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
CapabilityBoundingSet=
```

With `ProtectSystem=strict`, writable directories need explicit consideration.

For example:

```
ReadWritePaths=/var/lib/myapp
```

Analyze service hardening:

```
systemd-analyze security myapp.service
```

This is a heuristic exposure assessment, not proof that a service is secure.

### 11.6 OS baseline hardening

Security baselines such as CIS Benchmarks can help standardize configuration.

However, benchmark settings must be evaluated against the actual workload.

A hardened generic Linux server and a Kubernetes worker node do not necessarily require the same configuration.

## 12. Docker and container security

Containers share the host kernel and rely on isolation features such as namespaces, cgroups, capabilities, and mandatory access controls.

A container is not equivalent to a fully isolated virtual machine.

### 12.1 Important container threats

- Vulnerable base images.
- Containers running unnecessarily as root.
- Excessive Linux capabilities.
- Privileged containers.
- Writable host mounts.
- Exposed Docker daemon sockets.
- Secrets embedded in images.
- Unpatched application dependencies.

### 12.2 Run as non-root

Dockerfile example:

```
FROM python:3.12-slim

WORKDIR /app

COPY --chown=10001:10001 . /app

USER 10001:10001

CMD ["python", "app.py"]
```

This assumes the application and its dependencies are already available and compatible with the chosen image. It illustrates the security principle rather than a complete production Dockerfile.

### 12.3 Drop unnecessary capabilities

```
docker run --rm \
  --cap-drop=ALL \
  --security-opt no-new-privileges \
  alpine:latest \
  id
```

### 12.4 Read-only container filesystem

Where the application supports it:

```
docker run --rm \
  --read-only \
  --tmpfs /tmp \
  alpine:latest \
  sh -c 'echo test > /tmp/check && cat /tmp/check'
```

A read-only root filesystem reduces unintended writes to the container's image filesystem.

### 12.5 Docker socket security

Access to the Docker daemon can often provide effective root-level control over the host.

Avoid exposing:

```
/var/run/docker.sock
```

to untrusted applications or containers.

Membership in the Docker group should be treated as highly privileged.

### 12.6 Kubernetes security connection

For Kubernetes workloads, related protections include:

- Non-root execution.
- `allowPrivilegeEscalation: false`.
- Dropped Linux capabilities.
- Restricted seccomp profiles.
- Read-only root filesystems where practical.
- Pod Security Admission.
- RBAC and network policies.
- Secure admission and image provenance controls.

These restrictions should be tested against application requirements.

## 13. AWS EC2 security architecture

Linux operating-system security and AWS infrastructure security operate at different layers.

### 13.1 Shared responsibility

AWS secures the underlying cloud infrastructure, while customers remain responsible for many aspects of their workloads, configurations, identities, and data.

For EC2 workloads, customer responsibilities commonly include guest OS configuration and patching, applications, IAM, network security, and data protection.

### 13.2 Production architecture

```
                      INTERNET
                          |
                       HTTPS
                          |
                 AWS LOAD BALANCER
                          |
                 SECURITY GROUP
                          |
                   PRIVATE EC2
                          |
               +----------+----------+
               |                     |
          Nginx / App            Monitoring
               |
         Non-root service
               |
         SELinux / AppArmor
               |
        Restricted database
               |
        Encrypted EBS / Backup
```

Administrative access should use an approved private network, bastion, or managed access mechanism rather than unnecessarily exposing SSH publicly.

### 13.3 IAM roles vs access keys

Prefer an EC2 IAM role when an application on EC2 needs to call AWS services.

For example, an application uploading files to S3 should receive narrowly scoped permissions through an instance profile rather than storing long-lived AWS access keys in a configuration file.

### 13.4 Instance Metadata Service

For supported EC2 instances, IMDSv2 uses session tokens when retrieving instance metadata.

In an appropriately authorized environment, an operator can inspect the instance's metadata configuration through AWS APIs.

Example:

```
aws ec2 describe-instances \
  --instance-ids i-0123456789abcdef0 \
  --query 'Reservations[].Instances[].MetadataOptions'
```

The instance ID is illustrative.

Requiring IMDSv2 can reduce certain risks involving unauthorized metadata access, but it does not eliminate all application-level server-side request forgery or credential exposure risks.

### 13.5 EBS encryption

EBS encryption protects supported data at rest through AWS-managed encryption integration.

Encryption should be combined with:

- IAM permissions.
- Key-management policies.
- Snapshot protections.
- Backup retention.
- Application access controls.

Encryption alone does not protect against a compromised process that is already authorized to read the data.

## 14. Secrets management

Applications need credentials to connect to databases, APIs, cloud services, and other systems.

A **secret** is sensitive authentication or cryptographic material that must be protected against unauthorized disclosure.

### 14.1 Unsafe practices

Avoid:

```
export DB_PASSWORD="production-password"
```

in shell history or shared scripts.

Avoid committing files containing secrets to Git.

Avoid storing sensitive values in Dockerfiles or embedding them directly in container images.

### 14.2 Recommended approaches

| Environment            | Suitable mechanism                                                           |
| ---------------------- | ---------------------------------------------------------------------------- |
| AWS EC2                | IAM roles, AWS Secrets Manager, SSM Parameter Store                          |
| Azure workloads        | Managed identities, Azure Key Vault                                          |
| Linux systemd services | Supported systemd credential facilities                                      |
| Kubernetes             | Kubernetes Secrets with appropriate protections or external secret providers |
| GitHub Actions         | OIDC federation and approved secret storage                                  |
| Local development      | Restricted local configuration and development-only credentials              |

### 14.3 Secret lifecycle

A production secret should have a managed lifecycle:

```
Create → Store securely → Authorize access
                  |
                  v
               Use secret
                  |
                  v
            Monitor access
                  |
                  v
          Rotate or revoke
```

### 14.4 Credential rotation

An effective rotation process must account for:

- How new credentials are generated.
- How applications receive them.
- Whether overlapping credentials are supported.
- Whether services require restart or reload.
- How the old credentials are revoked.
- How rotation failures are detected.

Changing a password without updating dependent applications can create an outage.

## 15. Linux security incident response

Security incidents differ from normal availability incidents because evidence integrity and attacker persistence become important.

### 15.1 Common incident categories

| Incident                | Example                                        |
| ----------------------- | ---------------------------------------------- |
| Unauthorized access     | Unknown SSH login                              |
| Credential compromise   | Stolen deployment key                          |
| Malware                 | Unexpected executable or persistence mechanism |
| Privilege escalation    | Unapproved root-level activity                 |
| Data exposure           | Sensitive file accessed or exfiltrated         |
| Denial of service       | Resource exhaustion                            |
| Configuration tampering | SSH, sudo, or firewall rules changed           |

### 15.2 Incident response lifecycle

1

Preparation

Logging, backups, baselines, access procedures

2

Detection

Security alerts and suspicious activity

3

Analysis

Timeline, evidence, scope and likely root cause

4

Containment

Restrict compromised access and limit impact

5

Eradication

Remove attacker access and affected components

6

Recovery

Restore trusted services and verify integrity

7

Lessons learned

Improve controls, monitoring and response

### 15.3 Scenario — Unknown SSH login on EC2

An alert indicates an unexpected successful login.

Start by reviewing authentication records:

```
sudo journalctl -u sshd \
  --since "2 hours ago" \
  --no-pager
```

On Ubuntu, use the appropriate `ssh` service.

Inspect active sessions:

```
who
```

```
w
```

Inspect login history:

```
last
```

Investigate authorized keys and privileged accounts without overwriting evidence.

If compromise is plausible, follow the organization's incident response process. On AWS, this may involve isolating the instance through approved network controls, preserving forensic snapshots, revoking credentials, and rebuilding from a trusted image.

**Do not automatically reboot, wipe, or reinstall a suspected compromised host before considering evidence preservation.**

### 15.4 Scenario — Unexpected CPU usage

High CPU is not automatically evidence of malware.

Investigate:

```
top
```

```
ps aux --sort=-%cpu | head
```

Inspect the process executable, parent process, execution identity, network connections, and relevant logs.

A legitimate application bug can resemble malicious resource consumption.

### 15.5 Scenario — Unexpected privileged activity

Check recent sudo-related records:

```
sudo journalctl _COMM=sudo --since "24 hours ago"
```

Inspect security audit records where available.

Correlate events with approved maintenance activity, deployment history, and user identities.

A trustworthy investigation depends on reliable timestamps and sufficient log retention.

## 16. Security automation and compliance

A DevOps Engineer should automate security controls rather than depend on manual checks.

### 16.1 Security as Code

Examples:

- Terraform manages AWS security groups and IAM resources.
- Ansible manages SSH configuration and system packages.
- CI/CD checks infrastructure changes before deployment.
- Image scanning evaluates container artifacts.
- Policy-as-code tools detect prohibited configurations.
- Central monitoring detects drift and suspicious activity.

### 16.2 Security validation workflow

```
Code or configuration change
            |
            v
        Static checks
            |
            v
       Security scanning
            |
            v
      Policy validation
            |
            v
      Approval / review
            |
            v
       Deployment
            |
            v
   Runtime monitoring and audit
```

### 16.3 Example: Linux security inspection script

This script collects basic diagnostic information without modifying the host.

```
#!/usr/bin/env bash
set -Eeuo pipefail

echo "===== Security Inspection ====="

echo
echo "[1] Host information"
hostnamectl

echo
echo "[2] Privileged UID 0 accounts"
awk -F: '$3 == 0 {print $1}' /etc/passwd

echo
echo "[3] Listening TCP/UDP sockets"
ss -tuln

echo
echo "[4] Failed services"
systemctl --failed --no-pager

echo
echo "[5] SSH service state"
if systemctl is-active --quiet ssh; then
    echo "Ubuntu SSH unit active"
elif systemctl is-active --quiet sshd; then
    echo "sshd unit active"
else
    echo "No active SSH service detected"
fi

echo
echo "[6] SELinux availability"
if command -v getenforce >/dev/null 2>&1; then
    getenforce
else
    echo "SELinux utilities not available"
fi

echo
echo "[7] AppArmor availability"
if command -v aa-status >/dev/null 2>&1; then
    aa-status
else
    echo "AppArmor utilities not available"
fi

echo
echo "Inspection completed"
```

### Run it

```
chmod +x security-inspect.sh
./security-inspect.sh
```

This is a baseline inspection aid, not a vulnerability scanner or compliance certification tool.

For production, use established security baselines and automated assessment systems.

## 17. Security troubleshooting scenarios

| Symptom                              | Likely causes                                               | Diagnostic approach                             |
| ------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------- |
| SSH permission denied                | Wrong key, username, file permissions, MAC policy           | `ssh -vvv`, authentication logs                 |
| Application cannot read file         | DAC permissions, ACLs, SELinux/AppArmor                     | `namei -l`, `getfacl`, security audit logs      |
| Port unreachable                     | Security group, host firewall, routing                      | `ss`, `ip route`, network policy                |
| Service starts only as root          | Missing file permissions or excessive privilege assumptions | Run with dedicated account and inspect failures |
| Package vulnerability detected       | Unpatched package or dependency                             | Inventory, advisory, exposure analysis          |
| Container accesses host unexpectedly | Privileged execution, unsafe mounts, daemon access          | Inspect container configuration                 |
| Unknown SSH session                  | Credential compromise or authorized maintenance             | Correlate identity, logs, and change records    |
| Repeated failed logins               | Brute-force attempts or misconfigured clients               | SSH logs, source analysis, access controls      |
| Security logs missing                | Collector failure, retention policy, disabled audit         | Check service and forwarding health             |

### Root cause analysis method

For every security issue:

1. Identify the affected asset and observed symptom.
2. Determine whether the event is authorized, accidental, or suspicious.
3. Preserve relevant evidence.
4. Establish the scope and timeline.
5. Contain confirmed or likely threats using approved procedures.
6. Correct the underlying vulnerability or configuration.
7. Verify security controls without destroying necessary evidence.
8. Document preventive measures.

## 18. Hands-on security labs

These exercises should be performed on disposable Ubuntu or Amazon Linux 2023 instances. Maintain a verified recovery path before changing authentication, firewall, or mandatory access control settings.

### Lab 1 — Security baseline

- Inspect users and groups
- Identify UID 0 accounts
- List listening ports
- Inspect running services
- Document the server attack surface

### Lab 2 — Identity and privileges

- Create a non-root service account
- Configure safe file ownership
- Inspect sudo permissions
- Create a narrowly scoped sudo rule
- Validate the effective privilege boundary

### Lab 3 — SSH hardening

- Inspect SSH server configuration
- Generate and install SSH public keys
- Verify key-only authentication
- Restrict unnecessary remote access
- Test recovery before closing the original session

### Lab 4 — Filesystem security

- Inspect Unix file permissions
- Review ACLs
- Identify SUID executables
- Protect a test configuration file
- Investigate a simulated permission-denied error

### Lab 5 — Host firewall

- Identify the active firewall manager
- Review inbound access policy
- Allow only required lab ports
- Restrict administrative traffic
- Verify access from an authorized source

### Lab 6 — Mandatory access control

- Check SELinux or AppArmor availability
- Inspect applicable security labels or profiles
- Review a sample denial event
- Apply an approved policy correction
- Verify enforcement remains active

### Lab 7 — Security auditing

- Inspect authentication logs
- Inspect sudo activity
- Configure a disposable audit rule where supported
- Review audit events
- Document a file-integrity monitoring approach

### Lab 8 — Vulnerabilities and patching

- Inventory installed packages
- Identify available security updates
- Review a relevant security advisory
- Test a patch on a disposable VM
- Verify package version and application health

### Lab 9 — Container and cloud security

- Run a non-root test container
- Drop container capabilities
- Inspect Docker socket access
- Review EC2 IAM role permissions
- Review security group exposure

### Lab 10 — Security incident response

- Investigate simulated suspicious login records
- Preserve relevant test evidence
- Identify affected identities and systems
- Develop a containment and recovery plan
- Write an incident root cause analysis

## 19. Linux security interview questions

Use these questions to review the preceding chapters.

1. What is Linux security hardening?

2. What is the principle of least privilege?

3. What is defense in depth?

4. Why should applications run as non-root?

5. What is the purpose of sudo?

6. What are Linux capabilities?

7. What is the difference between DAC and MAC?

8. What is SELinux?

9. What is AppArmor?

10. What is PAM?

11. What is auditd?

12. What is file integrity monitoring?

13. Why is patch management important?

14. What is the difference between a security group and a host firewall?

15. Why is the Docker group security-sensitive?

16. What is the risk of privileged containers?

17. Why prefer IAM roles to long-lived AWS access keys on EC2?

18. What does IMDSv2 improve?

19. What is the difference between vulnerability scanning and penetration testing?

20. What is a security baseline?

21. How should you respond to a suspected compromised EC2 instance?

22. How do you automate Linux hardening?

## 20. Essential command reference

| Category            | Commands                                  |
| ------------------- | ----------------------------------------- |
| Identity            | `id`, `whoami`, `getent passwd`           |
| User management     | `useradd`, `usermod`, `passwd`            |
| Sudo                | `sudo -l`, `visudo`                       |
| File security       | `chmod`, `chown`, `getfacl`, `setfacl`    |
| Privileged files    | `find ... -perm -4000`                    |
| Capabilities        | `getcap`, `capsh`                         |
| SSH                 | `sshd -t`, `sshd -T`, `ssh -vvv`          |
| Network exposure    | `ss -tulnp`                               |
| UFW                 | `ufw status`, `ufw allow`                 |
| firewalld           | `firewall-cmd`                            |
| SELinux             | `getenforce`, `sestatus`, `restorecon`    |
| AppArmor            | `aa-status`                               |
| Authentication logs | `journalctl -u ssh`, `journalctl -u sshd` |
| Auditing            | `ausearch`, `aureport`, `auditctl`        |
| Packages            | `apt`, `dnf`                              |
| Kernel settings     | `sysctl`                                  |
| Service hardening   | `systemd-analyze security`                |
| Processes           | `ps`, `top`, `lsof`                       |
| Docker security     | `docker inspect`, `docker run --cap-drop` |

## 21. Final capstone — Secure an AWS EC2 production application

### Project goal

Deploy and harden a Linux server hosting a Python or Django application.

### Suggested architecture

```
                       INTERNET
                           |
                        HTTPS
                           |
                   AWS LOAD BALANCER
                           |
                    SECURITY GROUP
                           |
                    PRIVATE EC2
                           |
             +-------------+-------------+
             |                           |
       Non-root application       Security monitoring
             |                           |
      SELinux / AppArmor            Centralized logs
             |
      Restricted database
             |
        Encrypted storage
             |
      Protected backup system
```

### Implementation requirements

1. Deploy a Linux EC2 instance using a supported operating system.
2. Configure approved administrative access without unnecessary public SSH exposure.
3. Create a dedicated application account.
4. Harden permissions and eliminate unnecessary root execution.
5. Restrict network access using security groups and appropriate host controls.
6. Configure SELinux or AppArmor where supported.
7. Apply a tested operating-system patch baseline.
8. Use an IAM role instead of long-lived AWS credentials.
9. Secure application secrets using an approved secret-management mechanism.
10. Centralize relevant authentication, system, and application logs.
11. Implement vulnerability and configuration checks.
12. Test a simulated access-denied incident.
13. Test a suspected credential-compromise response procedure.
14. Verify the application remains healthy after hardening.
15. Document the security architecture, known risks, and recovery procedures.

### Production readiness checklist

Your implementation should demonstrate that:

- Every exposed service has a documented purpose.
- Administrative access is restricted and auditable.
- Applications use least-privilege identities.
- Credentials are not stored in source code.
- Security controls are automated and reproducible.
- Vulnerability management follows an established process.
- Security events are visible and investigated.
- Backups and recovery are tested.
- A compromised workload cannot easily compromise unrelated resources.
- Security changes can be validated and safely rolled back.

**Key engineering principle:** Security is not a one-time configuration task. It is a continuous engineering process combining prevention, detection, response, and recovery.

**Next module: Module 20 — Linux Troubleshooting & Incident Management** — Diagnose boot failures, service outages, CPU saturation, memory leaks, disk problems, networking failures, application crashes, and production incidents using systematic root cause analysis.
