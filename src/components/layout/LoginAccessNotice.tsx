import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, ShieldCheck } from 'lucide-react';
import type { User, UserRole } from '../../types';
export type LoginAccess = UserRole | 'management';
export const loginAccessOptions: {id:LoginAccess;label:string}[] = [
  {id:'student',label:'Student'},
  {id:'trainer',label:'Trainer / Expert'},
  {id:'admin',label:'Admin'},
  {id:'management',label:'Management'},
];
export function loginAccessMatchesUser(access:LoginAccess,user:Pick<User,'role'|'managementRole'>) {
  if(access==='management') return Boolean(user.managementRole);
  return user.role===access&&!user.managementRole;
}
export function LoginAccessNotice({access}:{access:LoginAccess}) {
  if(access==='student') return <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-5">Sign in or create a student account, then enter the batch code shared by your admin.</p>;
  if(access==='management') return <aside className="login-access-notice" aria-label="Management access information"><span className="login-access-notice-icon"><ShieldCheck size={19}/></span><div><h2 className="text-sm font-semibold">Management access</h2><p className="text-xs leading-relaxed mt-1">Management access is provisioned by OrivianCampus. Sign in with your assigned platform account; authenticator verification follows when required.</p><p className="inline-flex items-center gap-1.5 text-[11px] mt-3"><ShieldCheck size={13}/>Use the same secure sign-in, then continue to verification.</p></div></aside>;
  return <aside className="login-access-notice" aria-label={`${access==='trainer'?'Trainer and expert':'Admin'} access information`}>
    <span className="login-access-notice-icon"><ShieldCheck size={19}/></span>
    <div><h2 className="text-sm font-semibold">{access==='trainer'?'Trainer / Expert access':'Admin access'}</h2><p className="text-xs leading-relaxed mt-1">{access==='trainer'?'Create a trainer account, then enter your admin’s batch code. Your admin approves your teaching responsibilities before access starts.':'Admin credentials are provided directly by OrivianCampus through an organization invitation. Use its code to register, or sign in with your existing account.'}</p><a className="inline-flex items-center gap-2 text-xs font-semibold underline underline-offset-4 min-h-11 break-all" href={`mailto:oriviancampus@gmail.com?subject=${encodeURIComponent(`OrivianCampus ${access==='trainer'?'Trainer / Expert':'Admin'} access request`)}`}><Mail size={14} className="shrink-0"/>oriviancampus@gmail.com</a>{<Link to="/signup" className="block min-h-11 py-3 text-xs font-semibold underline underline-offset-4">Create your account & join a batch</Link>}<p className="inline-flex items-center gap-1.5 text-[11px] mt-3"><Mail size={13}/>Already received your credentials? Sign in below.</p></div>
  </aside>;
}
