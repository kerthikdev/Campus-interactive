import {useEffect} from 'react';
import {apiFetch,readApiResponse} from './api';
import {useAuth} from '../context/AuthContext';
import {useLiveResource} from './useLiveResource';
export type InboxItem={id:string;title:string;message:string;kind:string;href:string;isRead:boolean;createdAt:string};
export type InboxPage={items:InboxItem[];nextCursor:string|null;asOf:string};
export const notificationsChanged=()=>window.dispatchEvent(new Event('oriviancampus:notifications-changed'));
export function notificationPath(user:{role?:string;managementRole?:string|null}|null){return user?.managementRole?'/management/notifications':user?.role==='admin'?'/admin/notifications':user?.role==='trainer'?'/trainer/notifications':'/notifications';}
export async function notificationApi<T>(path:string,organizationId?:string,method='GET',body?:unknown,signal?:AbortSignal):Promise<T>{
 const response=await apiFetch('/api/notifications'+path,{method,signal,headers:{...(organizationId?{'X-Organization-ID':organizationId}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 return readApiResponse(response);
}
export function useNotificationSummary(organizationId?:string){
 const {user}=useAuth();const key=[user?.id,user?.role,user?.managementRole,organizationId].join(':');
 const state=useLiveResource<{unread:number}>(key,signal=>notificationApi('/summary',organizationId,'GET',undefined,signal));
 useEffect(()=>{const refresh=()=>{if(document.visibilityState==='visible')state.refresh();};const interval=window.setInterval(refresh,30000);window.addEventListener('focus',refresh);window.addEventListener('oriviancampus:notifications-changed',refresh);document.addEventListener('visibilitychange',refresh);return()=>{clearInterval(interval);window.removeEventListener('focus',refresh);window.removeEventListener('oriviancampus:notifications-changed',refresh);document.removeEventListener('visibilitychange',refresh);};},[key]);
 return state;
}
