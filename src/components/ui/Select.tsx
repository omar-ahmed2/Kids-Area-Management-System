import { useState, useRef, useEffect, FC, ReactNode } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  icon?: ReactNode;
  description?: string;
}

interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
  error?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export const Select: FC<SelectProps> = ({
  options,
  value,
  onChange,
  label,
  placeholder = 'اختر...',
  className = '',
  error,
  icon,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={`flex flex-col gap-1.5 w-full relative ${isOpen ? 'z-[60]' : 'z-auto'} ${className}`} ref={containerRef}>
      {label && (
        <label className="text-sm font-bold text-[var(--text-primary)] mr-1 mb-0.5">
          {label}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`
            w-full flex items-center justify-between
            bg-[var(--bg-secondary)] border ${error ? 'border-[var(--accent-danger)]' : isOpen ? 'border-[var(--accent-primary)] ring-4 ring-indigo-500/10' : 'border-[var(--border-color)]'}
            rounded-xl md:rounded-2xl py-3 px-4 md:py-3.5 md:px-5
            text-[var(--text-primary)] transition-all duration-300 shadow-sm
            ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'cursor-pointer hover:border-indigo-300 hover:bg-white'}
          `}
          dir="rtl"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            {icon && (
              <span className="text-indigo-400 shrink-0">
                {icon}
              </span>
            )}
            {selectedOption?.icon && (
              <span className="text-indigo-500 shrink-0">
                {selectedOption.icon}
              </span>
            )}
            <span className={`truncate font-bold text-sm md:text-base ${!selectedOption ? 'text-[var(--text-muted)]' : 'text-indigo-900'}`}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </div>
          <ChevronDown 
            className={`w-5 h-5 text-indigo-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
          />
        </button>

        {isOpen && (
          <div className="absolute z-[100] w-full bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-indigo-50 overflow-hidden ring-1 ring-black/5 mt-2 animate-in fade-in zoom-in-95 duration-200">
            <div className="overflow-y-auto custom-scrollbar p-2 flex flex-col gap-1 max-h-[300px]">
              {options.length > 0 ? (
                options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={`
                      w-full flex items-center justify-between px-4 py-3 rounded-xl text-right
                      transition-all duration-200 group
                      ${value === option.value 
                        ? 'bg-indigo-50 text-indigo-700' 
                        : 'text-indigo-900 hover:bg-indigo-50/50 hover:translate-x-[-4px]'
                      }
                    `}
                    dir="rtl"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`
                        w-8 h-8 rounded-lg flex items-center justify-center transition-colors
                        ${value === option.value ? 'bg-white shadow-sm' : 'bg-indigo-50 group-hover:bg-white'}
                      `}>
                        {option.icon ? (
                          <span className="text-indigo-500">{option.icon}</span>
                        ) : (
                          <div className={`w-2 h-2 rounded-full ${value === option.value ? 'bg-indigo-500' : 'bg-indigo-200'}`} />
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-bold">{option.label}</span>
                        {option.description && (
                          <span className="text-[10px] opacity-60 font-semibold">{option.description}</span>
                        )}
                      </div>
                    </div>
                    {value === option.value && (
                      <div className="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center shadow-[0_2px_8px_rgba(99,102,241,0.4)]">
                        <Check className="w-3.5 h-3.5 text-white" />
                      </div>
                    )}
                  </button>
                ))
              ) : (
                <div className="py-10 text-center flex flex-col items-center gap-3">
                  <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center">
                     <ChevronDown className="w-6 h-6 text-gray-200" />
                  </div>
                  <span className="text-sm font-bold text-gray-400">لا توجد خيارات متاحة</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {error && <span className="text-xs text-[var(--accent-danger)] mr-1 mt-1 font-bold">{error}</span>}
    </div>
  );
};
