const e={"m15/p1/s1":{markdown:`### Linux Boot Architecture: BIOS to Systemd

#### Key Topics Covered:
- **Phase 1: Firmware (UEFI / BIOS)**: Power-On Self Test (POST), loads boot sector
- **Phase 2: Bootloader (GRUB2)**: Reads \`/boot/grub/grub.cfg\`, presents kernel menu, passes parameters
- **Phase 3: Kernel Execution**: Uncompresses kernel, probes hardware, mounts root read-only
- **Phase 4: Initramfs**: Loads essential disk and RAID drivers, pivots root to actual drive
- **Phase 5: Systemd (PID 1)**: Bootstraps default target (\`multi-user.target\`) and starts daemons

\`\`\`bash
# Analyze boot timeline breakdown
systemd-analyze
systemd-analyze blame | head -n 10
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-linux-boot-architecture-bios-to-systemd">Linux Boot Architecture: BIOS to Systemd</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li><strong>Phase 1: Firmware (UEFI / BIOS)</strong>: Power-On Self Test (POST), loads boot sector</li>
<li><strong>Phase 2: Bootloader (GRUB2)</strong>: Reads <code>/boot/grub/grub.cfg</code>, presents kernel menu, passes parameters</li>
<li><strong>Phase 3: Kernel Execution</strong>: Uncompresses kernel, probes hardware, mounts root read-only</li>
<li><strong>Phase 4: Initramfs</strong>: Loads essential disk and RAID drivers, pivots root to actual drive</li>
<li><strong>Phase 5: Systemd (PID 1)</strong>: Bootstraps default target (<code>multi-user.target</code>) and starts daemons</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Analyze boot timeline breakdown
systemd-analyze
systemd-analyze blame | head -n 10
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-linux-boot-architecture-bios-to-systemd",label:"Linux Boot Architecture: BIOS to Systemd",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m15/p2/s1":{markdown:`### Loadable Kernel Modules: lsmod, modprobe, modinfo

#### Key Topics Covered:
- Why dynamic kernel modules (LKMs) exist
- Listing active modules in memory: \`lsmod\`
- Inspecting module details and parameters: \`modinfo <module_name>\`
- Loading modules with dependency resolution: \`sudo modprobe <module_name>\`
- Unloading modules: \`sudo modprobe -r <module_name>\`
- Blacklisting modules in \`/etc/modprobe.d/*.conf\`

\`\`\`bash
# List modules
lsmod | grep -i overlay

# Inspect module info
modinfo overlay

# Load module
sudo modprobe overlay
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-loadable-kernel-modules-lsmod-modprobe-modinfo">Loadable Kernel Modules: lsmod, modprobe, modinfo</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Why dynamic kernel modules (LKMs) exist</li>
<li>Listing active modules in memory: <code>lsmod</code></li>
<li>Inspecting module details and parameters: <code>modinfo &lt;module_name&gt;</code></li>
<li>Loading modules with dependency resolution: <code>sudo modprobe &lt;module_name&gt;</code></li>
<li>Unloading modules: <code>sudo modprobe -r &lt;module_name&gt;</code></li>
<li>Blacklisting modules in <code>/etc/modprobe.d/*.conf</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># List modules
lsmod | grep -i overlay

# Inspect module info
modinfo overlay

# Load module
sudo modprobe overlay
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-loadable-kernel-modules-lsmod-modprobe-modinfo",label:"Loadable Kernel Modules: lsmod, modprobe, modinfo",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m15/p3/s1":{markdown:"### GRUB2 Bootloader Configuration\n\n#### Key Topics Covered:\n- Primary configuration file: `/etc/default/grub`\n- Appending kernel boot arguments to `GRUB_CMDLINE_LINUX_DEFAULT`\n- Setting default kernel or boot timeout (`GRUB_TIMEOUT=5`)\n- Regenerating binary grub configuration: `sudo update-grub` (Ubuntu/Debian) or `sudo grub2-mkconfig -o /boot/grub2/grub.cfg` (RHEL)\n\n```bash\n# After editing /etc/default/grub, regenerate configuration\nsudo update-grub\n```\n\n#### Lesson Notes & Custom Content:\n*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*",html:`<h3 id="theory-grub2-bootloader-configuration">GRUB2 Bootloader Configuration</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Primary configuration file: <code>/etc/default/grub</code></li>
<li>Appending kernel boot arguments to <code>GRUB_CMDLINE_LINUX_DEFAULT</code></li>
<li>Setting default kernel or boot timeout (<code>GRUB_TIMEOUT=5</code>)</li>
<li>Regenerating binary grub configuration: <code>sudo update-grub</code> (Ubuntu/Debian) or <code>sudo grub2-mkconfig -o /boot/grub2/grub.cfg</code> (RHEL)</li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># After editing /etc/default/grub, regenerate configuration
sudo update-grub
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-grub2-bootloader-configuration",label:"GRUB2 Bootloader Configuration",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]},"m15/p4/s1":{markdown:`### Initramfs: Initial RAM Filesystem

#### Key Topics Covered:
- Why initramfs is needed: chicken-and-egg problem of mounting root storage without root storage drivers
- Inspecting files inside initramfs image: \`lsinitramfs /boot/initrd.img-$(uname -r)\`
- Rebuilding initramfs after new storage/network drivers: \`sudo update-initramfs -u\`

\`\`\`bash
# Update initramfs for current kernel
sudo update-initramfs -u -k $(uname -r)
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`,html:`<h3 id="theory-initramfs-initial-ram-filesystem">Initramfs: Initial RAM Filesystem</h3><h4 id="theory-key-topics-covered">Key Topics Covered:</h4><ul>
<li>Why initramfs is needed: chicken-and-egg problem of mounting root storage without root storage drivers</li>
<li>Inspecting files inside initramfs image: <code>lsinitramfs /boot/initrd.img-$(uname -r)</code></li>
<li>Rebuilding initramfs after new storage/network drivers: <code>sudo update-initramfs -u</code></li>
</ul>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code># Update initramfs for current kernel
sudo update-initramfs -u -k $(uname -r)
</code></pre></figure>
<h4 id="theory-lesson-notes-custom-content">Lesson Notes &amp; Custom Content:</h4><p><em>(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)</em></p>
`,headings:[{id:"theory-initramfs-initial-ram-filesystem",label:"Initramfs: Initial RAM Filesystem",depth:3},{id:"theory-key-topics-covered",label:"Key Topics Covered:",depth:4},{id:"theory-lesson-notes-custom-content",label:"Lesson Notes & Custom Content:",depth:4}]}},o=[{id:"l_15_1",routes:["m15/p1/s1"],characters:774},{id:"l_15_2",routes:["m15/p2/s1"],characters:675},{id:"l_15_3",routes:["m15/p3/s1"],characters:592},{id:"l_15_4",routes:["m15/p4/s1"],characters:563}],t={pages:e,sources:o};export{t as default,e as pages,o as sources};
