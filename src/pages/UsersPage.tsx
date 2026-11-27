import {avatarRoleFor} from '../lib/avatarIdentity';
import React, { useState } from 'react';
import {
  Users, Search, Plus, Shield, GraduationCap, UserCheck,
  UserX, MoreHorizontal, Mail, Calendar, CheckCircle2, AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { mockUsers } from '../data/mockData';
import { formatDate, cn } from '../lib/utils';
import type { User, UserRole } from '../types';

export function UsersPage() {
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('learnhub_custom_users');
      if (saved) {
        const parsed: User[] = JSON.parse(saved);
        const existingIds = new Set(mockUsers.map(u => u.id));
        const newUsers = parsed.filter(u => !existingIds.has(u.id));
        newUsers.forEach(u => mockUsers.push(u));
        return [...newUsers, ...mockUsers];
      }
    } catch {}
    return mockUsers;
  });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'student' as UserRole,
  });

  const filteredUsers = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const toggleUserStatus = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, isActive: !u.isActive };
      }
      return u;
    }));
  };

  const handleCreateUser = () => {
    if (!newUser.name.trim() || !newUser.email.trim()) return;
    const userObj: User = {
      id: `u_${Date.now()}`,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newUser.name}`,
      bio: 'New user joined platform',
      skills: [],
      xp: 0,
      streak: 0,
      joinedAt: new Date().toISOString().split('T')[0],
      isActive: true,
    };
    if (!mockUsers.some(u => u.id === userObj.id)) {
      mockUsers.push(userObj);
    }
    const updated = [userObj, ...users];
    setUsers(updated);
    try {
      const customOnly = updated.filter(u => u.id.startsWith('u_'));
      localStorage.setItem('learnhub_custom_users', JSON.stringify(customOnly));
    } catch {}
    setShowAddModal(false);
    setNewUser({ name: '', email: '', role: 'student' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Access & Role Administration</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Full platform-wide directory of administrators, trainers, and enrolled students
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4" /> Provision New User
        </Button>
      </div>

      {/* Role Distribution Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length, color: 'text-gray-900 dark:text-white', bg: 'bg-gray-50 dark:bg-gray-800' },
          { label: 'Administrators', value: users.filter(u => u.role === 'admin').length, color: 'text-purple-600', bg: 'bg-purple-50 dark:bg-purple-950/30' },
          { label: 'Trainers', value: users.filter(u => u.role === 'trainer').length, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-950/30' },
          { label: 'Students', value: users.filter(u => u.role === 'student').length, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} p-4 rounded-xl border border-gray-100 dark:border-gray-800`}>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{s.label}</p>
            <p className={`text-2xl font-semibold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email or role..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-gray-100"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'admin', 'trainer', 'student'].map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={cn(
                'px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all',
                roleFilter === r
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table Card */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900/60 border-b border-gray-100 dark:border-gray-800 text-xs font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Assigned Role</th>
                <th className="p-4">Status</th>
                <th className="p-4">Joined Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredUsers.map(userItem => (
                <tr key={userItem.id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/40 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar role={avatarRoleFor(userItem)} src={userItem.avatar} name={userItem.name} size="sm" />
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white leading-tight">{userItem.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{userItem.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={cn(
                      'text-xs font-bold uppercase px-2.5 py-1 rounded-full',
                      userItem.role === 'admin' && 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300',
                      userItem.role === 'trainer' && 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300',
                      userItem.role === 'student' && 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300'
                    )}>
                      {userItem.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={cn(
                      'inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-full',
                      userItem.isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600'
                        : 'bg-rose-50 dark:bg-rose-950/30 text-rose-600'
                    )}>
                      <span className={cn('w-1.5 h-1.5 rounded-full', userItem.isActive ? 'bg-emerald-500' : 'bg-rose-500')} />
                      {userItem.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(userItem.joinedAt)}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => toggleUserStatus(userItem.id)}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors',
                          userItem.isActive
                            ? 'border-gray-200 dark:border-gray-700 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40'
                            : 'border-primary-200 text-primary-600 hover:bg-primary-50'
                        )}
                      >
                        {userItem.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Provision User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAddModal(false)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg w-full max-w-md p-6 animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Provision New User</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alex Henderson"
                  value={newUser.name}
                  onChange={e => setNewUser(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="alex@learnhub.dev"
                  value={newUser.email}
                  onChange={e => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">
                  Platform Role
                </label>
                <select
                  value={newUser.role}
                  onChange={e => setNewUser(prev => ({ ...prev, role: e.target.value as UserRole }))}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                >
                  <option value="student">Student</option>
                  <option value="trainer">Trainer</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6 justify-end">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
              <Button onClick={handleCreateUser} disabled={!newUser.name || !newUser.email}>Create User</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

