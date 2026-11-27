import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole } from '../types';
import { apiFetch, readAuthResponse } from '../lib/api';
import {accountWorkspacePath} from '../lib/invitations';
export interface SignupData { requested_role?: 'student'|'trainer'; referral_code: string; name: string; email: string; password?: string; department?: string; phone?: string; college?: string }
interface LoginResult { success: boolean; error?: string;destination?:string;user?:User }
interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<LoginResult>;
  signup: (data: SignupData) => Promise<LoginResult>;
  refreshProfile: () => Promise<User|undefined>;
  logout: () => void;
  switchRole: (role: UserRole, password?: string) => LoginResult;
  updateUser: (fields: Partial<User>) => void;
  isLoading: boolean;
}
const AuthContext = createContext<AuthContextType | null>(null);
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const loadProfile = async () => {
    const credential=localStorage.getItem('learnhub_token');
    const res = await apiFetch('/api/auth/me');
    if (!res.ok) throw Object.assign(new Error('Please sign in again.'),{status:res.status});
    const profile = await readAuthResponse(res);
    if(!credential||credential!==localStorage.getItem('learnhub_token'))return;
    const account={ ...profile, joinedAt: profile.created_at || '', isActive: true };setUser(account);return account as User;
  };
  useEffect(() => {
    localStorage.removeItem('learnhub_user');
    if (!localStorage.getItem('learnhub_token')) { setIsLoading(false); return; }
    loadProfile().catch(error => { if(error.status===401||error.status===403||error.status===404)localStorage.removeItem('learnhub_token'); setUser(null); }).finally(() => setIsLoading(false));
  }, []);
  useEffect(()=>{const changed=(event:StorageEvent)=>{if(event.key!=='learnhub_token')return;if(!event.newValue){setUser(null);return;}setIsLoading(true);loadProfile().catch(()=>setUser(null)).finally(()=>setIsLoading(false));};window.addEventListener('storage',changed);return()=>window.removeEventListener('storage',changed);},[]);
  const authenticate = async (path: string, payload: object): Promise<LoginResult> => {
    setIsLoading(true);let installedCredential:string|undefined;
    try {
      const res = await apiFetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await readAuthResponse(res);
      if(typeof data.access_token !== 'string' || !data.access_token.trim())throw new Error('The sign-in service returned an invalid session. Please try again.');
      installedCredential=data.access_token;localStorage.setItem('learnhub_token', data.access_token);
      const account=await loadProfile();
      if(!account)throw new Error('Your sign-in changed in another tab. Sign in again.');
      return { success: true,user:account,destination:accountWorkspacePath(account,Boolean((payload as any).referral_code)) };
    } catch (error) {
      if(installedCredential&&localStorage.getItem('learnhub_token')===installedCredential){localStorage.removeItem('learnhub_token');setUser(null);}
      else if(!localStorage.getItem('learnhub_token'))setUser(null);
      return { success: false, error: error instanceof Error ? error.message : 'Unable to connect. Please try again.' };
    } finally { setIsLoading(false); }
  };
  const login = (email: string, password = '') => authenticate('/api/auth/login', { email: email.trim().toLowerCase(), password });
  const signup = (data: SignupData) => authenticate(data.referral_code.trim()?'/api/auth/register':'/api/auth/register-account', { ...data, email: data.email.trim().toLowerCase() });
  const logout = () => { localStorage.removeItem('learnhub_token'); localStorage.removeItem('learnhub_user'); setUser(null); };
  const switchRole = (role: UserRole): LoginResult => role === user?.role ? { success: true } : { success: false, error: 'Sign out and log in with an account assigned to that role.' };
  const updateUser = (fields: Partial<User>) => setUser(previous => previous ? { ...previous, ...fields, id: previous.id, email: previous.email, role: previous.role, managementRole: previous.managementRole, isActive: previous.isActive } : null);
  return <AuthContext.Provider value={{ user, login, signup, refreshProfile:loadProfile, logout, switchRole, updateUser, isLoading }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
