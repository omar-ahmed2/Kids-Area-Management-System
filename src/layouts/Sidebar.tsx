import React, { useState, useEffect } from 'react';
import { 
  FaTachometerAlt, FaSignInAlt, FaBolt, FaSignOutAlt, 
  FaChild, FaCodeBranch, FaCoffee, FaMoneyBillWave, 
  FaChartBar, FaUsers, FaCog, FaChevronRight, FaChevronLeft, FaHistory
} from 'react-icons/fa';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  isMobile: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen, isMobile }) => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const links = [
    { icon: <FaTachometerAlt />, label: 'لوحة التحكم', path: '/dashboard', roles: ['super_admin', 'branch_admin', 'employee'] },
    { icon: <FaSignInAlt />, label: 'تسجيل دخول طفل', path: '/check-in', roles: ['super_admin', 'branch_admin', 'employee'] },
    { icon: <FaBolt />, label: 'الجلسات النشطة', path: '/active-sessions', roles: ['super_admin', 'branch_admin', 'employee'] },
    { icon: <FaSignOutAlt />, label: 'تسجيل خروج', path: '/check-out', roles: ['super_admin', 'branch_admin', 'employee'] },
    { icon: <FaChild />, label: 'الأطفال', path: '/children', roles: ['super_admin', 'branch_admin', 'employee'] },
    { icon: <FaCodeBranch />, label: 'الفروع', path: '/branches', roles: ['super_admin'] },
    { icon: <FaCoffee />, label: 'الكافتيريا', path: '/cafeteria', roles: ['super_admin', 'branch_admin', 'employee'] },
    { icon: <FaMoneyBillWave />, label: 'المالية', path: '/finance', roles: ['super_admin', 'branch_admin', 'employee'] },
    { icon: <FaHistory />, label: 'إدارة الشيفتات', path: '/shifts', roles: ['super_admin', 'branch_admin'] },
    { icon: <FaChartBar />, label: 'التقارير', path: '/reports', roles: ['super_admin', 'branch_admin'] },
    { icon: <FaUsers />, label: 'المستخدمين', path: '/users', roles: ['super_admin'] },
    { icon: <FaCog />, label: 'الإعدادات', path: '/settings', roles: ['super_admin', 'branch_admin'] },
  ];

  const filteredLinks = links.filter(link => link.roles.includes(currentUser?.role || ''));

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[40]"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        fixed top-0 right-0 h-full bg-[var(--bg-secondary)] border-l border-[var(--border-color)] z-[45] transition-all duration-300 shadow-2xl lg:shadow-none
        ${isOpen ? 'w-64' : (isMobile ? 'w-0' : 'w-20')}
        ${isMobile && !isOpen ? 'translate-x-full' : 'translate-x-0'}
      `}>
        {/* Toggle Button (Desktop) */}
        {!isMobile && (
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="absolute -left-3 top-10 w-6 h-6 bg-[var(--accent-primary)] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-50"
          >
            {isOpen ? <FaChevronRight size={10} /> : <FaChevronLeft size={10} />}
          </button>
        )}

        {/* Close Button (Mobile) */}
        {isMobile && isOpen && (
          <button 
            onClick={() => setIsOpen(false)}
            className="absolute left-4 top-4 p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] rounded-full transition-colors"
          >
            <FaChevronLeft size={18} />
          </button>
        )}

        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo Section */}
          <div className="p-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg">
              <span className="font-bold text-xl">K</span>
            </div>
            {isOpen && <h1 className="text-xl font-bold text-[var(--accent-primary)] font-display">Kids Area</h1>}
          </div>

          {/* Navigation Links */}
          <nav className="flex-grow px-3 py-4 space-y-1 overflow-y-auto">
            {filteredLinks.map((link, index) => (
              <NavLink
                key={index}
                to={link.path}
                className={({ isActive }) => `
                  flex items-center gap-4 px-4 py-3.5 rounded-[var(--radius-input)] transition-all duration-200
                  ${isActive 
                    ? 'bg-[var(--bg-tertiary)] text-[var(--accent-primary)] border-r-4 border-[var(--accent-primary)]' 
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--accent-primary)]'}
                  ${!isOpen && !isMobile ? 'justify-center' : ''}
                `}
                onClick={() => isMobile && setIsOpen(false)}
              >
                <span className="text-xl shrink-0">{link.icon}</span>
                {(isOpen || isMobile) && <span className="font-semibold whitespace-nowrap">{link.label}</span>}
              </NavLink>
            ))}
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-[var(--border-light)] bg-[var(--bg-tertiary)] bg-opacity-30">
            <div className={`flex items-center gap-3 ${!isOpen && !isMobile ? 'justify-center px-0' : ''}`}>
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-[var(--accent-primary)] font-bold shrink-0 border border-indigo-200">
                {currentUser?.name.charAt(0)}
              </div>
              {(isOpen || isMobile) && (
                <div className="flex-grow min-w-0">
                  <p className="font-bold text-sm text-[var(--text-primary)] truncate">{currentUser?.name}</p>
                  <Badge variant={currentUser?.role === 'super_admin' ? 'indigo' : currentUser?.role === 'branch_admin' ? 'purple' : 'teal'}>
                    {currentUser?.role === 'super_admin' 
                      ? 'سوبر أدمن' 
                      : currentUser?.role === 'branch_admin' 
                        ? 'مدير فرع' 
                        : 'موظف استقبال'}
                  </Badge>
                </div>
              )}
              {(isOpen || isMobile) && (
                <button 
                  onClick={handleLogout}
                  className="p-2 text-[var(--accent-danger)] hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                >
                  <FaSignOutAlt />
                </button>
              )}
            </div>
            {!isOpen && !isMobile && (
              <button 
                onClick={handleLogout}
                className="mt-4 w-full flex justify-center p-2 text-[var(--accent-danger)] hover:bg-rose-50 rounded-lg transition-colors"
                title="تسجيل خروج"
              >
                <FaSignOutAlt />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
