import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, LogOut } from 'lucide-react';
import { LoginExperience } from '../components/layout/LoginExperience';
import { loginAccessOptions } from '../components/layout/LoginAccessNotice';

export function SignedOutPage(){
  return <LoginExperience>
    <span className="login-entry-icon"><LogOut size={26}/></span>
    <p className="login-form-kicker">SESSION ENDED</p>
    <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">You’re signed out.</h1>
    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mt-3 mb-7">Your workspace is safely closed on this browser. Choose where you want to return when you’re ready.</p>
    <div className="signed-out-actions" aria-label="Choose a workspace to sign in">{loginAccessOptions.map(option=><Link key={option.id} to={`/login?access=${option.id}`}><span><CheckCircle2 size={16}/>{option.label}</span><ArrowRight size={16}/></Link>)}</div>
    <p className="login-entry-footer"><CheckCircle2 size={14}/>No account details are shown after sign-out.</p>
  </LoginExperience>;
}
