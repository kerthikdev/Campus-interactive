import React from 'react';
import { cn } from '../../lib/utils';

interface OrivianLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  collapsed?: boolean;
  className?: string;
  showSubtitle?: boolean;
}

export function OrivianLogo({ size = 'md', collapsed = false, className, showSubtitle = true }: OrivianLogoProps) {
  const iconSizes = { sm: 'w-8 h-8', md: 'w-9 h-9', lg: 'w-11 h-11', xl: 'w-14 h-14' };
  const textSizes = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl', xl: 'text-3xl' };
  return <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
    <span className={cn('inline-flex items-center justify-center rounded-xl bg-primary-700 text-white shrink-0', iconSizes[size])} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" className="w-full h-full p-1.5">
        <path d="M16 3.5 25 9v14l-9 5.5L7 23V9Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="m9.5 13 6.5-4 6.5 4-6.5 4Z" fill="currentColor" />
        <path d="M12 16v5l4 2.5 4-2.5v-5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </span>
    {collapsed ? <span className="sr-only">OrivianCampus by OrivianLabs</span> : <span className="flex flex-col gap-1 min-w-0">
      <span className={cn('font-semibold tracking-tight leading-tight text-gray-900 dark:text-gray-100 whitespace-nowrap', textSizes[size])}>Orivian<span className="text-primary-700 dark:text-primary-200">Campus</span></span>
      {showSubtitle && <span className="text-xs font-normal leading-tight text-gray-600 dark:text-gray-400">by OrivianLabs</span>}
    </span>}
  </span>;
}
