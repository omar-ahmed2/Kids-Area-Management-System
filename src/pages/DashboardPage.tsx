import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { StatCard } from '../components/dashboard/StatCard';
import { Badge } from '../components/ui/Badge';

const ActivityChart = React.lazy(() => import('../components/dashboard/ActivityChart').then(m => ({ default: m.ActivityChart })));
import { 
  FaCodeBranch, FaChild, FaPlay, FaMoneyBillWave, 
  FaClock, FaMapMarkerAlt, FaSignInAlt, FaSignOutAlt, FaCoffee,
  FaUserPlus, FaFileAlt
} from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import { formatTime } from '../utils/formatDate';

const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { data } = useAppContext();
  const navigate = useNavigate();

  const isSuperAdmin = currentUser?.role === 'super_admin';
  const isEmployee = currentUser?.role === 'employee';
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const activeShift = useMemo(() => {
    if (!currentUser || isSuperAdmin) return null;
    return data.shifts?.find(
      s => s.status === 'active' && s.branchId === currentUser.branchId && s.userId === currentUser.id
    ) || null;
  }, [data.shifts, currentUser, isSuperAdmin]);

  // Memoize Stats Calculations
  const stats = useMemo(() => {
    if (isSuperAdmin) {
      const activeBranches = data.branches.filter(b => b.isActive).length;
      const totalChildren = data.children.length;
      const activeSessions = data.sessions.filter(s => s.status === 'active').length;
      const todayRevenue = data.financeEntries
        .filter(e => e.createdAt.startsWith(today) && e.type !== 'company_expense')
        .reduce((sum, e) => sum + e.amount, 0);
      
      return { activeBranches, totalChildren, activeSessions, todayRevenue };
    } else if (isEmployee) {
      const shiftSessions = data.sessions.filter(s => s.shiftId === activeShift?.id);
      const shiftActiveSessions = shiftSessions.filter(s => s.status === 'active').length;
      const shiftTodaySessions = shiftSessions.length;
      const shiftTodayRevenue = data.financeEntries
        .filter(e => e.shiftId === activeShift?.id && e.type !== 'company_expense')
        .reduce((sum, e) => sum + e.amount, 0);
      const shiftCafeteriaRevenue = data.financeEntries
        .filter(e => e.shiftId === activeShift?.id && e.type === 'cafeteria_revenue')
        .reduce((sum, e) => sum + e.amount, 0);
        
      return { 
        branchActiveSessions: shiftActiveSessions, 
        branchTodaySessions: shiftTodaySessions, 
        branchTodayRevenue: shiftTodayRevenue, 
        branchCafeteriaRevenue: shiftCafeteriaRevenue 
      };
    } else {
      const branchSessions = data.sessions.filter(s => s.branchId === currentUser?.branchId);
      const branchActiveSessions = branchSessions.filter(s => s.status === 'active').length;
      const branchTodaySessions = branchSessions.filter(s => s.checkIn.startsWith(today)).length;
      const branchTodayRevenue = data.financeEntries
        .filter(e => e.branchId === currentUser?.branchId && e.createdAt.startsWith(today) && e.type !== 'company_expense')
        .reduce((sum, e) => sum + e.amount, 0);
      const branchCafeteriaRevenue = data.financeEntries
        .filter(e => e.branchId === currentUser?.branchId && e.createdAt.startsWith(today) && e.type === 'cafeteria_revenue')
        .reduce((sum, e) => sum + e.amount, 0);
        
      return { branchActiveSessions, branchTodaySessions, branchTodayRevenue, branchCafeteriaRevenue };
    }
  }, [isSuperAdmin, isEmployee, data, currentUser?.branchId, today, activeShift]);

  const recentSessions = useMemo(() => {
    let sessions = [...data.sessions];
    
    if (isSuperAdmin) {
      // Super admin sees all
    } else if (isEmployee) {
      sessions = sessions.filter(s => s.shiftId === activeShift?.id);
    } else {
      sessions = sessions.filter(s => s.branchId === currentUser?.branchId);
    }

    return sessions
      .sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())
      .slice(0, 10);
  }, [data.sessions, isSuperAdmin, isEmployee, activeShift, currentUser?.branchId]);

  // Memoize Chart Data
  const chartData = useMemo(() => {
    const todaySessions = data.sessions.filter(s => s.checkIn.startsWith(today));
    const dashboardSessions = isSuperAdmin ? todaySessions : todaySessions.filter(s => s.branchId === currentUser?.branchId);

    const hours = [
      { label: '8ص', start: 8, end: 9 },
      { label: '10ص', start: 10, end: 11 },
      { label: '12م', start: 12, end: 13 },
      { label: '2م', start: 14, end: 15 },
      { label: '4م', start: 16, end: 17 },
      { label: '6م', start: 18, end: 19 },
      { label: '8م', start: 20, end: 21 },
      { label: '10م', start: 22, end: 23 }
    ];

    return hours.map(h => {
      const count = dashboardSessions.filter(s => {
        const sessionHour = new Date(s.checkIn).getHours();
        return sessionHour >= h.start && sessionHour <= h.end;
      }).length;
      return { hour: h.label, count };
    });
  }, [data.sessions, isSuperAdmin, currentUser?.branchId, today]);

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isSuperAdmin ? (
          <>
            <StatCard 
              title="إجمالي الفروع النشطة" 
              value={stats.activeBranches} 
              description="عدد الفروع المفعلة حالياً في النظام" 
              icon={<FaCodeBranch />} 
              variant="indigo"
            />
            <StatCard 
              title="الأطفال المسجلين" 
              value={stats.totalChildren} 
              description="إجمالي الأطفال على مستوى جميع الفروع" 
              icon={<FaChild />} 
              variant="purple"
            />
            <StatCard 
              title="جلسات نشطة الآن" 
              value={stats.activeSessions} 
              description="عدد الأطفال الموجودين في جميع الفروع الآن" 
              icon={<FaPlay />} 
              variant="green"
            />
            <StatCard 
              title="إيرادات اليوم" 
              value={formatCurrency(stats.todayRevenue)} 
              description="إجمالي إيرادات الجلسات والكافتيريا اليوم" 
              icon={<FaMoneyBillWave />} 
              variant="orange"
            />
          </>
        ) : (
          <>
            <StatCard 
              title="الأطفال الآن" 
              value={stats.branchActiveSessions} 
              description="الأطفال الموجودين في فرعك في هذه اللحظة" 
              icon={<FaChild />} 
              variant="indigo"
            />
            <StatCard 
              title="جلسات اليوم" 
              value={stats.branchTodaySessions} 
              description="عدد الجلسات المسجلة في فرعك اليوم" 
              icon={<FaClock />} 
              variant="teal"
            />
            <StatCard 
              title="إيرادات اليوم" 
              value={formatCurrency(stats.branchTodayRevenue)} 
              description="إجمالي إيرادات الجلسات والكافتيريا لفرعك اليوم" 
              icon={<FaMoneyBillWave />} 
              variant="green"
            />
            <StatCard 
              title="إيرادات الكافتيريا" 
              value={formatCurrency(stats.branchCafeteriaRevenue)} 
              description="مبيعات الكافتيريا في فرعك اليوم" 
              icon={<FaCoffee />} 
              variant="pink"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="xl:col-span-3 space-y-8">
          {/* Main Layout - Grid for Charts and Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] card-enter">
              <h3 className="text-xl font-bold font-display text-[var(--text-primary)] mb-6">
                {isSuperAdmin ? 'نشاط الجلسات في جميع الفروع اليوم' : 'نشاط جلسات الفرع اليوم'}
              </h3>
              <React.Suspense fallback={<div className="w-full h-[350px] skeleton rounded-xl"></div>}>
                <ActivityChart data={chartData} />
              </React.Suspense>
            </div>

            {/* Quick Actions - Integrated into Sidebar/Top Section */}
            <div className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] h-fit">
               <h3 className="text-lg font-bold font-display text-[var(--text-primary)] mb-6">روابط سريعة</h3>
               <div className="grid grid-cols-2 gap-3">
                 <button onClick={() => navigate('/check-in')} className="flex flex-col items-center gap-2 p-4 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors group">
                   <span className="text-2xl text-indigo-600 group-hover:scale-110 transition-transform"><FaSignInAlt /></span>
                   <span className="text-xs font-bold text-indigo-800">دخول جديد</span>
                 </button>
                 <button onClick={() => navigate('/check-out')} className="flex flex-col items-center gap-2 p-4 bg-rose-50 rounded-xl hover:bg-rose-100 transition-colors group">
                   <span className="text-2xl text-rose-600 group-hover:scale-110 transition-transform"><FaSignOutAlt /></span>
                   <span className="text-xs font-bold text-rose-800">خروج طفل</span>
                 </button>
                 <button onClick={() => navigate('/children')} className="flex flex-col items-center gap-2 p-4 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors group">
                   <span className="text-2xl text-purple-600 group-hover:scale-110 transition-transform"><FaUserPlus /></span>
                   <span className="text-xs font-bold text-purple-800">إضافة طفل</span>
                 </button>
                 <button onClick={() => navigate('/cafeteria')} className="flex flex-col items-center gap-2 p-4 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors group">
                   <span className="text-2xl text-emerald-600 group-hover:scale-110 transition-transform"><FaCoffee /></span>
                   <span className="text-xs font-bold text-emerald-800">طلب بوفيه</span>
                 </button>
                 <button onClick={() => navigate('/finance')} className="flex flex-col items-center gap-2 p-4 bg-orange-50 rounded-xl hover:bg-orange-100 transition-colors group">
                   <span className="text-2xl text-orange-600 group-hover:scale-110 transition-transform"><FaMoneyBillWave /></span>
                   <span className="text-xs font-bold text-orange-800">المالية</span>
                 </button>
                 <button onClick={() => navigate('/reports')} className="flex flex-col items-center gap-2 p-4 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors group">
                   <span className="text-2xl text-blue-600 group-hover:scale-110 transition-transform"><FaFileAlt /></span>
                   <span className="text-xs font-bold text-blue-800">التقارير</span>
                 </button>
               </div>
            </div>
          </div>
          
          {/* Branches Overview - ONLY for Super Admin */}
          {isSuperAdmin && (
            <div className="space-y-6">
              <h3 className="text-xl font-bold font-display text-[var(--text-primary)]">نظرة عامة على الفروع</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.branches.map((branch) => {
                  const branchDailyRev = data.financeEntries
                    .filter(e => e.branchId === branch.id && e.createdAt.startsWith(today) && e.type !== 'company_expense')
                    .reduce((sum, e) => sum + e.amount, 0);
                  const branchActiveSess = data.sessions.filter(s => s.branchId === branch.id && s.status === 'active').length;

                  return (
                    <div key={branch.id} className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] border-r-4 border-indigo-500 hover:shadow-[var(--shadow-hover)] transition-all card-enter">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-lg font-bold text-[var(--text-primary)] mb-1">{branch.name}</h4>
                          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-medium">
                            <FaMapMarkerAlt /> {branch.location}
                          </div>
                        </div>
                        <Badge variant="green" dot>{branchActiveSess} نشط</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-6">
                        <div className="bg-[var(--bg-tertiary)] p-3 rounded-xl">
                          <p className="text-[10px] font-bold text-[var(--text-muted)] mb-1 uppercase">إيراد اليوم</p>
                          <p className="text-lg font-bold text-[var(--accent-primary)]">{formatCurrency(branchDailyRev)}</p>
                        </div>
                        <div className="bg-[var(--bg-tertiary)] p-3 rounded-xl">
                          <p className="text-[10px] font-bold text-[var(--text-muted)] mb-1 uppercase">حالة الفرع</p>
                          <p className={`text-sm font-bold ${branch.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {branch.isActive ? 'نشط ويعمل' : 'متوقف حالياً'}
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => navigate(`/branches/${branch.id}`)}
                        className="w-full mt-4 text-sm font-bold text-[var(--accent-primary)] hover:underline flex items-center justify-center gap-2"
                      >
                        عرض التفاصيل
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Sessions Table */}
          <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden">
            <div className="p-6 border-b border-[var(--border-light)] flex items-center justify-between">
              <h3 className="text-lg font-bold font-display text-[var(--text-primary)]">أحدث الجلسات المسجلة</h3>
              <button onClick={() => navigate('/active-sessions')} className="text-sm font-bold text-[var(--accent-primary)] hover:underline">عرض الكل</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-[var(--bg-tertiary)] bg-opacity-30 border-b border-[var(--border-light)]">
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الطفل</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الفرع</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">وقت الدخول</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">النوع</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-light)]">
                  {recentSessions.length > 0 ? (
                    recentSessions.map(session => (
                      <tr key={session.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="font-bold text-[var(--text-primary)] block">
                            {data.children.find(c => c.id === session.childId)?.name || 'غير معروف'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-[var(--text-secondary)] font-medium">
                          {data.branches.find(b => b.id === session.branchId)?.name || '-'}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-[var(--text-primary)]" dir="ltr">
                          {formatTime(session.checkIn)}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={session.sessionType === 'hourly' ? 'blue' : 'purple'}>
                            {session.sessionType === 'hourly' ? 'بالساعة' : 'يوم مفتوح'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Badge 
                            variant={session.status === 'active' ? 'green' : 'gray'} 
                            dot={session.status === 'active'}
                          >
                            {session.status === 'active' ? 'نشطة الآن' : 'منتهية'}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-[var(--text-muted)] font-medium">
                        لا توجد جلسات مسجلة حتى الآن
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>


          
        {/* Sidebar Widgets */}
        <div className="space-y-8">
           {/* Quick Info (example for branch admin) */}
           {!isSuperAdmin && (
             <div className="bg-[linear-gradient(135deg,#6366F1,#8B5CF6)] p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] text-white">
                <h3 className="text-lg font-bold font-display mb-4">اشعار الإدارة</h3>
                <p className="text-sm text-white/80 leading-relaxed mb-6 font-medium">
                  نرجو من مديري الفروع التأكد من تسجيل خروج جميع الأطفال بنهاية اليوم لضمان دقة التقارير المالية.
                </p>
                <div className="flex items-center gap-2 text-xs font-bold bg-white/20 p-2 rounded-lg">
                  <FaClock />
                  <span>آخر تحديث: {formatTime(new Date().toISOString())}</span>
                </div>
             </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
