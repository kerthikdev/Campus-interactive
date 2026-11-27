import {readInvitation,invitationPath} from '../lib/invitations';
import React, { useEffect,useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Zap, Mail, Lock, User, Building, Phone,
  Eye, EyeOff, ArrowRight, AlertCircle, Sparkles, CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { AuthLayout } from '../components/layout/AuthLayout';

export function SignupPage() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [invitation]=useState(()=>readInvitation(typeof window==='undefined'?'':window.location.hash));
  useEffect(()=>{if(invitation.code)navigate(invitationPath('/invitations/accept',invitation.email,invitation.code),{replace:true});},[]);
  const [requestedRole,setRequestedRole]=useState<'student'|'trainer'>('student');
  const [referralCode,setReferralCode] = useState(invitation.code);
  const [name, setName] = useState('');
  const [email, setEmail] = useState(invitation.email);
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('DevOps & Cloud Engineering');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);

    const result = await signup({
      requested_role:requestedRole,
      referral_code: referralCode.trim(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      department: department.trim(),
      phone: phone.trim(),
      college: college.trim()
    });

    setIsLoading(false);

    if (result.success) {
      navigate(result.destination||'/join-batch');
    } else {
      setError(result.error || 'Failed to create student account.');
    }
  };

  const field = (fieldId: string, label: string, value: string, update: (value: string) => void, type = 'text', required = false, autoComplete?: string) => <div><label htmlFor={fieldId} className="block text-sm font-medium mb-2">{label}</label><input id={fieldId} type={type} required={required} autoComplete={autoComplete} value={value} onChange={e=>update(e.target.value)} className="input min-h-12" /></div>;
  return <AuthLayout>
    <h2 className="text-3xl font-semibold tracking-tight">Create your account. Join your batch.</h2>
    <p className="workspace-muted mt-3 mb-8">Sign up as a student or trainer. On the next screen, enter the batch code shared by your admin. Trainer access starts only after admin approval.</p>
    {error && <p role="alert" className="p-4 rounded-lg bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 text-sm mb-5">{error}</p>}
    <form onSubmit={handleSignup} className="space-y-5">
      <fieldset className="signup-role-choice"><legend>I’m joining as</legend>{(['student','trainer'] as const).map(role=><label key={role}><input type="radio" name="signup-kind" value={role} checked={requestedRole===role} onChange={()=>setRequestedRole(role)}/><span><strong>{role==='student'?'Student':'Trainer / expert'}</strong><small>{role==='student'?'Learn with your batch':'Admin approval required'}</small></span></label>)}</fieldset>
      <details className="border border-gray-200 dark:border-gray-700 rounded-xl p-4" open={Boolean(invitation.code)}><summary className="cursor-pointer text-sm font-medium">Have a personal account invitation? <span className="font-normal text-gray-500">Optional</span></summary><label htmlFor="signup-referral" className="block text-sm font-medium mt-4 mb-2">Personal invitation code</label><input id="signup-referral" className="input min-h-12 font-mono" maxLength={80} autoComplete="off" spellCheck={false} value={referralCode} onChange={event=>setReferralCode(event.target.value)} aria-describedby="referral-help" placeholder="OC4-…"/><p id="referral-help" className="text-xs text-gray-600 dark:text-gray-400 mt-2">Use the invitation’s matching email. The shared batch code is entered on the next screen. A personal invitation determines its authorized account role.</p></details>
      {field('signup-name','Full name',name,setName,'text',true,'name')}
      {field('signup-email','Email address',email,setEmail,'email',true,'email')}
      <div><label htmlFor="signup-password" className="block text-sm font-medium mb-2">Password</label><div className="relative"><input id="signup-password" type={showPassword?'text':'password'} autoComplete="new-password" required minLength={8} aria-describedby="password-hint" value={password} onChange={e=>setPassword(e.target.value)} className="input min-h-12 pr-14" /><button type="button" className="icon-button absolute right-1 top-0.5" aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button></div><p id="password-hint" className="text-xs text-gray-600 dark:text-gray-400 mt-2">Use at least 8 characters.</p></div>
      <details className="border border-gray-200 dark:border-gray-700 rounded-xl p-4"><summary className="cursor-pointer text-sm font-medium min-h-7">Add profile details <span className="text-gray-500 font-normal">(optional)</span></summary><div className="space-y-4 mt-4">{field('signup-department','Track or department',department,setDepartment)}{field('signup-phone','Phone number',phone,setPhone,'tel',false,'tel')}{field('signup-college','College or organisation',college,setCollege,'text',false,'organization')}</div></details>
      <Button type="submit" isLoading={isLoading} className="w-full min-h-12">Create account & continue<ArrowRight size={16}/></Button>
    </form>
    <p className="text-xs text-gray-600 dark:text-gray-400 mt-5">Students and trainers use the same batch code after signup. Admin accounts are provisioned by OrivianCampus.</p>
    <p className="text-sm text-gray-600 dark:text-gray-400 mt-8">Already have an account? <Link className="text-primary-700 dark:text-primary-300 font-medium underline underline-offset-4" to="/login">Sign in</Link></p>
  </AuthLayout>;
}
