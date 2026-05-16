import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'indigo' | 'purple' | 'green' | 'orange' | 'pink' | 'blue' | 'teal' | 'rose' | 'gray';
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'gray',
  dot = false,
}) => {
  const variants = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    pink: 'bg-pink-50 text-pink-600 border-pink-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    gray: 'bg-gray-50 text-gray-600 border-gray-100',
  };

  const dots = {
    indigo: 'bg-indigo-600',
    purple: 'bg-purple-600',
    green: 'bg-emerald-600',
    orange: 'bg-orange-600',
    pink: 'bg-pink-600',
    blue: 'bg-blue-600',
    teal: 'bg-teal-600',
    rose: 'bg-rose-600',
    gray: 'bg-gray-600',
  };

  return (
    <span className={`
      inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-badge)] text-xs font-bold border
      ${variants[variant]}
    `}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ml-1.5 ${dots[variant]}`} />}
      {children}
    </span>
  );
};
