import React, { useEffect, useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Fingerprint } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { LoginAccessNotice, loginAccessMatchesUser, loginAccessOptions, type LoginAccess } from '../components/layout/LoginAccessNotice';
import { LoginExperience } from '../components/layout/LoginExperience';
import {readInvitation,invitationPath} from '../lib/invitations';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams,setSearchParams] = useSearchParams();
  const { login,logout } = useAuth();
  const requestedAccess=searchParams.get('access');
  const initialAccess=loginAccessOptions.some(option=>option.id===requestedAccess)?requestedAccess as LoginAccess:'student';
  const [access,setAccess] = useState<LoginAccess>(initialAccess);
  const [invitation]=useState(()=>readInvitation(typeof window==='undefined'?'':window.location.hash));
  const [email, setEmail] = useState(invitation.email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(()=>setAccess(initialAccess),[initialAccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login(email.trim(), password);
      if (result.success&&result.user) {
        if(!loginAccessMatchesUser(access,result.user)) {
          logout();
          setError('This account does not have the selected access. Choose the workspace assigned to this account and sign in again.');
          return;
        }
        navigate(invitation.code?invitationPath('/invitations/accept',invitation.email,invitation.code):result.destination||'/dashboard');
      }
      else setError(result.error || 'Login failed. Please check your credentials.');
    } catch {
      setError('Could not connect. Please try signing in again.');
    } finally { setIsLoading(false); }

  };

  return <LoginExperience>
    <span className="login-entry-icon"><Fingerprint size={27}/></span>
    <p className="login-form-kicker">YOUR NEXT CHAPTER</p>
    <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Welcome back.</h1>
    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mt-3 mb-7">Your next discovery is waiting. Sign in to pick up where you left off.</p>
    <div className="login-access-switch" role="group" aria-label="Choose your account type">{loginAccessOptions.map(option=><button type="button" key={option.id} disabled={isLoading} aria-pressed={access===option.id} onClick={()=>{setAccess(option.id);setError('');setSearchParams({access:option.id},{replace:true});}}>{option.label}</button>)}</div>
    <div aria-live="polite"><LoginAccessNotice access={access}/></div>
    {invitation.code&&<p className="mp-inline-notice mb-5">Sign in with the invited email to review and accept your invitation.</p>}
    {error && <p role="alert" className="p-4 rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 text-sm mb-5">{error}</p>}
    <form onSubmit={handleSubmit} className="space-y-5" aria-busy={isLoading}>
      <div><label htmlFor="login-email" className="block text-sm font-medium mb-2">Email address</label><input id="login-email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} className="input min-h-12" disabled={isLoading} placeholder="you@example.com" /></div>
      <div><label htmlFor="login-password" className="block text-sm font-medium mb-2">Password</label><div className="relative"><input id="login-password" type={showPassword?'text':'password'} autoComplete="current-password" disabled={isLoading} required value={password} onChange={e=>setPassword(e.target.value)} className="input min-h-12 pr-14" /><button type="button" className="icon-button absolute right-1 top-0.5" aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>
      <Button type="submit" aria-label="Sign in to your account" isLoading={isLoading} className="login-submit w-full min-h-12">{access==='student'?'Continue my journey':access==='management'?'Continue to verification':'Continue to workspace'}<ArrowRight size={16}/></Button>
    </form>
    {access==='student' && <p className="text-sm text-gray-600 dark:text-gray-400 mt-7 text-center">New to OrivianCampus? <Link className="text-primary-700 dark:text-primary-300 font-medium underline underline-offset-4" to="/signup">Create your account</Link></p>}
    <p className="text-xs text-gray-600 dark:text-gray-400 mt-5 text-center">Need another workspace? <Link to="/login?access=management" className="text-primary-700 dark:text-primary-200 underline underline-offset-4">Management sign in</Link></p>
  </LoginExperience>;
}
