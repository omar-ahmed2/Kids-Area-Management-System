import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { OpenShiftScreen } from '../components/shifts/OpenShiftScreen';

export const DashboardLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  const { currentUser } = useAuth();
  const { data } = useAppContext();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const getPageTitle = (pathname: string) => {
    const titles: Record<string, string> = {
      '/dashboard': 'لوحة التحكم',
      '/check-in': 'تسجيل دخول طفل',
      '/active-sessions': 'الجلسات النشطة',
      '/check-out': 'تسجيل خروج',
      '/children': 'الأطفال المسجلين',
      '/branches': 'إدارة الفروع',
      '/cafeteria': 'الكافتيريا',
      '/finance': 'المالية والإيرادات',
      '/reports': 'التقارير والإحصائيات',
      '/users': 'إدارة المستخدمين',
      '/settings': 'الإعدادات',
    };
    
    // Handle dynamic routes
    if (pathname.includes('/children/') && pathname.includes('/history')) return 'تاريخ زيارات الطفل';
    
    return titles[pathname] || 'لوحة التحكم';
  };

  // Check if non-super_admin has an active shift
  const activeShift = currentUser && currentUser.role !== 'super_admin'
    ? data.shifts?.find(s => s.status === 'active' && s.userId === currentUser.id && s.branchId === currentUser.branchId)
    : null;

  const showShiftPrompt = currentUser && currentUser.role === 'employee' && !activeShift;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Shift constraint: Force opening a shift before doing any operations */}
      {showShiftPrompt && <OpenShiftScreen />}

      <Sidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        isMobile={isMobile} 
      />
      
      <div className={`
        transition-all duration-300 min-h-screen
        ${isSidebarOpen ? (isMobile ? 'pr-0' : 'pr-64') : (isMobile ? 'pr-0' : 'pr-20')}
      `}>
        <Header 
          title={getPageTitle(location.pathname)} 
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          isSidebarOpen={isSidebarOpen}
        />
        
        <main className="p-4 md:p-8 pt-20 md:pt-24 page-enter max-w-[1600px] mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
