import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  variant?: 'indigo' | 'purple' | 'green' | 'orange' | 'pink' | 'blue' | 'teal' | 'rose';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  description,
  icon,
  variant = 'indigo'
}) => {
  const gradientClass = `card-${variant}`;

  return (
    <div className={`${gradientClass} p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] card-enter`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-white/80 font-bold text-sm mb-1">{title}</p>
          <h3 className="text-2xl md:text-3xl font-extrabold font-display">{value}</h3>
        </div>
        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
          <span className="text-2xl text-white">{icon}</span>
        </div>
      </div>
      <p className="text-xs font-medium text-white/70">{description}</p>
    </div>
  );
};
