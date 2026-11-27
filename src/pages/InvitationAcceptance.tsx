import React,{useEffect,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {ArrowRight,KeyRound,LogOut} from 'lucide-react';
import {AuthLayout} from '../components/layout/AuthLayout';
import {Button} from '../components/ui/Button';
import {useAuth} from '../context/AuthContext';
import {apiFetch} from '../lib/api';
import {accountWorkspacePath,invitationPath,readInvitation} from '../lib/invitations';
import type {User} from '../types';

async function invitationApi(path:string,body:any,signal?:AbortSignal){
 const response=await apiFetch(path,{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),data=await response.json();
 if(!response.ok)throw new Error(typeof data.detail==='string'?data.detail:'Could not process your invitation.');
 return data;
}

export function InvitationSummary({invitation}:{invitation:any}){
 const label=invitation.role==='admin'?'Organization admin':invitation.role==='trainer'?'Trainer / expert':'Student';
 return <section className="mp-inline-notice space-y-3" aria-label="Invitation details"><p className="workspace-eyebrow">{label} invitation</p><h2 className="text-xl font-semibold">{invitation.organizationName}</h2><p className="text-sm">Invited email: <strong>{invitation.email}</strong></p>
  {invitation.batches.length>0&&<div><p className="font-semibold text-sm">Your batch{invitation.batches.length>1?'es':''}</p><ul className="list-disc pl-5 text-sm space-y-1">{invitation.batches.map((batch:any)=><li key={batch.id}>{batch.name}</li>)}</ul></div>}
  <p className="text-sm">{invitation.role==='admin'?'This invitation opens your organization’s admin workspace.':invitation.role==='trainer'?'This confirms your trainer membership. Your admin assigns the batches and responsibilities you can teach.':invitation.batches.length?'Accepting connects your account to these batches.':'This confirms your organization membership. Use the shared batch code to join your learning group.'}</p>
 </section>;
}

export function InvitationAcceptance(){
 const {user,isLoading,signup,refreshProfile,logout}=useAuth(),location=useLocation(),navigate=useNavigate();
 const initial=readInvitation(location.hash);
 const [email,setEmail]=useState(initial.email||user?.email||''),[code,setCode]=useState(initial.code),[preview,setPreview]=useState<any>(null),[name,setName]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const load=async(targetEmail:string,targetCode:string,signal?:AbortSignal)=>{
  setBusy(true);setError('');try{const data=await invitationApi('/api/auth/invitations/preview',{email:targetEmail,code:targetCode},signal);if(!signal?.aborted)setPreview(data);}catch(e){if(!signal?.aborted){setPreview(null);setError((e as Error).message);}}finally{if(!signal?.aborted)setBusy(false);}
 };
 useEffect(()=>{const value=readInvitation(location.hash);if(!value.code||!value.email)return;setEmail(value.email);setCode(value.code);const controller=new AbortController();void load(value.email,value.code,controller.signal);return()=>controller.abort();},[location.hash]);
 useEffect(()=>{if(!email&&user?.email)setEmail(user.email);},[user?.email]);
 const finish=(account:User,result:any)=>{
  if(account.role==='trainer'&&result.organizationId)try{localStorage.setItem('orivian:trainer:organization:'+account.id,result.organizationId);}catch{}
  const destination=account.role==='student'&&result.activeBatchIds?.length?'/my-batches/'+encodeURIComponent(result.activeBatchIds[0]):accountWorkspacePath(account,false,result.organizationId);
  navigate(destination,{replace:true});
 };
 const accept=async()=>{
  setBusy(true);setError('');try{const result=await invitationApi('/api/organization/invitations/accept',{code:code.trim()});if(result.access_token)localStorage.setItem('learnhub_token',result.access_token);const account=await refreshProfile();if(!account)throw new Error('Sign in again to open your updated workspace.');finish(account,result);}catch(e){setError((e as Error).message);}finally{setBusy(false);}
 };
 const wrongAccount=Boolean(user&&user.email.toLowerCase()!==email.trim().toLowerCase());
 return <AuthLayout><span className="login-entry-icon"><KeyRound size={27}/></span><h1 className="text-3xl font-semibold tracking-tight">Accept your invitation</h1><p className="workspace-muted mt-3 mb-6">Review the organization, account role and batches before continuing.</p>
  {isLoading?<p role="status">Checking your account…</p>:<>
   {!preview?<form className="space-y-5" onSubmit={e=>{e.preventDefault();void load(email.trim(),code.trim());}}><label className="mp-field"><span>Invited email</span><input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="mp-field"><span>Personal invitation code</span><input required minLength={10} maxLength={100} autoComplete="off" spellCheck={false} value={code} onChange={e=>setCode(e.target.value)}/></label><Button type="submit" isLoading={busy}>Review invitation<ArrowRight size={16}/></Button></form>:<div className="space-y-5"><InvitationSummary invitation={preview}/>
    {preview.reason&&<p role="alert" className="tp-error">{preview.reason}</p>}
    {wrongAccount?<div className="space-y-3"><p>You’re signed in as <strong>{user?.email}</strong>. Use the invited email, <strong>{preview.email}</strong>, to accept.</p><Button variant="outline" onClick={()=>{logout();navigate(invitationPath('/login',email,code));}}><LogOut size={16}/>Sign in with invited account</Button></div>:preview.canContinue&&user?<div className="space-y-4"><p className="text-sm workspace-muted">Signed in as {user.email}. Your password and existing learning history stay with this account.</p><Button isLoading={busy} onClick={()=>void accept()}>{preview.status==='accepted'?'Continue to workspace':'Accept invitation'}<ArrowRight size={16}/></Button></div>:preview.canContinue&&preview.existingAccount?<div className="space-y-4"><p>You already have an account. Sign in to accept this invitation.</p><Link className="mp-inline-link" to={invitationPath('/login',email,code)}>Sign in & continue<ArrowRight size={16}/></Link></div>:preview.canContinue?<form className="space-y-5" onSubmit={async e=>{
     e.preventDefault();setBusy(true);setError('');try{const result=await signup({name:name.trim(),email,referral_code:code.trim(),password});if(!result.success||!result.user)throw new Error(result.error||'Could not create your invited account.');finish(result.user,{organizationId:preview.organizationId,activeBatchIds:result.user.role==='student'&&!result.user.onboardingRequired&&result.user.onboardingBatchId?[result.user.onboardingBatchId]:[]});}catch(e){setError((e as Error).message);}finally{setBusy(false);}
    }}><p className="text-sm workspace-muted">Create your {preview.role==='admin'?'organization admin':preview.role} account to accept this invitation.</p><label className="mp-field"><span>Full name</span><input required maxLength={200} autoComplete="name" value={name} onChange={e=>setName(e.target.value)}/></label><label className="mp-field"><span>Invited email</span><input type="email" value={email} readOnly autoComplete="username"/></label><label className="mp-field"><span>Create password</span><input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><Button type="submit" isLoading={busy}>Create account & accept<ArrowRight size={16}/></Button><Link className="mp-inline-link" to={invitationPath('/login',email,code)}>Already registered? Sign in instead</Link></form>:null}
    <Button variant="ghost" disabled={busy} onClick={()=>{setPreview(null);setError('');}}>Use another invitation</Button>
   </div>}
  </>}
  {error&&<div role="alert" className="tp-error mt-5"><p>{error}</p>{preview&&<Button variant="outline" size="sm" onClick={()=>void load(email,code)}>Refresh invitation status</Button>}</div>}
  <Link className="mp-inline-link mt-6" to="/login">Return to sign in</Link>
 </AuthLayout>;
}
