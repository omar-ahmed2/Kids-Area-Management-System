import React from 'react';
import { FaInbox } from 'react-icons/fa';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon = <FaInbox size={48} />,
  action
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
      <div className="w-24 h-24 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center mb-6 text-indigo-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2 font-display">{title}</h3>
      <p className="text-[var(--text-secondary)] font-medium max-w-sm mb-8 leading-relaxed">
        {description}
      </p>
      {action && action}
    </div>
  );
};
