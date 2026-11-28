import { adminLesson } from './_admin-stage.js';

const engine = ['e','server','Docker engine',null,120,0];
const terminal = ['t','shell','Terminal',null,0,0];
const image = ['i','pkg','Image',null,120,-85,'extents'];
const container = ['c','proc','Container',null,249,0,'volume'];
const kernel = ['k','kernel','Host kernel',null,120,104];
const volume = ['v','storage','Named volume',null,249,96,'storageBlock'];

const containers = adminLesson('containers', 'Follow images, containers, published ports and persistent storage.', [
  ['Containers are isolated processes sharing a host kernel. Namespaces control what they can see, and cgroups account for and constrain resource use.', 'A container shares the host kernel. A virtual machine boots its own guest kernel.',
   [image,container,kernel,['n','gateway','Namespaces',null,0,0,'filter'],['g','monitor','Resource limits',null,249,104,'ttlCounter']],
   [['Image','An image provides the files and metadata used to start a container.','Image selected','i c','i c','image filesystem'],
    ['Namespace','Namespaces give processes separate views of resources such as PIDs and networks.','Isolated view','n c k','n c','isolated view'],
    ['Kernel','Containers still make system calls into the host kernel.','Shared kernel','c k','c k','system call'],
    ['Limits','Cgroups can constrain the process group’s CPU or memory usage.','Resource limit','c k g','k g','memory limit','docker run --rm --memory 128m alpine true']]],
  ['The Docker CLI sends requests to the engine. A standard Docker socket on a rootful daemon can grant root-equivalent control over the host.', 'Restrict access to the socket and do lifecycle exercises in a disposable Linux lab.',
   [terminal,engine,image,container],
   [['Create','Create a named container from an image without starting it.','Created','t e i c','t e c','create','docker create --name lesson-demo nginx'],
    ['Start','Start the process in the container. docker run combines create and start.','Running','t e c','t e c','start','docker start lesson-demo'],
    ['List','Show containers including stopped ones.','List inspected','e c t','e t','container list','docker ps -a','response'],
    ['Stop','Ask the engine to stop the running container.','Stopped','t e c','t e c','stop','docker stop lesson-demo','request','c','Stopped'],
    ['Remove','Remove the stopped container, including its writable layer.','Container removed','e i c','e c','remove','docker rm lesson-demo','request','e',null,{nodeCues:{c:{at:700,end:'hidden'}}}]]],
  ['A Dockerfile describes image assembly. Filesystem changes from instructions such as COPY and RUN can form reusable layers. A container has a writable layer above the image.', 'Rebuild the image for durable application changes. Use a volume for data that must survive container removal.',
   [['d','file','Dockerfile',null,0,0],['b','pkg','Base layer',null,113,0,'storageBlock'],['a','pkg','App layer',null,113,91,'storageBlock'],['i','pkg','Built image',null,225,0,'extents'],['w','storage','Writable layer',null,225,91,'volume']],
   [['Read','Read the Dockerfile in the lab build context.','Build instructions','d b','d b','FROM','cat Dockerfile'],
    ['Base','Start from the referenced base image layers.','Base loaded','d b i','b i','base layer'],
    ['Build','Build and tag the example image from the current context.','Image built','d b a i','d a i','app layer','docker build -t lesson-web .'],
    ['Run','A newly created container receives a writable layer over its image.','Writable layer added','b a i w','i w','container layer','docker run --rm lesson-web'],
    ['Discard','Removing the container discards its layer. The image remains.','Image retained','i w','w i','image stays',null,'response','i',null,{nodeCues:{w:{at:700,end:'hidden'}}}]]],
  ['Publish ports as host port then container port. A bind address such as 127.0.0.1 targets local access. Publishing on all interfaces can expose the service.', 'Use a named volume for persistent data and verify access and data after replacing the container.',
   [terminal,['p','gateway','Host port','8080',118,0,'portDoor'],['c','proc','Container port','80',246,0,'volume'],volume],
   [['Map','Map lab loopback port 8080 to container TCP port 80.','Loopback mapping','t p c','p c','8080 → 80','docker run -d --name lesson-web -p 127.0.0.1:8080:80 -v lesson-data:/usr/share/nginx/html nginx'],
    ['Request','A request to the host port can reach the listening container port.','Request forwarded','t p c','t p c','HTTP request','curl -I http://127.0.0.1:8080/'],
    ['Write','Files written to the mounted directory go to the named volume.','Data on volume','c v','c v','file write'],
    ['Remove','Remove the stopped container. Its named volume remains.','Volume survives','t c v','t c','remove container','docker stop lesson-web\ndocker rm lesson-web','request','v',null,{nodeCues:{c:{at:700,end:'hidden'}}}],
    ['Verify','Inspect the name before attaching it to a replacement container.','Volume inspected','t v','v t','volume metadata','docker volume inspect lesson-data','response']]],
  ['Compose describes services in compose.yaml. Services on the same Compose network can use service names for discovery.', 'depends_on controls startup order. It only waits for readiness when a suitable health check and service_healthy condition are configured.',
   [terminal,['f','file','compose.yaml',null,115,-72,'schedule'],['n','gateway','Project network',null,115,47,'netSwitch'],['w','proc','Web',null,240,-57,'volume'],['a','proc','App',null,240,62,'volume']],
   [['Read','Validate and render the Compose configuration.','Config inspected','t f','f t','merged config','docker compose config'],
    ['Network','Compose brings up the project network where defined.','Network available','t n f','f n','network definition'],
    ['Up','Start the declared services in the project.','Services started','f n w a','f n a','service config','docker compose up -d'],
    ['Discover','Services on the same network can address one another by service name.','Service reached','w n a','w n a','app request'],
    ['Ready','Inspect service state. Running and healthy can differ.','Readiness checked','t w a','a t','service state','docker compose ps','response']]],
  ['Podman can run containers without a central service daemon. Rootless mode uses user namespaces and still runs container helper processes.', 'Expect rootless constraints, including low ports unless the host allows the bind. Use a high port for the lab.',
   [terminal,['u','proc','User Podman',null,118,0],container,kernel,['p','gateway','Host port','8080',249,-90,'portDoor']],
   [['Inspect','Check whether the Podman client is running rootless and inspect its runtime.','Runtime inspected','t u','u t','runtime details','podman info','response'],
    ['Start','A user invokes Podman directly and starts the container through its runtime.','Rootless process','t u c','t u c','start','podman run -d --name podman-demo -p 127.0.0.1:8080:80 nginx'],
    ['Map','The rootless process uses user-namespace mappings to the host kernel.','User mapping','u c k','u k','user namespace'],
    ['Ports','The unprivileged high host port avoids common low-port restrictions.','High port used','u p c','p c','8080 → 80'],
    ['Stop','Stop the lab container and inspect the remaining container list.','Stopped','t u c','t u c','stop','podman stop podman-demo\npodman ps -a']]],
  ['Use an image for reproducibility, a container for process execution, a volume for durable data and a network for connectivity.', 'Verify the lifecycle of each resource separately.',
   [image,container,kernel,volume,['n','gateway','Network',null,120,0,'netSwitch']],
   [['Image','Start from a known image.','Image ready','i c','i c','image layers'],
    ['Container','The process runs with the host kernel.','Runtime active','i c k','c k','system call'],
    ['Storage','Persistent data goes to mounted storage.','Storage attached','c v','c v','volume mount'],
    ['Network','Check the actual service path and published ports.','Network checked','n c v','n c','service request']]],
]);
export default { containers };
