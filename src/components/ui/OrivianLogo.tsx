import React from 'react';
import { cn } from '../../lib/utils';

interface OrivianLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  collapsed?: boolean;
  className?: string;
  showSubtitle?: boolean;
}

export function OrivianLogo({
  size = 'md',
  collapsed = false,
  className = '',
  showSubtitle = true
}: OrivianLogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14'
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl'
  };

  const subtitleSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
    xl: 'text-xs'
  };

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none group", className)}>
      {/* Modern Orivian Vector Icon */}
      <div
        className={cn(
          "relative flex items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 via-indigo-600 to-blue-600 shadow-md shadow-primary-500/25 border border-white/20 flex-shrink-0 transition-transform group-hover:scale-105",
          iconSizes[size]
        )}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full p-1.5"
        >
          <defs>
            <linearGradient id="orivianGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#c7d2fe" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="orivianGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Outer Orbital O Ring (Hexagonal Chamfered Orbit) */}
          <path
            d="M16 3.5 L24.5 8.5 L27 16 L22 25 L16 28.5 L10 25 L5 16 L7.5 8.5 Z"
            stroke="url(#orivianGrad1)"
            strokeWidth="2.4"
            strokeLinejoin="round"
            fill="none"
            opacity="0.9"
          />

          {/* Campus Mortarboard Diamond / Lab Core */}
          <path
            d="M16 8 L23 13 L16 18 L9 13 Z"
            fill="url(#orivianGrad1)"
          />

          {/* Core Quantum Lab Node */}
          <circle cx="16" cy="18" r="2.5" fill="url(#orivianGrad2)" filter="url(#glow)" />

          {/* Dynamic Graduation Ribbon / Kinetic Swoosh */}
          <path
            d="M16 18 L19 24.5 L21 23"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Brand Name Typography */}
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <div className={cn("font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center", textSizes[size])}>
            <span>Orivian</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-indigo-600 to-blue-500 font-black">
              Campus
            </span>
          </div>
          {showSubtitle && (
            <div className={cn("font-medium tracking-wider text-gray-400 dark:text-gray-500 uppercase mt-0.5 flex items-center gap-1", subtitleSizes[size])}>
              <span>build by</span>
              <span className="font-bold text-gray-600 dark:text-gray-400">orivianlabs</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

