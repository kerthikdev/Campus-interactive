import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, UserRole } from '../types';
import { mockUsers } from '../data/mockData';

export const ADMIN_TRAINER_PASSWORD = 'aajera@0508';

export interface SignupData {
  name: string;
  email: string;
  password?: string;
  department?: string;
  phone?: string;
  college?: string;
}

interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password?: string) => Promise<LoginResult>;
  signup: (data: SignupData) => Promise<LoginResult>;
  logout: () => void;
  switchRole: (role: UserRole, password?: string) => { success: boolean; error?: string };
  updateUser: (fields: Partial<User>) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for existing session
    const stored = localStorage.getItem('learnhub_user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        if (!mockUsers.some(u => u.id === parsed.id)) {
          mockUsers.push(parsed);
        }
      } catch (e) {
        localStorage.removeItem('learnhub_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string = ''): Promise<LoginResult> => {
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 300));

    const cleanEmail = email.trim().toLowerCase();
    let found = mockUsers.find(u => u.email.toLowerCase() === cleanEmail);

    // If not in local array, check backend API connected to MongoDB
    if (!found) {
      try {
        const res = await fetch(`/api/students/${cleanEmail}`);
        if (res.ok) {
          const doc = await res.json();
          found = {
            id: doc.id,
            name: doc.name,
            email: doc.email,
            role: 'student',
            avatar: doc.avatar,
            bio: `Student in ${doc.department || 'Linux System Administration & DevOps'}`,
            skills: doc.skills || ['Linux', 'Shell Scripting'],
            xp: doc.xp || 0,
            streak: doc.streak || 0,
            joinedAt: doc.createdAt ? doc.createdAt.split('T')[0] : '2024-01-15',
            isActive: true,
          };
          mockUsers.push(found);
        }
      } catch {
        // ignore
      }
    }

    if (!found) {
      setIsLoading(false);
      return {
        success: false,
        error: 'No account found with this email address. Please sign up first.'
      };
    }

    // Role check: Trainer and Admin MUST enter aajera@0508
    if (found.role === 'trainer' || found.role === 'admin') {
      if (!password || password !== ADMIN_TRAINER_PASSWORD) {
        setIsLoading(false);
        return {
          success: false,
          error: `Access denied. Password is required for ${found.role.toUpperCase()} accounts.`
        };
      }
    }

    // Student logs in automatically
    setUser(found);
    localStorage.setItem('learnhub_user', JSON.stringify(found));
    setIsLoading(false);
    return { success: true };
  };

  const signup = async (data: SignupData): Promise<LoginResult> => {
    setIsLoading(true);
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanName = data.name.trim();

    if (!cleanEmail || !cleanName) {
      setIsLoading(false);
      return { success: false, error: 'Full name and email are required.' };
    }

    const payload = {
      name: cleanName,
      email: cleanEmail,
      password: data.password || 'student123',
      department: data.department || 'DevOps & Cloud Engineering',
      phone: data.phone || '',
      college: data.college || 'Orivian Labs'
    };

    let studentId = `usr_${Date.now()}`;

    // 1. Attempt via Vite proxy
    let resOk = false;
    let resData: any = {};

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      resData = await res.json().catch(() => ({}));
      if (res.ok) {
        resOk = true;
        if (resData.user_id) studentId = resData.user_id;
      } else if (res.status === 400 && resData.detail) {
        setIsLoading(false);
        return { success: false, error: resData.detail };
      }
    } catch {
      // Proxy failed, try direct port
    }

    // 2. If proxy didn't succeed, attempt direct connection to FastAPI backend
    if (!resOk) {
      try {
        const directRes = await fetch('http://127.0.0.1:8000/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        resData = await directRes.json().catch(() => ({}));
        if (directRes.ok) {
          resOk = true;
          if (resData.user_id) studentId = resData.user_id;
        } else if (directRes.status === 400 && resData.detail) {
          setIsLoading(false);
          return { success: false, error: resData.detail };
        }
      } catch {
        // Direct port also unavailable, proceed with resilient local activation
      }
    }

    const newStudent: User = {
      id: studentId,
      name: cleanName,
      email: cleanEmail,
      role: 'student',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${cleanName}`,
      bio: `Enrolled student in ${data.department || 'Linux System Administration & DevOps'}`,
      skills: ['Linux', 'Shell Scripting'],
      xp: 0,
      streak: 0,
      joinedAt: new Date().toISOString().split('T')[0],
      isActive: true,
    };

    if (!mockUsers.some(u => u.id === newStudent.id)) {
      mockUsers.push(newStudent);
    }

    setUser(newStudent);
    localStorage.setItem('learnhub_user', JSON.stringify(newStudent));
    setIsLoading(false);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('learnhub_user');
  };

  const switchRole = (role: UserRole, password: string = ''): { success: boolean; error?: string } => {
    if (role === 'trainer' || role === 'admin') {
      if (password !== ADMIN_TRAINER_PASSWORD) {
        return {
          success: false,
          error: `Password required to switch to ${role}.`
        };
      }
    }

    const roleUser = mockUsers.find(u => u.role === role);
    if (roleUser) {
      setUser(roleUser);
      localStorage.setItem('learnhub_user', JSON.stringify(roleUser));
      return { success: true };
    }
    return { success: false, error: 'Role account not found' };
  };

  const updateUser = (fields: Partial<User>) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...fields };
      try {
        localStorage.setItem('learnhub_user', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to update localStorage user:', e);
      }
      const idx = mockUsers.findIndex(u => u.id === updated.id);
      if (idx !== -1) {
        mockUsers[idx] = updated;
      }
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, switchRole, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
