import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/dashboard/StatCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { 
  FaMoneyBillWave, FaArrowUp, FaArrowDown, FaPlus, 
  FaCalendarAlt, FaFilter, FaFileInvoiceDollar, FaCheckCircle,
  FaCoffee, FaExclamationTriangle, FaBolt, FaGamepad, FaChevronUp
} from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, formatTime } from '../utils/formatDate';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

const FinancePage: React.FC = () => {
  const { data, addFinanceEntry } = useAppContext();
  const { currentUser } = useAuth();
  
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  const isSuperAdmin = currentUser?.role === 'super_admin';
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Find active shift for the current user's branch
  const activeShift = useMemo(() => {
    if (!currentUser || isSuperAdmin) return null;
    return data.shifts?.find(
      s => s.status === 'active' && s.branchId === currentUser.branchId
    ) || null;
  }, [data.shifts, currentUser, isSuperAdmin]);

  const [filters, setFilters] = useState({
    type: 'all' as any,
    branchId: 'all',
    dateRange: 'today'
  });

  const [expenseForm, setExpenseForm] = useState({
    amount: '',
    description: '',
    branchId: currentUser?.branchId || (data.branches[0]?.id || ''),
    createdAt: new Date().toISOString().split('T')[0]
  });

  const financeStats = useMemo(() => {
    let entries = data.financeEntries;
    if (currentUser?.role === 'super_admin') {
      if (filters.branchId !== 'all') {
        entries = entries.filter(e => e.branchId === filters.branchId);
      }
    } else if (currentUser?.role === 'employee') {
      entries = entries.filter(e => e.shiftId === activeShift?.id);
    } else {
      entries = entries.filter(e => e.branchId === currentUser?.branchId);
      if (filters.dateRange === 'today') {
        entries = entries.filter(e => e.createdAt.startsWith(today));
      }
    }
    
    const sessionRevenue = entries.filter(e => e.type === 'session_revenue').reduce((s, e) => s + e.amount, 0);
    const cafeteriaRevenue = entries.filter(e => e.type === 'cafeteria_revenue').reduce((s, e) => s + e.amount, 0);
    const expenses = entries.filter(e => e.type === 'company_expense').reduce((s, e) => s + Math.abs(e.amount), 0);
    const netBalance = sessionRevenue + cafeteriaRevenue - expenses;
    
    return { sessionRevenue, cafeteriaRevenue, expenses, netBalance };
  }, [data.financeEntries, currentUser, filters.branchId, filters.dateRange, today, activeShift]);

  const filteredTransactions = useMemo(() => {
    let entries = [...data.financeEntries].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    if (currentUser?.role === 'super_admin') {
      if (filters.branchId !== 'all') {
        entries = entries.filter(e => e.branchId === filters.branchId);
      }
    } else if (currentUser?.role === 'employee') {
      entries = entries.filter(e => e.shiftId === activeShift?.id);
    } else {
      entries = entries.filter(e => e.branchId === currentUser?.branchId);
      if (filters.dateRange === 'today') {
        entries = entries.filter(e => e.createdAt.startsWith(today));
      }
    }

    if (filters.type !== 'all') {
      entries = entries.filter(e => e.type === filters.type);
    }

    return entries;
  }, [data.financeEntries, filters, currentUser, today]);

  const branchOptions = useMemo(() => {
    const options = [{ value: 'all', label: 'كل الفروع' }];
    data.branches.forEach(b => {
      options.push({ value: b.id, label: b.name });
    });
    return options;
  }, [data.branches]);

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!isSuperAdmin && !activeShift) {
      toast.error('عذراً، لا يمكن تسجيل مصروفات نقدية بدون وجود شيفت نشطة مفتوحة حالياً بالفرع.');
      return;
    }

    if (!expenseForm.amount || !expenseForm.description.trim() || !expenseForm.branchId) {
      toast.error('يرجى ملء جميع الحقول المطلوبة واختيار الفرع');
      return;
    }

    const amountNum = parseFloat(expenseForm.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error('يرجى إدخال مبلغ صحيح أكبر من صفر');
      return;
    }

    try {
      addFinanceEntry({
        branchId: expenseForm.branchId,
        type: 'company_expense',
        amount: -Math.abs(amountNum),
        description: expenseForm.description,
        referenceId: null,
        referenceType: null,
        createdAt: new Date(expenseForm.createdAt).toISOString(),
        shiftId: activeShift ? activeShift.id : null
      });

      toast.success('تم تسجيل المصروفات بنجاح');
      setExpenseForm({ 
        amount: '', 
        description: '', 
        branchId: currentUser.branchId || (data.branches[0]?.id || ''),
        createdAt: new Date().toISOString().split('T')[0] 
      });
      setIsExpenseModalOpen(false);
    } catch (err) {
      toast.error('حدث خطأ أثناء التسجيل');
    }
  };

  const getEntryBadge = (type: string) => {
    switch (type) {
      case 'session_revenue': return <Badge variant="indigo" dot>إيراد جلسة</Badge>;
      case 'cafeteria_revenue': return <Badge variant="teal" dot>إيراد كافتيريا</Badge>;
      case 'company_expense': return <Badge variant="rose" dot>مصروفات</Badge>;
      default: return null;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Integrated Page Header & Action Form */}
      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden border border-gray-100 page-enter">
        <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden group">
          <div className="relative z-10">
            <h1 className="text-2xl font-black font-display text-[var(--text-primary)] mb-2">المالية والإيرادات</h1>
            <p className="text-[var(--text-secondary)] font-bold text-sm">تتبع الحركات المالية، الإيرادات التلقائية والمصروفات اليدوية</p>
          </div>
          
          <div className="flex gap-4 relative z-10">
            {!isExpenseModalOpen ? (
              <Button onClick={() => setIsExpenseModalOpen(true)} variant="danger" className="shrink-0 gap-2 font-black shadow-lg shadow-rose-100 cursor-pointer">
                <FaArrowDown size={14} /> تسجيل مصروفات
              </Button>
            ) : (
              <Button onClick={() => setIsExpenseModalOpen(false)} variant="ghost" className="shrink-0 gap-2 text-rose-500 font-black cursor-pointer">
                <FaChevronUp size={14} /> إلغاء العملية
              </Button>
            )}
          </div>
          <div className="absolute top-0 right-0 w-48 h-48 bg-rose-50/50 rounded-full -mr-24 -mt-24 transition-all duration-700 group-hover:scale-125" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-50/30 rounded-full -ml-12 -mb-12 transition-all duration-700 group-hover:scale-150" />
        </div>

        <AnimatePresence>
          {isExpenseModalOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="bg-rose-50/10 border-t border-gray-100"
            >
              <div className="p-6 md:p-8 text-right" dir="rtl">
                <div className="mb-8 flex items-center gap-4">
                  <div className="w-12 h-12 bg-rose-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-rose-200">
                    <FaArrowDown size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-900 font-display">تسجيل مصروفات يدوياً</h2>
                    <p className="text-xs text-gray-400 font-bold">تسجيل المصروفات التشغيلية لخصمها مباشرة من صافي الإيرادات</p>
                  </div>
                </div>

                {!isSuperAdmin && !activeShift ? (
                  <div className="bg-rose-50 border border-rose-100 rounded-3xl p-8 max-w-4xl text-center flex flex-col items-center justify-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shadow-inner">
                      <FaExclamationTriangle size={28} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-black text-rose-800">تنبيه أمان مالي: لا توجد شيفت نشطة حالياً</h3>
                      <p className="text-sm font-bold text-rose-600/90 leading-relaxed max-w-lg mx-auto">
                        يرجى بدء أو فتح شيفت اليومية للفرع أولاً لتتمكن من تسجيل أي مصروفات نقدية وخصمها من عهدة الصندوق والدرج المفتوح بشكل مراقب.
                      </p>
                    </div>
                    <Button type="button" variant="outline" className="px-10 h-10 border-rose-200 text-rose-700 bg-white hover:bg-rose-50 font-black rounded-2xl" onClick={() => setIsExpenseModalOpen(false)}>
                      إغلاق
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleExpenseSubmit} className="space-y-6">
                    <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 flex items-start gap-3 max-w-4xl">
                      <span className="text-rose-500 mt-1 shrink-0"><FaExclamationTriangle /></span>
                      <p className="text-xs font-bold text-rose-800 leading-relaxed">
                        تنبيه: المصروفات يتم خصمها مباشرة من صافي الإيرادات. يرجى إدخال المبلغ كقيمة موجبة للتوضيح وسيقوم النظام بخصمها آلياً.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl">
                      <div className="space-y-6">
                        <Input 
                          label="المبلغ (جنيه مصري) *" 
                          type="number" 
                          required 
                          icon={<FaMoneyBillWave />}
                          placeholder="0.00"
                          value={expenseForm.amount}
                          onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                          className="bg-white"
                        />

                        <Input 
                          label="تاريخ الفاتورة *" 
                          type="date"
                          icon={<FaCalendarAlt />}
                          value={expenseForm.createdAt}
                          onChange={(e) => setExpenseForm({ ...expenseForm, createdAt: e.target.value })}
                          className="bg-white"
                        />
                      </div>

                      <div className="space-y-6">
                        {currentUser?.role === 'super_admin' && (
                          <div className="flex flex-col gap-3">
                            <label className="text-sm font-black text-gray-700 mr-1">الفرع التابع له المصروف *</label>
                            <div className="grid grid-cols-2 gap-3">
                              {data.branches.map(b => (
                                <button
                                  key={b.id}
                                  type="button"
                                  onClick={() => setExpenseForm({ ...expenseForm, branchId: b.id })}
                                  className={`py-3.5 rounded-2xl text-xs font-black transition-all border-2 cursor-pointer flex items-center justify-center gap-2 ${expenseForm.branchId === b.id ? 'bg-rose-600 border-rose-600 text-white shadow-lg shadow-rose-100' : 'bg-white border-gray-100 text-gray-400 hover:border-rose-200 hover:text-rose-600'}`}
                                >
                                  {b.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-2">
                          <label className="text-sm font-black text-gray-700 mr-1">وصف العمل / البيان *</label>
                          <textarea 
                            required
                            className="w-full bg-white border border-[var(--border-color)] rounded-[var(--radius-input)] p-4 text-right min-h-[120px] outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all font-bold text-sm"
                            placeholder="مثال: فاتورة كهرباء، شراء سناكس بوفيه، إيجار..."
                            value={expenseForm.description}
                            onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 flex flex-col sm:flex-row gap-4 border-t border-gray-100 mt-6 max-w-4xl">
                      <Button type="submit" variant="danger" className="px-12 h-12 shadow-lg shadow-rose-200 font-black">
                        تأكيد تسجيل الصرف الآن
                      </Button>
                      <Button type="button" variant="outline" className="px-12 h-12 border-gray-200 text-gray-500 font-bold" onClick={() => setIsExpenseModalOpen(false)}>
                        تراجع
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Finance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="إيرادات الجلسات"
          value={formatCurrency(financeStats.sessionRevenue)}
          description="إجمالي إيرادات اللعب من الجلسات المنتهية"
          icon={<span className="text-white/80"><FaGamepad /></span>}
          variant="indigo"
        />
        <StatCard 
          title="إيرادات الكافتيريا"
          value={formatCurrency(financeStats.cafeteriaRevenue)}
          description="إجمالي مبيعات المنيو والطلبات"
          icon={<span className="text-white/80"><FaCoffee /></span>}
          variant="teal"
        />
        <StatCard 
          title="إجمالي المصروفات"
          value={formatCurrency(financeStats.expenses)}
          description="المصروفات التشغيلية المسجلة يدوياً"
          icon={<span className="text-white/80"><FaArrowDown /></span>}
          variant="rose"
        />
        <StatCard 
          title="صافي الإيراد"
          value={formatCurrency(financeStats.netBalance)}
          description="إجمالي الإيرادات ناقص المصروفات"
          icon={<span className="text-white/80"><FaMoneyBillWave /></span>}
          variant={financeStats.netBalance >= 0 ? 'green' : 'rose'}
        />
      </div>

      {/* Transactions Table & Filters */}
      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden card-enter">
         <div className="p-6 border-b border-[var(--border-light)] flex flex-col md:flex-row justify-between items-center gap-6">
            <h3 className="text-lg font-bold font-display text-[var(--text-primary)]">سجل الحركات المالية</h3>
            
            <div className="flex flex-wrap items-center gap-4">
               {currentUser?.role === 'super_admin' && (
                 <Select 
                    options={branchOptions}
                    value={filters.branchId}
                    onChange={(val) => setFilters({ ...filters, branchId: val })}
                    className="min-w-[140px]"
                 />
               )}
               
               {/* Date Range Filter */}
               <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-xl">
                 {[
                   { id: 'today', label: 'النهاردة' },
                   { id: 'all', label: 'الكل' }
                 ].map(d => (
                   <button 
                     key={d.id}
                     onClick={() => setFilters({ ...filters, dateRange: d.id })}
                     className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filters.dateRange === d.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                   >
                     {d.label}
                   </button>
                 ))}
               </div>

               <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-xl">
                 {[
                   { id: 'all', label: 'الكل' },
                   { id: 'session_revenue', label: 'جلسات' },
                   { id: 'cafeteria_revenue', label: 'كافتيريا' },
                   { id: 'company_expense', label: 'مصاريف' }
                 ].map(t => (
                   <button 
                     key={t.id}
                     onClick={() => setFilters({ ...filters, type: t.id })}
                     className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filters.type === t.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                   >
                     {t.label}
                   </button>
                 ))}
               </div>
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
               <thead>
                  <tr className="bg-[var(--bg-tertiary)] bg-opacity-30 border-b border-[var(--border-light)]">
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">التاريخ</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">النوع</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase text-center">المصدر</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase w-1/3">البيان</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">المبلغ</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الفرع</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-[var(--border-light)]">
                  {filteredTransactions.map(entry => (
                    <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-bold text-[var(--text-primary)] text-sm">{formatDate(entry.createdAt)}</span>
                        <p className="text-[10px] text-[var(--text-muted)] font-bold">{formatTime(entry.createdAt)}</p>
                      </td>
                      <td className="px-6 py-4">{getEntryBadge(entry.type)}</td>
                      <td className="px-6 py-4 text-center">
                         {entry.referenceId ? (
                           <Badge variant="indigo">تلقائي</Badge>
                         ) : (
                           <Badge variant="orange">يدوي</Badge>
                         )}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-[var(--text-secondary)] leading-relaxed">{entry.description}</td>
                      <td className={`px-6 py-4 font-black text-lg ${entry.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {entry.amount > 0 ? '+' : ''}{formatCurrency(entry.amount)}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-[var(--accent-primary)]">
                        {data.branches.find(b => b.id === entry.branchId)?.name || '-'}
                      </td>
                    </tr>
                  ))}
                  
                  {filteredTransactions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-20 text-center text-[var(--text-muted)] font-bold">
                        لا توجد حركات مالية مطابقة للفلاتر المختارة
                      </td>
                    </tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

export default FinancePage;
