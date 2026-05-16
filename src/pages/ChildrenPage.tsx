import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { FaSearch, FaHistory, FaEdit, FaTrash, FaPlus, FaChild } from 'react-icons/fa';
import { formatDate } from '../utils/formatDate';
import { normalizeArabic } from '../utils/normalizeArabic';

const ChildrenPage: React.FC = () => {
  const { data } = useAppContext();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');

  const filteredChildren = useMemo(() => {
    let list = data.children;
    
    // We removed the strict branch-only filter here to ensure newly registered
    // children are immediately visible across the system and searchable.

    if (searchTerm.trim()) {
      const term = normalizeArabic(searchTerm);
      list = list.filter(c => 
        normalizeArabic(c.name).includes(term) || 
        c.parentPhone.includes(term) || 
        (c.parentName && normalizeArabic(c.parentName).includes(term))
      );
    }
    
    return list;
  }, [data.children, searchTerm]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] flex flex-col md:flex-row md:items-center justify-between gap-6 page-enter">
        <div>
          <h1 className="text-2xl font-bold font-display text-[var(--text-primary)] mb-2">الأطفال المسجلين</h1>
          <p className="text-[var(--text-secondary)] font-medium">سجل شامل لجميع الأطفال وبيانات أولياء الأمور</p>
        </div>
        <div className="flex gap-4">
          <Input 
            placeholder="ابحث بالاسم أو الهاتف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={<FaSearch />}
            className="md:w-80"
          />
          <Button onClick={() => navigate('/check-in')} className="shrink-0 gap-2">
            <FaPlus /> طفل جديد
          </Button>
        </div>
      </div>

      {/* Children Table */}
      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden card-enter">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[var(--bg-tertiary)] bg-opacity-30 border-b border-[var(--border-light)]">
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">#</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الاسم</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">العمر</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">ولي الأمر</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">رقم الهاتف</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">عدد الزيارات</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الفروع المفضلة</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">التصنيف</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">آخر زيارة</th>
                <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-light)]">
              {filteredChildren.length > 0 ? (
                filteredChildren.map((child, idx) => {
                  const childSessions = data.sessions.filter(s => s.childId === child.id);
                  const lastSession = childSessions.length > 0 
                    ? [...childSessions].sort((a,b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())[0]
                    : null;

                  // Aggregate branches visited
                  const branchCounts: Record<string, number> = {};
                  childSessions.forEach(s => {
                    branchCounts[s.branchId] = (branchCounts[s.branchId] || 0) + 1;
                  });
                  const topBranches = Object.entries(branchCounts)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 2)
                    .map(([bid, count]) => {
                      const bname = data.branches.find(b => b.id === bid)?.name || 'فرع مجهول';
                      return { name: bname, count };
                    });

                  return (
                    <tr key={child.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4 text-sm text-[var(--text-muted)] font-bold">{idx + 1}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[var(--accent-primary)] flex items-center justify-center font-bold">
                              {child.name.charAt(0)}
                           </div>
                           <span className="font-bold text-[var(--text-primary)]">{child.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-[var(--text-secondary)]">{child.age} سنوات</td>
                      <td className="px-6 py-4 text-sm font-bold text-[var(--text-secondary)]">{child.parentName}</td>
                      <td className="px-6 py-4 text-sm font-bold text-[var(--text-primary)]" dir="ltr">{child.parentPhone}</td>
                      <td className="px-6 py-4">
                        <Badge variant="indigo" dot>{childSessions.length} زيارة</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {topBranches.length > 0 ? topBranches.map((tb, i) => (
                            <Badge key={i} variant="teal" className="text-[10px] py-0">{tb.name}</Badge>
                          )) : <span className="text-xs text-[var(--text-muted)]">لا يوجد</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <span className="text-xs font-bold bg-gray-100 px-2 py-1 rounded">{child.category || '-'}</span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-[var(--text-muted)]">
                        {lastSession ? formatDate(lastSession.checkIn) : 'لا يوجد'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                           <Button 
                             variant="ghost" 
                             size="icon" 
                             className="text-indigo-500 hover:bg-indigo-100" 
                             title="تاريخ الزيارات"
                             onClick={() => navigate(`/children/${child.id}/history`)}
                           >
                             <FaHistory size={14} />
                           </Button>
                           <Button 
                             variant="ghost" 
                             size="icon" 
                             className="text-[var(--accent-primary)] hover:bg-indigo-100" 
                             title="تعديل"
                           >
                             <FaEdit size={14} />
                           </Button>
                           {currentUser?.role === 'super_admin' && (
                             <Button 
                               variant="ghost" 
                               size="icon" 
                               className="text-rose-500 hover:bg-rose-100" 
                               title="حذف"
                             >
                               <FaTrash size={14} />
                             </Button>
                           )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center justify-center opacity-40">
                      <span className="mb-4"><FaChild size={64} /></span>
                      <p className="text-xl font-bold font-display">لا يوجد أطفال يطابقون البحث</p>
                    </div>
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

export default ChildrenPage;
