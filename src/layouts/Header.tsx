import React, { useState, useEffect } from 'react';
import { FaBars, FaChevronDown, FaClock } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';

interface HeaderProps {
  title: string;
  onMenuClick: () => void;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title, onMenuClick, isSidebarOpen }) => {
  const { currentUser } = useAuth();
  const { data } = useAppContext();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const branchName = currentUser?.branchId 
    ? data.branches.find(b => b.id === currentUser.branchId)?.name 
    : 'إدارة جميع الفروع';

  return (
    <header className={`
      fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-xl border-b border-gray-100 z-30 transition-all duration-300
      ${isSidebarOpen ? 'lg:pr-64' : 'lg:pr-20'}
    `}>
      <div className="h-full px-4 md:px-8 flex items-center justify-between gap-4">
        {/* Right side: Mobile Menu + Title */}
        <div className="flex items-center gap-3 overflow-hidden shrink-0">
          <button 
            onClick={onMenuClick}
            className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors shrink-0"
          >
            <FaBars size={18} />
          </button>
          <h2 className="text-sm md:text-base font-black text-gray-900 font-display truncate">
            {title}
          </h2>
        </div>

        {/* Center: Branch Context Selector (Super Admin) or Info */}
        <div className="flex-1 flex justify-center overflow-hidden">
          {currentUser?.role === 'super_admin' ? (
            <div className="flex items-center gap-2 bg-indigo-50/50 px-3 py-1.5 rounded-full border border-indigo-100 text-indigo-700 cursor-pointer hover:bg-indigo-100 transition-all truncate max-w-fit">
              <span className="text-[10px] md:text-xs font-black truncate">{branchName}</span>
              <FaChevronDown size={8} />
            </div>
          ) : (
            <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100 text-gray-600 truncate max-w-fit">
               <span className="text-[10px] md:text-xs font-black truncate">فرع: {branchName}</span>
            </div>
          )}
        </div>

        {/* Left side: Live Clock + User */}
        <div className="flex items-center gap-3 md:gap-6 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-gray-400 font-bold text-[10px] md:text-xs">
            <span className="text-indigo-400"><FaClock size={12} /></span>
            <span dir="ltr">
              {currentTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true })}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] md:text-xs font-black text-gray-900 leading-tight truncate">{currentUser?.name}</p>
              <p className="text-[8px] md:text-[10px] text-gray-400 font-black uppercase tracking-wider">
                {currentUser?.role === 'super_admin' ? 'سوبر أدمن' : 'مدير فرع'}
              </p>
            </div>
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center font-black text-xs md:text-sm shadow-sm ring-2 ring-white">
              {currentUser?.name.charAt(0)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
