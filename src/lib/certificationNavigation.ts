export function isCertificationPath(path:string){
 return /^\/(?:certifications|courses\/devops\/certifications|trainer\/(?:certifications|library\/devops\/certifications)|admin\/(?:certifications|courses\/devops\/certifications)|management\/(?:certifications|courses\/devops\/certifications))\/?$/.test(path);
}
export function certificationWorkspacePath(user:{role?:string;managementRole?:string|null}|null|undefined){
 return user?.managementRole?'/management/certifications':user?.role==='admin'?'/admin/certifications':user?.role==='trainer'?'/trainer/certifications':'/certifications';
}
export function certificationScopedLink(destination:string,pathname:string){
 if(!destination.startsWith('/')||destination.startsWith('//'))return destination;
 const url=new URL(destination,'https://workspace.invalid');
 if(!isCertificationPath(url.pathname))return destination;
 if(pathname.startsWith('/management/'))url.pathname='/management/certifications';
 else if(pathname.startsWith('/admin/'))url.pathname='/admin/certifications';
 else return destination;
 return url.pathname+url.search+url.hash;
}
export function certificationBatchSearch(search:string,assignedIds:string[]){
 const params=new URLSearchParams(search),batch=params.get('batch');
 if(batch&&!assignedIds.includes(batch))params.delete('batch');
 return params.toString();
}
