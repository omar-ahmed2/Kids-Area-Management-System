import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { 
  FaSearch, FaSignOutAlt, FaUser, FaClock, 
  FaMoneyBillWave, FaCoffee, FaExclamationTriangle, FaCheckCircle
} from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import { formatTime, formatDuration } from '../utils/formatDate';
import { calculateSessionCost, calculateDurationInMinutes } from '../utils/calculateBill';
import { normalizeArabic } from '../utils/normalizeArabic';

const CheckOutPage: React.FC = () => {
  const { data, completeSession } = useAppContext();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  // Auto-select session from URL if present
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const sessionId = params.get('sessionId');
    if (sessionId) {
      setSelectedSessionId(sessionId);
    }
  }, [location.search]);

  const activeSessions = useMemo(() => {
    let sess = data.sessions.filter(s => s.status === 'active');
    
    if (currentUser?.role !== 'super_admin') {
      sess = sess.filter(s => s.branchId === currentUser?.branchId);
    }

    if (searchTerm.trim()) {
      const term = normalizeArabic(searchTerm);
      sess = sess.filter(s => {
        const child = data.children.find(c => c.id === s.childId);
        return child && (normalizeArabic(child.name).includes(term) || child.parentPhone.includes(term));
      });
    }
    
    return sess;
  }, [data.sessions, data.children, currentUser, searchTerm]);

  const selectedSession = useMemo(() => {
    return data.sessions.find(s => s.id === selectedSessionId) || null;
  }, [selectedSessionId, data.sessions]);

  const child = useMemo(() => {
    return selectedSession ? data.children.find(c => c.id === selectedSession.childId) : null;
  }, [selectedSession, data.children]);

  const cafeteriaOrders = useMemo(() => {
    if (!selectedSession) return [];
    return data.cafeteriaOrders.filter(o => o.sessionId === selectedSessionId);
  }, [selectedSessionId, data.cafeteriaOrders]);

  const sessionCost = useMemo(() => {
    return selectedSession ? calculateSessionCost(selectedSession) : 0;
  }, [selectedSession]);

  const cafeteriaTotal = useMemo(() => {
    return cafeteriaOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  }, [cafeteriaOrders]);

  const grandTotal = sessionCost + cafeteriaTotal;

  const handleConfirmCheckOut = () => {
    if (selectedSessionId) {
      completeSession(selectedSessionId);
      setIsConfirmModalOpen(false);
      setSelectedSessionId(null);
      navigate('/dashboard');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* List of Active Sessions (Children currently in) */}
      {!selectedSession && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               <h2 className="text-xl font-black font-display text-[var(--text-primary)]">الأطفال المتواجدون حالياً</h2>
               <div className="relative flex-grow max-w-md">
                 <Input 
                   placeholder="ابحث باسم الطفل أو رقم الهاتف..."
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   icon={<FaSearch />}
                 />
               </div>
            </div>
          </div>

          {activeSessions.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 page-enter">
              {activeSessions.map(session => {
                const sessionChild = data.children.find(c => c.id === session.childId);
                if (!sessionChild) return null;
                
                const duration = calculateDurationInMinutes(session.checkIn, new Date().toISOString());
                const currentCost = calculateSessionCost({...session, checkOut: new Date().toISOString()});
                const sessionOrders = data.cafeteriaOrders.filter(o => o.sessionId === session.id);
                const cafTotal = sessionOrders.reduce((s, o) => s + o.totalAmount, 0);

                return (
                  <div 
                    key={session.id}
                    className="bg-white rounded-3xl p-6 shadow-md hover:shadow-xl transition-all border-2 border-transparent hover:border-rose-400 group cursor-pointer"
                    onClick={() => setSelectedSessionId(session.id)}
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center text-2xl font-black">
                        {sessionChild.name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="font-black text-lg truncate text-gray-800">{sessionChild.name}</h4>
                        <div className="flex items-center gap-2">
                          <Badge variant={session.sessionType === 'hourly' ? 'blue' : 'purple'}>
                            {session.sessionType === 'hourly' ? 'بالساعة' : 'يوم مفتوح'}
                          </Badge>
                          <span className="text-[10px] text-gray-400 font-bold">{data.branches.find(b => b.id === session.branchId)?.name}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-4 space-y-2 mb-4">
                       <div className="flex justify-between text-xs font-black">
                         <span className="text-gray-400">مدة التواجد:</span>
                         <span className="text-gray-700">{formatDuration(duration)}</span>
                       </div>
                       <div className="flex justify-between text-xs font-black">
                         <span className="text-gray-400">الحساب الحالي:</span>
                         <span className="text-rose-600">{formatCurrency(currentCost + cafTotal)}</span>
                       </div>
                    </div>

                    <Button 
                      variant="ghost" 
                      fullWidth 
                      className="bg-rose-50 text-rose-600 font-black hover:bg-rose-600 hover:text-white transition-all rounded-xl py-3"
                    >
                      تسجيل خروج / دفع
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter border-2 border-dashed border-gray-100">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-200">
                 <FaUser size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-400 font-display italic">لا يوجد أطفال متواجدون حالياً</h3>
              <p className="text-gray-300 font-bold text-sm">بمجرد تسجيل دخول طفل جديد، سيظهر هنا مباشرة.</p>
            </div>
          )}
        </div>
      )}

      {/* Bill Breakdown Card */}
      {selectedSession && child ? (
        <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden card-enter">
          <div className="bg-[linear-gradient(135deg,#F43F5E,#EF4444)] p-8 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center text-4xl font-bold">
                  {child.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-3xl font-bold font-display mb-1">{child.name}</h2>
                  <p className="text-white/80 font-medium">رقم الهاتف: {child.parentPhone}</p>
                </div>
              </div>
              <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => setSelectedSessionId(null)}>تغيير الاختيار</Button>
            </div>
          </div>

          <div className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Session Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[var(--text-primary)] border-b pb-2 flex items-center gap-2">
                  <span className="text-indigo-500"><FaClock /></span> تفاصيل الجلسة
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between font-medium">
                    <span className="text-[var(--text-secondary)]">نوع الجلسة:</span>
                    <Badge variant={selectedSession.sessionType === 'hourly' ? 'blue' : 'purple'}>
                      {selectedSession.sessionType === 'hourly' ? 'بالساعة' : 'يوم مفتوح'}
                    </Badge>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-[var(--text-secondary)]">وقت الدخول:</span>
                    <span dir="ltr">{formatTime(selectedSession.checkIn)}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-[var(--text-secondary)]">مدة التواجد:</span>
                    <span>{formatDuration(calculateDurationInMinutes(selectedSession.checkIn, new Date().toISOString()))}</span>
                  </div>
                </div>
              </div>

              {/* Cafeteria Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[var(--text-primary)] border-b pb-2 flex items-center gap-2">
                  <span className="text-emerald-500"><FaCoffee /></span> الكافتيريا
                </h3>
                {cafeteriaOrders.length > 0 ? (
                  <div className="space-y-2">
                    {cafeteriaOrders.map(order => (
                      <div key={order.id} className="text-sm">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex justify-between text-[var(--text-secondary)] py-1">
                            <span>{item.qty} × {item.menuItemName}</span>
                            <span>{formatCurrency(item.subtotal)}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-muted)] font-medium py-4 text-center">لا توجد طلبات كافتيريا لهذه الجلسة</p>
                )}
              </div>
            </div>

            {/* Total Billing */}
            <div className="bg-[var(--bg-tertiary)] p-6 rounded-2xl space-y-4 border border-indigo-100">
               <div className="flex justify-between items-center font-bold">
                 <span className="text-[var(--text-secondary)]">تكلفة الجلسة:</span>
                 <span className="text-xl text-indigo-600">{formatCurrency(sessionCost)}</span>
               </div>
               <div className="flex justify-between items-center font-bold">
                 <span className="text-[var(--text-secondary)]">إجمالي الكافتيريا:</span>
                 <span className="text-xl text-emerald-600">{formatCurrency(cafeteriaTotal)}</span>
               </div>
               <div className="pt-4 border-t border-indigo-200 flex justify-between items-center font-extrabold">
                 <span className="text-2xl text-[var(--text-primary)] font-display">الإجمالي الكلي:</span>
                 <span className="text-4xl text-[var(--accent-primary)] font-display tracking-tight">{formatCurrency(grandTotal)}</span>
               </div>
            </div>

            <div className="flex gap-4">
              <Button 
                variant="success" 
                size="lg" 
                fullWidth 
                className="py-6 text-xl shadow-lg gap-3"
                onClick={() => setIsConfirmModalOpen(true)}
              >
                <FaCheckCircle /> تأكيد الخروج والدفع
              </Button>
              <Button 
                variant="ghost" 
                size="lg" 
                className="text-rose-500 py-6"
                onClick={() => setSelectedSessionId(null)}
              >
                إلغاء
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
          <div className="w-24 h-24 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center mb-8 text-rose-300">
             <FaSignOutAlt size={48} />
          </div>
          <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-4 font-display">من سيغادر منطقة الألعاب الآن؟</h3>
          <p className="text-[var(--text-secondary)] font-medium max-w-sm text-center leading-relaxed">
            اختر الطفل من قائمة الأطفال المسجلين حالياً لحساب الفاتورة النهائية وتأكيد المغادرة.
          </p>
        </div>
      )}

      {/* Confirmation Modal */}
      <Modal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        title="تأكيد عملية الخروج"
        footer={
          <div className="flex gap-4 justify-end">
             <Button variant="ghost" onClick={() => setIsConfirmModalOpen(false)}>تراجع</Button>
             <Button variant="success" onClick={handleConfirmCheckOut}>تأكيد الدفع والخروج</Button>
          </div>
        }
      >
        <div className="text-center py-6">
           <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaMoneyBillWave size={40} />
           </div>
           <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2 font-display">تأكيد تحصيل {formatCurrency(grandTotal)}</h3>
           <p className="text-[var(--text-secondary)] font-medium">
             بمجرد التأكيد سيتم إنهاء الجلسة وتسجيل الإيراد في النظام المالي تلقائياً. هل أنت متأكد؟
           </p>
        </div>
      </Modal>
    </div>
  );
};

export default CheckOutPage;
