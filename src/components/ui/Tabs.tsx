import React from 'react';

interface TabsProps {
  tabs: { id: string; label: string; icon?: React.ReactNode }[];
  activeTab: string;
  onChange: (id: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange }) => {
  return (
    <div className="flex gap-2 p-1 bg-[var(--bg-tertiary)] rounded-2xl w-fit mx-auto lg:mx-0">
      {tabs.map(tab => (
        <button 
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`px-6 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === tab.id ? 'bg-white text-[var(--accent-primary)] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
};
