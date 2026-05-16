import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  id,
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-semibold text-[var(--text-primary)] mr-1">
          {label}
        </label>
      )}
      <div className="relative group">
        {icon && (
          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-[var(--text-muted)] group-focus-within:text-[var(--accent-primary)] transition-colors">
            {icon}
          </div>
        )}
        <input
          id={id}
          className={`
            w-full bg-[var(--bg-secondary)] border ${error ? 'border-[var(--accent-danger)]' : 'border-[var(--border-color)]'}
            rounded-[var(--radius-input)] py-3 ${icon ? 'pr-12 pl-4' : 'px-4'}
            text-[var(--text-primary)] placeholder:text-[var(--text-muted)]
            focus:outline-none focus:border-[var(--accent-primary)] focus:ring-4 focus:ring-[var(--accent-primary)] focus:ring-opacity-10
            transition-all duration-200
          `}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-[var(--accent-danger)] mr-1">{error}</span>}
    </div>
  );
};
