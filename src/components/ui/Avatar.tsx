import React,{useState} from 'react';
import { cn } from '../../lib/utils';
import {avatarIdentities,type AvatarRole} from '../../lib/avatarIdentity';

interface AvatarProps {
  src?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  role?:AvatarRole;
}

const sizeStyles = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
};

export function Avatar({src,name='',size='md',className,role='student'}:AvatarProps){
 const [failedSource,setFailedSource]=useState('');const [failedArt,setFailedArt]=useState('');
 const identity=avatarIdentities[role];const photo=Boolean(src&&src!==failedSource);const artSource=`/avatars/${identity.asset}`;
 const style={'--avatar-c1':identity.colors[0],'--avatar-c2':identity.colors[1],'--avatar-c3':identity.colors[2],'--avatar-c4':identity.colors[3],'--avatar-surface':identity.surface,'--avatar-dark-surface':identity.darkSurface} as React.CSSProperties;
 return <span role="img" aria-label={`${name?name+' · ':''}${identity.label} profile`} data-avatar-role={role} className={cn('role-avatar flex-shrink-0',sizeStyles[size],className)} style={style}>
  {photo?<img src={src} alt="" className="role-avatar-photo" decoding="async" onError={()=>setFailedSource(src||'')}/>:failedArt===artSource?<span className="role-avatar-fallback" aria-hidden="true">{identity.fallback}</span>:<img src={artSource} alt="" className="role-avatar-character" decoding="async" onError={()=>setFailedArt(artSource)}/>}
 </span>;
}
