import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { 
  FaSearch, FaSignOutAlt, FaUser, FaClock, 
  FaMoneyBillWave, FaCoffee, FaExclamationTriangle, FaCheckCircle, FaPrint
} from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import { formatTime, formatDuration } from '../utils/formatDate';
import { calculateSessionCost, calculateDurationInMinutes } from '../utils/calculateBill';
import { normalizeArabic } from '../utils/normalizeArabic';
import { Child } from '../types/child.types';

const CheckOutPage: React.FC = () => {
  const { data, completeSession } = useAppContext();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [printingSession, setPrintingSession] = useState<any>(null);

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
        const sessionChildren = s.childIds 
          ? data.children.filter(c => s.childIds.includes(c.id))
          : [data.children.find(c => c.id === s.childId)].filter(Boolean) as Child[];
        return sessionChildren.some(c => normalizeArabic(c.name).includes(term) || c.parentPhone.includes(term));
      });
    }
    
    return sess;
  }, [data.sessions, data.children, currentUser, searchTerm]);

  const selectedSession = useMemo(() => {
    return data.sessions.find(s => s.id === selectedSessionId) || null;
  }, [selectedSessionId, data.sessions]);

  const sessionChildren = useMemo(() => {
    if (!selectedSession) return [];
    return selectedSession.childIds 
      ? data.children.filter(c => selectedSession.childIds.includes(c.id))
      : [data.children.find(c => c.id === selectedSession.childId)].filter(Boolean) as Child[];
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
      const isSuperAdmin = currentUser && currentUser.role === 'super_admin';
      const activeShift = currentUser && !isSuperAdmin
        ? data.shifts?.find(s => s.status === 'active' && s.userId === currentUser.id && s.branchId === currentUser.branchId)
        : null;

      if (!isSuperAdmin && !activeShift) {
        toast.error('لا يمكن إنهاء مغادرة أو تحصيل مبالغ بدون وجود شيفت نشطة مفتوحة حالياً.');
        return;
      }

      const sessionToPrint = data.sessions.find(s => s.id === selectedSessionId);

      completeSession(selectedSessionId, activeShift ? activeShift.id : null);
      setIsConfirmModalOpen(false);
      setSelectedSessionId(null);
      
      if (sessionToPrint) {
        setPrintingSession(sessionToPrint);
      }
      setActiveTab('history');
      toast.success('تم إنهاء الجلسة وتحصيل الحساب بنجاح');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Tabs */}
      <div className="flex bg-gray-100 p-1 rounded-2xl w-full max-w-md mx-auto">
        <button 
          onClick={() => setActiveTab('active')} 
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black transition-all ${activeTab === 'active' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <FaUser size={14} /> الأطفال المتواجدون
        </button>
        <button 
          onClick={() => setActiveTab('history')} 
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black transition-all ${activeTab === 'history' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <FaClock size={14} /> سجل الجلسات
        </button>
      </div>

      {/* List of Active Sessions (Children currently in) */}
      {!selectedSession && activeTab === 'active' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-(--radius-card) shadow-(--shadow-card) page-enter">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               <h2 className="text-xl font-black font-display text-(--text-primary)">الأطفال المتواجدون حالياً</h2>
               <div className="relative grow max-w-md">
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
                const sessionChildren = session.childIds 
                  ? data.children.filter(c => session.childIds.includes(c.id))
                  : [data.children.find(c => c.id === session.childId)].filter(Boolean) as Child[];
                if (sessionChildren.length === 0) return null;
                const mainChild = sessionChildren[0];
                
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
                        {mainChild.name.charAt(0)}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="font-black text-lg truncate text-gray-800">
                          {sessionChildren.map(c => c.name).join(', ')}
                        </h4>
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
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-(--radius-card) shadow-(--shadow-card) page-enter border-2 border-dashed border-gray-100">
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
      {selectedSession && sessionChildren.length > 0 ? (
        <div className="bg-white rounded-(--radius-card) shadow-(--shadow-card) overflow-hidden card-enter">
          <div className="bg-[linear-gradient(135deg,#F43F5E,#EF4444)] p-8 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center text-4xl font-bold">
                  {sessionChildren[0].name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-3xl font-bold font-display mb-1">
                    {sessionChildren.map(c => c.name).join(', ')}
                  </h2>
                  <p className="text-white/80 font-medium">رقم الهاتف: {sessionChildren[0].parentPhone}</p>
                </div>
              </div>
              <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => setSelectedSessionId(null)}>تغيير الاختيار</Button>
            </div>
          </div>

          <div className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Session Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-(--text-primary) border-b pb-2 flex items-center gap-2">
                  <span className="text-indigo-500"><FaClock /></span> تفاصيل الجلسة
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between font-medium">
                    <span className="text-(--text-secondary)">نوع الجلسة:</span>
                    <Badge variant={selectedSession.sessionType === 'hourly' ? 'blue' : 'purple'}>
                      {selectedSession.sessionType === 'hourly' ? 'بالساعة' : 'يوم مفتوح'}
                    </Badge>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-(--text-secondary)">وقت الدخول:</span>
                    <span dir="ltr">{formatTime(selectedSession.checkIn)}</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-(--text-secondary)">مدة التواجد:</span>
                    <span>{formatDuration(calculateDurationInMinutes(selectedSession.checkIn, new Date().toISOString()))}</span>
                  </div>
                </div>
              </div>

              {/* Cafeteria Details */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-(--text-primary) border-b pb-2 flex items-center gap-2">
                  <span className="text-emerald-500"><FaCoffee /></span> الكافتيريا
                </h3>
                {cafeteriaOrders.length > 0 ? (
                  <div className="space-y-2">
                    {cafeteriaOrders.map(order => (
                      <div key={order.id} className="text-sm">
                        {order.items.map((item, i) => (
                          <div key={i} className="flex justify-between text-(--text-secondary) py-1">
                            <span>{item.qty} × {item.menuItemName}</span>
                            <span>{formatCurrency(item.subtotal)}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-(--text-muted) font-medium py-4 text-center">لا توجد طلبات كافتيريا لهذه الجلسة</p>
                )}
              </div>
            </div>

            {/* Total Billing */}
            <div className="bg-(--bg-tertiary) p-6 rounded-2xl space-y-4 border border-indigo-100">
               <div className="flex justify-between items-center font-bold">
                 <span className="text-(--text-secondary)">تكلفة الجلسة:</span>
                 <span className="text-xl text-indigo-600">{formatCurrency(sessionCost)}</span>
               </div>
               {selectedSession.discountPercent ? (
                 <div className="flex justify-between items-center font-bold text-rose-600">
                   <span className="text-(--text-secondary)">نسبة الخصم المطبقة:</span>
                   <span>{selectedSession.discountPercent}%</span>
                 </div>
               ) : null}
               <div className="flex justify-between items-center font-bold">
                 <span className="text-(--text-secondary)">إجمالي الكافتيريا:</span>
                 <span className="text-xl text-emerald-600">{formatCurrency(cafeteriaTotal)}</span>
               </div>
               <div className="pt-4 border-t border-indigo-200 flex justify-between items-center font-extrabold">
                 <span className="text-2xl text-(--text-primary) font-display">الإجمالي الكلي:</span>
                 <span className="text-4xl text-(--accent-primary) font-display tracking-tight">{formatCurrency(grandTotal)}</span>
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
        activeTab === 'active' ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white rounded-(--radius-card) shadow-(--shadow-card) page-enter">
            <div className="w-24 h-24 bg-(--bg-tertiary) rounded-full flex items-center justify-center mb-8 text-rose-300">
               <FaSignOutAlt size={48} />
            </div>
            <h3 className="text-2xl font-bold text-(--text-primary) mb-4 font-display">من سيغادر منطقة الألعاب الآن؟</h3>
            <p className="text-(--text-secondary) font-medium max-w-sm text-center leading-relaxed">
              اختر الطفل من قائمة الأطفال المسجلين حالياً لحساب الفاتورة النهائية وتأكيد المغادرة.
            </p>
          </div>
        ) : (
          /* History Tab Content */
          <div className="bg-white rounded-(--radius-card) shadow-(--shadow-card) overflow-hidden card-enter">
            <div className="p-6 md:p-8 border-b border-[var(--border-light)]">
               <h3 className="text-xl font-bold font-display text-[var(--text-primary)]">تاريخ الجلسات السابقة</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-[var(--bg-tertiary)] bg-opacity-30">
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الطفل</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الفرع</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">المدة</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase">الإجمالي</th>
                    <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase text-center">العمليات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-light)]">
                  {data.sessions
                    .filter(s => s.status === 'completed')
                    .sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())
                    .slice(0, 20)
                    .map(session => {
                      const sessionChildren = session.childIds 
                        ? data.children.filter(c => session.childIds.includes(c.id))
                        : [data.children.find(c => c.id === session.childId)].filter(Boolean) as Child[];
                      const childNames = sessionChildren.map(c => c.name).join(', ') || 'مجهول';
                      const cost = session.totalSessionCost || 0;
                      const sessionOrders = data.cafeteriaOrders.filter(o => o.sessionId === session.id);
                      const cafTotal = sessionOrders.reduce((s, o) => s + o.totalAmount, 0);
                      const total = cost + cafTotal;

                      return (
                        <React.Fragment key={session.id}>
                          <tr className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 font-bold text-[var(--text-primary)] text-sm">
                              {childNames}
                            </td>
                            <td className="px-6 py-4 text-xs font-bold text-gray-500">
                              {data.branches.find(b => b.id === session.branchId)?.name || '-'}
                            </td>
                            <td className="px-6 py-4 text-xs font-medium">{formatDuration(session.durationMinutes || 0)}</td>
                            <td className="px-6 py-4 font-extrabold text-emerald-600">{formatCurrency(total)}</td>
                            <td className="px-6 py-4">
                              <div className="flex justify-center gap-2">
                                <button 
                                  onClick={() => setPrintingSession(printingSession?.id === session.id ? null : session)} 
                                  className="px-3 py-1.5 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white rounded-xl transition-all flex items-center gap-1.5 font-black text-xs shadow-sm border border-rose-100"
                                  title="عرض الفاتورة"
                                >
                                  <FaSearch size={12} /> {printingSession?.id === session.id ? 'إغلاق' : 'عرض'}
                                </button>
                              </div>
                            </td>
                          </tr>
                          {printingSession && printingSession.id === session.id && (
                            <tr className="bg-gray-50/50">
                              <td colSpan={5} className="px-6 py-4">
                                <div className="flex justify-center">
                                  {/* Receipt Content */}
                                  <div
                                    style={{
                                      direction: 'rtl',
                                      width: '320px',
                                      backgroundColor: '#fffef9',
                                      boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                                      borderRadius: '16px',
                                      overflow: 'hidden',
                                      border: '1px solid #e5e7eb',
                                      padding: '20px'
                                    }}
                                    className="animate-fadeIn"
                                  >
                                    <div style={{ textAlign: 'center', marginBottom: '15px' }}>
                                      <div style={{ fontSize: '16px', fontWeight: 900, color: '#1e1b4b' }}>🎟️ فاتورة ألعاب Kids Area</div>
                                      <div style={{ fontSize: '11px', color: '#6366f1', fontWeight: 700 }}>{data.branches.find(b => b.id === session.branchId)?.name}</div>
                                    </div>
                                    
                                    <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '10px' }}>
                                      <div>الطفل: {childNames}</div>
                                      <div>الدخول: {formatTime(session.checkIn)}</div>
                                      <div>الخروج: {formatTime(session.checkOut || '')}</div>
                                      <div>المدة: {formatDuration(session.durationMinutes || 0)}</div>
                                    </div>
                                    
                                    <div style={{ borderTop: '1px dashed #e0e7ff', margin: '10px 0' }} />
                                    
                                    {sessionOrders.length > 0 && (
                                      <>
                                        <div style={{ fontSize: '11px', fontWeight: 700, marginBottom: '5px' }}>طلبات الكافتيريا:</div>
                                        <div style={{ fontSize: '11px' }}>
                                          {sessionOrders.flatMap(o => o.items).map((item: any, idx: number) => (
                                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                                              <span>{item.qty} × {item.menuItemName}</span>
                                              <span>{formatCurrency(item.subtotal)}</span>
                                            </div>
                                          ))}
                                        </div>
                                        <div style={{ borderTop: '1px dashed #e0e7ff', margin: '10px 0' }} />
                                      </>
                                    )}
                                    
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px' }}>
                                      <span style={{ fontSize: '12px', fontWeight: 700 }}>الإجمالي الكلي:</span>
                                      <span style={{ fontSize: '16px', fontWeight: 900, color: '#059669' }}>{formatCurrency(total)}</span>
                                    </div>
                                    
                                    <div className="mt-4 flex gap-2">
                                      <Button size="sm" fullWidth onClick={() => window.print()} className="h-8 text-[11px] font-black"><FaPrint /> طباعة</Button>
                                      <Button size="sm" variant="outline" fullWidth onClick={() => setPrintingSession(null)} className="h-8 text-[11px] font-bold text-gray-500 border-gray-200">إغلاق</Button>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )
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
           <h3 className="text-2xl font-bold text-(--text-primary) mb-2 font-display">تأكيد تحصيل {formatCurrency(grandTotal)}</h3>
           <p className="text-(--text-secondary) font-medium">
             بمجرد التأكيد سيتم إنهاء الجلسة وتسجيل الإيراد في النظام المالي تلقائياً. هل أنت متأكد؟
           </p>
        </div>
      </Modal>
      {/* 80mm Thermal Receipt Layout for Printing ONLY */}
      {printingSession && (
        <div id="thermal-print-area" className="hidden print:block text-black bg-white p-4 font-mono text-[12px] leading-tight text-right w-[80mm] max-w-[80mm] mx-auto" style={{ direction: 'rtl' }}>
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body * {
                visibility: hidden !important;
              }
              #thermal-print-area, #thermal-print-area * {
                visibility: visible !important;
              }
              #thermal-print-area {
                position: absolute !important;
                left: 0 !important;
                right: 0 !important;
                top: 0 !important;
                width: 76mm !important;
                max-width: 76mm !important;
                margin: 0 auto !important;
                padding: 2mm !important;
                color: #000 !important;
                background: #fff !important;
              }
              @page {
                size: 80mm auto;
                margin: 0 !important;
              }
            }
          `}} />
          
          {/* Header */}
          <div className="text-center space-y-1 mb-3">
            <h2 className="text-base font-bold tracking-tight">🎟️ فاتورة ألعاب Kids Area</h2>
            <p className="text-[10px] font-bold">{data.branches.find(b => b.id === printingSession.branchId)?.name || 'الفرع الرئيسي'}</p>
            <p className="text-[9px] text-gray-500">تاريخ الطباعة: {formatCurrency(0).replace('0.00', '') /* dummy to use formatCurrency if needed or just use plain text */} {new Date().toLocaleDateString('en-GB')}</p>
          </div>
          
          <div className="border-t border-dashed border-black my-2" />
          
          {/* Metadata */}
          <div className="space-y-1 text-[10px]">
            <div className="flex justify-between">
              <span>الطفل:</span>
              <span className="font-bold">{(data?.children || []).find(c => c.id === printingSession.childId)?.name || 'مجهول'}</span>
            </div>
            <div className="flex justify-between">
              <span>وقت الدخول:</span>
              <span>{formatTime(printingSession.checkIn)}</span>
            </div>
            <div className="flex justify-between">
              <span>وقت الخروج:</span>
              <span>{formatTime(printingSession.checkOut || '')}</span>
            </div>
            <div className="flex justify-between">
              <span>المدة:</span>
              <span>{formatDuration(printingSession.durationMinutes || 0)}</span>
            </div>
          </div>
          
          <div className="border-t border-dashed border-black my-2" />
          
          {/* Cafeteria Items if any */}
          {data.cafeteriaOrders.filter(o => o.sessionId === printingSession.id).length > 0 && (
            <>
              <div className="text-[10px] font-bold mb-1">طلبات الكافتيريا:</div>
              <table className="w-full text-[10px] text-right">
                <thead>
                  <tr className="border-b border-black">
                    <th className="pb-1 text-right">الصنف</th>
                    <th className="pb-1 text-center w-10">الكمية</th>
                    <th className="pb-1 text-left w-16">الإجمالي</th>
                  </tr>
                </thead>
                <tbody>
                  {data.cafeteriaOrders
                    .filter(o => o.sessionId === printingSession.id)
                    .flatMap(o => o.items)
                    .map((item: any, idx: number) => (
                      <tr key={idx} className="border-b border-dotted border-gray-300">
                        <td className="py-1">
                          <span className="block font-bold">{item.menuItemName}</span>
                          <span className="text-[8px] text-gray-700">@ {formatCurrency(item.unitPrice)}</span>
                        </td>
                        <td className="py-1 text-center font-bold">{item.qty}</td>
                        <td className="py-1 text-left font-bold">{formatCurrency(item.subtotal)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
              <div className="border-t border-dashed border-black my-2" />
            </>
          )}
          
          {/* Total */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>الإجمالي الكلي:</span>
              <span>
                {formatCurrency(
                  (printingSession.totalSessionCost || 0) + 
                  data.cafeteriaOrders
                    .filter(o => o.sessionId === printingSession.id)
                    .reduce((s, o) => s + o.totalAmount, 0)
                )}
              </span>
            </div>
          </div>
          
          <div className="border-t border-dashed border-black my-3" />
          
          {/* Footer */}
          <div className="text-center space-y-0.5 text-[9px] text-gray-800">
            <p className="font-bold">شكراً لزيارتكم!</p>
            <p>نظام Kids Area لإدارة ألعاب الأطفال</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckOutPage;
