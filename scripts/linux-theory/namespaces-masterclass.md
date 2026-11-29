# Linux Administration Masterclass — Module 29: Linux Namespaces

Beginner → Intermediate → Advanced → Production DevOps / Cloud / Kubernetes / SRE

**Linux namespaces are kernel features that isolate what a process can see and interact with.** They make it possible for different groups of processes to have separate views of process IDs, network interfaces, mount points, hostnames, user identities, interprocess communication, cgroup hierarchies, and certain clocks—all while sharing one Linux kernel.

Namespaces are among the most important technologies behind **Docker, containerd, Podman, LXC, and Kubernetes**.

Understanding them transforms the way you think about containers. Instead of treating a container as a small virtual machine, you begin to understand the Linux kernel mechanisms that make containers possible.

## What you will achieve

By completing this module, you should be able to:

- Explain exactly what Linux namespaces isolate and what they do not.
- Identify and understand all eight major Linux namespace types.
- Understand how the kernel creates and tracks namespaces.
- Create isolated environments manually using `unshare`.
- Inspect and enter existing namespaces using `lsns` and `nsenter`.
- Build a network namespace lab with virtual Ethernet interfaces.
- Explain how PID, mount, and user namespaces interact.
- Understand how Docker and Kubernetes compose namespaces into container isolation.
- Diagnose networking, process visibility, permission, and mount problems in containers.
- Evaluate namespace security limitations and production trade-offs.
- Build a small container-like environment without Docker.

## Module syllabus

| Section | Topic                                  | Level                 |
| ------- | -------------------------------------- | --------------------- |
| 1       | Namespaces fundamentals                | Beginner              |
| 2       | Namespaces vs VMs vs cgroups           | Beginner              |
| 3       | All eight namespace types              | Beginner              |
| 4       | Namespace kernel architecture          | Intermediate          |
| 5       | Namespace management commands          | Intermediate          |
| 6       | UTS namespace                          | Hands-on              |
| 7       | PID namespace                          | Hands-on              |
| 8       | Mount namespace                        | Hands-on              |
| 9       | Network namespace                      | Hands-on              |
| 10      | User namespace                         | Intermediate/Advanced |
| 11      | IPC namespace                          | Intermediate          |
| 12      | Cgroup namespace                       | Advanced              |
| 13      | Time namespace                         | Advanced              |
| 14      | Building a container-like environment  | Project               |
| 15      | Docker namespace internals             | Production            |
| 16      | Kubernetes Pod namespaces              | Production            |
| 17      | Security and isolation                 | Advanced              |
| 18      | Troubleshooting namespaces             | Production            |
| 19      | Performance and observability          | Advanced              |
| 20      | Practical labs and interview questions | Assessment            |
| 21      | Final DevOps capstone                  | Production project    |

## 1. What are Linux namespaces?

Imagine a Linux server running three applications:

```
Linux Host
|
+-- Application A
+-- Application B
+-- Application C
```

Without separate namespace arrangements, these processes can share the same system-level views of several resources, subject to normal Linux permissions.

For example, they may observe:

- The same system hostname.
- The same host network interfaces.
- The same global process ID hierarchy.
- The same mount table.
- The same IPC objects.

Linux namespaces let us change those views.

```
                  LINUX HOST
                     |
              Shared Linux Kernel
                     |
       +-------------+-------------+
       |             |             |
   Namespace A   Namespace B   Namespace C
       |             |             |
   Process A     Process B     Process C
       |             |             |
   Hostname: a   Hostname: b   Hostname: c
   PID view A    PID view B    PID view C
   Network A     Network B     Network C
```

The processes are still executing on the **same Linux kernel**, but their views of selected resources differ.

### 1.1 A real-world example

Suppose two Docker containers run on one EC2 instance.

**Container A**

```
hostname: api
PID:      1
IP:       172.17.0.2
process:  python
```

Values are illustrative.

**Container B**

```
hostname: worker
PID:      1
IP:       172.17.0.3
process:  python
```

Values are illustrative.

How can both containers have a process called PID 1?

**Because they can belong to different PID namespaces.**

How can each container have its own IP address?

**Because they can use separate network namespaces connected through virtual networking.**

How can both processes run on the same kernel?

**Because namespaces isolate resource views, not the kernel itself.**

### 1.2 Important definition

A Linux namespace wraps a particular collection of kernel-managed resources so processes in different namespaces can have distinct instances or views of those resources.

Different namespace types isolate different resources. They do not all provide the same kind of separation. 

[image](https://www.google.com/s2/favicons?domain=https://www.man7.org\&sz=32)

Linux manual page



### 1.3 What namespaces do not do

Namespaces do **not** automatically:

- Allocate a fixed amount of RAM.
- Set CPU quotas.
- Create a separate Linux kernel.
- Encrypt data.
- Prevent all possible container escape vulnerabilities.
- Guarantee strong isolation for every device and kernel interface.
- Create an entire container by themselves.

They are one component of container isolation.

This distinction is essential in interviews and production debugging.

## 2. Namespaces vs cgroups vs virtual machines

Three concepts are frequently confused.

### 2.1 Namespaces: What can the process see?

Namespaces isolate or virtualize selected resources.

Example:

```
Container A can see:
  PID 1 -> its application

Container B can see:
  PID 1 -> its application
```

### 2.2 Cgroups: How many resources can processes use?

Control groups manage resource accounting and limits.

Example:

```
Container A:
  Memory limit = 512 MiB
  CPU quota    = 1 CPU

Container B:
  Memory limit = 1 GiB
  CPU quota    = 2 CPUs
```

Cgroups restrict resource consumption; namespaces isolate resource views. These are complementary kernel features.

### 2.3 Virtual machines: Separate guest kernels

A conventional virtual machine includes a guest operating system and its own kernel.

```
Physical / virtual host
        |
      Hypervisor
        |
   +----+----+
   |         |
   VM A      VM B
   |         |
Kernel A   Kernel B
```

Conventional Linux containers instead share the host Linux kernel.

### 2.4 Technical comparison

| Feature            | Namespace-based container                | Virtual machine                        |
| ------------------ | ---------------------------------------- | -------------------------------------- |
| Linux kernel       | Shared host kernel                       | Separate guest kernel                  |
| Isolation basis    | Kernel isolation and security facilities | Virtualized hardware and hypervisor    |
| PID visibility     | Can be namespaced                        | Separate guest OS                      |
| Network interfaces | Can be namespaced                        | Virtual NICs managed by guest          |
| Memory limits      | Usually enforced with cgroups            | Guest memory allocation                |
| Startup            | Often relatively fast                    | Often requires guest boot              |
| OS flexibility     | Generally compatible with host kernel    | Can run a separate compatible guest OS |
| Security boundary  | Shared kernel attack surface             | Hypervisor/guest isolation boundary    |

Some container runtimes use lightweight VMs to strengthen isolation, so the implementation architecture matters.

### 2.5 How a container is assembled

```
Linux Namespaces
       +
Control Groups
       +
Filesystem image / root filesystem
       +
Capabilities and permissions
       +
Seccomp / LSM policies
       +
Container runtime
       |
       v
Container execution environment
```

**Memorize the distinction:** Namespaces provide *isolation of views*. Cgroups provide *resource controls*. Filesystems provide the *root directory contents*. Security policies restrict *permitted operations*.

## 3. The eight Linux namespace types

Linux supports eight principal namespace types. 

[image](https://www.google.com/s2/favicons?domain=https://www.man7.org\&sz=32)

Linux manual page



| Namespace | Kernel flag       | What it isolates                        | Relevant tool      |
| --------- | ----------------- | --------------------------------------- | ------------------ |
| Mount     | `CLONE_NEWNS`     | Mount-point view                        | `unshare --mount`  |
| UTS       | `CLONE_NEWUTS`    | Hostname and NIS domain name            | `unshare --uts`    |
| IPC       | `CLONE_NEWIPC`    | System V IPC and POSIX message queues   | `unshare --ipc`    |
| PID       | `CLONE_NEWPID`    | Process ID numbering and visibility     | `unshare --pid`    |
| Network   | `CLONE_NEWNET`    | Network stack resources                 | `ip netns`         |
| User      | `CLONE_NEWUSER`   | User/group ID mappings and capabilities | `unshare --user`   |
| Cgroup    | `CLONE_NEWCGROUP` | Cgroup hierarchy root view              | `unshare --cgroup` |
| Time      | `CLONE_NEWTIME`   | Selected monotonic and boot clocks      | `unshare --time`   |

Each type solves a different isolation problem.

### Interactive concept explorer

Choose a namespace below to see what it isolates, what remains shared, and how to inspect its handle.

## 4. How namespaces work internally in the Linux kernel

This is where the topic becomes important for advanced DevOps and systems engineering.

### 4.1 Processes belong to namespaces

A Linux process has namespace memberships.

The kernel tracks these through internal process structures and namespace references.

Two processes can belong to the same namespace of one type but different namespaces of another type.

For example:

```
Process A and Process B
        |
        +-- Same network namespace
        |
        +-- Different PID namespaces
        |
        +-- Different mount namespaces
```

Namespaces are not necessarily a single all-or-nothing bundle.

### 4.2 Namespace identifiers

Linux exposes namespace references through:

```
/proc/<PID>/ns/
```

Inspect your current shell:

```
ls -l /proc/self/ns/
```

Representative output:

```
cgroup -> cgroup:[4026531835]
ipc    -> ipc:[4026531839]
mnt    -> mnt:[4026531841]
net    -> net:[4026531840]
pid    -> pid:[4026531836]
time   -> time:[4026531834]
user   -> user:[4026531837]
uts    -> uts:[4026531838]
```

The inode numbers are illustrative.

### 4.3 What does `net:[4026531840]` mean?

It identifies a particular namespace object.

If two processes have the same network namespace device/inode identity, they refer to the same network namespace.

Example:

```
readlink /proc/self/ns/net
```

```
readlink /proc/1/ns/net
```

Compare the returned identifiers.

Be aware that namespace identity is more precisely represented by the namespace file's device and inode, rather than treating the displayed integer as a permanent global identifier.

### 4.4 Three important kernel APIs

| API                    | Purpose                                                           |
| ---------------------- | ----------------------------------------------------------------- |
| `clone()` / `clone3()` | Create a task, potentially in new namespaces                      |
| `unshare()`            | Move selected namespace memberships into newly created namespaces |
| `setns()`              | Join an existing namespace through a namespace file descriptor    |

The corresponding Linux utilities expose this functionality.

| Utility    | Main use                                                       |
| ---------- | -------------------------------------------------------------- |
| `unshare`  | Create new namespaces and execute a program                    |
| `nsenter`  | Enter namespaces associated with a process or namespace handle |
| `lsns`     | Display namespaces visible to the caller                       |
| `ip netns` | Manage named network namespaces                                |

The namespace APIs and procfs handles are documented in the Linux manual pages. 

[image](https://www.google.com/s2/favicons?domain=https://www.man7.org\&sz=32)

Linux manual page+1



### 4.5 Namespace lifetime

A namespace normally remains alive while referenced by processes or other valid references, such as an open namespace file descriptor or an appropriate bind mount.

This explains why some namespaces can outlive the process that originally created them.

For named network namespaces, tools commonly maintain a reference under:

```
/var/run/netns/
```

### 4.6 Important inheritance behavior

When a process creates a child without requesting new namespaces, the child normally inherits its parent's namespace memberships.

This is why ordinary child processes launched inside a container generally continue seeing the container's namespace views.

## 5. Essential namespace management commands

Before creating namespaces, learn to inspect existing ones.

### 5.1 Install required tools

On Ubuntu:

```
sudo apt update
sudo apt install -y util-linux iproute2 procps iputils-ping
```

On Amazon Linux 2023:

```
sudo dnf install -y util-linux iproute procps-ng iputils
```

These provide utilities such as `unshare`, `nsenter`, `lsns`, `ip`, `ps`, and `ping`, depending on the distribution's package layout.

### 5.2 View namespaces

```
lsns
```

Example:

```
NS         TYPE   NPROCS PID USER COMMAND
4026531836 pid       120   1 root /sbin/init
4026531840 net       120   1 root /sbin/init
4026531841 mnt       120   1 root /sbin/init
```

Actual output and available namespace types depend on the host and your permissions.

### 5.3 Inspect one namespace type

```
lsns -t net
```

```
lsns -t pid
```

```
lsns -t mnt
```

### 5.4 Inspect a particular process

```
ls -l /proc/1234/ns/
```

Replace `1234` with a real process ID.

### 5.5 Inspect namespace relationships

```
lsns -p 1234
```

This helps identify which namespaces the process belongs to.

### 5.6 `unshare`

General syntax:

```
unshare [options] COMMAND
```

For example:

```
sudo unshare --uts bash
```

This starts Bash in a new UTS namespace.

### 5.7 `nsenter`

General syntax:

```
sudo nsenter --target PID \
  --net --pid --mount \
  COMMAND
```

This enters selected namespaces associated with the target process, subject to permissions and namespace-specific behavior.

For PID namespaces, the command normally needs to fork into the relevant PID namespace to obtain the intended PID view. `nsenter` handles this by default when using its PID namespace option, unless overridden.

### 5.8 Namespace permission errors

You may receive:

```
unshare: unshare failed: Operation not permitted
```

Possible reasons:

- The kernel or distribution restricts unprivileged user namespaces.
- Seccomp filters reject namespace creation.
- AppArmor or another security policy denies the operation.
- The process lacks required capabilities.
- The experiment is running inside an already restricted container.
- A requested namespace operation is unsupported in that environment.

**Never weaken production security policy simply to make a namespace exercise work.**

Use a disposable VM or a purpose-built lab environment when necessary.

## 6. UTS namespace — Hostname isolation

UTS stands for Unix Time-sharing System.

A UTS namespace isolates the kernel hostname and NIS domain name visible to processes.

### 6.1 The problem it solves

Without hostname isolation:

```
Host hostname: ec2-production

Application A sees: ec2-production
Application B sees: ec2-production
```

With separate UTS namespaces:

```
Host: ec2-production

Namespace A:
    hostname = api-container

Namespace B:
    hostname = worker-container
```

### 6.2 Hands-on Lab: Create a private hostname

Use a disposable VM.

First inspect the host:

```
hostname
```

Example:

```
linux-lab
```

Create a new UTS namespace.

Where unprivileged user namespaces are supported:

```
unshare --user --map-root-user --uts bash
```

The user namespace gives the process the capabilities needed to administer its own UTS namespace, subject to host security policy.

Inside that shell:

```
hostname namespace-lab
```

Verify:

```
hostname
```

Expected:

```
namespace-lab
```

Exit:

```
exit
```

Check the original host shell:

```
hostname
```

Expected:

```
linux-lab
```

### 6.3 What happened internally?

1. The kernel created a new UTS namespace.
2. The new process received membership in it.
3. Changing the hostname affected the new namespace.
4. The original host remained in its own UTS namespace.
5. When the isolated process exited, the namespace could be destroyed if no references remained.

### 6.4 Docker example

```
docker run --rm \
  --hostname api-server \
  alpine:latest \
  hostname
```

Expected:

```
api-server
```

This is a practical use of UTS namespace isolation.

### 6.5 Production importance

UTS namespaces are useful for:

- Container hostname configuration.
- Application hostname-dependent behavior.
- Testing hostname-sensitive software.
- Separating hostname views between workloads.

### Common misconception

Changing the container hostname does **not** automatically create a DNS record visible to other containers or external clients.

DNS and hostnames are related concepts, but they are not the same mechanism.

## 7. PID namespace — Process isolation

PID namespaces isolate process ID numbering.

A process can have different PIDs as observed from different PID namespaces.

### 7.1 The problem

On an ordinary Linux host:

```
PID 1       systemd
PID 982     nginx
PID 1452    postgres
PID 2200    python
```

A container may not need to see all these processes.

With its own PID namespace:

```
Host PID namespace
  |
  +-- PID 2200 -> container application

Container PID namespace
  |
  +-- PID 1 -> same application
```

One process can have a host PID and a different PID within a descendant namespace.

### 7.2 PID namespace hierarchy

PID namespaces form a hierarchy.

Processes in an ancestor PID namespace can see processes in descendant PID namespaces, subject to relevant permissions and procfs visibility.

Processes in a child PID namespace cannot see processes in a parent PID namespace through their normal namespace PID view.

This is not symmetrical isolation.

### 7.3 Hands-on Lab: Create a PID namespace

On a disposable VM with the necessary permissions:

```
sudo unshare \
  --pid \
  --fork \
  --mount-proc \
  bash
```

Inside the new shell:

```
echo $$
```

Expected:

```
1
```

Now:

```
ps -ef
```

You should see a process list based on the new procfs mount and the processes visible in that PID namespace.

The precise output depends on which processes are running.

### 7.4 Why `--fork`?

This is an important kernel detail.

Creating a new PID namespace changes the PID namespace used for **future child processes**.

The caller does not simply acquire a new PID in its current execution context.

By using:

```
--fork
```

`unshare` starts the specified program as a child inside the new PID namespace.

### 7.5 Why `--mount-proc`?

Tools such as `ps` read process information from:

```
/proc
```

Creating a PID namespace alone does not necessarily give `ps` a correctly scoped procfs view.

`--mount-proc` creates the appropriate procfs mount in a separate mount namespace.

This helps ensure `ps` sees the intended process IDs. 

[image](https://www.google.com/s2/favicons?domain=https://man7.org\&sz=32)

Linux manual page



### 7.6 PID 1 behavior

PID 1 has special responsibilities in a PID namespace.

It must handle:

- Child processes.
- Orphaned process reparenting where applicable.
- Signal behavior.
- Reaping exited child processes.

If PID 1 exits, the kernel terminates the other processes in that PID namespace.

This is one reason an application running as PID 1 inside a container needs appropriate signal handling and child-process management.

### 7.7 Docker example

Run a container:

```
docker run -d \
  --name pid-lab \
  alpine:latest \
  sleep 600
```

Inspect processes inside:

```
docker exec pid-lab ps
```

Inspect the host PID:

```
docker inspect \
  --format '{{.State.Pid}}' pid-lab
```

Compare the host PID namespace and container PID namespace:

```
PID=$(docker inspect -f '{{.State.Pid}}' pid-lab)
readlink "/proc/$PID/ns/pid"
readlink /proc/1/ns/pid
```

Clean up:

```
docker rm -f pid-lab
```

### 7.8 When PID namespaces are useful

- Container process isolation.
- Preventing ordinary container process enumeration of host processes.
- Running isolated development tools.
- Container lifecycle management.
- Testing init systems and process supervision.
- Kubernetes process-namespace configuration.

### Security limitation

A PID namespace is not a substitute for user permissions, seccomp, capabilities, or complete system isolation.

## 8. Mount namespace — Filesystem mount isolation

A mount namespace provides a private view of the mount table.

It controls which filesystems are mounted at which paths for processes belonging to the namespace.

### 8.1 What is a mount?

Recall:

```
Storage filesystem
       |
    mount()
       |
       v
Directory such as /data
```

Different mount namespaces can have different mount arrangements.

### 8.2 Example

```
Host mount namespace
  /
  /home
  /data

Container mount namespace
  /
  /app
  /tmp
```

The two views need not be identical.

### 8.3 Important misconception

A mount namespace **does not automatically create a private copy of every file**.

Two mount namespaces can reference the same underlying filesystem and files.

Mount isolation controls the mount topology, not necessarily the underlying storage contents.

### 8.4 Hands-on Lab: Isolated tmpfs mount

Perform this on a disposable VM.

Start a new shell with a user and mount namespace:

```
unshare \
  --user --map-root-user \
  --mount \
  --propagation private \
  bash
```

Inside the new shell:

```
mkdir -p /tmp/ns-demo
```

Mount an isolated tmpfs:

```
mount -t tmpfs \
  -o size=16m \
  tmpfs /tmp/ns-demo
```

Create a file:

```
echo "hello from mount namespace" \
  > /tmp/ns-demo/message.txt
```

Inspect:

```
findmnt /tmp/ns-demo
```

Example:

```
TARGET       SOURCE FSTYPE OPTIONS
/tmp/ns-demo tmpfs  tmpfs  ...
```

Exit the namespace shell:

```
exit
```

In the original host shell:

```
findmnt /tmp/ns-demo
```

Normally, the tmpfs mount from the isolated namespace should not appear in the host's mount table.

The original underlying directory `/tmp/ns-demo` may still exist because it was created on the shared underlying filesystem.

### 8.5 Why mount propagation matters

Mount events may propagate between mounts arranged in shared propagation relationships.

Common propagation modes include:

| Mode       | Behavior                                                       |
| ---------- | -------------------------------------------------------------- |
| Shared     | Mount/unmount events can propagate among peers                 |
| Private    | Events are not propagated to or from peer mounts               |
| Slave      | Can receive propagation from a master without propagating back |
| Unbindable | Restricts bind-mount cloning of that mount                     |

Using a private propagation mode during the lab avoids unintentionally propagating mount events.

### 8.6 Mount namespace vs `chroot`

This distinction is important.

`chroot` changes the apparent root directory used for pathname resolution by a process.

A mount namespace isolates a process's view of mount points.

They solve different problems.

A `chroot` alone is not a robust security boundary. Container runtimes combine filesystem-root changes with other namespace and security mechanisms.

### 8.7 Container example

Docker containers have a root filesystem assembled from image layers and writable storage.

The runtime then provides an appropriate mount namespace so the container sees its configured filesystem layout.

This is why a container's `/` usually looks different from the host's `/`.

## 9. Network namespace — Network stack isolation

This is one of the most important namespace types for DevOps, networking, Docker, and Kubernetes.

A network namespace provides an independent view of network resources, including:

- Network interfaces.
- IP addresses.
- Routing tables.
- TCP and UDP port spaces.
- Socket information.
- Neighbor tables.
- Relevant firewall/network-stack state.
- Various networking sysctl settings.

Network namespaces are a foundational mechanism used in Linux container networking. 

[image](https://www.google.com/s2/favicons?domain=https://rtfm.ee\&sz=32)

Linux manual pages



### 9.1 Why do we need network namespaces?

Imagine two applications that both listen on port 80.

Without separate network namespaces, two processes cannot ordinarily bind the exact same local address, TCP port, and protocol combination without special socket arrangements.

With separate network namespaces:

```
Namespace A
  10.200.1.1:80

Namespace B
  10.200.1.2:80
```

They can independently use the same port number.

Even their loopback interfaces are separate.

### 9.2 What happens when a network namespace is created?

A new network namespace initially has its own network stack view.

It commonly starts with only a loopback interface, which may be administratively down.

It does not automatically have an external network connection.

To communicate with other namespaces or the host, you need networking components such as:

- Virtual Ethernet interfaces (`veth`).
- Linux bridges.
- Routing.
- NAT or other forwarding mechanisms.
- Appropriate firewall policy.

### 9.3 Understanding veth pairs

A **veth pair** is a pair of connected virtual network interfaces.

Packets sent through one end arrive at the other end.

```
Namespace A                         Namespace B

  veth-a  -------------------------  veth-b
10.200.1.1                           10.200.1.2
```

Think of a veth pair as a virtual cable joining two interfaces.

This is a useful mental model, although actual packet processing still takes place inside the kernel.

### Lab 9A — Create two network namespaces and connect them

Disposable VM only

This lab creates two named network namespaces and connects them with one veth pair.

The commands require `CAP_NET_ADMIN` in the relevant context. Use a disposable Linux VM with suitable privileges; do not run them on a production Kubernetes or Docker host.

#### Step 1 — View existing network namespaces

```
sudo ip netns list
```

The list may initially be empty.

#### Step 2 — Create two namespaces

```
sudo ip netns add lab-red
sudo ip netns add lab-blue
```

Verify:

```
sudo ip netns list
```

Expected:

```
lab-blue
lab-red
```

The order may differ.

#### Step 3 — Inspect interfaces

```
sudo ip netns exec lab-red ip link
```

You should normally find a loopback interface but no configured veth connection yet.

#### Step 4 — Create a veth pair

```
sudo ip link add veth-red \
  type veth peer name veth-blue
```

Verify on the host:

```
ip link show veth-red
ip link show veth-blue
```

#### Step 5 — Move each interface into its namespace

```
sudo ip link set veth-red netns lab-red
sudo ip link set veth-blue netns lab-blue
```

The veth interfaces are now associated with different network namespaces.

They should no longer appear in the host's ordinary interface list.

#### Step 6 — Assign IP addresses

For red:

```
sudo ip -n lab-red addr add \
  10.200.1.1/24 dev veth-red
```

For blue:

```
sudo ip -n lab-blue addr add \
  10.200.1.2/24 dev veth-blue
```

#### Step 7 — Bring up the interfaces

```
sudo ip -n lab-red link set lo up
sudo ip -n lab-red link set veth-red up
```

```
sudo ip -n lab-blue link set lo up
sudo ip -n lab-blue link set veth-blue up
```

#### Step 8 — Inspect network addresses

```
sudo ip -n lab-red addr
```

```
sudo ip -n lab-blue addr
```

You should see the assigned addresses.

#### Step 9 — Inspect routes

```
sudo ip -n lab-red route
```

Expected route resembles:

```
10.200.1.0/24 dev veth-red proto kernel scope link src 10.200.1.1
```

A corresponding route should appear in `lab-blue`.

#### Step 10 — Test connectivity

From red to blue:

```
sudo ip netns exec lab-red \
  ping -c 4 10.200.1.2
```

Expected: replies with no packet loss under normal lab conditions.

From blue to red:

```
sudo ip netns exec lab-blue \
  ping -c 4 10.200.1.1
```

### 9.4 What happened internally?

```
          Linux Kernel
               |
     +---------+---------+
     |                   |
 Network Namespace   Network Namespace
      lab-red             lab-blue
     |                   |
  veth-red             veth-blue
     |                   |
 10.200.1.1            10.200.1.2
     |                   |
     +----- veth pair ---+
```

When red sends an ICMP echo request to blue:

1. The red namespace checks its routing table.
2. The destination matches its connected subnet.
3. The packet leaves through `veth-red`.
4. The veth peer delivers the packet through `veth-blue`.
5. The blue namespace processes the IP packet.
6. The blue kernel networking context generates an ICMP reply.
7. The reply travels back through the veth pair.

Both namespaces are managed by the same kernel, but their network stacks have separate views and state.

### 9.5 Can these namespaces access the internet?

Not through this isolated veth pair alone.

They have connectivity to each other, but no configured route through the host to external networks.

To reach outside networks, you would need an architecture involving routing or bridging, plus any necessary address translation and security policy.

### 9.6 Cleanup

After completing the lab:

```
sudo ip netns delete lab-red
sudo ip netns delete lab-blue
```

When no remaining references or processes hold the namespaces open, deleting them allows their namespace-owned interfaces to be cleaned up.

If a namespace remains in use by a process, cleanup may be delayed.

Check:

```
sudo ip netns list
```

### Lab 9B — Start a web server inside one network namespace

This connects Linux namespaces with real web-server operations.

Recreate `lab-red` and `lab-blue` using the steps above.

Start a disposable HTTP server inside `lab-blue`:

```
sudo ip netns exec lab-blue \
  python3 -m http.server 8080 \
  --bind 10.200.1.2 \
  --directory /tmp
```

Run it in a dedicated terminal, with only harmless test files in the served directory.

In another terminal:

```
sudo ip netns exec lab-red \
  curl http://10.200.1.2:8080/
```

Expected: an HTTP response from the server.

Now inspect the socket from the blue namespace:

```
sudo ip netns exec lab-blue \
  ss -lnt
```

You should see a listener on port 8080.

Stop the HTTP server with `Ctrl+C` before cleaning up.

### What did you prove?

You created:

- A separate network namespace.
- A private interface and IP address.
- A virtual network connection.
- An application listening inside that namespace.
- A client communicating across the veth pair.

This is a simplified version of the networking principles behind containers.

## 10. User namespace — User and privilege isolation

User namespaces isolate user ID mappings, group ID mappings, and the scope of relevant Linux capabilities.

They are particularly important for **rootless containers** and reducing the privilege associated with container root.

### 10.1 The problem they solve

Suppose a process inside a container identifies itself as:

```
uid=0(root)
```

Does this automatically mean it is root on the host?

**No.**

With user namespace mappings, the container's UID 0 can correspond to an unprivileged UID outside the namespace.

Example:

```
Inside user namespace        Outside on host

UID 0 (root)           --->  UID 1000 (ordinary user)
```

More elaborate mappings can use subordinate UID and GID ranges.

### 10.2 Capabilities are scoped

The process may have privileges over resources governed by its own user namespace.

It does not automatically receive unrestricted privileges in its parent or initial user namespace.

This distinction is crucial for Linux security. 

[image](https://www.google.com/s2/favicons?domain=https://www.man7.org\&sz=32)

Linux manual page



### 10.3 Hands-on Lab — User namespace mapping

On a host allowing unprivileged user namespaces:

```
id
```

Example host output:

```
uid=1000(labuser) gid=1000(labuser)
```

Create a user namespace:

```
unshare --user --map-root-user bash
```

Inside:

```
id
```

Expected:

```
uid=0(root) gid=0(root)
```

Now inspect the actual mapping:

```
cat /proc/self/uid_map
```

Illustrative output:

```
         0       1000          1
```

The three columns represent:

```
Inside UID    Outside UID    Mapping length
```

This means:

```
UID 0 inside → UID 1000 outside
```

The mapping does not make the process unrestricted host root.

Also inspect:

```
cat /proc/self/gid_map
```

Exit:

```
exit
```

### 10.4 Why `--map-root-user`?

It asks `unshare` to map the current user to UID 0 within the new user namespace.

This makes it possible to experiment with selected namespace-scoped capabilities.

Host restrictions may still prevent the operation.

### 10.5 Subordinate UID ranges

Rootless container tools often use subordinate UID and GID ranges.

Check configuration:

```
cat /etc/subuid
cat /etc/subgid
```

An illustrative entry:

```
labuser:100000:65536
```

It describes a subordinate ID range beginning at 100000 with a length of 65536.

Actual mappings and enforcement depend on the runtime and user namespace configuration.

### 10.6 Docker user namespace remapping

Docker supports user namespace remapping so container identities map to unprivileged host ID ranges.

This reduces some risks associated with container processes running as root.

However, user namespace remapping introduces operational considerations, including filesystem permissions, bind mounts, runtime configuration, and compatibility with certain container options. 

[image](https://www.google.com/s2/favicons?domain=https://docs.docker.com\&sz=32)

Docker Docs



### 10.7 Rootless containers

Rootless container runtimes execute their daemon or container-management processes without requiring a conventional privileged system daemon for all operations.

They commonly depend on user namespaces and other supporting features.

Rootless operation can improve isolation, but it does not eliminate the need for seccomp, LSM controls, patching, and least privilege.

### 10.8 User namespace security limitations

Unprivileged user namespaces expose additional namespaced kernel interfaces to ordinary users.

This can provide useful isolation but also increases the importance of maintaining a patched kernel and appropriate security policy.

Production systems may restrict their creation according to threat model.

## 11. IPC namespace — Interprocess communication isolation

IPC means **Interprocess Communication**.

Linux provides several mechanisms that processes can use to communicate.

Examples:

- System V shared memory.
- System V message queues.
- System V semaphores.
- POSIX message queues.
- Pipes and Unix sockets, with their own specific visibility and access rules.

An IPC namespace isolates System V IPC resources and POSIX message queue facilities.

### 11.1 Why IPC isolation matters

Imagine two applications using the same System V IPC key.

Without isolation, they may interact with objects in the same IPC namespace, subject to permissions.

With separate IPC namespaces, their System V IPC object identifier spaces are independent.

### 11.2 Inspect IPC resources

```
ipcs
```

Individual views:

```
ipcs -m
```

```
ipcs -q
```

```
ipcs -s
```

These inspect shared memory, message queues, and semaphores, respectively.

### 11.3 Hands-on Lab

If the host permits user namespace creation:

```
unshare --user --map-root-user --ipc bash
```

Inside:

```
ipcs
```

The isolated IPC namespace will generally have its own IPC object space.

For a meaningful test, create a disposable IPC object with an approved test program in one namespace and verify it is absent from another namespace.

Exit:

```
exit
```

### 11.4 What IPC namespaces don't isolate

Not every communication mechanism is simply governed by the IPC namespace.

For instance, filesystem-based Unix sockets also depend on the mount namespace and filesystem permissions, and TCP sockets belong to network namespace arrangements.

**Production insight:** Namespaces often have to be combined because different kernel facilities are governed by different isolation rules.

## 12. Cgroup namespace — Cgroup hierarchy visibility

A cgroup namespace changes the cgroup hierarchy view presented to processes.

It does not independently enforce resource quotas.

### 12.1 Understand the difference

Consider a host using cgroups v2:

```
/sys/fs/cgroup/
    |
    +-- system.slice/
    |
    +-- user.slice/
    |
    +-- containers/
         |
         +-- app-a/
         +-- app-b/
```

A process in `app-a` may be provided with a cgroup namespace where its own hierarchy location appears as the root of the visible view.

### 12.2 What it isolates

The cgroup namespace concerns how cgroup paths and hierarchy roots are represented.

**Actual CPU and memory controls are still supplied by cgroup controllers and their configuration.**

### 12.3 Inspect cgroup memberships

```
cat /proc/self/cgroup
```

Check cgroup version:

```
stat -fc %T /sys/fs/cgroup
```

On a cgroup v2 host:

```
cgroup2fs
```

### 12.4 Useful cgroup v2 files

Depending on the process's cgroup:

```
memory.current
memory.max
memory.events
cpu.max
cpu.stat
pids.max
pids.current
```

These files provide resource accounting or control when the relevant controllers are available.

### 12.5 Production importance

Cgroup namespaces help container processes see a suitably scoped hierarchy rather than exposing the full host path structure.

Resource isolation still requires cgroup limits, delegation policy, and runtime configuration.

## 13. Time namespace — Time-related isolation

Time namespaces provide offsets for selected Linux clocks.

They support isolated views of:

- `CLOCK_MONOTONIC`
- `CLOCK_BOOTTIME`

They do **not** independently isolate the usual real-time wall clock (`CLOCK_REALTIME`).

### 13.1 Why might this be useful?

Imagine testing software that depends on how long the system has been running.

Without a time namespace, all processes normally observe the same underlying monotonic clock reference.

With a time namespace, processes can observe configured offsets.

### 13.2 Example use cases

- Container uptime behavior.
- Checkpoint/restore scenarios.
- Controlled testing of time-dependent software.
- Selected process-migration use cases.

### 13.3 Inspect time namespace references

```
readlink /proc/self/ns/time
```

```
readlink /proc/self/ns/time_for_children
```

Inspect namespace offsets where accessible:

```
cat /proc/self/timens_offsets
```

### 13.4 Important nuance

Time namespaces are not a replacement for clock synchronization, NTP, or timezone management.

Changing a timezone affects the presentation of civil time. A time namespace changes selected kernel clock offsets.

These are fundamentally different concepts.

## 14. Build a container-like environment without Docker

This project combines several namespace concepts.

The goal is to demonstrate that you can isolate process IDs, hostnames, mount points, and user ID mappings using Linux tools alone.

It will **not** create a fully secure container runtime.

### 14.1 Architecture

```
Host Linux environment
        |
        v
unshare
        |
        +-- New USER namespace
        +-- New UTS namespace
        +-- New PID namespace
        +-- New MOUNT namespace
        |
        v
Isolated Bash process
        |
        +-- Internal PID 1
        +-- Private hostname
        +-- Private /proc view
        +-- Namespace-scoped privileges
        |
        v
Same underlying Linux kernel
```

### 14.2 Preparation

On a disposable VM:

```
mkdir -p ~/namespace-project
cd ~/namespace-project
```

Inspect the original environment:

```
hostname
id
echo $$
readlink /proc/self/ns/pid
readlink /proc/self/ns/uts
```

### 14.3 Create the isolated shell

Where unprivileged user namespaces are supported:

```
unshare \
  --user \
  --map-root-user \
  --uts \
  --pid \
  --fork \
  --mount \
  --mount-proc \
  --propagation private \
  bash
```

Some hardened hosts will reject this command.

Do not enable previously disabled namespace functionality on production servers solely for this experiment.

### 14.4 Inspect the result

Inside the isolated shell:

```
id
```

Expected:

```
uid=0(root) gid=0(root)
```

Inspect PID:

```
echo $$
```

Expected:

```
1
```

Inspect processes:

```
ps -ef
```

Change the hostname:

```
hostname mini-container
```

Verify:

```
hostname
```

Expected:

```
mini-container
```

Inspect namespaces:

```
readlink /proc/self/ns/pid
readlink /proc/self/ns/uts
readlink /proc/self/ns/mnt
readlink /proc/self/ns/user
```

### 14.5 Test private mounts

Inside:

```
mkdir -p /tmp/mini-container-tmp
```

```
mount -t tmpfs -o size=16m \
  tmpfs /tmp/mini-container-tmp
```

Check:

```
findmnt /tmp/mini-container-tmp
```

Write a file:

```
echo "namespace test" \
  > /tmp/mini-container-tmp/test.txt
```

Exit:

```
exit
```

On the host, check:

```
hostname
```

```
findmnt /tmp/mini-container-tmp
```

The temporary mount should not be present in the host namespace after the isolated process exits.

### 14.6 What is still missing?

This environment does not have all the protections expected from a production container.

It lacks:

- A separately prepared root filesystem.
- Properly configured network isolation.
- CPU and memory resource limits.
- A container image lifecycle.
- A comprehensive seccomp policy.
- Explicit LSM confinement.
- Container orchestration and supervision.
- Robust restrictions on devices and host resources.
- Complete rootless-runtime policy enforcement.

**Conclusion:** `unshare` is a useful learning and administrative tool, but combining a few namespaces is not equivalent to constructing a hardened container runtime.

## 15. How Docker uses Linux namespaces

Docker uses container runtime technologies that rely on Linux namespaces and other kernel mechanisms.

A typical Linux Docker container can have isolated PID, mount, UTS, IPC, and network namespaces, with user and cgroup namespace behavior depending on runtime configuration. 

[image](https://www.google.com/s2/favicons?domain=https://docs.docker.com\&sz=32)

Docker Docs



### 15.1 Docker runtime architecture

```
docker CLI
    |
    v
Docker daemon
    |
    v
containerd
    |
    v
OCI runtime (commonly runc)
    |
    v
Linux kernel
    |
    +-- Namespaces
    +-- Cgroups
    +-- Capabilities
    +-- Seccomp
    +-- Security modules
    |
    v
Container process
```

The exact runtime process lifecycle and isolation features depend on installation and configuration.

### 15.2 Container creation, simplified

When Docker starts a container, its runtime arranges:

1. Filesystem image layers and root filesystem.
2. Required namespace memberships.
3. Network interfaces and connections.
4. User identity and capability configuration.
5. Cgroup resource placement.
6. Mounts and volumes.
7. Security restrictions.
8. The initial application process.

The runtime then starts the configured program inside that environment.

### 15.3 Inspect namespaces of a running Docker container

Start a disposable container:

```
docker run -d \
  --name ns-inspect \
  alpine:latest \
  sleep 600
```

Find its host PID:

```
PID=$(docker inspect \
  --format '{{.State.Pid}}' ns-inspect)
```

Display:

```
echo "$PID"
```

Inspect namespace references:

```
sudo ls -l "/proc/$PID/ns/"
```

Compare with the host:

```
sudo ls -l /proc/1/ns/
```

### 15.4 Compare network namespace IDs

```
readlink /proc/1/ns/net
```

```
sudo readlink "/proc/$PID/ns/net"
```

In a typical Docker bridge-network deployment, these will differ.

### 15.5 Inspect the container network stack

```
docker exec ns-inspect ip addr
```

The minimal Alpine image may not contain the `ip` utility.

An alternative is to inspect from the host using `nsenter`:

```
sudo nsenter --target "$PID" \
  --net \
  ip addr
```

This enters the container process's network namespace, while the command executable can come from the host environment.

This is extremely useful when a production container image deliberately omits troubleshooting tools.

### 15.6 Inspect container process visibility

```
docker exec ns-inspect ps
```

Compare with:

```
ps -p "$PID" -o pid,ppid,comm
```

The process can have one PID visible inside the container and another visible on the host.

### 15.7 Docker host network mode

```
docker run --rm \
  --network host \
  alpine:latest \
  hostname
```

Host network mode uses the host's network namespace on supported Linux environments.

It does not automatically remove all other container isolation mechanisms. 

[image](https://www.google.com/s2/favicons?domain=https://docs.docker.com\&sz=32)

Docker Docs



### 15.8 Docker host PID mode

A container can be configured to use the host PID namespace:

```
docker run --rm \
  --pid=host \
  alpine:latest \
  ps
```

The container can then have visibility into the host PID namespace, although what it can inspect or control remains constrained by permissions and other security mechanisms.

This is a more sensitive configuration than the ordinary isolated PID namespace.

### 15.9 Why production engineers need this

Consider the following failures:

| Problem                                             | Namespace-related explanation                            |
| --------------------------------------------------- | -------------------------------------------------------- |
| Two containers use port 80                          | Separate network namespaces provide separate port spaces |
| Container reports PID 1                             | Independent PID numbering                                |
| Host file missing inside container                  | Different root filesystem or mount namespace             |
| Container reports a different hostname              | UTS namespace                                            |
| Root inside container cannot modify host files      | User mapping, permissions or other security policy       |
| `localhost` from one container cannot reach another | Loopback is scoped to the network namespace              |
| Host processes visible inside container             | Host or shared PID namespace configuration               |

These are not mysterious Docker behaviors. They are consequences of Linux kernel resource isolation.

## 16. Linux namespaces in Kubernetes

Kubernetes adds another important abstraction: the **Pod**.

A Pod can contain multiple containers that cooperate as one deployment unit.

### 16.1 Which resources do containers in a Pod share?

By default, containers in a Kubernetes Pod share the Pod's network namespace.

That means they share:

- The Pod IP address.
- Network interfaces.
- Network port space.
- Loopback network interface.

They can communicate with each other using `localhost`.

They also share certain IPC-related namespace arrangements and configured Pod volumes, although each container has its own filesystem root and volume mounts. 

[image](https://www.google.com/s2/favicons?domain=https://kubernetes.io\&sz=32)

Kubernetes



### 16.2 Example Pod

```
apiVersion: v1
kind: Pod
metadata:
  name: namespace-demo
spec:
  containers:
    - name: web
      image: nginx:alpine
    - name: sidecar
      image: busybox:stable
      command:
        - sh
        - -c
        - sleep 3600
```

### 16.3 Pod network architecture

```
Kubernetes Pod
  |
  +-- Shared network namespace
  |       |
  |       +-- Pod IP: 10.244.1.10
  |       +-- lo
  |       +-- eth0
  |
  +-- Container A: Nginx
  |       |
  |       +-- Listens on :80
  |
  +-- Container B: Sidecar
          |
          +-- Can connect to localhost:80
```

The IP is illustrative.

### 16.4 Test same-Pod connectivity

Apply the manifest:

```
kubectl apply -f namespace-demo.yaml
```

Wait until the Pod is ready.

Then execute from the sidecar:

```
kubectl exec namespace-demo \
  -c sidecar -- \
  wget -qO- http://127.0.0.1:80/
```

If Nginx is running, the sidecar should receive the default Nginx page.

### 16.5 Why this works

The containers share a network namespace.

`127.0.0.1` refers to the Pod's shared loopback network context, not a separate loopback interface for each container.

### 16.6 Important port collision

Two containers in the same Pod generally cannot both bind the same address and TCP port simultaneously without specific socket-sharing behavior.

For example:

```
Container A binds 0.0.0.0:8080
Container B attempts same bind
```

The second bind commonly fails with:

```
Address already in use
```

This is because they share one network namespace.

### 16.7 PID namespace sharing in Kubernetes

By default, containers in a Pod generally have separate PID namespaces.

Kubernetes provides:

```
spec:
  shareProcessNamespace: true
```

With this setting, containers in the Pod share a PID namespace and can see each other's processes, subject to other security restrictions. 

[image](https://www.google.com/s2/favicons?domain=https://kubernetes.io\&sz=32)

Kubernetes



### 16.8 Host namespace options

Kubernetes supports options such as:

```
spec:
  hostNetwork: true
  hostPID: true
  hostIPC: true
```

These connect the Pod to corresponding host namespace views.

They should be used only when justified by the workload.

Potential use cases include certain node-level networking, diagnostics, or monitoring agents.

### 16.9 Security trade-off

Using host namespaces can expose more host resources to workloads and weaken isolation assumptions.

A host-networked Pod, for example, uses the node's network stack rather than a separate Pod network namespace.

Kubernetes authorization and admission policies should restrict host namespace usage according to workload requirements.

### 16.10 Kubernetes user namespaces

Kubernetes also supports Pod user namespace functionality, subject to version, runtime, and node support.

This can map a process's container identity to different host UID/GID ranges, reducing certain risks associated with container-root identities. 

[image](https://www.google.com/s2/favicons?domain=https://kubernetes.io\&sz=32)

Kubernetes



### 16.11 Clean up

```
kubectl delete pod namespace-demo
```

This removes the disposable Pod but leaves unrelated cluster resources unchanged.

## 17. Linux namespace security — What isolation really guarantees

Namespaces provide important isolation mechanisms, but they are **not a complete security boundary by themselves**.

Security depends on how namespaces are configured and combined with the rest of the operating system.

### 17.1 Shared-kernel risk

All conventional Linux containers on a host execute using the same host kernel.

If a container process exploits a kernel vulnerability, it may escape its intended isolation boundary, depending on the vulnerability and other mitigations.

This is one reason kernel patch management is essential for container infrastructure.

### 17.2 Isolation is multidimensional

Think of a container as having several distinct security boundaries.

```
Container process
        |
        +-- PID namespace: process visibility
        |
        +-- Network namespace: network stack view
        |
        +-- Mount namespace: filesystem mount view
        |
        +-- User namespace: identity and scoped capabilities
        |
        +-- Cgroups: resource limits
        |
        +-- Seccomp: system-call restrictions
        |
        +-- SELinux/AppArmor: mandatory access controls
        |
        +-- Capabilities: privileged operation restrictions
```

A failure in one control can increase reliance on others.

### 17.3 Namespaces vs capabilities

A process might be UID 0 inside a user namespace but lack permission to manipulate host-owned resources.

Capabilities such as `CAP_SYS_ADMIN` are evaluated in the relevant namespace context.

Some operations are also subject to security policies outside that user namespace's control.

Therefore:

**Root inside a namespace is not automatically root on the host.**

But also:

**Root inside a namespace is not automatically harmless.**

### 17.4 High-risk container configurations

| Configuration                    | Security concern                                                     |
| -------------------------------- | -------------------------------------------------------------------- |
| `--privileged`                   | Broadly weakens many standard container security restrictions        |
| `--pid=host`                     | Exposes host process namespace                                       |
| `--network=host`                 | Removes ordinary network namespace separation                        |
| `--userns=host`                  | Disables user namespace remapping for the container where relevant   |
| Docker socket mount              | Can provide powerful control over host containers and often the host |
| Writable host filesystem mounts  | Can expose host data and configuration                               |
| Broad capabilities               | Increase possible privileged operations                              |
| Disabled seccomp/LSM protections | Reduce available sandbox controls                                    |

Some node agents legitimately need enhanced permissions, but those should be narrowly justified and reviewed.

### 17.5 Rootless containers vs privileged containers

| Property                | Rootless design                                | Privileged container                       |
| ----------------------- | ---------------------------------------------- | ------------------------------------------ |
| Host-level privilege    | Reduced in typical configurations              | Significantly expanded                     |
| User namespace use      | Common                                         | Configuration-dependent                    |
| Operational flexibility | Some restrictions                              | Broad access                               |
| Security exposure       | Generally narrower                             | Generally greater                          |
| Appropriate use         | Suitable applications and controlled workloads | Exceptional, carefully reviewed operations |

Rootless container compatibility can depend on networking, storage, kernel, and orchestration details.

### 17.6 Resource exhaustion remains possible

Namespaces alone do not prevent a process from creating excessive workloads or consuming resources.

For example, a process in an isolated PID namespace may still consume substantial CPU or memory if no appropriate cgroup controls exist.

Use:

- Memory limits.
- CPU quotas and shares.
- PID count limits.
- Storage quotas where required.
- Network and rate controls.
- Application-level concurrency restrictions.

### 17.7 Production namespace security checklist

- Run workloads with non-root identities when practical.
- Enable or configure user namespace isolation where supported and useful.
- Drop unnecessary Linux capabilities.
- Avoid privileged containers.
- Restrict host PID, IPC, and network namespace access.
- Use appropriate seccomp policies.
- Enable SELinux or AppArmor protections where applicable.
- Protect host mounts and runtime sockets.
- Apply resource constraints with cgroups.
- Patch the Linux kernel and container runtime.
- Audit high-risk Kubernetes Pod security settings.
- Monitor runtime behavior for unexpected access.

## 18. Troubleshooting Linux namespace failures

Namespace-related issues often appear to be ordinary networking, permissions, or process problems.

The key is to identify **which namespace the command is running inside**.

### Scenario 1 — `localhost` works on the host but not in Docker

**Symptoms:**

A backend is available on the host:

```
curl http://127.0.0.1:8000
```

But a container using the default bridge network cannot reach the service through the same URL.

**Root cause possibility:** The container has a separate network namespace.

Its `127.0.0.1` is not the host's loopback interface.

**Diagnostics:**

```
docker inspect CONTAINER_NAME \
  --format '{{.HostConfig.NetworkMode}}'
```

```
docker network inspect bridge
```

Verify where the backend actually listens.

**Fix:** Use an appropriate host-access mechanism, container network, DNS name, or service address. The exact method depends on platform and security requirements.

Do not assume `localhost` always refers to the physical or virtual host.

### Scenario 2 — Container shows PID 1 but host shows PID 2200

This is usually expected when the container uses a separate PID namespace.

Inspect:

```
docker inspect \
  --format '{{.State.Pid}}' CONTAINER_NAME
```

Then compare the process lists inside the container and on the host.

**Root cause:** Different PID numbering views, not duplicate processes.

### Scenario 3 — A file exists on the host but not in a container

Possible causes:

- Different container root filesystem.
- Missing bind mount.
- Wrong volume path.
- Mount propagated differently than expected.
- Container filesystem permission issue.

Diagnose:

```
docker inspect CONTAINER_NAME \
  --format '{{json .Mounts}}'
```

Check the intended host and container paths separately.

### Scenario 4 — Container root cannot write to a host bind mount

Possible causes include:

- User namespace UID/GID remapping.
- Filesystem ownership mismatch.
- Read-only mount.
- SELinux/AppArmor policy.
- Rootless runtime configuration.

Check identity:

```
docker exec CONTAINER_NAME id
```

On the host, inspect the relevant process mapping:

```
cat /proc/PID/uid_map
cat /proc/PID/gid_map
```

Use the actual host PID.

**Fix:** Align legitimate storage access with the configured identity mapping or volume ownership model.

Avoid fixing this by making directories world-writable.

### Scenario 5 — `unshare` fails with Operation not permitted

Possible causes:

- User namespaces disabled or restricted.
- Missing capabilities.
- Container seccomp restrictions.
- LSM policy.
- Unsupported nested operation.
- Kernel configuration.

Diagnostics:

```
uname -r
```

```
unshare --version
```

```
cat /proc/sys/user/max_user_namespaces
```

The sysctl value is one possible relevant limit, not a complete permission test.

Inspect the host security policy and exact denial evidence.

**Fix:** Use a supported lab configuration with the required permissions. Do not weaken production isolation without an approved security assessment.

### Scenario 6 — `ps` shows unexpected host processes

Possible causes:

- Process is using the host PID namespace.
- The `/proc` mount does not reflect the intended PID namespace.
- The runtime configured shared process visibility.
- The diagnostic command entered the wrong namespace.

Inspect:

```
readlink /proc/self/ns/pid
```

Then inspect the relevant target process:

```
readlink /proc/PID/ns/pid
```

For a fresh PID namespace lab, use the appropriate `--fork` and `--mount-proc` options.

### Scenario 7 — Two containers cannot use the same port

Separate network namespaces usually permit identical port numbers.

But if containers share a network namespace—for example, two containers in one Kubernetes Pod—they may conflict when binding the same local address and protocol/port.

Check:

```
sudo ss -lntp
```

and determine whether the workloads share a network namespace.

### Scenario 8 — Network namespace exists but cannot reach the internet

A separate network namespace does not automatically receive a default route, NAT, DNS resolver, or external connectivity.

Check inside:

```
sudo ip netns exec lab-red ip addr
```

```
sudo ip netns exec lab-red ip route
```

```
sudo ip netns exec lab-red ping -c 2 10.200.1.2
```

Investigate routes, interfaces, bridge membership, forwarding configuration, filtering, and DNS.

## 19. Namespace observability and performance

Namespaces introduce isolation, but production monitoring must still collect accurate data from the correct context.

### 19.1 Host metrics vs container metrics

A Linux host can have plenty of RAM while a particular container experiences memory pressure.

Why?

Because cgroups can impose container-level memory limits independently of the host's total available memory.

A host-level `free -h` reading is not necessarily sufficient to diagnose a container memory failure.

### 19.2 Namespace view vs resource limits

| Question                              | Primary mechanism          |
| ------------------------------------- | -------------------------- |
| Which processes are visible?          | PID namespace              |
| Which network interfaces are visible? | Network namespace          |
| Which mount points are visible?       | Mount namespace            |
| Which UID maps to host identity?      | User namespace             |
| How much CPU may a workload consume?  | Cgroups                    |
| How much memory may a workload use?   | Cgroups                    |
| Which system calls are permitted?     | Seccomp and other controls |

### 19.3 Useful investigation commands

```
lsns
```

```
lsns -t net
```

```
readlink /proc/PID/ns/net
```

```
cat /proc/PID/cgroup
```

```
sudo nsenter --target PID --net ip addr
```

```
sudo nsenter --target PID --net ss -lnt
```

### 19.4 Enter a running container namespace for diagnostics

Suppose the container image has no `ss` or `ip` tools.

Use the host PID:

```
PID=$(docker inspect \
  --format '{{.State.Pid}}' CONTAINER_NAME)
```

Inspect the network from the container's network namespace:

```
sudo nsenter --target "$PID" \
  --net \
  ss -lnt
```

This can reveal sockets that are not part of the host's ordinary networking namespace.

**Security note:** `nsenter` is an administrative debugging tool. Entering namespaces of sensitive workloads requires appropriate authorization and care.

### 19.5 Monitoring tools and namespace visibility

Many monitoring agents run in environments configured to view host or container resource data.

For example, Kubernetes node agents may require access to host process, network, filesystem, or cgroup information.

That access should be restricted to trusted infrastructure components and reviewed under the cluster's security policies.

## 20. Practical learning path — 12 hands-on namespace labs

These labs are ordered from fundamentals to production-level understanding.

Complete the experiments on a disposable Linux VM. For Docker/Kubernetes labs, use a dedicated test host or cluster.

### Lab 1 — Discover namespaces

**Beginner**

- Install namespace inspection utilities
- Run lsns and list namespace types
- Inspect /proc/self/ns
- Compare namespace IDs between processes
- Explain namespace object identity

### Lab 2 — UTS namespace

**Beginner**

- Record the original hostname
- Create an isolated UTS namespace
- Change the hostname inside
- Verify the host hostname is unchanged
- Exit and explain namespace cleanup

### Lab 3 — PID namespace

**Intermediate**

- Inspect host process IDs
- Create a new PID namespace using --fork
- Use --mount-proc for procfs visibility
- Inspect PID 1 behavior
- Explain ancestor/descendant namespace visibility

### Lab 4 — Mount namespace

**Intermediate**

- Inspect the host mount table
- Create a private mount namespace
- Mount a test tmpfs
- Verify the private mount
- Exit and validate host mount isolation

### Lab 5 — Network namespace

**Intermediate**

- Create two named network namespaces
- Create and move a veth pair
- Assign IP addresses
- Verify routes and ping connectivity
- Delete lab namespaces safely

### Lab 6 — Network service isolation

**Intermediate**

- Start a test HTTP service in a namespace
- Connect from another namespace
- Inspect sockets inside the namespace
- Explain loopback isolation
- Clean up the test service

### Lab 7 — User namespace

**Advanced**

- Inspect current UID/GID
- Create a user namespace with root mapping
- Inspect uid_map and gid_map
- Explain namespace-scoped capabilities
- Compare root inside vs root outside

### Lab 8 — IPC and cgroup namespaces

**Advanced**

- Inspect current IPC resources
- Create a test IPC namespace
- Identify cgroup version
- Inspect cgroup namespace identity
- Explain hierarchy visibility vs limits

### Lab 9 — Time namespace

**Advanced**

- Inspect current time namespace
- Inspect timens_offsets
- Explain monotonic vs realtime clocks
- Review an authorized test-time scenario
- Document platform support limitations

### Lab 10 — Docker internals

- Production
- Launch a disposable Docker container
- Inspect its host PID and namespaces
- Enter its network namespace using nsenter
- Compare host and container process views
- Review user namespace and security settings

### Lab 11 — Kubernetes Pod namespaces

- Production
- Deploy a two-container Pod
- Test localhost communication
- Inspect shared network identity
- Investigate shared vs separate PID namespaces
- Review host namespace security implications

### Lab 12 — Container-like environment

- Capstone
- Combine USER, UTS, PID and MOUNT namespaces
- Verify hostname and process isolation
- Create an isolated tmpfs mount
- Document missing cgroups/security controls
- Write an architectural comparison with Docker
- Start next unfinished lab

## 21. Linux namespaces interview preparation

Understanding the relationships between namespaces, processes, containers, and cgroups is more important than memorizing every option.

Select each question to reveal its answer.

1. What is a Linux namespace?

2. How many principal Linux namespace types are there?

3. What is the difference between a namespace and a cgroup?

4. Do Docker containers use separate kernels?

5. Can two containers have PID 1?

6. What is the purpose of a UTS namespace?

7. What is a network namespace?

8. Why is localhost different inside a container?

9. What is a veth pair?

10. What is a mount namespace?

11. Does a mount namespace copy all host files?

12. What is a user namespace?

13. Can root inside a container be unprivileged on the host?

14. What is the purpose of a PID namespace?

15. Why is --fork important when creating PID namespaces?

16. Why use --mount-proc?

17. What is an IPC namespace?

18. What is a cgroup namespace?

19. What is a time namespace?

20. What is unshare?

21. What is nsenter?

22. What does lsns do?

23. What does setns() do?

24. How are namespaces represented in /proc?

25. Can an ancestor PID namespace see child-namespace processes?

26. Why is PID 1 special in a container?

27. Why can two containers not always bind the same TCP port?

28. What namespaces do Kubernetes Pod containers share?

29. What does shareProcessNamespace do?

30. What is the security impact of hostNetwork or hostPID?

31. Do namespaces guarantee secure containers?

32. What is a rootless container?

33. How do you debug networking inside a minimal container?

34. Why might unshare return Operation not permitted?

35. How would you explain namespace isolation in an interview?

## 22. Essential Linux namespace command reference

| Command                                   | Purpose                                               |
| ----------------------------------------- | ----------------------------------------------------- |
| `lsns`                                    | List visible namespaces                               |
| `lsns -t net`                             | Inspect network namespaces                            |
| `lsns -p PID`                             | Show namespaces associated with a process             |
| `ls -l /proc/self/ns`                     | Inspect current process namespace handles             |
| `readlink /proc/PID/ns/net`               | Identify a process's network namespace                |
| `unshare --uts bash`                      | Create a UTS namespace where permitted                |
| `unshare --pid --fork --mount-proc bash`  | Create a PID namespace with scoped procfs             |
| `unshare --user --map-root-user bash`     | Create a user namespace mapping current user to UID 0 |
| `unshare --mount bash`                    | Create a mount namespace                              |
| `nsenter --target PID --net ip addr`      | Inspect the target network namespace                  |
| `ip netns list`                           | List named network namespaces                         |
| `ip netns add NAME`                       | Create named network namespace                        |
| `ip netns exec NAME COMMAND`              | Execute in named network namespace                    |
| `ip netns delete NAME`                    | Delete named network namespace reference              |
| `ip link add ... type veth`               | Create virtual Ethernet pair                          |
| `ip link set DEV netns NAME`              | Move interface into namespace                         |
| `ip -n NAME addr`                         | Inspect addresses in named namespace                  |
| `ip -n NAME route`                        | Inspect routes in named namespace                     |
| `cat /proc/self/uid_map`                  | Inspect user ID mapping                               |
| `cat /proc/self/gid_map`                  | Inspect group ID mapping                              |
| `cat /proc/self/cgroup`                   | Inspect cgroup membership path view                   |
| `cat /proc/self/timens_offsets`           | Inspect time namespace offsets                        |
| `docker inspect -f '{{.State.Pid}}' NAME` | Find host PID for a container                         |
| `kubectl exec`                            | Execute a process in a Pod container                  |

## 23. Final capstone — Build and troubleshoot an isolated Linux application environment

### Project goal

Create a miniature Linux environment using namespaces, connect it to another isolated network environment, run an HTTP service, inspect process identities, and explain how Docker or Kubernetes would implement a more complete version.

### Reference architecture

```
                  Linux EC2 / Lab VM
                           |
                    Shared Kernel
                           |
          +----------------+----------------+
          |                                 |
      Application                         Client
      environment                       environment
          |                                 |
      UTS namespace                     UTS namespace
      PID namespace                     PID namespace
      Mount namespace                   Mount namespace
      User namespace                    User namespace
      NET namespace                     NET namespace
          |                                 |
      HTTP service                      curl client
          |                                 |
         veth-a ------- veth pair -------- veth-b
          |                                 |
      10.200.1.1                         10.200.1.2
          |                                 |
          +---------------+-----------------+
                          |
                    Linux kernel
```

This is a conceptual target architecture; achieving the exact combined setup requires intentional process creation and network-interface placement across namespaces.

### Implementation milestones

| Milestone                  | What to demonstrate                                       |
| -------------------------- | --------------------------------------------------------- |
| 1. Environment discovery   | Identify kernel, privileges and namespace support         |
| 2. Process isolation       | Show a separate PID namespace and PID 1                   |
| 3. Hostname isolation      | Use an independent UTS hostname                           |
| 4. Filesystem isolation    | Mount a tmpfs visible only in the intended namespace      |
| 5. Identity isolation      | Inspect inside/outside UID mappings                       |
| 6. Network isolation       | Create two network namespaces                             |
| 7. Virtual networking      | Connect the namespaces with a veth pair                   |
| 8. Application deployment  | Run a test HTTP service inside one namespace              |
| 9. Connectivity validation | Access the service from the other namespace               |
| 10. Resource management    | Explain which cgroup limits are still needed              |
| 11. Security assessment    | Identify missing capability, seccomp and LSM restrictions |
| 12. Cleanup                | Remove namespace-owned lab resources safely               |

### Production investigation exercise

Assume this incident:

> A Docker application responds correctly when accessed inside its container, but Nginx on the EC2 host cannot connect to it.

You should investigate:

1. Which network namespace hosts the application?
2. Which address and port is the application binding?
3. Does Docker publish the correct container port?
4. Is Nginx using an appropriate host-reachable endpoint?
5. Is `127.0.0.1` referring to the correct namespace?
6. Are relevant firewall and network rules permitting traffic?
7. Does the application return a valid HTTP response?
8. Can the original user-facing path be verified after remediation?

### What mastery looks like

You should be able to explain a container without saying only, "Docker creates an isolated environment."

Instead, you can explain:

> A Linux container is a process or group of processes running on the host kernel. Its runtime configures namespaces to isolate selected resource views, cgroups to control resource consumption, a filesystem root to provide its execution environment, and security mechanisms such as capabilities, seccomp, and Linux Security Modules to restrict operations. Networking is connected through suitable virtual interfaces, routing, and container network configuration.

That explanation demonstrates a much deeper understanding of container technology.

### Further technical reading

The best references for advanced study are the [Linux namespaces(7) manual](https://man7.org/linux/man-pages/man7/namespaces.7.html?utm_source=chatgpt.com), [unshare(1) manual](https://man7.org/linux/man-pages/man1/unshare.1.html?utm_source=chatgpt.com), [Docker user namespace documentation](https://docs.docker.com/engine/security/userns-remap/?utm_source=chatgpt.com), and [Kubernetes user namespace documentation](https://kubernetes.io/docs/concepts/workloads/pods/user-namespaces/?utm_source=chatgpt.com).

**Key engineering principle:** Linux namespaces explain how containers have different views of the operating system without needing separate kernels. Understanding namespace boundaries—and their limitations—is fundamental to designing, securing, and troubleshooting production containers.

**Suggested next module: Module 30 — Linux Cgroups & Resource Management**, covering cgroups v1 vs v2, CPU quotas, memory limits, I/O controls, PID limits, Docker resource isolation, Kubernetes requests and limits, CPU throttling, OOM events, and production capacity troubleshooting.
