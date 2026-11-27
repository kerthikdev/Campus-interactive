import React from 'react';
import { cn } from '../../lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg?: string;
  change?: { value: number; label: string };
  className?: string;
  onClick?: () => void;
}

export function StatCard({ title, value, icon, iconBg = 'bg-primary-100 dark:bg-primary-900/30', change, className, onClick }: StatCardProps) {
  const Surface = onClick ? 'button' : 'div';
  return (
    <Surface
      type={onClick ? 'button' : undefined}
      className={cn('bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-none p-5 w-full text-left flex items-start gap-4', onClick && 'cursor-pointer hover:border-primary-300 transition-all duration-200', className)}
      onClick={onClick}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-primary-50 text-primary-700 dark:bg-gray-700 dark:text-primary-200">
        {React.isValidElement<{className?: string}>(icon) ? React.cloneElement(icon, {className: 'w-5 h-5 text-current'}) : icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
        {change && (
          <div className={cn('flex items-center gap-1 text-xs mt-1 font-medium', change.value >= 0 ? 'text-green-600' : 'text-red-500')}>
            {change.value >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{change.value >= 0 ? '+' : ''}{change.value}%</span>
            <span className="text-gray-400 font-normal">{change.label}</span>
          </div>
        )}
      </div>
    </Surface>
  );
}
