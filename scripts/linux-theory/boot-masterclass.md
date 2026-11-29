# Linux Administration Masterclass — Module 21: Boot Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Linux Boot Management** is the process of controlling, configuring, monitoring, securing, and troubleshooting how a Linux system starts—from the moment a physical or virtual machine powers on until its services and applications become operational.

For DevOps and Cloud Engineers, boot management is particularly important when:

- An EC2 instance becomes unreachable after a reboot.
- A kernel update prevents Linux from starting.
- A filesystem fails to mount.
- A server enters emergency mode.
- A systemd service prevents an application from becoming available.
- An incorrect `/etc/fstab` entry interrupts startup.
- A new instance fails during cloud-init initialization.

**Goal:** Understand the Linux boot sequence internally, identify exactly where startup fails, recover safely, and design systems that restart reliably.

## Module 21 syllabus

| Section | Topic                         | Practical outcome                       |
| ------- | ----------------------------- | --------------------------------------- |
| 1       | Boot fundamentals             | Understand what booting means           |
| 2       | BIOS vs UEFI                  | Understand firmware initialization      |
| 3       | Bootloaders and GRUB          | Understand kernel selection             |
| 4       | Linux kernel startup          | Understand kernel initialization        |
| 5       | initramfs                     | Understand early root filesystem setup  |
| 6       | systemd and PID 1             | Understand userspace initialization     |
| 7       | systemd targets               | Control operating-system startup modes  |
| 8       | Boot configuration            | Manage boot parameters safely           |
| 9       | Filesystem mounting           | Diagnose `/etc/fstab` failures          |
| 10      | Kernel updates                | Manage versions and recovery            |
| 11      | Boot security                 | Secure startup and boot configuration   |
| 12      | AWS EC2 boot process          | Understand cloud-specific boot behavior |
| 13      | Boot troubleshooting          | Diagnose real-world failures            |
| 14      | Recovery techniques           | Restore unbootable systems              |
| 15      | Monitoring and automation     | Detect and prevent startup failures     |
| 16      | Practical labs and interviews | Develop production-ready skills         |

## 1. What is booting?

Booting is the process of initializing hardware or virtual hardware, loading the operating-system kernel, and starting the services necessary to make a computer usable.

When you start a Linux server, several components cooperate.

### 1.1 Linux boot sequence

1

Power on / virtual instance start

Physical hardware or virtual machine initialization

2

Firmware

BIOS or UEFI locates the boot path

3

Bootloader

GRUB or another supported mechanism selects and loads the kernel

4

Linux kernel

Initializes core kernel functions and hardware support

5

initramfs / initrd

Prepares access to the real root filesystem

6

systemd — PID 1

Starts userspace services and targets

7

Network and application services

SSH, networking, Docker, databases and applications

8

Operational server

System accepts its intended workload

This is the typical conceptual flow for a Linux system using GRUB, an initramfs and systemd. Some platforms use direct kernel boot, unified kernel images, or other bootloaders.

### 1.2 Booting vs rebooting

| Operation     | Meaning                                                  |
| ------------- | -------------------------------------------------------- |
| Boot          | Initialize and start the operating system                |
| Reboot        | Restart the operating system                             |
| Shutdown      | Stop the operating system and power down where supported |
| Power cycle   | Turn power off and back on                               |
| Recovery boot | Start using a recovery configuration or environment      |
| Kernel panic  | Fatal kernel condition preventing normal continuation    |

A successful operating-system boot does not necessarily mean the application is healthy.

For example, Linux may reach `multi-user.target`, but a Django application could still fail because its database is unavailable.

## 2. BIOS vs UEFI

Firmware performs early initialization and selects how the operating system will be started.

### 2.1 BIOS

BIOS is a traditional PC firmware model.

In a conventional BIOS/MBR boot process:

```
Power on
   |
BIOS initialization
   |
Select boot device
   |
Load boot code
   |
Bootloader
   |
Linux kernel
```

### 2.2 UEFI

UEFI is a newer firmware interface that supports boot entries referring to EFI applications, typically stored on an EFI System Partition (ESP).

A typical UEFI Linux boot:

```
Power on
   |
UEFI firmware
   |
UEFI boot entry
   |
EFI bootloader
   |
Linux kernel / initramfs
   |
systemd
```

### 2.3 BIOS vs UEFI comparison

| Feature              | BIOS                                      | UEFI                            |
| -------------------- | ----------------------------------------- | ------------------------------- |
| Boot approach        | Traditional firmware boot path            | EFI executable boot entries     |
| Partition style      | Commonly MBR; other arrangements possible | Commonly GPT                    |
| EFI System Partition | Not used in conventional BIOS boot        | Typically used                  |
| Secure Boot          | Not part of traditional BIOS              | Supported on compatible systems |
| Boot entries         | Firmware-dependent boot order             | UEFI boot variables             |
| Modern Linux systems | Legacy environments                       | Common on modern systems        |

UEFI and GPT commonly appear together, but they are not identical technologies.

### 2.4 Determine your firmware mode

Run:

```
if [[ -d /sys/firmware/efi ]]; then
    echo "UEFI boot"
else
    echo "No UEFI firmware interface detected"
fi
```

If the directory exists, Linux generally booted with UEFI support.

Inspect EFI variables when available:

```
ls /sys/firmware/efi/efivars/
```

### 2.5 Inspect the EFI System Partition

```
lsblk -f
```

```
findmnt /boot/efi
```

The ESP may be mounted at `/boot/efi`, `/efi`, or another location depending on distribution and installation.

### 2.6 `efibootmgr`

On supported UEFI systems:

```
sudo efibootmgr -v
```

This displays firmware boot entries and boot order.

Modifying boot entries can make a server unbootable. Inspect entries first and only change them with a verified recovery plan.

## 3. Bootloaders and GRUB

A bootloader loads the Linux kernel and provides the parameters needed for startup.

**GRUB 2** is a widely used Linux bootloader.

### 3.1 What does GRUB do?

GRUB can:

- Locate boot configurations.
- Present kernel choices.
- Load a selected kernel.
- Load an initramfs image.
- Supply kernel command-line parameters.
- Provide a recovery entry where configured.

### 3.2 Typical GRUB boot process

```
Firmware
   |
GRUB
   |
Select Linux kernel
   |
Load vmlinuz
   |
Load initramfs
   |
Pass kernel parameters
   |
Start Linux kernel
```

### 3.3 Important boot files

| File or directory       | Purpose                                                    |
| ----------------------- | ---------------------------------------------------------- |
| `/boot/`                | Kernel and boot-related files                              |
| `/boot/vmlinuz-*`       | Linux kernel images                                        |
| `/boot/initrd.img-*`    | Common Debian/Ubuntu initramfs names                       |
| `/boot/initramfs-*.img` | Common RHEL-family initramfs names                         |
| `/boot/grub/`           | GRUB data on many systems                                  |
| `/boot/grub/grub.cfg`   | Generated GRUB configuration on many Debian/Ubuntu systems |
| `/etc/default/grub`     | GRUB configuration defaults on relevant distributions      |
| `/etc/grub.d/`          | Scripts used for generating GRUB configuration             |
| `/boot/loader/entries/` | Boot Loader Specification entries on supported systems     |

The exact layout differs by distribution, platform and boot implementation.

### 3.4 Inspect installed kernels

```
ls -lh /boot
```

Show the running kernel:

```
uname -r
```

Example:

```
6.x.x-...-generic
```

The actual version varies.

### 3.5 Inspect the kernel command line

```
cat /proc/cmdline
```

Example:

```
BOOT_IMAGE=/boot/vmlinuz-... root=UUID=... ro quiet
```

Important parameters:

| Parameter       | Purpose                                   |
| --------------- | ----------------------------------------- |
| `root=`         | Specifies the root filesystem             |
| `ro`            | Initially requests a read-only root mount |
| `rw`            | Requests a read-write root mount          |
| `quiet`         | Reduces some boot messages                |
| `loglevel=`     | Controls kernel console logging verbosity |
| `systemd.unit=` | Requests a particular systemd unit/target |
| `console=`      | Selects kernel console devices            |

Do not change kernel command-line parameters on a production server without understanding their interaction with the root filesystem, serial console, bootloader and recovery path.

### 3.6 GRUB configuration changes

On Ubuntu systems using the conventional GRUB configuration workflow, administrators commonly edit:

```
sudo nano /etc/default/grub
```

Then regenerate GRUB configuration:

```
sudo update-grub
```

**Important distribution difference:** RHEL-family systems and Amazon Linux 2023 may use Boot Loader Specification entries, `grubby`, and different GRUB file locations. Do not assume the Ubuntu procedure applies unchanged.

Do not manually edit a generated GRUB file as a routine configuration method.

## 4. Linux kernel initialization

After the bootloader transfers control to the Linux kernel, the kernel initializes core operating-system functionality.

### 4.1 What the kernel initializes

The kernel establishes and manages:

- Memory management.
- Process scheduling.
- CPU architecture support.
- Interrupt handling.
- Device drivers.
- Storage subsystems.
- Networking stacks.
- Filesystem support.
- Security interfaces.
- Initial userspace execution.

### 4.2 Inspect the running kernel

```
uname -a
```

```
uname -r
```

Check kernel logs:

```
sudo journalctl -k -b
```

Or:

```
sudo dmesg
```

### 4.3 Kernel modules

Kernel modules add functionality to a running kernel.

List modules:

```
lsmod
```

Inspect a module:

```
modinfo nvme
```

List module-related configuration:

```
ls /etc/modprobe.d/
```

A kernel failing to recognize the boot disk can prevent the root filesystem from being mounted.

This is one reason initramfs contents and storage-driver availability matter during boot.

## 5. initramfs — Initial RAM filesystem

The **initramfs** is an early userspace filesystem loaded into memory during boot.

It provides tools and drivers needed to prepare the actual root filesystem.

### 5.1 Why initramfs exists

Imagine a Linux installation whose root filesystem is stored on:

```
/dev/nvme0n1p1
```

The kernel must access that storage device before it can start the normal operating system.

But the necessary storage driver, filesystem support, or decryption tools may not yet be available in the early boot environment.

The initramfs can provide those components.

### 5.2 initramfs boot sequence

**Kernel starts**

**Early userspace / initramfs**

Initialize storage, device mapping and filesystem access

**Find and mount actual root filesystem**

**Switch to real root filesystem**

**Start normal userspace init**

Usually systemd as PID 1

### 5.3 Inspect initramfs images

Ubuntu commonly uses:

```
ls /boot/initrd.img-*
```

RHEL-family distributions commonly use:

```
ls /boot/initramfs-*.img
```

### 5.4 Ubuntu initramfs tools

On Ubuntu:

```
lsinitramfs /boot/initrd.img-$(uname -r)
```

To regenerate the current kernel's initramfs when there is a justified need:

```
sudo update-initramfs -u -k "$(uname -r)"
```

This changes a critical boot artifact. Make a backup or snapshot and verify available boot-space and recovery options first.

### 5.5 RHEL-family initramfs tools

On supported systems using dracut:

```
sudo lsinitrd
```

To rebuild the initramfs for the running kernel using the distribution's supported procedures, `dracut` is commonly used.

Do not regenerate images casually. Incorrect driver selection or configuration may prevent the instance from booting.

### 5.6 Common initramfs failures

| Problem                      | Possible effect                   |
| ---------------------------- | --------------------------------- |
| Missing storage driver       | Root disk cannot be discovered    |
| Wrong root UUID              | Root filesystem cannot be found   |
| Broken LVM configuration     | Root logical volume unavailable   |
| Missing decryption support   | Encrypted root cannot be unlocked |
| Corrupted initramfs          | Early userspace fails             |
| Incorrect filesystem support | Root filesystem cannot mount      |

## 6. systemd and PID 1

After the kernel and early userspace prepare the root filesystem, Linux starts its main userspace initialization process.

On modern Ubuntu and Amazon Linux 2023 systems, this is usually `systemd`.

### 6.1 What is PID 1?

Every Linux process has a process identifier (PID).

The init process in the main PID namespace runs as PID 1.

Check:

```
ps -p 1 -o pid,comm,args
```

Example:

```
PID COMMAND  COMMAND
  1 systemd  /sbin/init
```

### 6.2 Responsibilities of systemd

systemd manages:

- Service startup and shutdown.
- Service dependencies.
- Mount units.
- Socket activation.
- Timers.
- Device-related units.
- Targets.
- Process supervision.
- Resource management through cgroups.

### 6.3 Understand service dependencies

Suppose your application requires networking.

A simplified boot sequence might be:

```
systemd
   |
   +-- Local filesystem mounts
   |
   +-- Network configuration
   |
   +-- Nginx
   |
   +-- Application service
   |
   +-- Other background services
```

In reality, systemd frequently starts independent units in parallel.

It does not simply launch all services one after another.

### 6.4 `After`, `Wants`, and `Requires`

These directives have different meanings.

| Directive   | Meaning                                                   |
| ----------- | --------------------------------------------------------- |
| `After=`    | Ordering: start after another unit's start job            |
| `Before=`   | Ordering: start before another unit                       |
| `Wants=`    | Weak dependency on another unit                           |
| `Requires=` | Stronger dependency that affects startup/failure behavior |
| `WantedBy=` | Commonly used to establish enablement relationships       |

**Important:** `After=network.target` does not guarantee that the server has a usable IP address or that external dependencies are reachable.

For applications needing configured network connectivity, a combination of appropriate network-online dependencies and application-level retries may be needed.

### 6.5 Inspect startup dependencies

```
systemctl list-dependencies default.target
```

Reverse dependencies:

```
systemctl list-dependencies --reverse nginx.service
```

Inspect a service unit:

```
systemctl cat nginx.service
```

Inspect failed units:

```
systemctl --failed
```

## 7. systemd targets — Controlling startup modes

A **systemd target** is a unit that groups other units into an operational state.

Targets are conceptually related to traditional SysV runlevels, but are more flexible.

### 7.1 Common targets

| Target              | Purpose                                          |
| ------------------- | ------------------------------------------------ |
| `multi-user.target` | Multi-user, usually non-graphical operating mode |
| `graphical.target`  | Graphical operating mode where configured        |
| `rescue.target`     | Restricted rescue environment                    |
| `emergency.target`  | Minimal emergency environment                    |
| `reboot.target`     | System reboot operation                          |
| `poweroff.target`   | System power-off operation                       |
| `default.target`    | Alias/entry point for the configured default     |

### 7.2 Check the default target

```
systemctl get-default
```

Typical Linux server output:

```
multi-user.target
```

### 7.3 Inspect active targets

```
systemctl list-units --type=target
```

### 7.4 Set the default target

For a server intended to operate without a graphical desktop:

```
sudo systemctl set-default multi-user.target
```

Only change this if it matches the intended server configuration.

Changing the default target affects subsequent boot behavior.

### 7.5 Switch targets without rebooting

```
sudo systemctl isolate multi-user.target
```

**Warning:** `isolate` can stop services not required by the requested target and potentially disrupt remote access or production workloads.

Do not practice it on a production EC2 instance.

### 7.6 Rescue mode vs emergency mode

| Rescue mode                            | Emergency mode                       |
| -------------------------------------- | ------------------------------------ |
| Reduced set of services                | More minimal environment             |
| Often provides a recovery shell        | Provides a minimal recovery shell    |
| May attempt more normal initialization | Avoids much of normal initialization |
| Useful for maintenance and repair      | Useful for severe startup failures   |

The exact environment depends on distribution, systemd configuration, root filesystem state, and authentication/recovery setup.

### 7.7 Kernel parameters for recovery

A bootloader can sometimes be instructed to use:

```
systemd.unit=rescue.target
```

or:

```
systemd.unit=emergency.target
```

These are recovery options, not settings to leave enabled for normal production operation.

## 8. Understanding boot performance

A server may boot successfully but take too long to become operational.

systemd provides tools for investigating boot duration.

### 8.1 Total boot timing

```
systemd-analyze time
```

Illustrative output:

```
Startup finished in 2.1s (kernel) + 15.4s (userspace) = 17.5s
```

Actual output can include firmware, loader, kernel, initrd, and userspace timings, depending on platform and what systemd can measure.

### 8.2 Identify slow-starting units

```
systemd-analyze blame
```

Example:

```
8.5s network-online.target
5.2s docker.service
2.1s cloud-init.service
```

This is illustrative.

**Important:** The `blame` output is not a direct ranking of causes for total boot delay. Services can start in parallel, and time attributed to a unit does not necessarily lie on the critical path.

### 8.3 Critical chain

```
systemd-analyze critical-chain
```

For a particular service:

```
systemd-analyze critical-chain myapp.service
```

This reveals ordering dependencies relevant to the unit's startup timing.

### 8.4 Boot diagnostics

```
journalctl -b -p warning
```

```
systemctl --failed
```

```
journalctl -b -u myapp.service
```

### 8.5 Boot time vs readiness time

Consider:

```
Kernel startup:              3 seconds
systemd default target:     18 seconds
Application ready:          45 seconds
External health check:      50 seconds
```

The system may report successful boot completion before the application is ready to serve traffic.

For cloud operations, **time to application readiness** is often the more important metric.

## 9. Boot-time filesystem mounting and `/etc/fstab`

Incorrect filesystem configuration is one of the most common causes of Linux boot problems.

### 9.1 What is `/etc/fstab`?

The `/etc/fstab` file describes filesystems that should be mounted automatically or otherwise managed through defined mount configuration.

Inspect it:

```
cat /etc/fstab
```

Illustrative entry:

```
UUID=1111-2222  /data  ext4  defaults,nofail  0  2
```

### 9.2 Fields in `/etc/fstab`

| Field             | Meaning                                      |
| ----------------- | -------------------------------------------- |
| Device identifier | UUID, label, or device path                  |
| Mount point       | Where the filesystem becomes accessible      |
| Filesystem type   | ext4, xfs, etc.                              |
| Mount options     | Mount behavior                               |
| Dump field        | Legacy backup utility flag                   |
| Fsck field        | Filesystem-check ordering/pass configuration |

### 9.3 Why use UUIDs?

Device names can change across boots, particularly in cloud environments.

For example, a volume might appear as:

```
/dev/nvme1n1
```

but the device enumeration may differ after changes.

A filesystem UUID is generally more stable.

Inspect UUIDs:

```
sudo blkid
```

```
lsblk -f
```

### 9.4 Common mount options

| Option                      | Purpose                                                              |
| --------------------------- | -------------------------------------------------------------------- |
| `defaults`                  | Standard filesystem mount options                                    |
| `nofail`                    | Avoid treating an unavailable filesystem as a fatal mount dependency |
| `noauto`                    | Do not automatically mount in the normal way                         |
| `ro`                        | Read-only                                                            |
| `rw`                        | Read-write                                                           |
| `nodev`                     | Restrict interpretation of device files                              |
| `nosuid`                    | Restrict SUID/SGID and related privilege semantics                   |
| `noexec`                    | Restrict direct execution from the mount                             |
| `x-systemd.automount`       | Configure a systemd automount unit                                   |
| `x-systemd.device-timeout=` | Configure device wait behavior for applicable generated units        |

### 9.5 Example: Optional EBS data volume

Suppose a test EBS volume has an XFS filesystem with UUID `abcd-example`.

An illustrative `/etc/fstab` line:

```
UUID=abcd-example /data xfs defaults,nofail 0 0
```

Use the real filesystem UUID; the value shown is not a valid discovered UUID.

`nofail` can help the operating system continue booting if the optional data disk is unavailable.

However, it does **not** ensure that applications are safe to start without the data volume.

For example, a database must not begin writing into an empty mount-point directory when its expected data disk is missing.

### 9.6 Validate mount configuration

After changing `/etc/fstab`:

```
sudo findmnt --verify
```

Review the output carefully.

Then, in an appropriate lab or maintenance context:

```
sudo mount -a
```

**Important:** `mount -a` can mount configured filesystems but does not reproduce every behavior of systemd during boot. Validation is not equivalent to a successful reboot test.

For systemd-generated mount units, reload configuration where necessary:

```
sudo systemctl daemon-reload
```

### 9.7 Diagnose failed mounts

```
systemctl --failed
```

```
journalctl -b | grep -Ei 'mount|dependency failed'
```

```
lsblk -f
```

```
findmnt
```

### Common failure

```
Dependency failed for Local File Systems.
```

Possible causes:

- Incorrect filesystem UUID.
- Missing disk.
- Unsupported filesystem.
- Corrupted filesystem.
- Incorrect mount configuration.

Investigate before attempting repairs.

## 10. Kernel updates and boot recovery

Linux servers periodically receive kernel security updates and bug fixes.

Kernel updates can require a reboot before the new kernel becomes active.

### 10.1 Inspect the running kernel

```
uname -r
```

### 10.2 Ubuntu kernel packages

```
dpkg -l 'linux-image*'
```

Check the current boot images:

```
ls -lh /boot/vmlinuz-*
```

### 10.3 Amazon Linux 2023 kernel packages

```
rpm -q kernel
```

```
sudo dnf list installed 'kernel*'
```

A list of installed kernel packages does not necessarily tell you which kernel is running.

### 10.4 Inspect boot entries

On systems supporting `grubby`:

```
sudo grubby --info=ALL
```

Check the default kernel:

```
sudo grubby --default-kernel
```

The available tooling and boot-entry formats depend on the distribution and platform.

### 10.5 Why retain a known-good kernel?

Suppose a new kernel causes a storage driver regression.

If the previous kernel remains available and bootable, you may be able to select it during recovery.

A robust kernel-update procedure therefore includes:

1. Check available storage under `/boot`.
2. Review the update and compatibility requirements.
3. Ensure backups or snapshots exist.
4. Retain a supported recovery option.
5. Apply the update.
6. Reboot through an approved maintenance process.
7. Verify the running kernel.
8. Verify all important services.
9. Record and investigate any regression.

### 10.6 Reboot safely

```
sudo systemctl reboot
```

For production systems, coordinate the reboot with the load balancer, maintenance process, and application availability requirements.

On autoscaled infrastructure, replacing instances with tested images can be safer than manually patching and rebooting them one by one.

### 10.7 Verification after reboot

```
uname -r
```

```
uptime
```

```
systemctl --failed
```

```
journalctl -b -p err
```

```
systemctl status myapp.service
```

Then perform an application health check.

## 11. Secure Boot and boot security

Boot management is also a security concern.

An attacker with sufficient access might attempt to modify boot components or kernel startup parameters.

### 11.1 Secure Boot

UEFI Secure Boot can verify signatures on components in the supported boot chain.

A simplified trusted boot path:

```
UEFI firmware trust configuration
             |
             v
Trusted boot component
             |
             v
Verified subsequent boot components
             |
             v
Linux kernel
             |
             v
Operating system
```

The precise chain depends on the platform, bootloader, signed components, and kernel configuration.

### 11.2 Check Secure Boot

On supported UEFI systems with the relevant utilities:

```
mokutil --sb-state
```

Secure Boot may not be available or enabled on all virtual machines or EC2 instance configurations.

### 11.3 GRUB protection

Depending on the system, GRUB can support access restrictions for boot-menu editing.

However, a bootloader password should not be treated as complete protection against an attacker with direct control of the underlying storage or infrastructure.

### 11.4 Disk encryption

Encrypted root filesystems may require decryption support in initramfs and a secure way to provide unlock material.

Cloud storage encryption, such as EBS encryption, operates differently from Linux filesystem encryption using LUKS.

Both protect data at rest in different ways, but neither eliminates the need for access controls, key management, and backup security.

### 11.5 Boot security recommendations

- Restrict privileged system access.
- Protect boot configuration files.
- Maintain approved kernel and bootloader updates.
- Use supported verified-boot features where appropriate.
- Protect recovery credentials and encryption keys.
- Monitor unexpected boot configuration changes.
- Keep tested recovery images and backups.
- Verify image provenance before deploying replacement instances.

## 12. Boot management in AWS EC2

The EC2 boot process has cloud-specific elements.

Unlike a physical laptop, an EC2 instance boots inside a managed virtualized environment.

### 12.1 Simplified EC2 startup

```
EC2 instance start
        |
        v
AWS virtualization platform
        |
        v
Instance boot mechanism
        |
        v
Linux kernel + initramfs
        |
        v
Root EBS filesystem
        |
        v
systemd
        |
        +--> Networking
        |
        +--> cloud-init (where configured)
        |
        +--> SSH / SSM Agent
        |
        +--> Application services
        |
        v
Application readiness
```

The actual platform boot implementation depends on the AMI, instance family, virtualization mode, and boot mode.

### 12.2 What is an AMI?

An **Amazon Machine Image** defines the machine image used to launch EC2 instances.

It may include:

- Operating system.
- Kernel and boot configuration.
- System packages.
- Application dependencies.
- Security settings.
- Cloud-init configuration.
- Monitoring and management agents.

Creating and maintaining tested images is an important cloud engineering practice.

### 12.3 What is cloud-init?

`cloud-init` is commonly used by cloud Linux images to perform instance initialization.

It can configure users, SSH keys, network-related settings, packages, files, and user-data scripts depending on its configured modules.

### 12.4 Inspect cloud-init

If installed:

```
cloud-init status --long
```

Inspect cloud-init logs:

```
sudo less /var/log/cloud-init.log
```

Inspect user-data execution output where configured:

```
sudo less /var/log/cloud-init-output.log
```

Inspect systemd services:

```
systemctl list-units 'cloud-*'
```

### 12.5 Important cloud-init distinction

A successful Linux boot does not necessarily mean cloud-init succeeded.

For example:

```
Kernel boots successfully
systemd starts successfully
cloud-init user-data fails
Docker is never installed
Application does not deploy
```

The EC2 instance may be running, but the application remains unavailable.

### 12.6 Why user-data scripts fail

Common causes:

- Wrong package manager (`apt` on Amazon Linux instead of `dnf`).
- Missing network connectivity.
- Package repository failure.
- Incorrect script interpreter.
- File permission problems.
- Missing IAM permissions.
- Commands depending on services that are not yet ready.
- Incorrect assumptions about user-data execution frequency.

### 12.7 EC2 status checks

AWS provides instance-level infrastructure status information, including system and instance status checks.

These help identify certain infrastructure or guest reachability problems, but do not prove application readiness.

For example, an EC2 instance can pass infrastructure checks while an application returns HTTP 500.

### 12.8 EC2 boot troubleshooting sources

Useful sources include:

- EC2 instance state and status checks.
- Instance system console output.
- EC2 Serial Console, when supported and configured.
- Cloud-init logs.
- systemd journal records.
- EBS volume attachments and filesystem information.
- Application health checks.

Access to recovery features depends on the instance configuration, operating system, account permissions, and AWS feature requirements.

## 13. Production boot troubleshooting scenarios

### Scenario 1 — EC2 fails after editing `/etc/fstab`

**Symptoms:**

- Instance appears to start but is not reachable.
- Console shows mount failures.
- System may enter emergency mode.

**Likely causes:**

- Incorrect UUID.
- Missing EBS volume.
- Invalid filesystem.
- Required mount dependency failure.

**Diagnostic approach:**

```
lsblk -f
```

```
cat /etc/fstab
```

```
systemctl --failed
```

```
journalctl -xb
```

**Fix:** Correct the invalid mount entry or restore the previous known-good configuration. If the instance does not boot, use an authorized offline recovery method.

**Prevention:** Validate filesystem identifiers, use appropriate optional-volume semantics, and test boot behavior before production deployment.

### Scenario 2 — Kernel panic after a kernel update

**Symptoms:**

```
Kernel panic
Unable to mount root filesystem
```

Possible causes:

- Root filesystem not accessible.
- Missing storage driver.
- Incorrect boot parameter.
- Broken initramfs.
- Kernel regression.

**Diagnostic approach:**

1. Inspect console output.
2. Identify the selected kernel version.
3. Confirm root device and filesystem configuration.
4. Check whether a previous known-good kernel is available.
5. Recover through the supported boot or rescue mechanism.

Avoid blindly rebuilding initramfs or rewriting GRUB on an unverified root filesystem.

### Scenario 3 — Server boots very slowly

Check:

```
systemd-analyze time
```

```
systemd-analyze blame
```

```
systemd-analyze critical-chain
```

Investigate units waiting on networking, mounts, devices, or external dependencies.

**Prevention:** Eliminate unnecessary startup dependencies and implement correct service readiness handling.

### Scenario 4 — Linux boots but SSH is unavailable

Check through another authorized access path:

```
systemctl status ssh
```

Or:

```
systemctl status sshd
```

Inspect listening ports:

```
sudo ss -lntp
```

Investigate:

- SSH daemon state.
- Host firewall.
- Security groups.
- IP configuration.
- Routing.
- SSH authentication policy.
- Disk capacity.

A running operating system is not proof that remote management access works.

### Scenario 5 — Application fails only after reboot

The application starts correctly when manually executed but not automatically after boot.

Check:

```
systemctl is-enabled myapp.service
```

```
systemctl status myapp.service
```

```
journalctl -b -u myapp.service
```

Possible causes:

- Service not enabled.
- Invalid working directory.
- Missing environment variables.
- Filesystem not mounted.
- Network dependency unavailable.
- Application starts before its dependencies are ready.

**Prevention:** Make service configuration explicit and test it across reboot cycles.

### Scenario 6 — A container does not restart after reboot

Inspect Docker:

```
sudo systemctl status docker
```

```
docker ps -a
```

Inspect restart policy:

```
docker inspect \
  --format '{{.HostConfig.RestartPolicy.Name}}' myapp
```

Possible causes:

- Docker daemon did not start.
- Container has no suitable restart policy.
- Required volume is unavailable.
- Application crashes on startup.
- Docker configuration changed.

A restart policy does not guarantee application readiness.

### Scenario 7 — Root filesystem becomes read-only

Symptoms:

```
Read-only file system
```

Investigate:

```
findmnt -no SOURCE,FSTYPE,OPTIONS /
```

```
sudo journalctl -k -b -p warning
```

Potential causes:

- Filesystem errors.
- Storage I/O failures.
- Explicit read-only mount configuration.
- Recovery-mode operation.

Do not force a read-write remount until you understand why the filesystem became read-only.

## 14. Recovery techniques for unbootable Linux systems

A reliable engineer must know how to recover a system **without making the failure worse**.

### 14.1 Recovery method selection

| Failure                       | Possible recovery approach                           |
| ----------------------------- | ---------------------------------------------------- |
| Service fails during startup  | Boot normally and diagnose with journalctl           |
| Broken default systemd target | Boot to an appropriate recovery target               |
| Incorrect kernel version      | Select a known-good kernel if available              |
| Invalid `/etc/fstab`          | Recovery shell or offline root-volume repair         |
| Corrupted initramfs           | Rebuild using a compatible rescue environment        |
| Missing EBS volume            | Restore required attachment or configuration         |
| Damaged root filesystem       | Offline filesystem diagnosis and supported repair    |
| EC2 unreachable               | Serial console, managed session, or offline recovery |

### 14.2 Use a rescue environment

On a conventional Linux VM, a rescue ISO or recovery mode can provide tools to inspect the root filesystem.

First identify filesystems:

```
lsblk -f
```

For an ext4 filesystem on an example volume:

```
sudo mkdir -p /mnt/recovery
sudo mount -o ro,noload /dev/DEVICE /mnt/recovery
```

Replace `/dev/DEVICE` with the actual ext4 filesystem block device.

This read-only, no-journal-replay example is specific to ext4. XFS and other filesystems require appropriate mount options.

Inspect:

```
ls /mnt/recovery
```

Review boot configuration:

```
cat /mnt/recovery/etc/fstab
```

### 14.3 EC2 offline root-volume recovery

A common EBS-backed EC2 recovery approach is:

1

Stop the affected instance

Coordinate recovery and preserve operational evidence

2

Create an EBS snapshot

Protect the original root volume state

3

Detach the root volume

Follow AWS-supported volume handling procedures

4

Attach to a recovery instance

Use a compatible instance in the same Availability Zone

5

Inspect and repair

Identify partitions, filesystems, LVM and boot configuration

6

Detach safely

Unmount filesystems and flush writes

7

Reattach as the root volume

Restore the expected attachment configuration

8

Start and verify

Check console, services, application health and logs

This is a recovery workflow, not an instruction to detach your current production root volume immediately.

**Important AWS considerations:**

- EBS volumes attach to instances in the same Availability Zone.
- An EBS root volume must be handled according to the instance's supported root-volume operations.
- EC2 device names may differ from Linux NVMe names.
- The recovery instance may encounter duplicate filesystem UUIDs or conflicting LVM volume-group names.
- Encrypted EBS volumes require appropriate KMS and IAM access.
- Boot mode, CPU architecture, and AMI compatibility matter.

Always verify the identity of the attached recovery device before modifying it.

### 14.4 Filesystem repair cautions

For ext4 filesystems, an offline check can use tools such as:

```
sudo e2fsck -fn /dev/DEVICE
```

This is a non-writing diagnostic invocation, but interpretations of results on a mounted or actively changing filesystem are unreliable. Perform diagnostics against an appropriate unmounted filesystem.

For XFS filesystems, use filesystem-specific tooling such as `xfs_repair` in the supported offline recovery workflow.

Do not run repair tools against mounted production filesystems or use destructive repair options without understanding the consequences.

### 14.5 Verify recovery

After restoring boot:

```
uname -r
```

```
systemctl --failed
```

```
journalctl -b -p err
```

```
findmnt /
```

```
df -h
```

Then verify required infrastructure and application services.

**Recovery is complete only when the expected workload is functional, not merely when the SSH prompt returns.**

## 15. Monitoring boot health and preventing failures

Production boot management should be proactive.

### 15.1 Important indicators

| Indicator                   | Why it matters                               |
| --------------------------- | -------------------------------------------- |
| Boot duration               | Detect startup regressions                   |
| Failed systemd units        | Identify incomplete initialization           |
| Kernel errors               | Detect driver and storage problems           |
| Filesystem mount failures   | Identify unavailable dependencies            |
| cloud-init status           | Confirm provisioning completion              |
| Instance status checks      | Detect certain infrastructure/guest failures |
| Application readiness       | Confirm useful service availability          |
| Reboot count and timestamps | Investigate unexpected restarts              |

### 15.2 Read-only boot health inspection script

Create:

```
nano ~/boot-health.sh
```

Content:

```
#!/usr/bin/env bash
set -Eeuo pipefail

echo "===== BOOT HEALTH REPORT ====="

echo
echo "[1] Running kernel"
uname -r

echo
echo "[2] Boot time"
uptime -s

echo
echo "[3] Default target"
systemctl get-default

echo
echo "[4] Boot duration"
systemd-analyze time

echo
echo "[5] Failed units"
systemctl --failed --no-pager

echo
echo "[6] Root filesystem"
findmnt /

echo
echo "[7] Root filesystem space"
df -h /

echo
echo "[8] Current boot errors"
journalctl -b -p err -n 30 --no-pager

echo
echo "Boot health report complete"
```

Run:

```
chmod +x ~/boot-health.sh
./boot-health.sh
```

Some journal entries may require elevated permissions.

This script provides diagnostic evidence; it does not guarantee complete boot or application health.

### 15.3 Automating boot verification

For production EC2 instances:

- Use CloudWatch alarms for infrastructure status.
- Use an external application health check.
- Collect systemd and cloud-init logs.
- Track unexpected reboot events.
- Validate required mounts and service readiness.
- Test AMI updates before fleet deployment.
- Use autoscaling or orchestration where appropriate.

### 15.4 Immutable infrastructure approach

Instead of manually repairing every EC2 instance after changes, many cloud platforms use:

```
Source-controlled configuration
           |
           v
Build a new machine image
           |
           v
Automated boot tests
           |
           v
Deploy replacement instances
           |
           v
Health verification
           |
           v
Remove old instances
```

This can provide more consistent recovery and reduce configuration drift.

For stateful workloads, data durability and application recovery must be designed separately from instance replacement.

## 16. Hands-on boot management labs

Practice bootloader, initramfs, recovery-target, and root-filesystem changes only on disposable virtual machines. Keep snapshots and working console access available.

### Lab 1 — Understand the boot sequence

- Identify the current firmware mode
- Inspect the running kernel
- Locate kernel and initramfs files
- Inspect the kernel command line
- Explain the complete startup sequence

### Lab 2 — Bootloader fundamentals

- Inspect GRUB availability
- Locate bootloader configuration
- Identify installed kernel versions
- Inspect available boot entries
- Document the platform's recovery boot mechanism

### Lab 3 — Kernel and initramfs

- Inspect kernel logs
- List loaded kernel modules
- Identify the current initramfs image
- Inspect its contents using supported tools
- Explain how the root filesystem is mounted

### Lab 4 — systemd startup

- Identify PID 1
- Inspect the default target
- List active targets
- Inspect service dependencies
- Identify failed units

### Lab 5 — Boot performance

- Measure total boot time
- Run systemd-analyze blame
- Inspect critical-chain output
- Investigate a slow-starting service
- Document startup optimization opportunities

### Lab 6 — Filesystem boot configuration

- Inspect /etc/fstab
- Identify filesystem UUIDs
- Create a disposable additional volume
- Validate a safe mount configuration
- Test mount behavior and rollback

### Lab 7 — Kernel update readiness

- List installed kernels
- Compare installed and running versions
- Inspect boot configuration tooling
- Create a rollback plan
- Verify post-reboot health checks

### Lab 8 — Cloud boot management

- Inspect EC2 boot mode and AMI configuration
- Review cloud-init status
- Inspect cloud-init logs
- Identify service startup dependencies
- Document application readiness checks

### Lab 9 — Boot troubleshooting

- Investigate a simulated failed mount
- Identify an intentionally failed test service
- Analyze kernel warning logs
- Diagnose startup delay
- Write a root cause analysis

### Lab 10 — Recovery and capstone

- Create a disposable VM snapshot
- Document recovery access
- Simulate a safe boot configuration failure
- Recover using an authorized rescue method
- Verify full operating-system and application health

## 17. Boot management interview questions

Use these questions to review the preceding chapters.

1. What is the Linux boot process?

2. What is the difference between BIOS and UEFI?

3. What is GRUB?

4. What is initramfs?

5. Why does Linux need initramfs?

6. What is PID 1?

7. What is systemd?

8. What is a systemd target?

9. What is multi-user.target?

10. What is the difference between rescue.target and emergency.target?

11. How do you identify the running kernel?

12. How do you inspect kernel boot parameters?

13. What does systemd-analyze blame show?

14. What does systemd-analyze critical-chain show?

15. What is /etc/fstab?

16. Why use UUIDs in /etc/fstab?

17. What is the purpose of nofail?

18. How can a bad fstab entry prevent boot?

19. What is Secure Boot?

20. How would you recover EC2 after a broken root filesystem configuration?

21. What is cloud-init?

22. Why can EC2 be running while the application is unavailable?

23. How do you troubleshoot a kernel panic after an update?

24. What is immutable infrastructure?

## 18. Essential boot management commands

| Command                          | Purpose                                                     |
| -------------------------------- | ----------------------------------------------------------- |
| `uname -r`                       | Show running kernel                                         |
| `cat /proc/cmdline`              | Inspect kernel parameters                                   |
| `lsblk -f`                       | Inspect devices and filesystems                             |
| `blkid`                          | Inspect filesystem UUIDs                                    |
| `findmnt`                        | Inspect mounts                                              |
| `findmnt --verify`               | Validate fstab-related configuration                        |
| `systemctl get-default`          | Show default boot target                                    |
| `systemctl set-default`          | Set default target                                          |
| `systemctl list-dependencies`    | Inspect unit dependencies                                   |
| `systemctl --failed`             | Show failed units                                           |
| `systemd-analyze time`           | Measure boot time                                           |
| `systemd-analyze blame`          | Show unit startup timings                                   |
| `systemd-analyze critical-chain` | Inspect boot critical chain                                 |
| `journalctl -b`                  | Current boot logs                                           |
| `journalctl -b -1`               | Previous retained boot logs                                 |
| `journalctl -k -b`               | Current boot kernel logs                                    |
| `dmesg`                          | Read kernel ring buffer                                     |
| `lsmod`                          | List loaded kernel modules                                  |
| `modinfo`                        | Inspect kernel module information                           |
| `update-grub`                    | Regenerate GRUB configuration on applicable Ubuntu systems  |
| `update-initramfs`               | Manage initramfs images on applicable Debian/Ubuntu systems |
| `lsinitramfs`                    | Inspect initramfs contents                                  |
| `dracut`                         | Generate initramfs on supported systems                     |
| `grubby`                         | Inspect/manage supported kernel boot entries                |
| `efibootmgr`                     | Inspect or manage UEFI boot entries                         |
| `mokutil --sb-state`             | Inspect Secure Boot state where supported                   |
| `cloud-init status --long`       | Inspect cloud initialization status                         |

## 19. Final capstone — Recover an EC2 instance after a boot failure

### Project goal

Build a controlled recovery environment that allows you to diagnose and repair a Linux instance that does not boot normally.

### Architecture

**EC2 instance with boot failure**

Kernel, mount or configuration issue

**Protect original root EBS volume**

Snapshot and evidence preservation

**Compatible recovery instance**

Inspect volume, filesystem and boot configuration

**Validated correction**

Repair only the confirmed issue

**Restore and boot**

Verify kernel, services, mounts and application health

### Project requirements

1. Launch a disposable Ubuntu or Amazon Linux 2023 EC2 instance.
2. Document its boot mode, kernel, root filesystem, and default target.
3. Record a healthy baseline using `systemd-analyze` and `journalctl`.
4. Create an EBS snapshot before any potentially disruptive changes.
5. Simulate a safely recoverable boot problem in the lab.
6. Diagnose the failure using available console and journal evidence.
7. Recover the configuration through a supported method.
8. Verify that all expected filesystems mount correctly.
9. Verify SSH or Systems Manager access.
10. Confirm the application reaches a healthy state.
11. Record the root cause, corrective action, and preventive controls.

### Production readiness criteria

At the end of Module 21, you should be able to explain the complete Linux boot sequence, investigate systemd startup failures, understand initramfs and GRUB, safely validate filesystem mounting, diagnose EC2 boot problems, and create a recovery plan that protects existing data.

**Key engineering principle:** A server is not recovered merely because it powers on. Recovery means the operating system, storage, networking, dependencies, and application are restored to a verified operational state.

**Next module: Module 22 — Linux Performance Troubleshooting & Incident Response** — diagnosing high CPU, memory pressure, disk latency, network failures, service crashes, and complex production incidents using structured root cause analysis.
