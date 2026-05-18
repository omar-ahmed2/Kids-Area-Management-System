import React, { useState, useEffect, useRef } from 'react';
import { FaBars, FaChevronDown, FaClock, FaPlay } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { OpenShiftScreen } from '../components/shifts/OpenShiftScreen';
import { CloseShiftModal } from '../components/shifts/CloseShiftModal';

interface HeaderProps {
  title: string;
  onMenuClick: () => void;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title, onMenuClick, isSidebarOpen }) => {
  const { currentUser } = useAuth();
  const { data } = useAppContext();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
  const [isStartShiftModalOpen, setIsStartShiftModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsStartShiftModalOpen(false);
        setIsCloseModalOpen(false);
      }
    };
    if (isStartShiftModalOpen || isCloseModalOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isStartShiftModalOpen, isCloseModalOpen]);

  const branchName = currentUser?.branchId 
    ? data.branches.find(b => b.id === currentUser.branchId)?.name 
    : 'إدارة جميع الفروع';

  // Check if non-super_admin has an active shift
  const activeShift = currentUser && currentUser.role !== 'super_admin'
    ? data.shifts?.find(s => s.status === 'active' && s.branchId === currentUser.branchId && (currentUser.role === 'branch_admin' || s.userId === currentUser.id))
    : null;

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

        {/* Center: Branch Context Selector (Super Admin) or Info + Active Shift Badge */}
        <div className="flex-1 flex justify-center items-center gap-2 overflow-hidden">
          {currentUser?.role === 'super_admin' ? (
            <div className="flex items-center gap-2 bg-indigo-50/50 px-3 py-1.5 rounded-full border border-indigo-100 text-indigo-700 cursor-pointer hover:bg-indigo-100 transition-all truncate max-w-fit">
              <span className="text-[10px] md:text-xs font-black truncate">{branchName}</span>
              <FaChevronDown size={8} />
            </div>
          ) : (
            <div className="flex items-center gap-2 truncate max-w-fit">
              <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100 text-gray-600 truncate">
                 <span className="text-[10px] md:text-xs font-black truncate">فرع: {branchName}</span>
              </div>
              
              {activeShift && (
                <div className="flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 text-emerald-700 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[10px] md:text-xs font-black truncate">{activeShift.shiftName}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Left side: Close Shift Button + Live Clock + User */}
        <div className="flex items-center gap-3 md:gap-6 shrink-0">
          {/* Show close shift button only for branch staff with active shifts */}
          {currentUser?.role !== 'super_admin' && activeShift && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsCloseModalOpen(!isCloseModalOpen)}
                className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 px-3 py-1.5 rounded-xl font-black text-[10px] md:text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-rose-100/50 hover:scale-102 duration-150"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
                <span>إغلاق شيفت</span>
              </button>
              
              {isCloseModalOpen && (
                <div className="absolute left-0 mt-2 w-[320px] sm:w-[380px] bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-slate-100 z-[999] overflow-hidden">
                  <CloseShiftModal
                    onClose={() => setIsCloseModalOpen(false)}
                    activeShift={{
                      id: activeShift.id,
                      shiftName: activeShift.shiftName,
                      openedAt: activeShift.openedAt,
                      openingBalance: activeShift.openingBalance
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Show start shift button for branch_admin if no active shift exists in branch */}
          {currentUser?.role === 'branch_admin' && !activeShift && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsStartShiftModalOpen(!isStartShiftModalOpen)}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border border-indigo-100 px-3 py-1.5 rounded-xl font-black text-[10px] md:text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shadow-indigo-100/50 hover:scale-102 duration-150"
              >
                <FaPlay size={10} />
                <span>بدء شيفت</span>
              </button>
              
              {isStartShiftModalOpen && (
                <div className="absolute left-0 mt-2 w-[320px] sm:w-[380px] bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-slate-100 z-[999] overflow-hidden">
                  <OpenShiftScreen isDropdown onClose={() => setIsStartShiftModalOpen(false)} />
                </div>
              )}
            </div>
          )}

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
                {currentUser?.role === 'super_admin' 
                  ? 'سوبر أدمن' 
                  : currentUser?.role === 'branch_admin' 
                    ? 'مدير فرع' 
                    : 'موظف استقبال'}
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
