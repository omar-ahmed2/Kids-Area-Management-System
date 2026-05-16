import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { SessionCard } from '../components/sessions/SessionCard';
import { FaSearch, FaFilter, FaWalking } from 'react-icons/fa';
import { Select } from '../components/ui/Select';
import { normalizeArabic } from '../utils/normalizeArabic';
import toast from 'react-hot-toast';

const ActiveSessionsPage: React.FC = () => {
  const { data, updateSession } = useAppContext();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'hourly' | 'open'>('all');
  const [branchFilter, setBranchFilter] = useState<string>('all');

  const activeSessions = useMemo(() => {
    let sess = data.sessions.filter(s => s.status === 'active');
    
    // Branch Filter (Role based)
    if (currentUser?.role === 'super_admin') {
      if (branchFilter !== 'all') {
        sess = sess.filter(s => s.branchId === branchFilter);
      }
    } else {
      sess = sess.filter(s => s.branchId === currentUser?.branchId);
    }
    
    // Type Filter
    if (typeFilter !== 'all') {
      sess = sess.filter(s => s.sessionType === typeFilter);
    }
    
    // Search Term
    if (searchTerm.trim()) {
      const term = normalizeArabic(searchTerm);
      sess = sess.filter(s => {
        const child = data.children.find(c => c.id === s.childId);
        return child && (normalizeArabic(child.name).includes(term) || child.parentPhone.includes(term));
      });
    }
    
    return sess.sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime());
  }, [data.sessions, data.children, currentUser, typeFilter, branchFilter, searchTerm]);

  const handleExtendSession = (id: string) => {
    const sess = data.sessions.find(s => s.id === id);
    if (!sess) return;
    
    // Extend by 1 hour (set startTime back by 1 hour)
    const newCheckIn = new Date(new Date(sess.checkIn).getTime() - 60 * 60 * 1000).toISOString();
    updateSession(id, { checkIn: newCheckIn });
    toast.success('تم تمديد الجلسة بمقدار ساعة');
  };

  const handleCheckOut = (id: string) => {
    navigate(`/check-out?sessionId=${id}`);
  };

  const handleAddCafeteria = (sessionId: string, childId: string) => {
    navigate(`/cafeteria?childId=${childId}&sessionId=${sessionId}`);
  };

  const isSuperAdmin = currentUser?.role === 'super_admin';

  return (
    <div className="space-y-8">
      {/* Page Header & Filters */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] relative z-20">
            <div className="relative flex-grow max-w-md">
          <Input 
            placeholder="ابحث باسم الطفل أو رقم الهاتف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={<FaSearch />}
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
           {/* Branch Filter for Super Admin */}
           {isSuperAdmin && (
             <div className="flex items-center gap-2">
               <span className="text-xs font-black text-gray-400">الفرع:</span>
               <Select 
                 value={branchFilter}
                 onChange={setBranchFilter}
                 options={[
                   { value: 'all', label: 'كل الفروع' },
                   ...data.branches.map(b => ({ value: b.id, label: b.name }))
                 ]}
                 className="min-w-[200px]"
               />
             </div>
           )}

           <div className="flex items-center gap-3">
              <span className="text-[var(--text-muted)]"><FaFilter /></span>
              <div className="flex bg-[var(--bg-tertiary)] p-1 rounded-xl border border-[var(--border-light)]">
                <button 
                  onClick={() => setTypeFilter('all')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${typeFilter === 'all' ? 'bg-white text-[var(--accent-primary)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
                >
                  الكل
                </button>
                <button 
                  onClick={() => setTypeFilter('hourly')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${typeFilter === 'hourly' ? 'bg-white text-[var(--accent-primary)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
                >
                  بالساعة
                </button>
                <button 
                  onClick={() => setTypeFilter('open')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${typeFilter === 'open' ? 'bg-white text-[var(--accent-primary)] shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
                >
                  يوم مفتوح
                </button>
              </div>
           </div>
        </div>
      </div>

      {/* Sessions Grid */}
      {activeSessions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
          {activeSessions.map(session => (
            <SessionCard 
              key={session.id} 
              session={session} 
              onCheckOut={handleCheckOut}
              onAddCafeteria={handleAddCafeteria}
              onExtendSession={handleExtendSession}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
           <div className="w-24 h-24 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center mb-6 text-indigo-300">
             <FaWalking size={48} />
           </div>
           <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2 font-display">لا توجد جلسات نشطة حالياً</h3>
           <p className="text-[var(--text-secondary)] font-medium mb-8">ابدأ بتسجيل دخول طفل جديد لمتابعة وقت اللعب</p>
           <button 
             onClick={() => navigate('/check-in')}
             className="px-8 py-3 bg-[var(--accent-primary)] text-white font-bold rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all"
           >
             تسجيل دخول طفل جديد
           </button>
        </div>
      )}
    </div>
  );
};

export default ActiveSessionsPage;
