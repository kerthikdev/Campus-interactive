const e={"m11/p1/s1":{markdown:"### OpenSSH Server Hardening (/etc/ssh/sshd_config)\n\n#### Key Topics Covered:\n- `PermitRootLogin no`: prevent direct root login\n- `PasswordAuthentication no`: mandate cryptographic keys\n- `Port 2222`: mitigate opportunistic port scanners\n- `AllowGroups devops-admins`: enforce group authorization\n- Validating config syntax: `sudo sshd -t`\n\n```bash\n# Test sshd syntax before restarting\nsudo sshd -t && sudo systemctl reload sshd\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-openssh-server-hardening-etc-ssh-sshdconfig">OpenSSH Server Hardening (/etc/ssh/sshd_config)</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li><code>PermitRootLogin no</code>: prevent direct root login</li>
<li><code>PasswordAuthentication no</code>: mandate cryptographic keys</li>
<li><code>Port 2222</code>: mitigate opportunistic port scanners</li>
<li><code>AllowGroups devops-admins</code>: enforce group authorization</li>
<li>Validating config syntax: <code>sudo sshd -t</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Test sshd syntax before restarting
sudo sshd -t &amp;&amp; sudo systemctl reload sshd
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-openssh-server-hardening-etc-ssh-sshdconfig",label:"OpenSSH Server Hardening (/etc/ssh/sshdconfig)",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m11/p2/s1":{markdown:'### SSH Keys & Key-Based Authentication\n\n#### Key Topics Covered:\n- Asymmetric key generation: modern `ssh-keygen -t ed25519 -C "admin@company.dev"`\n- Distributing public keys: `ssh-copy-id -i ~/.ssh/id_ed25519.pub user@host`\n- Strict permission requirements:\n  - `~/.ssh`: `700` (`rwx------`)\n  - `~/.ssh/authorized_keys`: `600` (`rw-------`)\n  - Private key: `600` (`rw-------`)\n\n```bash\n# Generate keypair\nssh-keygen -t ed25519 -C "admin@company.dev"\n\n# Install public key onto remote server\nssh-copy-id -i ~/.ssh/id_ed25519.pub deployer@192.168.1.100\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*',html:`<h3 id="theory-ssh-keys-key-based-authentication">SSH Keys &amp; Key-Based Authentication</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Asymmetric key generation: modern <code>ssh-keygen -t ed25519 -C &quot;admin@company.dev&quot;</code></li>
<li>Distributing public keys: <code>ssh-copy-id -i ~/.ssh/id_ed25519.pub user@host</code></li>
<li>Strict permission requirements:<ul>
<li><code>~/.ssh</code>: <code>700</code> (<code>rwx------</code>)</li>
<li><code>~/.ssh/authorized_keys</code>: <code>600</code> (<code>rw-------</code>)</li>
<li>Private key: <code>600</code> (<code>rw-------</code>)</li>
</ul>
</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Generate keypair
ssh-keygen -t ed25519 -C &quot;admin@company.dev&quot;

# Install public key onto remote server
ssh-copy-id -i ~/.ssh/id_ed25519.pub deployer@192.168.1.100
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-ssh-keys-key-based-authentication",label:"SSH Keys & Key-Based Authentication",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m11/p3/s1":{markdown:`### Firewall Security Rules & Ingress Lockdown

#### Key Topics Covered:
- Principle of least exposure: close all non-essential ingress ports
- Restricting management ports (SSH) to bastion hosts or VPN IP blocks
- Rate limiting connections: \`ufw limit 22/tcp\`
- Dropping malicious IP addresses and subnets

\`\`\`bash
# Restrict SSH access to company VPN IP only
sudo ufw allow from 10.8.0.0/24 to any port 22 proto tcp

# Block known abusive IP
sudo ufw deny from 203.0.113.50
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-firewall-security-rules-ingress-lockdown">Firewall Security Rules &amp; Ingress Lockdown</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Principle of least exposure: close all non-essential ingress ports</li>
<li>Restricting management ports (SSH) to bastion hosts or VPN IP blocks</li>
<li>Rate limiting connections: <code>ufw limit 22/tcp</code></li>
<li>Dropping malicious IP addresses and subnets</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Restrict SSH access to company VPN IP only
sudo ufw allow from 10.8.0.0/24 to any port 22 proto tcp

# Block known abusive IP
sudo ufw deny from 203.0.113.50
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-firewall-security-rules-ingress-lockdown",label:"Firewall Security Rules & Ingress Lockdown",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m11/p4/s1":{markdown:"### Mandatory Access Control: SELinux & AppArmor\n\n#### Key Topics Covered:\n- Discretionary Access Control (DAC) vs Mandatory Access Control (MAC)\n- SELinux (RHEL/CentOS):\n  - Modes: Enforcing, Permissive, Disabled (`getenforce`, `setenforce`)\n  - Contexts: user:role:type:level (`ls -Z`, `ps -Z`)\n  - Restoring default contexts: `restorecon -Rv /var/www/html`\n- AppArmor (Ubuntu/Debian):\n  - Profiles in `/etc/apparmor.d/`\n  - Modes: Enforce, Complain\n  - Inspecting status: `sudo aa-status`\n\n```bash\n# Check AppArmor profile enforcement\nsudo aa-status\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-mandatory-access-control-selinux-apparmor">Mandatory Access Control: SELinux &amp; AppArmor</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Discretionary Access Control (DAC) vs Mandatory Access Control (MAC)</li>
<li>SELinux (RHEL/CentOS):<ul>
<li>Modes: Enforcing, Permissive, Disabled (<code>getenforce</code>, <code>setenforce</code>)</li>
<li>Contexts: user:role:type:level (<code>ls -Z</code>, <code>ps -Z</code>)</li>
<li>Restoring default contexts: <code>restorecon -Rv /var/www/html</code></li>
</ul>
</li>
<li>AppArmor (Ubuntu/Debian):<ul>
<li>Profiles in <code>/etc/apparmor.d/</code></li>
<li>Modes: Enforce, Complain</li>
<li>Inspecting status: <code>sudo aa-status</code></li>
</ul>
</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Check AppArmor profile enforcement
sudo aa-status
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-mandatory-access-control-selinux-apparmor",label:"Mandatory Access Control: SELinux & AppArmor",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m11/p5/s1":{markdown:"### Fail2ban Intrusion Prevention\n\n#### Key Topics Covered:\n- Log analysis and regex filtering for failed authentication events\n- Jails configuration: `/etc/fail2ban/jail.local`\n- Tuning parameters: `bantime = 1h`, `findtime = 10m`, `maxretry = 5`\n- Monitoring active bans: `fail2ban-client status sshd`\n- Manually unbanning false-positive IPs: `fail2ban-client set sshd unbanip <IP>`\n\n```bash\n# Check Fail2ban jail status\nsudo fail2ban-client status sshd\n\n# Unban IP\nsudo fail2ban-client set sshd unbanip 192.168.1.50\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-fail2ban-intrusion-prevention">Fail2ban Intrusion Prevention</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Log analysis and regex filtering for failed authentication events</li>
<li>Jails configuration: <code>/etc/fail2ban/jail.local</code></li>
<li>Tuning parameters: <code>bantime = 1h</code>, <code>findtime = 10m</code>, <code>maxretry = 5</code></li>
<li>Monitoring active bans: <code>fail2ban-client status sshd</code></li>
<li>Manually unbanning false-positive IPs: <code>fail2ban-client set sshd unbanip &lt;IP&gt;</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Check Fail2ban jail status
sudo fail2ban-client status sshd

# Unban IP
sudo fail2ban-client set sshd unbanip 192.168.1.50
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-fail2ban-intrusion-prevention",label:"Fail2ban Intrusion Prevention",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]}},n=[{id:"l_11_1",routes:["m11/p1/s1"],characters:565},{id:"l_11_2",routes:["m11/p2/s1"],characters:691},{id:"l_11_3",routes:["m11/p3/s1"],characters:612},{id:"l_11_4",routes:["m11/p4/s1"],characters:689},{id:"l_11_5",routes:["m11/p5/s1"],characters:655}],o={pages:e,sources:n};export{o as default,e as pages,n as sources};
