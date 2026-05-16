import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const DashboardLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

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

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      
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
