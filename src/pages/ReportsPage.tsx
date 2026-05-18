import { useState, useMemo, FC, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/dashboard/StatCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { 
  FaChartBar, FaCalendarDay, FaCalendarWeek, FaCalendarAlt, FaFileDownload,
  FaBolt, FaMoneyBillWave, FaClock, FaFilter, FaCoffee
} from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDuration } from '../utils/formatDate';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ReportsPage: FC = () => {
  const { data } = useAppContext();
  const { currentUser } = useAuth();
  const reportRef = useRef<HTMLDivElement>(null);

  const isSuperAdmin = currentUser?.role === 'super_admin';
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'month'>('week');
  const [branchFilter, setBranchFilter] = useState(isSuperAdmin ? 'all' : currentUser?.branchId || '');

  const filteredData = useMemo(() => {
     if (!data) return { sessions: [], finance: [], cafeteriaOrders: [] };
     
     let sessions = (data.sessions || []).filter(s => s.status === 'completed');
     let finance = data.financeEntries || [];
     let cafeteriaOrders = data.cafeteriaOrders || [];

     // Strict Role Based SILOing
     if (currentUser?.role !== 'super_admin') {
        const myBranchId = currentUser?.branchId;
        sessions = sessions.filter(s => s.branchId === myBranchId);
        finance = finance.filter(f => f.branchId === myBranchId);
        cafeteriaOrders = cafeteriaOrders.filter(o => o.branchId === myBranchId);
     } else if (branchFilter !== 'all') {
        sessions = sessions.filter(s => s.branchId === branchFilter);
        finance = finance.filter(f => f.branchId === branchFilter);
        cafeteriaOrders = cafeteriaOrders.filter(o => o.branchId === branchFilter);
     }
     
     const now = new Date();
     let startOfPeriod = new Date();
     
     if (dateFilter === 'today') startOfPeriod.setHours(0,0,0,0);
     else if (dateFilter === 'week') startOfPeriod.setDate(now.getDate() - 7);
     else if (dateFilter === 'month') startOfPeriod.setMonth(now.getMonth() - 1);

     sessions = sessions.filter(s => s.checkIn && new Date(s.checkIn) >= startOfPeriod);
     finance = finance.filter(f => f.createdAt && new Date(f.createdAt) >= startOfPeriod);
     cafeteriaOrders = cafeteriaOrders.filter(o => o.createdAt && new Date(o.createdAt) >= startOfPeriod);

     return { sessions, finance, cafeteriaOrders };
  }, [data, dateFilter, branchFilter, currentUser]);

  const stats = useMemo(() => {
     const totalSessions = filteredData.sessions.length;
     
     // Separate Children Play area sessions revenue
     const childrenRevenue = filteredData.finance
        .filter(e => e.type === 'session_revenue')
        .reduce((s, e) => s + e.amount, 0);
        
     // Separate Cafeteria orders revenue
     const cafeteriaRevenue = filteredData.finance
        .filter(e => e.type === 'cafeteria_revenue')
        .reduce((s, e) => s + e.amount, 0);

     // Combined revenue (Play area + Cafeteria)
     const combinedRevenue = childrenRevenue + cafeteriaRevenue;

     // Total Expenses
     const totalExpenses = filteredData.finance
        .filter(e => e.type === 'company_expense')
        .reduce((s, e) => s + Math.abs(e.amount), 0);

     // Net profit
     const netProfit = combinedRevenue - totalExpenses;

     const avgDuration = totalSessions > 0 
        ? Math.round(filteredData.sessions.reduce((s, e) => s + (e.durationMinutes || 0), 0) / totalSessions)
        : 0;
     
     return { 
       totalSessions, 
       childrenRevenue, 
       cafeteriaRevenue, 
       combinedRevenue, 
       totalExpenses,
       netProfit, 
       avgDuration 
     };
  }, [filteredData]);

  const branchOptions = useMemo(() => {
    const options = [{ value: 'all', label: 'جميع الفروع' }];
    data?.branches?.forEach(b => {
      options.push({ value: b.id, label: b.name });
    });
    return options;
  }, [data?.branches]);

  const generatePDF = () => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(79, 70, 229); 
    doc.text("تقرير العمليات والنشاط", pageWidth - 10, 15, { align: 'right' });
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`الفترة: ${dateFilter === 'today' ? 'اليوم' : dateFilter === 'week' ? 'آخر 7 أيام' : 'آخر 30 يوم'}`, pageWidth - 10, 22, { align: 'right' });
    
    // Summary Card
    doc.setDrawColor(229, 231, 235);
    doc.roundedRect(10, 30, pageWidth - 20, 35, 3, 3);
    doc.setFontSize(10);
    doc.setTextColor(0);
    
    doc.text("إجمالي الجلسات:", pageWidth - 15, 38, { align: 'right' });
    doc.setFont("helvetica", "bold");
    doc.text(`${stats.totalSessions}`, pageWidth - 45, 38, { align: 'right' });
    
    doc.setFont("helvetica", "normal");
    doc.text("إيرادات الألعاب:", pageWidth - 75, 38, { align: 'right' });
    doc.setFont("helvetica", "bold");
    doc.text(`${formatCurrency(stats.childrenRevenue)}`, pageWidth - 105, 38, { align: 'right' });
    
    doc.setFont("helvetica", "normal");
    doc.text("إيرادات الكافتيريا:", pageWidth - 15, 48, { align: 'right' });
    doc.setFont("helvetica", "bold");
    doc.text(`${formatCurrency(stats.cafeteriaRevenue)}`, pageWidth - 45, 48, { align: 'right' });
    
    doc.setFont("helvetica", "normal");
    doc.text("الإيراد المدمج:", pageWidth - 75, 48, { align: 'right' });
    doc.setFont("helvetica", "bold");
    doc.text(`${formatCurrency(stats.combinedRevenue)}`, pageWidth - 105, 48, { align: 'right' });

    doc.setFont("helvetica", "normal");
    doc.text("صافي الدخل:", pageWidth - 15, 58, { align: 'right' });
    doc.setFont("helvetica", "bold");
    doc.text(`${formatCurrency(stats.netProfit)}`, pageWidth - 45, 58, { align: 'right' });
    
    // Sessions Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("سجل الجلسات", pageWidth - 10, 65, { align: 'right' });
    
    autoTable(doc, {
      head: [['القيمة', 'المدة', 'الفرع', 'الطفل']],
      body: filteredData.sessions.map(session => [
        formatCurrency(session.totalSessionCost || 0),
        formatDuration(session.durationMinutes || 0),
        (data?.branches || []).find(b => b.id === session.branchId)?.name || '-',
        (data?.children || []).find(c => c.id === session.childId)?.name || '-'
      ]),
      startY: 70,
      headStyles: { fillColor: [79, 70, 229], halign: 'right' },
      bodyStyles: { halign: 'right' },
      alternateRowStyles: { fillColor: [245, 245, 255] },
    });

    // Cafeteria Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("طلبات الكافتيريا", pageWidth - 10, (doc as any).lastAutoTable.finalY + 15, { align: 'right' });
    
    autoTable(doc, {
        head: [['الإجمالي', 'الطلب', 'الفرع', 'الطفل']],
        body: filteredData.cafeteriaOrders.map(order => [
          formatCurrency(order.totalAmount),
          order.items.map(i => i.menuItemName).join(', '),
          (data?.branches || []).find(b => b.id === order.branchId)?.name || '-',
          (data?.children || []).find(c => c.id === order.childId)?.name || '-'
        ]),
        startY: (doc as any).lastAutoTable.finalY + 20,
        headStyles: { fillColor: [236, 72, 153], halign: 'right' },
        bodyStyles: { halign: 'right' },
        alternateRowStyles: { fillColor: [253, 242, 248] },
    });
    
    doc.save(`report_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div ref={reportRef} id="report-content" className="space-y-8 pb-20 max-w-7xl mx-auto">
      <div className="bg-white p-4 md:p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] flex flex-col md:flex-row justify-between items-center gap-6 page-enter relative z-[100]">
         <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-xl w-full md:w-auto">
            <button onClick={() => setDateFilter('today')} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-bold transition-all ${dateFilter === 'today' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}>اليوم</button>
            <button onClick={() => setDateFilter('week')} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-bold transition-all ${dateFilter === 'week' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}>آخر 7 أيام</button>
            <button onClick={() => setDateFilter('month')} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-bold transition-all ${dateFilter === 'month' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}>آخر 30 يوم</button>
         </div>

         <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            {currentUser?.role === 'super_admin' && (
              <Select 
                 options={branchOptions}
                 value={branchFilter}
                 onChange={setBranchFilter}
                 className="min-w-[180px]"
                 icon={<span className="text-xs"><FaFilter /></span>}
              />
            )}
         </div>
      </div>


      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="عدد جلسات اللعب" value={stats.totalSessions} description="عدد زيارات الأطفال" icon={<FaBolt />} variant="indigo" />
        <StatCard title="إيرادات منطقة الألعاب" value={formatCurrency(stats.childrenRevenue)} description="إجمالي إيرادات اللعب" icon={<FaMoneyBillWave />} variant="purple" />
        <StatCard title="إيرادات الكافتيريا" value={formatCurrency(stats.cafeteriaRevenue)} description="إجمالي مبيعات البوفيه" icon={<FaCoffee />} variant="pink" />
        <StatCard title="الإيراد المدمج (الكلي)" value={formatCurrency(stats.combinedRevenue)} description="مجموع الألعاب والكافتيريا" icon={<FaMoneyBillWave />} variant="teal" />
        <StatCard title="صافي الأرباح" value={formatCurrency(stats.netProfit)} description="الإجمالي مخصوماً منه المصروفات" icon={<FaMoneyBillWave />} variant="green" />
      </div>

      {/* Side-by-Side Branch Comparison when "all" is selected */}
      {isSuperAdmin && branchFilter === 'all' && data.branches.length > 0 && (
        <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] p-6 md:p-8 card-enter space-y-6 border border-slate-100 text-right" dir="rtl">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
             <h3 className="text-xl font-black font-display text-slate-800">مقارنة أداء الفروع تفصيلياً (كل فرع لوحده)</h3>
             <Badge variant="indigo">جميع الفروع</Badge>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-right border-collapse">
                <thead>
                   <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">اسم الفرع</th>
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">جلسات اللعب</th>
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">إيرادات الألعاب</th>
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">إيرادات الكافتيريا</th>
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">المصروفات النثرية</th>
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">الإيراد المدمج</th>
                      <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">صافي الدخل</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                   {data.branches.map(branch => {
                      const branchSessions = (data.sessions || []).filter(s => s.branchId === branch.id && s.status === 'completed');
                      const branchFinance = (data.financeEntries || []).filter(f => f.branchId === branch.id);
                      
                      const now = new Date();
                      let startOfPeriod = new Date();
                      if (dateFilter === 'today') startOfPeriod.setHours(0,0,0,0);
                      else if (dateFilter === 'week') startOfPeriod.setDate(now.getDate() - 7);
                      else if (dateFilter === 'month') startOfPeriod.setMonth(now.getMonth() - 1);

                      const periodSessions = branchSessions.filter(s => s.checkIn && new Date(s.checkIn) >= startOfPeriod);
                      const periodFinance = branchFinance.filter(f => f.createdAt && new Date(f.createdAt) >= startOfPeriod);

                      const cRev = periodFinance.filter(f => f.type === 'session_revenue').reduce((s, e) => s + e.amount, 0);
                      const cafRev = periodFinance.filter(f => f.type === 'cafeteria_revenue').reduce((s, e) => s + e.amount, 0);
                      const exp = periodFinance.filter(f => f.type === 'company_expense').reduce((s, e) => s + Math.abs(e.amount), 0);
                      
                      const comb = cRev + cafRev;
                      const net = comb - exp;

                      return (
                        <tr key={branch.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-6 py-4 font-black text-slate-800 text-sm">{branch.name}</td>
                           <td className="px-6 py-4 font-bold text-slate-600 text-xs">{periodSessions.length} جلسة</td>
                           <td className="px-6 py-4 font-bold text-indigo-600 text-xs">+{formatCurrency(cRev)}</td>
                           <td className="px-6 py-4 font-bold text-pink-600 text-xs">+{formatCurrency(cafRev)}</td>
                           <td className="px-6 py-4 font-bold text-rose-600 text-xs">-{formatCurrency(exp)}</td>
                           <td className="px-6 py-4 font-extrabold text-teal-600 text-sm">+{formatCurrency(comb)}</td>
                           <td className={`px-6 py-4 font-black text-sm ${net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                             {formatCurrency(net)}
                           </td>
                        </tr>
                      );
                   })}
                </tbody>
             </table>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sessions Section */}
        <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden card-enter">
          <div className="p-6 md:p-8 border-b border-[var(--border-light)]">
             <h3 className="text-xl font-bold font-display text-[var(--text-primary)]">سجل الجلسات الأخير</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-[var(--bg-tertiary)] bg-opacity-30">
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الطفل</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الفرع</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">المدة</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">القيمة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)]">
                {filteredData.sessions.slice(0, 8).map(session => (
                  <tr key={session.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-[var(--text-primary)] text-sm">
                      {(data?.children || []).find(c => c.id === session.childId)?.name || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-indigo-400">
                      {(data?.branches || []).find(b => b.id === session.branchId)?.name || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">{formatDuration(session.durationMinutes || 0)}</td>
                    <td className="px-6 py-4 font-extrabold text-emerald-600">{formatCurrency(session.totalSessionCost || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Cafeteria Orders Section */}
        <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden card-enter">
          <div className="p-6 md:p-8 border-b border-[var(--border-light)] flex justify-between items-center">
             <h3 className="text-xl font-bold font-display text-[var(--text-primary)]">طلبات الكافتيريا</h3>
             <div className="flex gap-2">
               <Badge variant="blue">{filteredData.cafeteriaOrders.length} طلب</Badge>
               <Badge variant="green">{formatCurrency(stats.cafeteriaRevenue)}</Badge>
             </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-[var(--bg-tertiary)] bg-opacity-30">
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الطفل</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">العميل</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الفرع</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الطلب</th>
                  <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الإجمالي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)]">
                {filteredData.cafeteriaOrders.slice(0, 8).map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-[var(--text-primary)] text-sm">
                      {order.childId 
                        ? ((data?.children || []).find(c => c.id === order.childId)?.name || 'مجهول')
                        : '-'}
                    </td>
                    <td className="px-6 py-4 font-bold text-[var(--text-primary)] text-sm">
                      {!order.childId 
                        ? (order.customerName || 'زبون خارجي')
                        : '-'}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-500">
                      {(data?.branches || []).find(b => b.id === order.branchId)?.name || '-'}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-600 truncate max-w-[100px]">
                      {order.items.map(i => i.menuItemName).join('، ')}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-rose-600">{formatCurrency(order.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
