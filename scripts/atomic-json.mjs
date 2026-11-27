import {writeFile,rename,rm} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
// A sibling rename keeps active API readers on either the old or new complete catalog.
export async function writeJsonAtomic(path,value,space){
 const temporary=path+'.'+randomUUID()+'.tmp';
 try{await writeFile(temporary,JSON.stringify(value,null,space)+'\n',{flag:'wx'});await rename(temporary,path);}
 finally{await rm(temporary,{force:true});}
}
