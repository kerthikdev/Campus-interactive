import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { StudentWorkspace } from './student/StudentWorkspace';
export function DashboardPage(){const {user}=useAuth();if(!user)return null;if(user.managementRole)return <Navigate to="/management/organizations" replace/>;if(user.role==='admin')return <Navigate to="/admin/dashboard" replace/>;if(user.role==='trainer')return <Navigate to="/trainer/batches" replace/>;return <StudentWorkspace/>;}
