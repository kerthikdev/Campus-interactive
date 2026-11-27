export const module1PracticalLabs = [
  {id:'users',lessonId:'l_1_1',title:'Lab 1 · Create and inspect users',tasks:['Create Alice and Bob with homes and Bash shells','Set their lab passwords','Verify their UIDs, GIDs and login shells','Inspect both entries using getent']},
  {id:'groups',lessonId:'l_1_2',title:'Lab 2 · Group-based collaboration',tasks:['Create the developers group','Add Alice and Bob as supplementary members','Create /srv/projects/webapp','Configure group ownership and setgid','Verify access using fresh processes or login sessions']},
  {id:'passwords',lessonId:'l_1_4',title:'Lab 3 · Password and account policies',tasks:['Configure the example aging settings for Alice','Inspect password status with passwd -S','Force and inspect a next-login password change','Lock, verify and restore the test password']},
  {id:'sudo',lessonId:'l_1_5',title:'Lab 4 · Restricted sudo access',tasks:['Create the deploy account','Create the harmless root-owned test service','Allow deploy to restart only that service','Validate sudoers and test permitted and denied commands']},
  {id:'ssh',lessonId:'l_1_6',title:'Lab 5 · SSH authentication',tasks:['Generate a separate Ed25519 lab key pair on the client','Install only the public key for deploy','Verify key-based login to your own VM','Inspect the available SSH authentication logs','Test a nonexistent lab username and explain the failure']},
  {id:'service',lessonId:'l_1_6',title:'Lab 6 · Service account isolation',tasks:['Create the non-login myapp account','Create the application data directory','Run the harmless service under myapp','Verify its process UID and GID','Confirm it cannot modify the root-owned service unit']},
  {id:'incident',lessonId:'l_1_7',title:'Lab 7 · Incident simulation',tasks:['Create the missing-group permission failure','Diagnose identity and path permissions; inspect ACLs if relevant','Repair only the missing membership and retest','Document the root cause and preventive check']},
];
const known = new Set(module1PracticalLabs.flatMap(lab=>lab.tasks.map((_,index)=>`${lab.id}-${index}`)));
const key=(userId:string)=>`oriviancampus_module1_labs_${userId}`;
export function getModule1LabChecks(userId:string): Set<string> {
  try {
    const value:unknown=JSON.parse(localStorage.getItem(key(userId))||'[]');
    return new Set(Array.isArray(value)?value.filter((id):id is string=>typeof id==='string'&&known.has(id)):[]);
  } catch { return new Set(); }
}
export function saveModule1LabChecks(userId:string, ids:Set<string>) {
  localStorage.setItem(key(userId),JSON.stringify([...ids].filter(id=>known.has(id))));
}
