import type {User} from '../types';

export const avatarIdentities={
 student:{asset:'student-3d.webp',label:'Student',colors:['#477CEB','#8CCBFF','#FFD66E','#FFB69A'],surface:'#EDF4FF',darkSurface:'#243653',fallback:'🙂'},
 trainer:{asset:'trainer-mentor-v2.webp',label:'Trainer',colors:['#22A88C','#93E2C8','#F6C667','#F29985'],surface:'#EBF9F4',darkSurface:'#213D36',fallback:'😊'},
 admin:{asset:'admin-3d.webp',label:'Admin',colors:['#8B6BE8','#C7B7FA','#FFC18B','#F3A5CD'],surface:'#F3EFFF',darkSurface:'#352D4C',fallback:'🤓'},
 management:{asset:'management-3d.webp',label:'Management',colors:['#D98940','#F6C35B','#FFE4AF','#E98D7D'],surface:'#FFF5E5',darkSurface:'#423423',fallback:'😎'},
} as const;
export type AvatarRole=keyof typeof avatarIdentities;
export function avatarRoleFor(user?:Pick<User,'role'|'managementRole'>|null):AvatarRole{return user?.managementRole?'management':user?.role||'student';}
