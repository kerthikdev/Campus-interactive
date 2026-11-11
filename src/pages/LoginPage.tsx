import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Shield, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { OrivianLogo } from '../components/ui/OrivianLogo';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const result = await login(email, password);
    setIsLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Login failed. Please check your credentials.');
    }
  };

  const handleStudentAutoLogin = async () => {
    setError('');
    setIsLoading(true);
    // Student automatically logs in without password
    const result = await login('sarah@learnhub.dev', '');
    setIsLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Failed to auto-login as student.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left: Branding */}
        <div className="hidden md:block">
          <div className="mb-8">
            <OrivianLogo size="lg" />
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white leading-tight mb-4">
            Your All-in-One
            <span className="text-primary-600"> Learning</span> & Engineering Platform
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-base mb-8">
            Manage course roadmaps, assignment submissions, Kanban tasks, technical knowledge hubs, and project milestones in one unified SaaS workspace.
          </p>

          <div className="space-y-3.5">
            {[
              'Role-based dashboards for Admin, Trainers & Students',
              'Instant automatic entry for students',
              'Secure password verification for Trainer & Admin roles',
              'Integrated assignments, project tracking & analytics'
            ].map(feature => (
              <div key={feature} className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                <div className="w-5 h-5 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-2 h-2 bg-primary-600 rounded-full" />
                </div>
                {feature}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Login Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl sm:rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700 p-5 sm:p-8">
          <div className="mb-6 md:hidden">
            <OrivianLogo size="md" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Sign In</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            Enter your credentials or use instant student auto-login below.
          </p>

          {/* Student Auto Login Button */}
          <div className="mb-6">
            <button
              type="button"
              onClick={handleStudentAutoLogin}
              disabled={isLoading}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-1.5">
                    <span>Student Auto-Login</span>
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  </div>
                  <p className="text-xs text-blue-100 font-normal">Instant 1-Click Access (sarah@learnhub.dev)</p>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="flex items-center gap-2 mb-6">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            <span className="text-xs uppercase font-bold tracking-wider text-gray-400">Or Sign In with Email</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl mb-4 text-xs">
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" />
              <p className="text-red-700 dark:text-red-300 font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@learnhub.dev / mark@learnhub.dev"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Password
                </label>
                <span className="text-[11px] text-gray-400">
                  (Required for Trainer & Admin)
                </span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your account password"
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" isLoading={isLoading} className="w-full justify-center py-2.5 rounded-xl font-semibold">
              Sign In <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {/* Student Signup Link */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              New student joining Linux Administration?{' '}
              <Link to="/signup" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                Create Account (Sign Up)
              </Link>
            </p>
          </div>

          {/* Helper notes for Trainer / Admin */}
          <div className="mt-5 p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1.5 font-semibold text-gray-700 dark:text-gray-300 mb-1">
              <Shield className="w-3.5 h-3.5 text-primary-600" />
              <span>Trainer & Admin Protected Accounts</span>
            </div>
            <div className="space-y-0.5 text-[11px]">
              <p>• <strong>Trainer:</strong> <span className="font-mono text-gray-600 dark:text-gray-300">mark@learnhub.dev</span></p>
              <p>• <strong>Admin:</strong> <span className="font-mono text-gray-600 dark:text-gray-300">admin@learnhub.dev</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
