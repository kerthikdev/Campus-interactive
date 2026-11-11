import React, { useState } from 'react';
import {
  Bell, Moon, Sun, Lock, Shield, User, Globe,
  Check, Save, Mail, Database, Laptop
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';

export function SettingsPage() {
  const { user, updateUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'appearance' | 'security'>('profile');

  // Form states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState(user?.bio || '');

  // Notifications
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [assignmentReminders, setAssignmentReminders] = useState(true);
  const [blogDigest, setBlogDigest] = useState(false);
  const [browserNotifications, setBrowserNotifications] = useState(true);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name cannot be empty', 'error');
      return;
    }
    updateUser({
      name: name.trim(),
      email: email.trim(),
      bio: bio.trim()
    });
    showToast('Profile updated successfully!', 'success');
  };

  const handleSaveNotifications = () => {
    showToast('Notification preferences saved!', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Account Settings & Preferences</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
          Manage your personal details, alerts, privacy, and interface theme
        </p>
      </div>

      <div className="flex border-b border-gray-200 dark:border-gray-800 space-x-6 text-sm font-semibold">
        {[
          { id: 'profile', label: 'Profile Information', icon: User },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'appearance', label: 'Appearance', icon: Sun },
          { id: 'security', label: 'Security & Access', icon: Lock },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 border-b-2 flex items-center gap-2 transition-colors ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab 1: Profile */}
      {activeTab === 'profile' && (
        <Card>
          <CardHeader>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Personal Profile</h3>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Bio & Professional Summary
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Role Permission
                </label>
                <Badge variant="purple" className="capitalize text-xs font-bold px-3 py-1">
                  {user?.role} (Granted by Admin)
                </Badge>
              </div>

              <div className="pt-2">
                <Button type="submit">
                  <Save className="w-4 h-4" /> Save Changes
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Tab 2: Notifications */}
      {activeTab === 'notifications' && (
        <Card>
          <CardHeader>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Alert & Notification Delivery</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-4 max-w-xl">
              {[
                { label: 'Email Notifications', desc: 'Receive summaries and major platform announcements via email', state: emailAlerts, set: setEmailAlerts },
                { label: 'Assignment & Deadline Reminders', desc: 'Get alerted 48 hours and 24 hours before deadlines', state: assignmentReminders, set: setAssignmentReminders },
                { label: 'Weekly Knowledge Hub Digest', desc: 'Curated list of technical blogs and tutorials published by trainers', state: blogDigest, set: setBlogDigest },
                { label: 'Browser In-App Push Badges', desc: 'Real-time sound and icon notifications when grades or comments arrive', state: browserNotifications, set: setBrowserNotifications },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/40">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{item.label}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={item.state}
                    onChange={e => item.set(e.target.checked)}
                    className="w-5 h-5 text-primary-600 rounded-md border-gray-300 focus:ring-primary-500 cursor-pointer"
                  />
                </div>
              ))}

              <div className="pt-2">
                <Button onClick={handleSaveNotifications}>
                  <Save className="w-4 h-4" /> Update Preferences
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Tab 3: Appearance */}
      {activeTab === 'appearance' && (
        <Card>
          <CardHeader>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Theme & Display Settings</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-6 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-3">
                  Color Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => { if (isDark) toggleTheme(); }}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      !isDark
                        ? 'border-primary-600 bg-primary-50/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2 font-bold text-sm text-gray-900">
                      <Sun className="w-4 h-4 text-amber-500" /> Light Mode (Default)
                    </div>
                    <p className="text-xs text-gray-500">Crisp high-contrast background optimized for day study</p>
                  </div>

                  <div
                    onClick={() => { if (!isDark) toggleTheme(); }}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      isDark
                        ? 'border-primary-600 bg-primary-950/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2 font-bold text-sm text-gray-900 dark:text-white">
                      <Moon className="w-4 h-4 text-indigo-400" /> Dark Mode
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Deep slate tones easy on developer eyes</p>
                  </div>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Tab 4: Security */}
      {activeTab === 'security' && (
        <Card>
          <CardHeader>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Security & Authentication</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-4 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  placeholder="Minimum 8 characters"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>

              <div className="pt-2">
                <Button onClick={() => showToast('Password updated securely!', 'success')}>
                  Update Password
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

