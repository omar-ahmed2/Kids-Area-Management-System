import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { FaArrowRight, FaMapMarkerAlt, FaPhone } from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const BranchDetailsPage: React.FC = () => {
  const { branchId } = useParams<{ branchId: string }>();
  const { data } = useAppContext();
  const navigate = useNavigate();

  const branch = useMemo(() => data.branches.find(b => b.id === branchId), [data.branches, branchId]);

  const transactions = useMemo(() => {
    if (!branchId) return [];
    
    const sessions = data.sessions.filter(s => s.branchId === branchId);
    const cafeOrders = data.cafeteriaOrders.filter(o => o.branchId === branchId);
    const finance = data.financeEntries.filter(e => e.branchId === branchId);
    
    return { sessions, cafeOrders, finance };
  }, [data, branchId]);

  if (!branch) {
    return <div className="p-8 text-center text-gray-500 font-bold">الفرع غير موجود</div>;
  }

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" className="text-gray-400" onClick={() => navigate('/branches')}>
          <FaArrowRight />
        </Button>
        <h1 className="text-2xl font-black text-[var(--text-primary)] font-display">تفاصيل {branch.name}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)]">
         <div className="col-span-2">
           <h2 className="text-lg font-black text-gray-700 mb-2">{branch.name}</h2>
           <div className="flex items-center gap-4 text-sm text-gray-500 font-bold">
             <div className="flex items-center gap-2">
               <span className="text-indigo-400"><FaMapMarkerAlt /></span> {branch.location}
             </div>
             <div className="flex items-center gap-2">
               <span className="text-indigo-400"><FaPhone /></span> {branch.phone || 'لا يوجد رقم'}
             </div>
           </div>
         </div>
         <div className="flex md:justify-end items-center">
            <Badge variant={branch.isActive ? 'green' : 'rose'} size="lg">
              {branch.isActive ? 'نشط' : 'متوقف'}
            </Badge>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)]">
          <h3 className="text-sm font-black text-gray-400 mb-2">إجمالي الجلسات بالمكتملة</h3>
          <p className="text-3xl font-black text-indigo-600">{transactions.sessions.filter(s => s.status === 'completed').length}</p>
        </div>
        <div className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)]">
          <h3 className="text-sm font-black text-gray-400 mb-2">إجمالي طلبات الكافتيريا</h3>
          <p className="text-3xl font-black text-rose-600">{transactions.cafeOrders.length}</p>
        </div>
        <div className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)]">
          <h3 className="text-sm font-black text-gray-400 mb-2">إجمالي المعاملات المالية</h3>
          <p className="text-3xl font-black text-emerald-600">{transactions.finance.length}</p>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)]">
        <h3 className="text-lg font-black text-[var(--text-primary)] mb-6">أحدث المعاملات المالية</h3>
        <div className="space-y-4">
          {transactions.finance.slice().sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(entry => (
            <div key={entry.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl">
              <div>
                <p className="font-black text-sm">{entry.description}</p>
                <p className="text-xs text-gray-400">{formatDate(entry.createdAt)}</p>
              </div>
              <p className={`font-black ${entry.amount > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {formatCurrency(entry.amount)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BranchDetailsPage;
