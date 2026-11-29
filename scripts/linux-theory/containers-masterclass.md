# Linux Administration Masterclass — Module 31: Containers

Beginner → Intermediate → Advanced → Production DevOps / Cloud / Kubernetes / SRE

**Containerization** is a technology for packaging and running applications in isolated execution environments while sharing the host operating system's kernel.

A container typically includes an application's code, runtime, libraries, dependencies, and configuration defaults. It uses Linux kernel mechanisms to isolate processes and control their resource consumption.

Containers are fundamental to modern DevOps because they make application deployment more **consistent, reproducible, portable, automated, and scalable**.

In Modules 29 and 30, you studied the two kernel technologies that make conventional Linux containers possible:

- **Namespaces:** Isolate process views of resources.
- **Cgroups:** Account for and constrain resource consumption.

In Module 31, we combine those concepts with container images, filesystems, networking, runtimes, security, and orchestration.

## Learning outcomes

By the end of this module, you should be able to build, run, secure, deploy, monitor, and troubleshoot containerized applications.

## Complete Module 31 syllabus

| No. | Topic                                      | Level        |
| --- | ------------------------------------------ | ------------ |
| 1   | Why containers were invented               | Fundamentals |
| 2   | Containers vs virtual machines             | Fundamentals |
| 3   | Container internals                        | Fundamentals |
| 4   | Docker architecture                        | Intermediate |
| 5   | Images vs containers                       | Fundamentals |
| 6   | Image layers and copy-on-write             | Intermediate |
| 7   | Installing Docker                          | Hands-on     |
| 8   | Container lifecycle and CLI                | Hands-on     |
| 9   | Dockerfile and image builds                | Hands-on     |
| 10  | Image optimization                         | Intermediate |
| 11  | Container networking                       | Intermediate |
| 12  | Volumes and persistent storage             | Intermediate |
| 13  | Environment variables and secrets          | Intermediate |
| 14  | Cgroups and resource limits                | Advanced     |
| 15  | Container security                         | Advanced     |
| 16  | Docker Compose                             | Hands-on     |
| 17  | Container registries and AWS ECR           | Production   |
| 18  | CI/CD with GitHub Actions                  | Production   |
| 19  | Containers in Kubernetes                   | Production   |
| 20  | Monitoring and logging                     | Production   |
| 21  | Troubleshooting scenarios                  | Production   |
| 22  | Production architecture and best practices | Advanced     |
| 23  | Guided practical labs                      | Assessment   |
| 24  | Interview questions                        | Assessment   |
| 25  | Final production capstone                  | Project      |

## 1. Why were containers introduced?

Before widespread container adoption, application deployment often depended heavily on the configuration of individual servers.

Consider a Python application.

It requires:

```
Python 3.12
Flask
Gunicorn
Supporting Python packages
System libraries
Environment configuration
```

A developer builds the application on a laptop.

It runs successfully.

But when deployed to a Linux server, it fails.

### 1.1 The traditional deployment problem

```
Developer laptop
   |
   +-- Python 3.12
   +-- Compatible dependencies
   +-- Application works
   |
   v
Deployment to production server
   |
   +-- Different Python version
   +-- Different libraries
   +-- Different configuration
   |
   v
Application fails
```

This is an example of **environment drift**.

The source code may be correct, but the execution environment differs.

### 1.2 Why manual server configuration becomes difficult

Imagine a company operating 50 application servers.

Every server needs:

- Correct runtime versions.
- Identical application dependencies.
- Compatible operating-system libraries.
- Consistent configuration.
- Correct deployment artifacts.

If these are managed manually, differences can accumulate.

This increases troubleshooting time, deployment risk, and operational cost.

### 1.3 How containers address the problem

Instead of installing every application dependency manually on every server, build a container image:

```
Application source code
          |
          v
Dockerfile
          |
          v
Container image
          |
          +-- Application
          +-- Runtime
          +-- Libraries
          +-- Dependencies
          |
          v
Run image on compatible container hosts
```

The image supplies a reproducible userspace environment.

The host still supplies the kernel and relevant runtime functionality.

### 1.4 What containers solve—and what they don't

| Problem                | How containers help                    | Limitation                                   |
| ---------------------- | -------------------------------------- | -------------------------------------------- |
| Dependency differences | Package runtime and dependencies       | Host kernel compatibility still matters      |
| Repeated deployment    | Run versioned images                   | Configuration must still be correct          |
| Application isolation  | Separate process/resource contexts     | Not equivalent to a separate VM kernel       |
| Fast replacement       | Create another container from an image | Application startup time still matters       |
| Rollbacks              | Deploy an earlier image                | Database and state changes may not roll back |
| Scaling                | Start additional instances             | Requires networking and capacity             |
| Reproducibility        | Version-controlled build instructions  | Unpinned dependencies can still drift        |

**Production insight:** Containers do not automatically make applications reliable. They make certain deployment and isolation problems easier to manage.

## 2. Containers vs virtual machines

A container is not simply a lightweight virtual machine.

They have different execution models.

### 2.1 Virtual machine architecture

```
Physical server
      |
   Hypervisor
      |
  +---+-------------------+
  |                       |
  VM A                    VM B
  |                       |
  Guest OS                Guest OS
  Kernel A                Kernel B
  Application A           Application B
```

Each conventional VM runs a separate guest kernel.

### 2.2 Linux container architecture

```
Linux host
    |
Shared Linux kernel
    |
+---+-------------------+
|                       |
Container A             Container B
|                       |
App + dependencies      App + dependencies
|                       |
Namespaces/cgroups      Namespaces/cgroups
```

Containers share the host kernel while maintaining selected isolated resource views.

### 2.3 Technical comparison

| Feature                 | Container                                | Virtual machine                              |
| ----------------------- | ---------------------------------------- | -------------------------------------------- |
| Kernel                  | Shared                                   | Separate guest kernel                        |
| Isolation               | Namespaces and security controls         | Hypervisor and guest isolation               |
| Startup                 | Often seconds or less                    | Often longer due to guest boot               |
| Image/storage footprint | Frequently smaller                       | Often includes full guest OS                 |
| Resource overhead       | Usually lower                            | Usually higher                               |
| OS flexibility          | Host-kernel compatibility required       | Can use separate supported guest OS          |
| Resource limits         | Cgroups and runtime settings             | Virtual hardware allocation                  |
| Security boundary       | Shared-kernel exposure                   | Separate guest boundary                      |
| Common usage            | Microservices, CI jobs, web applications | Infrastructure isolation, mixed OS workloads |

Containers running through Docker Desktop on macOS or Windows typically use a Linux VM behind the scenes. The Linux containers still depend on a Linux kernel.

### When companies use both

```
AWS EC2 virtual machine
       |
       v
Linux operating system
       |
       v
Docker / containerd
       |
       +-- Nginx container
       +-- Django API container
       +-- Background worker container
```

The EC2 instance provides the machine-level isolation boundary.

Containers provide application-level packaging and workload isolation inside the guest.

## 3. How containers work internally

A Linux container is fundamentally a process or group of processes with a specially configured execution environment.

The kernel doesn't need a separate "container machine" abstraction.

Instead, the runtime combines existing Linux facilities.

### 3.1 The five foundational components

| Component                  | Responsibility                                          |
| -------------------------- | ------------------------------------------------------- |
| Namespaces                 | Isolate PID, network, mount and other resource views    |
| Cgroups                    | Account for and control CPU, memory, I/O and task usage |
| Root filesystem            | Supply application files and libraries                  |
| Capabilities, seccomp, LSM | Restrict privileged actions and system calls            |
| Container runtime          | Configure the environment and start the process         |

### 3.2 Container creation lifecycle

```
docker run IMAGE
       |
       v
Docker daemon receives request
       |
       v
Resolve/pull image if necessary
       |
       v
Prepare root filesystem
       |
       v
Configure namespaces
       |
       v
Configure cgroups
       |
       v
Apply capabilities and security policies
       |
       v
Configure mounts and networking
       |
       v
Start container process
       |
       v
Monitor lifecycle and exit status
```

### 3.3 What is actually running?

Suppose you execute:

```
docker run --rm alpine:latest sleep 60
```

The host kernel executes a `sleep` process.

Its container runtime has configured the process's namespace memberships, filesystem root, cgroup membership, and security restrictions.

It is not running a complete second Linux operating system.

### 3.4 The role of PID 1

Inside a container's private PID namespace, the main process commonly has PID 1.

PID 1 has special process-management and signal-handling responsibilities.

This matters because graceful shutdown requires applications to handle termination signals and manage child processes correctly.

For some images, an init helper is useful:

```
docker run --rm --init alpine:latest sleep 30
```

The `--init` option inserts a small init process to improve signal handling and child-process reaping in suitable workloads.

### 3.5 OCI standards

The Open Container Initiative defines specifications for image formats, runtimes, and distribution.

These standards help different container tools interoperate. 

[image](https://www.google.com/s2/favicons?domain=https://opencontainers.org\&sz=32)

Open Container Initiative+2



Key specifications:

- **Image Specification:** How container images are represented.
- **Runtime Specification:** How an unpacked runtime bundle is configured and executed.
- **Distribution Specification:** How images are distributed through compatible registries.

This is why container technology is broader than Docker alone.

## 4. Docker architecture: Docker CLI, Docker Engine, containerd and runc

Docker is a container development and operations platform, not the Linux kernel feature itself.

### 4.1 Docker components

```
Developer / Administrator
          |
          v
       docker CLI
          |
          v
      Docker API
          |
          v
    dockerd (Docker Engine)
          |
          v
        containerd
          |
          v
      OCI Runtime
      (often runc)
          |
          v
       Linux Kernel
          |
          v
    Container processes
```

Docker Engine manages images, containers, networks, volumes, and related resources. 

[image](https://www.google.com/s2/favicons?domain=https://docs.docker.com\&sz=32)

Docker Docs



### 4.2 Responsibilities

| Component      | Role                                                   |
| -------------- | ------------------------------------------------------ |
| `docker`       | Client for Docker Engine APIs                          |
| `dockerd`      | Docker daemon managing Docker objects                  |
| `containerd`   | Container lifecycle and image-related runtime services |
| `runc`         | Common low-level OCI runtime                           |
| Linux kernel   | Executes processes and enforces isolation              |
| Docker Compose | Defines multi-container applications                   |

### 4.3 Does Kubernetes require Docker Engine?

No.

Modern Kubernetes uses compatible container runtimes through the Container Runtime Interface (CRI).

Common runtimes include containerd and CRI-O.

Docker Engine can be used separately to build and test images, but Kubernetes does not require a Docker daemon on every worker node. 

[image](https://www.google.com/s2/favicons?domain=https://kubernetes.io\&sz=32)

Kubernetes



### 4.4 Docker is not the only container tool

| Tool       | Common role                                                 |
| ---------- | ----------------------------------------------------------- |
| Docker     | Build, run and manage containers                            |
| Podman     | Daemonless-style container management with rootless support |
| Buildah    | Container image building                                    |
| containerd | Container runtime infrastructure                            |
| CRI-O      | Kubernetes-focused container runtime                        |
| runc       | Low-level OCI runtime                                       |
| nerdctl    | Docker-like CLI for containerd                              |
| Kubernetes | Container orchestration                                     |

**Interview insight:** Docker provides convenient container workflows; the Linux kernel supplies the underlying process isolation and resource management.

## 5. Docker images vs containers

One of the first concepts to master is the difference between an **image** and a **container**.

A container image is a packaged, mostly immutable artifact.

A container is an execution instance created from an image.

### 5.1 Comparison

| Image                                   | Container                                         |
| --------------------------------------- | ------------------------------------------------- |
| Template/artifact                       | Running or stopped instance                       |
| Contains filesystem layers and metadata | Has process state and writable filesystem state   |
| Built from Dockerfile or other tooling  | Created using a runtime                           |
| Can be stored in a registry             | Managed on a container host                       |
| Can create many containers              | Usually created from one selected image reference |

### 5.2 Example

```
Image: myapp:1.0
       |
       +-- Container A
       |
       +-- Container B
       |
       +-- Container C
```

All three containers can use the same underlying read-only image layers while maintaining separate writable layers.

### 5.3 Essential commands

Pull an image:

```
docker pull nginx:alpine
```

List images:

```
docker image ls
```

Create and start:

```
docker run -d --name web-demo nginx:alpine
```

List running containers:

```
docker ps
```

List all containers:

```
docker ps -a
```

Inspect image:

```
docker image inspect nginx:alpine
```

Inspect container:

```
docker inspect web-demo
```

Stop:

```
docker stop web-demo
```

Remove:

```
docker rm web-demo
```

### 5.4 Tags vs digests

A tag is a human-readable reference:

```
myapp:1.0
myapp:latest
```

A digest identifies image content:

```
myapp@sha256:...
```

Tags can be moved to point to different image content.

A digest is content-addressed and provides stronger deployment reproducibility.

**Production recommendation:** Prefer release-specific image references and record the deployed digest. Avoid relying on `latest` when deterministic rollbacks matter.

## 6. Image layers and copy-on-write

Container images use layered filesystem representations.

### 6.1 Image layer architecture

```
Container filesystem view
          |
   Writable container layer
          |
   Read-only application layer
          |
   Read-only dependencies layer
          |
   Read-only base image layers
```

When a running container modifies a file from a read-only image layer, the storage driver may use copy-on-write behavior to produce writable filesystem state for that container.

The exact implementation depends on the Docker/containerd image store, snapshotter, and filesystem backend. 

[image](https://www.google.com/s2/favicons?domain=https://docs.docker.com\&sz=32)

Docker Docs+1



### 6.2 Why layers matter

Layers support:

- Image reuse.
- Build caching.
- Reduced redundant transfers.
- Shared storage for common image content.
- Efficient image distribution.

### 6.3 Inspect image history

```
docker history nginx:alpine
```

Inspect storage consumption:

```
docker system df
```

### 6.4 What happens when a container is removed?

Data stored only in its writable layer generally disappears when that container is removed.

Data stored in a correctly configured Docker volume remains independently managed.

Therefore:

**Do not store important persistent application data exclusively in a container's writable layer.**

## 7. Install Docker on Ubuntu and Amazon Linux 2023

Use a disposable Linux VM for these installation exercises.

### 7.1 Ubuntu: Distribution-packaged Docker

A straightforward lab installation is:

```
sudo apt update
sudo apt install -y docker.io
```

Start and enable:

```
sudo systemctl enable --now docker
```

Verify:

```
sudo docker version
```

```
sudo docker info
```

Ubuntu documents its distribution-packaged Docker setup. 

[image](https://www.google.com/s2/favicons?domain=https://ubuntu.com\&sz=32)

Ubuntu Server documentation



For production environments requiring a particular Docker Engine release, Buildx, or Compose plugin version, follow the official Docker Engine apt-repository installation instructions rather than mixing package sources. 

[image](https://www.google.com/s2/favicons?domain=https://docs.docker.com\&sz=32)

Docker Docs



### 7.2 Amazon Linux 2023

```
sudo dnf install -y docker
```

```
sudo systemctl enable --now docker
```

```
sudo docker version
```

Amazon Linux uses `dnf`, not `apt`.

### 7.3 Test the installation

```
sudo docker run --rm hello-world
```

This pulls a test image if necessary and executes a container.

A successful test confirms that the client can communicate with the daemon and execute a simple container.

### 7.4 Run Docker without sudo?

Adding a user to the `docker` group can grant access to the Docker daemon:

```
sudo usermod -aG docker "$USER"
```

After a new login session, the user may be able to run Docker commands without sudo.

**Security warning:** Membership in the Docker group is effectively root-equivalent on a typical rootful Docker Engine installation.

Do not casually grant it to untrusted users. Rootless Docker is another option when supported and suitable.

## 8. Container lifecycle and Docker commands

A container's lifecycle can involve creation, execution, stopping, and removal.

### 8.1 Lifecycle

```
Image
  |
docker create
  |
Created container
  |
docker start
  |
Running container
  |
  +-- docker pause/unpause
  |
  +-- docker stop
  |
Stopped container
  |
docker start again
  |
docker rm
  |
Removed container
```

A container that exits naturally moves to an exited state.

### 8.2 Run a web server

```
docker run -d \
  --name nginx-lab \
  -p 127.0.0.1:8080:80 \
  nginx:alpine
```

Interpretation:

| Option                 | Meaning                                              |
| ---------------------- | ---------------------------------------------------- |
| `run`                  | Create and start a container                         |
| `-d`                   | Detached mode                                        |
| `--name`               | Container name                                       |
| `-p 127.0.0.1:8080:80` | Publish container port 80 at host loopback port 8080 |
| `nginx:alpine`         | Image reference                                      |

### 8.3 Test the application

```
curl -I http://127.0.0.1:8080
```

Expected:

```
HTTP/1.1 200 OK
```

### 8.4 Inspect

```
docker ps
```

```
docker logs --tail 50 nginx-lab
```

```
docker port nginx-lab
```

```
docker stats --no-stream nginx-lab
```

### 8.5 Execute a command inside

```
docker exec nginx-lab nginx -v
```

For an interactive shell:

```
docker exec -it nginx-lab sh
```

Many Alpine-based images do not contain Bash.

### 8.6 Difference between `run`, `start`, and `exec`

| Command        | What happens                                            |
| -------------- | ------------------------------------------------------- |
| `docker run`   | Create and start a new container                        |
| `docker start` | Start an existing stopped container                     |
| `docker exec`  | Execute an additional process in a running container    |
| `docker stop`  | Request graceful shutdown, then force-stop if necessary |
| `docker kill`  | Send a signal, `SIGKILL` by default                     |
| `docker rm`    | Remove an existing container                            |
| `docker logs`  | Read available container logs                           |

### 8.7 Cleanup

```
docker stop nginx-lab
docker rm nginx-lab
```

Never use indiscriminate removal commands on hosts running other workloads.

## 9. Dockerfile — Build your own container image

A Dockerfile describes how to build an image.

We'll create a small Flask application with a health endpoint.

### 9.1 Project structure

```
flask-container-lab/
├── app.py
├── requirements.txt
├── Dockerfile
└── .dockerignore
```

### 9.2 Create application

`app.py`:

```
from flask import Flask, jsonifyapp = Flask(__name__)@app.get("/")def home():    return jsonify(        application="container-lab",        message="Hello from a container"    )@app.get("/health")def health():    return jsonify(status="healthy")
```

### 9.3 Requirements

`requirements.txt`:

```
Flask>=3.1,<4
gunicorn>=23,<26
```

For production, lock and verify specific dependency versions using a controlled dependency-management process.

### 9.4 Dockerfile

```
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN groupadd --system appgroup \
    && useradd --system \
       --gid appgroup \
       --home-dir /app \
       --shell /usr/sbin/nologin \
       appuser

COPY requirements.txt .

RUN pip install --no-cache-dir \
    -r requirements.txt

COPY --chown=appuser:appgroup app.py .

USER appuser

EXPOSE 8000

CMD ["gunicorn", \
     "--bind", "0.0.0.0:8000", \
     "--workers", "2", \
     "app:app"]
```

This illustrates a non-root application runtime. Production builds should additionally pin base-image digests, dependency versions, and review operating-system packages.

### 9.5 Explain every instruction

| Instruction | Purpose                          |
| ----------- | -------------------------------- |
| `FROM`      | Select base image                |
| `ENV`       | Set image environment defaults   |
| `WORKDIR`   | Set working directory            |
| `RUN`       | Execute build steps              |
| `COPY`      | Add local build-context files    |
| `USER`      | Select runtime user              |
| `EXPOSE`    | Document intended container port |
| `CMD`       | Define default command           |

### 9.6 `.dockerignore`

```
.git
.github
.venv
__pycache__
*.pyc
.env
.env.*
!.env.example
*.log
```

The purpose is to keep unnecessary or sensitive files out of the build context.

Do not rely on `.dockerignore` as the only secret-protection control.

### 9.7 Build the image

```
docker build -t flask-container-lab:1.0 .
```

### 9.8 Run it

```
docker run -d \
  --name flask-lab \
  --restart unless-stopped \
  -p 127.0.0.1:8000:8000 \
  flask-container-lab:1.0
```

### 9.9 Verify

```
curl --fail http://127.0.0.1:8000/health
```

Expected:

```
{"status":"healthy"}
```

Check:

```
docker logs --tail 50 flask-lab
```

### 9.10 Stop and clean up

```
docker stop flask-lab
docker rm flask-lab
```

The built image remains available until removed separately.

## 10. Building efficient and secure images

A working image is only the starting point.

Production images should be reproducible, secure, reasonably small, and easy to maintain.

### 10.1 Layer caching

Compare:

```
COPY . .
RUN pip install -r requirements.txt
```

with:

```
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
```

The second pattern often produces better build-cache reuse.

If application source changes but requirements remain unchanged, the dependency-installation layer may remain reusable.

### 10.2 Multi-stage builds

Multi-stage builds separate build-time tools from the final runtime environment.

For a frontend:

```
FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=build \
  /app/dist/ \
  /usr/share/nginx/html/

EXPOSE 80
```

The final image contains the built frontend assets and Nginx, not the complete Node.js build toolchain.

This is particularly useful for React/Vite applications.

### 10.3 Why image size matters

Smaller images can help reduce:

- Registry transfer volume.
- Image pull time.
- Storage consumption.
- Some unnecessary runtime dependencies.

However, the smallest image is not always the best.

A minimal image may lack useful debugging tools, compatible system libraries, or required certificate bundles.

Choose the smallest **appropriate supported runtime image**, not merely the smallest possible image.

### 10.4 Production build checklist

- Use trusted base images.
- Pin important dependencies and versions.
- Prefer image digests for reproducible deployments.
- Run as a non-root user where practical.
- Keep secrets out of build layers.
- Use `.dockerignore`.
- Avoid unnecessary packages.
- Scan images for vulnerabilities.
- Generate an SBOM where required.
- Sign or attest images according to deployment policy.
- Rebuild regularly to receive security updates.

### 10.5 `ENTRYPOINT` vs `CMD`

`ENTRYPOINT` identifies the main executable or entrypoint behavior.

`CMD` supplies the default command or arguments, depending on how the image is configured.

Example:

```
ENTRYPOINT ["python"]
CMD ["app.py"]
```

The default execution is:

```
python app.py
```

The exec form is generally preferable when you want clear signal propagation and argument handling.

Avoid unnecessary shell wrappers that obscure exit codes or swallow termination signals.

## 11. Container networking

Networking is one of the most common sources of container deployment problems.

Docker uses container networks to connect applications to other containers, host services, and external networks. 

[image](https://www.google.com/s2/favicons?domain=https://docs.docker.com\&sz=32)

Docker Docs



### 11.1 Common Docker network modes

| Mode                   | Behavior                                                             | Typical use                |
| ---------------------- | -------------------------------------------------------------------- | -------------------------- |
| Bridge                 | Containers connect through a virtual bridge network                  | Single-host applications   |
| Host                   | Container shares host network namespace on supported Linux setups    | Specialized workloads      |
| None                   | No ordinary external network configuration                           | Restricted test workloads  |
| Overlay                | Network spanning multiple Docker hosts under supported orchestration | Multi-host deployments     |
| Custom network drivers | Driver-dependent networking                                          | Specialized infrastructure |

### 11.2 Bridge networking

Example:

```
                  Linux host
                      |
                  docker bridge
                      |
              +-------+-------+
              |               |
          Container A     Container B
          172.18.0.2      172.18.0.3
```

Container IP addresses are assigned according to network configuration and may change.

### 11.3 Create your own network

```
docker network create app-net
```

Run two containers:

```
docker run -d \
  --name backend \
  --network app-net \
  nginx:alpine
```

```
docker run --rm \
  --network app-net \
  curlimages/curl \
  http://backend/
```

Containers on the user-defined bridge network can commonly resolve each other by container name through Docker's embedded DNS.

### 11.4 Publish a port

```
docker run -d \
  --name public-demo \
  -p 8080:80 \
  nginx:alpine
```

By default, this may bind the published port on all applicable host interfaces.

For a host-local reverse proxy, prefer an explicitly restricted mapping:

```
-p 127.0.0.1:8080:80
```

Always consider Docker networking behavior alongside host firewalls and cloud security groups.

### 11.5 `EXPOSE` vs `-p`

These are not equivalent.

```
EXPOSE 8000
```

Documents the intended container port but does not itself publish the port on the host.

```
docker run -p 8000:8000 IMAGE
```

Creates host-side port publishing.

### 11.6 Why localhost causes confusion

Suppose two containers run independently:

```
Frontend container
   |
localhost:8000
   |
Frontend container's own loopback
```

That address does not automatically reach another container.

On a shared Docker network, use a suitable container or service name:

```
http://backend:8000
```

### 11.7 Networking troubleshooting

```
docker network ls
```

```
docker network inspect app-net
```

```
docker port backend
```

```
docker logs backend
```

Verify application binding:

```
127.0.0.1:8000   Only within that container's loopback
0.0.0.0:8000     All appropriate interfaces inside container
```

The second form can enable communication through a Docker bridge network, subject to filtering and configuration.

## 12. Container storage and persistent volumes

**Container storage is a major reliability topic.**

Containers are designed to be replaceable, but important application data must survive replacement.

### 12.1 Writable layer vs persistent volume

```
Container
  |
  +-- Writable layer
  |      Temporary container-local data
  |
  +-- Mounted volume
         Persistent application data
```

### 12.2 Named Docker volume

Create a volume:

```
docker volume create app-data
```

Mount it:

```
docker run --rm \
  -v app-data:/data \
  alpine:latest \
  sh -c 'echo persistent > /data/message.txt'
```

Launch another container:

```
docker run --rm \
  -v app-data:/data \
  alpine:latest \
  cat /data/message.txt
```

Expected:

```
persistent
```

The first container has been removed, but the named volume remains.

### 12.3 Bind mount

A bind mount maps a host filesystem path into a container.

Example:

```
docker run --rm \
  --mount type=bind,src="$PWD",dst=/workspace,readonly \
  alpine:latest \
  ls /workspace
```

### 12.4 Comparison

| Storage type             | Advantages                               | Risks/limitations                        |
| ------------------------ | ---------------------------------------- | ---------------------------------------- |
| Writable container layer | Automatic and convenient                 | Tied to container lifecycle              |
| Named volume             | Docker-managed persistent storage        | Requires backup and lifecycle management |
| Bind mount               | Explicit host-path integration           | Host permissions and path coupling       |
| Network storage          | Shared/persistent beyond a host          | Network and consistency considerations   |
| Managed database         | Separates data lifecycle from containers | Additional service and cost              |

### 12.5 Database persistence

Avoid:

```
docker run postgres
```

as a complete production storage strategy.

A database requires suitable persistent storage, backups, recovery procedures, permissions, and lifecycle management.

Volumes preserve data across container removal, but **volumes are not backups**.

A deletion, filesystem corruption, or compromised application can also affect volume data.

### 12.6 Operational warning

Commands such as:

```
docker compose down -v
```

can remove Docker-managed named volumes associated with a Compose project.

That can destroy important application data.

Don't run volume-removal commands against stateful production environments without understanding the exact resources affected.

## 13. Environment variables, configuration, and secrets

Containers commonly receive configuration at creation time.

### 13.1 Environment variables

```
docker run --rm \
  -e APP_ENV=staging \
  alpine:latest \
  sh -c 'echo "$APP_ENV"'
```

### 13.2 Environment file

Example `app.env`:

```
APP_ENV=production
LOG_LEVEL=INFO
APP_PORT=8000
```

Run:

```
docker run --rm \
  --env-file app.env \
  alpine:latest env
```

Use only non-sensitive values in this lab because printing the complete environment can reveal secrets.

### 13.3 Secrets are different

Sensitive values may include:

- Database passwords.
- API tokens.
- Signing keys.
- Service credentials.

Environment variables are convenient, but they are not encrypted secret storage.

Container configuration and sufficiently privileged introspection may expose them.

For production, use an appropriate secrets-management solution, secure file mounts, workload identity, or runtime-specific secret mechanism.

### 13.4 Immutable configuration principle

An existing container does not automatically receive new environment variables merely because you edit an `.env` file.

Typically, you recreate the container with the updated configuration.

This is an important reason to manage application configuration through version-controlled deployment definitions rather than manual edits.

## 14. Resource limits and health checks

Containers share host resources, so they need appropriate controls.

### 14.1 Memory limit

```
docker run -d \
  --name limited-web \
  --memory=512m \
  nginx:alpine
```

### 14.2 CPU limit

```
docker run -d \
  --name limited-cpu \
  --cpus=1 \
  nginx:alpine
```

### 14.3 Process limit

```
docker run -d \
  --name limited-pids \
  --pids-limit=100 \
  nginx:alpine
```

### 14.4 Combined limits

```
docker run -d \
  --name controlled-app \
  --memory=512m \
  --cpus=1 \
  --pids-limit=128 \
  -p 127.0.0.1:8080:80 \
  nginx:alpine
```

Inspect:

```
docker stats --no-stream controlled-app
```

These flags configure relevant kernel resource controls where supported.

### 14.5 Health checks

A process can be running while the application is broken.

For example:

```
Container state: running
HTTP health endpoint: 500
Database connection: failed
```

A health check tests application-level behavior.

For a Python image that includes Python's standard library:

```
HEALTHCHECK --interval=30s \
  --timeout=5s \
  --start-period=20s \
  --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health', timeout=3)"
```

A failed Docker health check marks a container unhealthy, but ordinary standalone Docker does **not** automatically restart it solely for being unhealthy.

That behavior requires an appropriate external controller, orchestration mechanism, or explicit operational automation.

### 14.6 Restart policies

```
docker run -d \
  --restart unless-stopped \
  --name app \
  nginx:alpine
```

Restart policies deal with container lifecycle, not complete application readiness.

Use health checks, deployment verification, and monitoring in addition to restart policies.

## 15. Container security

Containers provide isolation, but a container should not be treated as a perfect security boundary.

The kernel is shared, and container configurations can expose sensitive host resources.

### 15.1 Major security risks

| Risk                    | Example                                         |
| ----------------------- | ----------------------------------------------- |
| Running as root         | Application has unnecessary privileged identity |
| Privileged container    | Broad host-level capabilities exposed           |
| Host socket mounts      | Docker API access enables powerful host actions |
| Vulnerable base image   | Known exploitable library/package               |
| Untrusted image         | Malicious startup code                          |
| Writable host mount     | Container can modify host files                 |
| Exposed service port    | Internal service publicly reachable             |
| Leaked secrets          | Credentials embedded in image or environment    |
| Missing resource limits | Workload exhausts host resources                |

### 15.2 Run as non-root

In a Dockerfile:

```
USER appuser
```

Or through runtime configuration:

```
docker run --rm \
  --user 10001:10001 \
  alpine:latest \
  id
```

The application must be compatible with its runtime user and file permissions.

### 15.3 Read-only root filesystem

```
docker run --rm \
  --read-only \
  --tmpfs /tmp \
  alpine:latest \
  sh -c 'echo test > /tmp/test && cat /tmp/test'
```

This reduces the writable filesystem surface.

It may require explicitly providing writable paths needed by the application.

### 15.4 Linux capabilities

Containers may receive a subset of Linux capabilities.

A stricter starting point for suitable workloads is:

```
--cap-drop ALL
```

Add back only capabilities proven necessary.

Do not run every application with unrestricted capabilities.

### 15.5 Seccomp and Linux Security Modules

- **Seccomp:** Restricts allowed system calls.
- **AppArmor:** Applies applicable mandatory access-control profiles.
- **SELinux:** Applies security labels and access policy.
- **User namespaces:** Support UID/GID mapping and scoped capabilities.

These protections complement namespaces and cgroups.

### 15.6 Docker daemon security

The Docker API is highly privileged in ordinary rootful configurations.

Never expose an unauthenticated Docker daemon TCP socket publicly.

Do not mount:

```
/var/run/docker.sock
```

into arbitrary application containers.

Access to that socket often provides host-root-equivalent control.

### 15.7 Production hardening example

For a compatible Nginx-based container:

```
docker run -d \
  --name secure-web \
  --read-only \
  --tmpfs /tmp \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --memory=256m \
  --pids-limit=100 \
  -p 127.0.0.1:8080:8080 \
  nginxinc/nginx-unprivileged:alpine
```

This is an illustrative hardening profile; image defaults, writable directories, exposed port, and runtime support must be validated for the chosen image. An application that requires additional capabilities or writable paths can fail under these restrictions.

**Security engineering principle:** Test hardened configurations against real application behavior instead of assuming that more restrictions always produce a working secure deployment.

## 16. Docker Compose — Multi-container applications

Docker Compose defines multi-container applications declaratively in YAML.

Rather than manually running several `docker run` commands, you describe their services, networks, volumes, and configuration in one file.

### 16.1 Example architecture

```
Docker Compose application
         |
         +-- web service
         |
         +-- backend service
         |
         +-- database service
         |
         +-- private network
         |
         +-- persistent database volume
```

### 16.2 Example Compose application

Assume the Flask project from Section 9 has a valid Dockerfile.

Create `compose.yaml`:

```
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - api
    networks:
      - appnet

  api:
    build: .
    environment:
      APP_ENV: production
    expose:
      - "8000"
    networks:
      - appnet

networks:
  appnet:
    driver: bridge
```

Create `nginx.conf`:

```
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://api:8000;

        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For
            $proxy_add_x_forwarded_for;
    }
}
```

### 16.3 What is happening?

- Compose creates the application network.
- The API service is built from the local Dockerfile.
- Nginx connects to the API using service DNS name `api`.
- Only Nginx is published to the host at port 8080.
- The API remains available within the application network.

### 16.4 Start

```
docker compose up -d --build
```

Verify:

```
docker compose ps
```

```
docker compose logs --tail=100
```

Test:

```
curl http://127.0.0.1:8080/health
```

### 16.5 Important `depends_on` limitation

A basic `depends_on` relationship controls startup ordering, not full application readiness.

For readiness-dependent applications, use appropriate health checks and Compose dependency conditions where supported.

### 16.6 Useful commands

| Command                        | Purpose                                     |
| ------------------------------ | ------------------------------------------- |
| `docker compose up -d`         | Start services                              |
| `docker compose up -d --build` | Build and start                             |
| `docker compose ps`            | Show service containers                     |
| `docker compose logs -f`       | Follow logs                                 |
| `docker compose exec api sh`   | Execute inside API                          |
| `docker compose config`        | Validate/render configuration               |
| `docker compose down`          | Stop/remove project containers and networks |
| `docker compose pull`          | Pull referenced images                      |

Do not use `down -v` casually where database or other persistent volume data matters.

## 17. Container registries and AWS ECR

A registry stores container images for later retrieval.

Common examples include:

- Docker Hub.
- Amazon Elastic Container Registry (ECR).
- GitHub Container Registry (GHCR).
- Azure Container Registry (ACR).
- Private OCI-compatible registries.

### 17.1 Image distribution flow

```
Developer
    |
Docker build
    |
Image tag
    |
Registry authentication
    |
Docker push
    |
Container registry
    |
Docker pull on deployment host
    |
Container start
```

### 17.2 AWS ECR example

Assume an AWS account, region, and ECR repository are already configured.

Authenticate Docker using the AWS CLI:

```
aws ecr get-login-password \
  --region ap-south-1 |
docker login \
  --username AWS \
  --password-stdin \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com
```

Replace `ACCOUNT_ID` with your authorized AWS account ID.

### 17.3 Tag

```
docker tag flask-container-lab:1.0 \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com/flask-lab:1.0
```

### 17.4 Push

```
docker push \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com/flask-lab:1.0
```

### 17.5 Pull on EC2

```
docker pull \
  ACCOUNT_ID.dkr.ecr.ap-south-1.amazonaws.com/flask-lab:1.0
```

Use an appropriate EC2 instance role and minimal required ECR access permissions.

### 17.6 Registry security

Production registries should have:

- Restricted push permissions.
- Controlled image retention.
- Vulnerability scanning.
- Immutable or governed release tags.
- Image signing or attestation where required.
- Audit logging.
- Automated credential management.

A pushed image is an artifact, not proof that the application passed its tests.

## 18. Containers in CI/CD

Containerization improves CI/CD by creating deployable images that can move through testing and release stages.

### 18.1 Production pipeline

```
Developer pushes commit
          |
          v
GitHub Actions
          |
          +-- Unit tests
          +-- Dependency checks
          +-- Build image
          +-- Container smoke tests
          +-- Security checks
          |
          v
Push approved image to ECR
          |
          v
Deploy to EC2 / ECS / Kubernetes
          |
          v
Readiness and application checks
          |
          v
Monitor release
          |
          v
Rollback if necessary
```

### 18.2 Why build once and deploy the same image?

Suppose CI builds one image, staging tests it, and production receives a separately rebuilt image.

The production rebuild could resolve dependencies differently or produce different artifact contents.

An improved design promotes the same tested image digest between environments.

### 18.3 Basic GitHub Actions build validation

```
name: Container CI

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  container-test:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Build application image
        run: |
          docker build -t flask-lab:test .

      - name: Run smoke test
        run: |
          docker run -d \
            --name flask-ci \
            -p 127.0.0.1:18000:8000 \
            flask-lab:test

          for attempt in $(seq 1 20); do
            if curl -fsS \
              http://127.0.0.1:18000/health; then
              exit 0
            fi
            sleep 2
          done

          docker logs flask-ci
          exit 1

      - name: Cleanup
        if: always()
        run: |
          docker rm -f flask-ci || true
```

This workflow is a starting CI test, not a complete production deployment pipeline.

Production improvements should include:

- Pinned, reviewed action versions.
- Test and security gates.
- Minimal token permissions.
- Image provenance and signing.
- Release-specific tags/digests.
- AWS OIDC authentication.
- Protected deployment environments.
- Rollout checks and rollback.

## 19. Containers in Kubernetes

Docker and Kubernetes solve different layers of the application lifecycle.

Docker Engine can build and run containers on a host.

Kubernetes orchestrates workloads across a cluster.

### 19.1 Why orchestration becomes necessary

Imagine a company running 100 containers across 20 servers.

You need to answer:

- Which server should run each workload?
- What if a server fails?
- How do users discover service instances?
- How do new application versions roll out?
- How are CPU and memory requirements managed?
- How are unhealthy instances replaced?
- How is traffic routed to ready instances?

A container runtime alone doesn't solve all these orchestration problems.

### 19.2 Kubernetes architecture

```
Kubernetes control plane
          |
          v
       Scheduler
          |
          v
        Kubelet
          |
          v
Container runtime (containerd / CRI-O)
          |
          v
Linux kernel
          |
          v
Container processes
```

### 19.3 Pod vs container

A **Pod** is the basic Kubernetes workload unit.

A Pod can contain one or more containers.

Containers in the same Pod normally share a network namespace, allowing communication through `localhost`, while retaining separate container filesystem environments. 

[image](https://www.google.com/s2/favicons?domain=https://kubernetes.io\&sz=32)

Kubernetes



### 19.4 Example Deployment

```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: flask-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: flask-api
  template:
    metadata:
      labels:
        app: flask-api
    spec:
      containers:
        - name: api
          image: registry.example.com/flask-api:1.0
          ports:
            - containerPort: 8000
          resources:
            requests:
              cpu: "250m"
              memory: "128Mi"
            limits:
              cpu: "1"
              memory: "512Mi"
          readinessProbe:
            httpGet:
              path: /health
              port: 8000
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /health
              port: 8000
            periodSeconds: 10
```

Replace the illustrative image name with an actual image published to a registry accessible to the cluster.

### 19.5 Why readiness and liveness differ

- **Readiness:** Determines whether an instance should receive normal service traffic.
- **Liveness:** Determines whether the container should be restarted when its health check fails.
- **Startup:** Gives an application more time to initialize before ordinary readiness/liveness checks begin.

The same lightweight `/health` path is useful for learning, but production systems should design probe semantics carefully. For example, a temporary database outage should not necessarily cause all application processes to be repeatedly restarted. 

[image](https://www.google.com/s2/favicons?domain=https://kubernetes.io\&sz=32)

Kubernetes



### 19.6 Kubernetes debugging

```
kubectl get pods -A
```

```
kubectl describe pod POD_NAME -n NAMESPACE
```

```
kubectl logs POD_NAME -n NAMESPACE
```

```
kubectl get events -n NAMESPACE \
  --sort-by=.metadata.creationTimestamp
```

### 19.7 Kubernetes vs Docker Compose

| Feature             | Docker Compose                         | Kubernetes                           |
| ------------------- | -------------------------------------- | ------------------------------------ |
| Primary focus       | Multi-container application definition | Cluster orchestration                |
| Typical scope       | One Docker environment/host            | Multiple nodes                       |
| Scheduling          | Limited compared with Kubernetes       | Cluster scheduler                    |
| Self-healing        | Primarily runtime restart behavior     | Controllers reconcile workload state |
| Service discovery   | Compose network DNS                    | Kubernetes Services and DNS          |
| Rolling deployments | Manual or external workflows           | Native Deployment controller support |
| Complexity          | Lower                                  | Higher                               |
| Typical use         | Development, labs, small deployments   | Larger managed production workloads  |

Do not introduce Kubernetes just because an application uses containers. Its complexity should be justified by operational requirements.

## 20. Container logging, monitoring, and observability

Running a container successfully is only one part of operating it.

You also need visibility into application behavior and resource consumption.

### 20.1 Logs

Inspect:

```
docker logs --tail 100 CONTAINER_NAME
```

Follow:

```
docker logs -f CONTAINER_NAME
```

Containerized applications commonly write structured logs to stdout and stderr.

The runtime's logging mechanism collects these streams according to its configured logging driver.

### 20.2 Metrics

Important measurements:

| Metric                    | Why it matters                         |
| ------------------------- | -------------------------------------- |
| CPU usage                 | Detect high CPU demand                 |
| CPU throttling            | Detect quota-related performance loss  |
| Memory usage              | Monitor pressure relative to limits    |
| OOM events                | Detect memory-limit failures           |
| Container restart count   | Detect crashes or unhealthy lifecycle  |
| Filesystem usage          | Avoid disk exhaustion                  |
| Network throughput/errors | Detect connectivity or capacity issues |
| Request latency           | Measure user-facing performance        |
| HTTP error rate           | Detect application failures            |

### 20.3 Container observability stack

```
Application containers
          |
          +-- stdout/stderr logs
          +-- Resource metrics
          +-- Application metrics
          +-- Distributed traces
          |
          v
Collection agents / exporters
          |
          v
Log and metrics backends
          |
          v
Dashboards and alerting
```

Common technologies include Prometheus, Grafana, OpenTelemetry, and managed monitoring services such as Amazon CloudWatch.

### 20.4 Inspect runtime storage

```
docker system df
```

```
docker volume ls
```

```
docker image ls
```

For cleanup, inspect resources before removing them.

Commands such as `docker system prune` may remove resources that are no longer referenced but still useful for operational recovery or future runs.

## 21. Production container troubleshooting

The goal is not to memorize commands. It is to identify the correct failing layer.

### Scenario 1 — Container exits immediately

**Symptoms:**

```
Exited (1)
```

**Likely causes:** Application exception, missing configuration, invalid entrypoint, or dependency failure.

**Diagnose:**

```
docker ps -a
docker logs --tail 100 CONTAINER_NAME
docker inspect CONTAINER_NAME \
  --format '{{.State.ExitCode}}'
```

**Fix:** Resolve the specific startup failure.

**Verification:** Container remains running, and its application health check succeeds.

### Scenario 2 — Container returns HTTP 502 through Nginx

**Possible causes:**

- Backend process stopped.
- Wrong upstream address or port.
- Incorrect container network.
- Proxy configuration mismatch.
- Backend startup failure.

**Diagnose:**

```
docker ps
docker logs --tail 100 backend
sudo nginx -t
sudo tail -n 100 /var/log/nginx/error.log
```

Check whether Nginx runs on the host or inside another container before choosing an upstream address.

### Scenario 3 — Image builds locally but fails in CI

**Possible causes:**

- Different build context.
- Missing files due to `.dockerignore`.
- Unpinned dependencies.
- Platform architecture mismatch.
- Missing credentials or build secrets.
- Case-sensitive path differences.

**Fix:** Use deterministic builds, controlled dependencies, and test the resulting image rather than relying only on successful compilation.

### Scenario 4 — Container OOMKilled

```
docker inspect CONTAINER_NAME \
  --format '{{.State.OOMKilled}}'
```

Check:

```
docker stats --no-stream
```

Investigate cgroup memory limits, application usage, worker concurrency, and leaks.

Do not assume that free RAM on the host prevents a container memory-limit failure.

### Scenario 5 — Container CPU throttling

Symptoms:

```
Host CPU: moderate
Application latency: high
CPU quota: low
```

Inspect cgroup `cpu.max` and `cpu.stat` for the running container.

Check whether throttling increases during application latency spikes.

Potential remediation may involve tuning CPU quota, scaling the service, or reducing computational work.

### Scenario 6 — Database data disappears after recreation

**Likely root cause:** Data was stored only in the container's writable layer.

**Fix:** Recover from a valid backup if available. Redesign the storage configuration with persistent volumes or managed database storage.

### Scenario 7 — Permission denied on bind mount

**Possible causes:**

- Host directory ownership.
- Container runtime UID/GID.
- User namespace mapping.
- Read-only bind mount.
- SELinux/AppArmor restrictions.

Check:

```
docker exec CONTAINER_NAME id
```

```
ls -ld /path/on/host
```

Inspect the mount configuration and relevant access-control policy.

Avoid using `chmod 777` as a generic fix.

### Scenario 8 — Container cannot connect to another container

Check:

```
docker network ls
```

```
docker network inspect NETWORK_NAME
```

Verify both containers are on the intended network and use the correct service name and port.

Remember that a container's `localhost` refers to its own network namespace unless namespaces are intentionally shared.

### Scenario 9 — Container constantly restarts

Inspect:

```
docker inspect CONTAINER_NAME \
  --format '{{.RestartCount}} {{.State.Status}}'
```

```
docker logs --tail 100 CONTAINER_NAME
```

A restart policy may be hiding a repeatedly failing application.

Do not interpret "container is running at the moment" as proof of reliability.

### Scenario 10 — EC2 is running but Docker is unavailable

Check the Docker daemon:

```
systemctl status docker
```

Inspect logs:

```
sudo journalctl -u docker -b -n 100
```

Potential causes include daemon configuration errors, filesystem exhaustion, storage-driver problems, runtime failures, or missing kernel functionality.

## 22. Production container architecture and engineering practices

Let's assemble a realistic architecture for an application with a React frontend, Django API, and PostgreSQL database.

### 22.1 Single-EC2 architecture

```
                   Internet
                      |
                 HTTPS :443
                      |
                 Host Nginx
                      |
             +--------+--------+
             |                 |
          Frontend           /api/
          static files         |
                               v
                         Django container
                         Gunicorn :8000
                               |
                               v
                         PostgreSQL
                         persistent storage
                               |
                     Backups and monitoring
```

This can be suitable for small applications, labs, and workloads where a single instance's availability characteristics are acceptable.

### 22.2 Higher-availability architecture

```
                Users
                  |
              Route 53
                  |
                  v
              AWS ALB
                  |
          +-------+-------+
          |               |
      Compute A       Compute B
          |               |
      API container   API container
          |               |
          +-------+-------+
                  |
             Database tier
                  |
              Backups

        ECR -> Versioned images
        CI/CD -> Controlled rollout
        Monitoring -> Health and alerts
```

This reduces dependence on a single application host, but additional design is required for application sessions, data consistency, storage, DNS, and infrastructure recovery.

### 22.3 Core production standards

| Area             | Recommended practice                        |
| ---------------- | ------------------------------------------- |
| Build            | Reproducible image builds                   |
| Versioning       | Immutable release references and digests    |
| Runtime identity | Non-root where practical                    |
| Security         | Least privilege, seccomp, LSM policies      |
| Networking       | Expose only necessary endpoints             |
| Storage          | Persistent volumes or managed data services |
| Configuration    | Explicit per-environment settings           |
| Secrets          | Secure secret-management mechanism          |
| Resources        | Measured CPU, memory, PID limits            |
| Health           | Meaningful readiness/liveness checks        |
| Logging          | Structured stdout/stderr collection         |
| Monitoring       | Metrics, alerts, and traces                 |
| Deployment       | Health gates and rollback                   |
| Recovery         | Tested backup/restore procedures            |

### 22.4 When not to use containers

Containers are not always the best choice.

Examples:

- A very small operational script might run more simply as a systemd service.
- An application requiring a different guest kernel may be better suited to a VM.
- Strong tenant isolation may justify VM-backed container execution.
- Stateful software with specialized storage or hardware requirements may require more careful containerization.
- Simple managed cloud services may eliminate the need to operate a container host yourself.

Choose containers when they solve a real deployment, packaging, isolation, or orchestration problem.

## 23. Hands-on container labs

The following labs progress from basic Docker usage to production deployment and incident investigation.

All commands that modify containers, networks, or volumes should be run on a disposable host or dedicated lab environment.

### Lab 1 — Container fundamentals

**Beginner**

- Explain containers vs virtual machines
- Describe shared-kernel isolation
- Identify namespaces and cgroups
- Explain Docker Engine components
- Describe OCI specifications

### Lab 2 — Docker installation

**Beginner**

- Install Docker on a disposable Linux host
- Start and enable Docker
- Run hello-world
- Inspect docker version and info
- Review Docker daemon access permissions

### Lab 3 — Container lifecycle

**Beginner**

- Pull an image
- Start a named container
- Inspect docker ps and logs
- Execute a command inside
- Stop and remove the container

### Lab 4 — Dockerfile

**Intermediate**

- Create a Flask project
- Write a Dockerfile
- Create .dockerignore
- Build and tag an image
- Test the image's health endpoint

### Lab 5 — Image layers

**Intermediate**

- Inspect image history
- Understand layer caching
- Rebuild after source changes
- Explain copy-on-write
- Record a deployed image digest

### Lab 6 — Container networking

**Intermediate**

- Create a user-defined bridge network
- Run two connected containers
- Test container-name DNS
- Publish a host-local port
- Diagnose a localhost misconception

### Lab 7 — Persistent storage

**Intermediate**

- Create a named volume
- Write data from a container
- Remove the original container
- Read the volume from a new container
- Document backup and cleanup risks

### Lab 8 — Resource controls

**Advanced**

- Configure a CPU quota
- Configure a memory limit
- Configure a PID limit
- Inspect resource accounting
- Explain an OOM or throttling event

### Lab 9 — Container security

**Advanced**

- Run a non-root container
- Review capabilities
- Test read-only root filesystem
- Inspect image dependencies
- Review Docker socket security

### Lab 10 — Docker Compose

- Production
- Create Compose services
- Configure a private application network
- Set application environment values
- Test internal service DNS
- Inspect Compose logs and configuration

### Lab 11 — Registry and CI/CD

- Production
- Create a versioned image
- Push to a test registry
- Use GitHub Actions to build and test
- Verify the deployed image digest
- Implement a readiness gate

### Lab 12 — Kubernetes integration

- Production
- Deploy a container image to a lab cluster
- Configure resource requests and limits
- Configure probes
- Inspect Pod events and logs
- Explain runtime and scheduling responsibilities

### Lab 13 — Monitoring and troubleshooting

- Production
- Inspect container logs and metrics
- Diagnose an exited container
- Investigate a simulated HTTP 502
- Diagnose persistent-storage misconfiguration
- Write a root cause analysis report

### Lab 14 — Final capstone

**Capstone**

- Containerize a real frontend/backend application
- Configure reverse proxy and durable storage
- Automate build and release
- Verify security and application readiness
- Document rollback and disaster recovery

## 24. Container interview questions

Use these questions to review the preceding chapters.

1. What is containerization?

2. Why do companies use containers?

3. What is the difference between a container and a VM?

4. Do Docker containers contain an operating system?

5. What is Docker Engine?

6. What is containerd?

7. What is runc?

8. What is OCI?

9. What is the difference between a Docker image and a container?

10. What are image layers?

11. What is copy-on-write?

12. What does a Dockerfile do?

13. What is the difference between RUN and CMD?

14. What is the difference between ENTRYPOINT and CMD?

15. What does EXPOSE do?

16. What is a multi-stage build?

17. Why use .dockerignore?

18. What is a container registry?

19. Why prefer image digests over latest?

20. What is bridge networking?

21. Why does localhost fail between separate containers?

22. What is the difference between a named volume and bind mount?

23. Are Docker volumes backups?

24. What are Linux namespaces?

25. What are cgroups?

26. Why can a container be OOMKilled when the host has free RAM?

27. What is a privileged container?

28. Why is running as non-root recommended?

29. What is Docker Compose?

30. Does depends_on guarantee application readiness?

31. What is a container restart policy?

32. What is the difference between Docker and Kubernetes?

33. What is a Kubernetes Pod?

34. What is the difference between readiness and liveness probes?

35. How would you troubleshoot a container that exits immediately?

36. How would you diagnose a container networking failure?

37. How do you deploy containers safely in CI/CD?

38. What makes a container production-ready?

## 25. Final capstone — Containerized application deployment on AWS

### Objective

Deploy a complete application using Docker, Nginx, AWS ECR, EC2, and GitHub Actions, with persistent storage, security controls, application health checks, monitoring, and a tested rollback.

### Production workflow

```
                   Developer
                       |
                    Git push
                       |
                       v
                 GitHub Actions
                       |
            +----------+----------+
            |          |          |
           Tests     Build     Security checks
                       |
                       v
                 Versioned image
                       |
                       v
                    AWS ECR
                       |
                       v
                  Deployment
                       |
                       v
                    AWS EC2
                       |
                   Docker Engine
                       |
            +----------+----------+
            |                     |
       Nginx frontend        Django backend
            |                     |
         HTTPS               Internal :8000
                                  |
                            Data services
                                  |
                              Backups
                       |
                Logs and metrics
                       |
                 Health checks
                       |
                  Rollback gate
```

### Deliverables

| Deliverable         | Acceptance criteria                                     |
| ------------------- | ------------------------------------------------------- |
| Dockerfile          | Builds a working, non-root application image            |
| Image versioning    | Reproducible, identifiable release image                |
| Registry            | Image stored with authorized access                     |
| Docker network      | Backend not unnecessarily exposed publicly              |
| Persistent storage  | Data survives container replacement                     |
| Configuration       | Correct environment-specific settings                   |
| Secrets             | No credentials embedded in source or image layers       |
| CPU/memory controls | Limits tested against workload behavior                 |
| HTTPS               | Valid TLS configuration                                 |
| CI/CD               | Tests and image build automated                         |
| Deployment          | Automated release with readiness checks                 |
| Monitoring          | Logs, metrics and availability observable               |
| Rollback            | Known-good release can be restored                      |
| Backup              | Required application data recoverable                   |
| Security            | Reduced container privileges and controlled host access |

### Final incident simulation

Your deployment pipeline reports success, but users receive HTTP 502.

You discover:

```
GitHub Actions: success
EC2:            running
Docker daemon:  active
Nginx:          active
Application:    container restarting
Database:       reachable
```

A production-ready engineer should investigate the container's exit code and logs, compare the deployed image and configuration with the previous working release, identify the failure, and restore service.

A successful `docker build` or `docker run` is not enough. **The release must work for users.**

## Essential command reference

| Goal                    | Command                        |
| ----------------------- | ------------------------------ |
| Check Docker            | `docker version`               |
| Inspect daemon          | `docker info`                  |
| Pull an image           | `docker pull IMAGE`            |
| List images             | `docker image ls`              |
| Build image             | `docker build -t NAME:TAG .`   |
| Run container           | `docker run IMAGE`             |
| List running containers | `docker ps`                    |
| List all containers     | `docker ps -a`                 |
| Inspect logs            | `docker logs CONTAINER`        |
| Enter container         | `docker exec -it CONTAINER sh` |
| Inspect configuration   | `docker inspect CONTAINER`     |
| View resource usage     | `docker stats`                 |
| Inspect networks        | `docker network ls`            |
| Inspect volumes         | `docker volume ls`             |
| Check disk usage        | `docker system df`             |
| Start Compose project   | `docker compose up -d`         |
| Read Compose logs       | `docker compose logs`          |
| Validate Compose        | `docker compose config`        |
| Inspect Kubernetes Pod  | `kubectl describe pod POD`     |

### Official technical references

For deeper production study:

- [Docker Engine documentation](https://docs.docker.com/engine/?utm_source=chatgpt.com)
- [Docker networking](https://docs.docker.com/engine/network/?utm_source=chatgpt.com)
- [Docker storage](https://docs.docker.com/engine/storage/?utm_source=chatgpt.com)
- [Open Container Initiative](https://opencontainers.org/?utm_source=chatgpt.com)
- [Kubernetes containers](https://kubernetes.io/docs/concepts/containers/?utm_source=chatgpt.com)

### Module 31 mastery criteria

You have mastered containers when you can:

- Explain the relationship between Linux processes, namespaces, cgroups, container images, and runtimes.
- Build optimized Docker images from application source.
- Deploy and connect multiple containers securely.
- Preserve state through durable storage.
- Troubleshoot container startup, networking, memory, and permission failures.
- Automate testing, building, pushing, and deployment.
- Verify a healthy release and recover safely from a failed one.

**Key engineering principle:** A container is not merely a packaged application. It is a Linux workload with a defined filesystem, execution environment, security context, networking configuration, resource policy, and operational lifecycle.

**Recommended next module: Module 32 — Docker Advanced Management**, covering BuildKit, multi-platform builds, advanced networking, containerd internals, image security, registries, rootless Docker, troubleshooting, and production Docker operations.
