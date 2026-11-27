import React from 'react';
import {Bell} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useAuth} from '../../context/AuthContext';
import {notificationPath,useNotificationSummary} from '../../lib/notifications';
export function NotificationBell({organizationId}:{organizationId?:string}){
 const {user}=useAuth();const state=useNotificationSummary(organizationId);const unread=state.data?.unread;
 const label=state.error?'Notifications · count unavailable':unread===undefined?'Notifications':`Notifications, ${unread} unread`;
 return <Link to={notificationPath(user)+(organizationId?'?organization='+encodeURIComponent(organizationId):'')} aria-label={label} title={label} className="icon-button relative"><Bell className="w-[18px] h-[18px]"/>{unread!==undefined&&unread>0&&<span aria-hidden="true" className="absolute -right-1 -top-1 rounded-full bg-primary-600 text-white text-[10px] leading-4 min-w-4 px-1 text-center">{unread>99?'99+':unread}</span>}</Link>;
}
