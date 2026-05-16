import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { 
  FaChild, FaUser, FaPhone, FaCalendarAlt, FaClock, 
  FaArrowRight, FaCoffee, FaGamepad 
} from 'react-icons/fa';
import { formatDate, formatTime, formatDuration } from '../utils/formatDate';
import { formatCurrency } from '../utils/formatCurrency';

const ChildHistoryPage: React.FC = () => {
  const { childId } = useParams<{ childId: string }>();
  const { data } = useAppContext();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'sessions' | 'cafeteria'>('sessions');

  const child = useMemo(() => data.children.find(c => c.id === childId), [data.children, childId]);

  const childSessions = useMemo(() => {
    let sess = data.sessions.filter(s => s.childId === childId);
    if (currentUser?.role === 'branch_admin') {
      sess = sess.filter(s => s.branchId === currentUser.branchId);
    }
    return sess.sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime());
  }, [data.sessions, childId, currentUser]);

  const childOrders = useMemo(() => {
    let orders = data.cafeteriaOrders.filter(o => o.childId === childId);
    if (currentUser?.role === 'branch_admin') {
      orders = orders.filter(o => o.branchId === currentUser.branchId);
    }
    return orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [data.cafeteriaOrders, childId, currentUser]);

  const visitCountsPerBranch = useMemo(() => {
    const counts: Record<string, number> = {};
    childSessions.forEach(s => {
      counts[s.branchId] = (counts[s.branchId] || 0) + 1;
    });
    return Object.entries(counts).map(([branchId, count]) => ({
      name: data.branches.find(b => b.id === branchId)?.name || 'فرع مجهول',
      count
    }));
  }, [childSessions, data.branches]);

  if (!child) return <div className="text-center py-20">لم يتم العثور على هذا الطفل</div>;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Back Button */}
      <button 
        onClick={() => navigate('/children')}
        className="flex items-center gap-2 text-[var(--accent-primary)] font-bold hover:underline"
      >
        <FaArrowRight /> العودة لقائمة الأطفال
      </button>

      {/* Child Profile Header */}
      <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] border-r-8 border-indigo-600 page-enter">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
           <div className="w-32 h-32 bg-indigo-50 rounded-[40px] flex items-center justify-center text-[var(--accent-primary)] text-6xl font-bold shadow-sm border border-indigo-100">
             {child.name.charAt(0)}
           </div>
           
           <div className="flex-grow text-center md:text-right space-y-4">
             <div>
               <h1 className="text-4xl font-extrabold font-display text-[var(--text-primary)] mb-2">{child.name}</h1>
               <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                  <Badge variant="indigo" dot>{child.age} سنوات</Badge>
                  <div className="flex items-center gap-2 text-[var(--text-secondary)] font-bold">
                    <span className="text-indigo-400"><FaUser /></span> {child.parentName}
                  </div>
                  <div className="flex items-center gap-2 text-[var(--text-secondary)] font-bold" dir="ltr">
                    <span className="text-indigo-400"><FaPhone /></span> {child.parentPhone}
                  </div>
               </div>
             </div>

             {child.notes && (
               <div className="bg-amber-50 p-4 rounded-xl border-r-4 border-amber-400 max-w-2xl">
                 <p className="text-sm font-bold text-amber-800">ملاحظات: {child.notes}</p>
               </div>
             )}

             <div className="flex flex-wrap gap-4 pt-2">
                <div className="bg-[var(--bg-tertiary)] px-6 py-3 rounded-2xl">
                  <p className="text-[10px] font-bold text-[var(--text-muted)] mb-1">إجمالي الزيارات</p>
                  <p className="text-2xl font-black text-indigo-600">{childSessions.length}</p>
                </div>
                <div className="bg-[var(--bg-tertiary)] px-6 py-3 rounded-2xl">
                  <p className="text-[10px] font-bold text-[var(--text-muted)] mb-1">آخر زيارة</p>
                  <p className="text-lg font-black text-indigo-600">
                    {childSessions[0] ? formatDate(childSessions[0].checkIn) : 'لا يوجد'}
                  </p>
                </div>
                {visitCountsPerBranch.length > 0 && (
                  <div className="bg-[var(--bg-tertiary)] px-6 py-3 rounded-2xl">
                    <p className="text-[10px] font-bold text-[var(--text-muted)] mb-1">الفرع الأكثر زيارة</p>
                    <p className="text-lg font-black text-indigo-600">
                      {visitCountsPerBranch.sort((a,b) => b.count - a.count)[0]?.name}
                    </p>
                  </div>
                )}
             </div>
           </div>
        </div>
        
        {/* Cross-Branch Summary (Super Admin) */}
        {currentUser?.role === 'super_admin' && visitCountsPerBranch.length > 0 && (
          <div className="mt-8 pt-8 border-t border-[var(--border-light)]">
            <p className="text-xs font-bold text-[var(--text-muted)] mb-4 uppercase tracking-widest">توزيع الزيارات عبر الفروع</p>
            <div className="flex flex-wrap gap-3">
              {visitCountsPerBranch.map((vb, i) => (
                <Badge key={i} variant={i % 2 === 0 ? 'purple' : 'teal'}>
                  {vb.name}: {vb.count} زيارة
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tabs Switcher */}
      <div className="flex gap-4 p-1.5 bg-white rounded-2xl shadow-[var(--shadow-card)] w-fit mx-auto card-enter">
        <button 
          onClick={() => setActiveTab('sessions')}
          className={`px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${activeTab === 'sessions' ? 'bg-[var(--accent-primary)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:bg-indigo-50'}`}
        >
          <FaGamepad /> جلسات اللعب
        </button>
        <button 
          onClick={() => setActiveTab('cafeteria')}
          className={`px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2 ${activeTab === 'cafeteria' ? 'bg-[var(--accent-primary)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:bg-indigo-50'}`}
        >
          <FaCoffee /> طلبات الكافتيريا
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden page-enter">
        {activeTab === 'sessions' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-[var(--bg-tertiary)] bg-opacity-30 border-b border-[var(--border-light)]">
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">التاريخ</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الفرع</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">وقت الدخول</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">وقت الخروج</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">المدة</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">النوع</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">السعر</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الإجمالي</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)]">
                {childSessions.length > 0 ? (
                  childSessions.map(session => {
                    const branch = data.branches.find(b => b.id === session.branchId);
                    return (
                      <tr key={session.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-[var(--text-primary)]">
                           {formatDate(session.checkIn)}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-[var(--accent-primary)]">
                          {branch?.name || '-'}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold" dir="ltr">{formatTime(session.checkIn)}</td>
                        <td className="px-6 py-4 text-sm font-bold" dir="ltr">{session.checkOut ? formatTime(session.checkOut) : '-'}</td>
                        <td className="px-6 py-4 text-sm font-medium">{formatDuration(session.durationMinutes)}</td>
                        <td className="px-6 py-4 text-xs">
                          <Badge variant={session.sessionType === 'hourly' ? 'blue' : 'purple'}>
                            {session.sessionType === 'hourly' ? 'بالساعة' : 'يوم مفتوح'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-[var(--text-secondary)]">
                          {session.sessionType === 'hourly' ? `${session.pricePerHour}ج / س` : `${session.fixedPrice}ج (ثابت)`}
                        </td>
                        <td className="px-6 py-4 text-sm font-extrabold text-indigo-600">
                          {session.totalSessionCost ? formatCurrency(session.totalSessionCost) : '-'}
                        </td>
                        <td className="px-6 py-4">
                           <Badge variant={session.status === 'active' ? 'green' : 'gray'}>
                             {session.status === 'active' ? 'نشطة الآن' : 'منتهية'}
                           </Badge>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan={9} className="px-6 py-12 text-center text-[var(--text-muted)]">لا توجد جلسات مسجلة</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
               <thead>
                <tr className="bg-[var(--bg-tertiary)] bg-opacity-30 border-b border-[var(--border-light)]">
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">التاريخ</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الفرع</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الأصناف</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الإجمالي</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)]">
                {childOrders.length > 0 ? (
                  childOrders.map(order => {
                    const branch = data.branches.find(b => b.id === order.branchId);
                    return (
                      <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-[var(--text-primary)]">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-[var(--accent-primary)]">
                          {branch?.name || '-'}
                        </td>
                        <td className="px-6 py-4">
                           <div className="flex flex-wrap gap-2">
                             {order.items.map((it, i) => (
                               <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded-lg text-[var(--text-secondary)] font-bold">
                                 {it.qty} × {it.menuItemName}
                               </span>
                             ))}
                           </div>
                        </td>
                        <td className="px-6 py-4 text-sm font-extrabold text-emerald-600">
                          {formatCurrency(order.totalAmount)}
                        </td>
                        <td className="px-6 py-4">
                           <Badge variant="green" dot>تم التحصيل</Badge>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-[var(--text-muted)]">لا توجد طلبات كافتيريا مسجلة</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChildHistoryPage;
