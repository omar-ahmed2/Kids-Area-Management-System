import React from 'react';
import { FaTimes } from 'react-icons/fa';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
}) => {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
    full: 'max-w-full m-4',
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className={`relative w-full bg-white rounded-2xl md:rounded-3xl shadow-[var(--shadow-modal)] overflow-hidden flex flex-col scale-up-enter max-h-full md:max-h-[90vh] ${sizeClasses[size]}`}>
        {/* Header */}
        <div className="px-6 py-4 md:py-5 border-b border-[var(--border-light)] flex items-center justify-between shrink-0">
          <h3 className="text-lg md:text-xl font-bold text-[var(--text-primary)] font-display">{title}</h3>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-[var(--bg-tertiary)] shrink-0">
            <FaTimes size={18} />
          </Button>
        </div>
        
        {/* Body */}
        <div className="px-5 md:px-8 py-5 md:py-6 overflow-y-auto custom-scrollbar flex-1 min-h-0">
          {children}
        </div>
        
        {/* Footer */}
        {footer && (
          <div className="px-6 py-4 md:py-5 border-t border-[var(--border-light)] bg-gray-50/50 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
