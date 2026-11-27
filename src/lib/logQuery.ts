export const logServices={'nginx.service':'Nginx','ssh.service':'SSH · Ubuntu','sshd.service':'SSH · Amazon Linux','docker.service':'Docker','myapp.service':'Example application'};
export const logWindows={'1 hour ago':'Last hour','30 minutes ago':'Last 30 minutes',today:'Today','24 hours ago':'Last 24 hours'};
export const logPriorities={err:'Errors and more severe',warning:'Warnings and more severe',info:'Informational and more severe',debug:'All priorities including debug'};
export function logQuery(service:string,window:string,priority:string,follow:boolean){
 if(!Object.prototype.hasOwnProperty.call(logServices,service)||!Object.prototype.hasOwnProperty.call(logWindows,window)||!Object.prototype.hasOwnProperty.call(logPriorities,priority))throw new Error('Choose a supported log filter.');
 return `sudo journalctl -u ${service} -p ${priority} --since "${window}" --no-pager${follow?' --follow':''}`;
}
