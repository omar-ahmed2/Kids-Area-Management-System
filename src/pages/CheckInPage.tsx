import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { 
  FaSearch, FaChild, FaUser, FaPhone, 
  FaStickyNote, FaClock, FaSun, FaPlusCircle,
  FaWalking, FaHistory, FaCodeBranch
} from 'react-icons/fa';
import { Child } from '../types/child.types';
import { normalizeArabic } from '../utils/normalizeArabic';
import { formatDate } from '../utils/formatDate';
import toast from 'react-hot-toast';

const CheckInPage: React.FC = () => {
  const { data, addChild, addSession } = useAppContext();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [isNewChild, setIsNewChild] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState(currentUser?.branchId || '');

  // New/Returning Child Form State
  const [childForm, setChildForm] = useState({
    name: '',
    age: '',
    parentName: '',
    parentPhone: '',
    notes: ''
  });

  // Reset selected branch if current user changes or if it's empty
  React.useEffect(() => {
    if (currentUser?.branchId && !selectedBranchId) {
      setSelectedBranchId(currentUser.branchId);
    }
  }, [currentUser, selectedBranchId]);

  // Session Config State
  const [sessionData, setSessionData] = useState({
    sessionType: 'hourly' as 'hourly' | 'open',
    pricePerHour: '30',
    fixedPrice: '100',
    notes: ''
  });

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^\d*$/.test(val) && val.length <= 11) {
      setChildForm({ ...childForm, parentPhone: val });
    }
  };

  const filteredChildren = useMemo(() => {
    if (!searchTerm.trim()) return [];
    const term = normalizeArabic(searchTerm);
    return data.children.filter(c => 
      normalizeArabic(c.name).includes(term) || 
      c.parentPhone.includes(term) ||
      (c.parentName && normalizeArabic(c.parentName).includes(term))
    ).slice(0, 5);
  }, [searchTerm, data.children]);

  const handleSelectChild = (child: Child) => {
    setSelectedChild(child);
    setSearchTerm('');
  };

  const handleStartSession = () => {
    let childToUse = selectedChild;
    
    if (isNewChild) {
      if (!childForm.name.trim() || !childForm.age || !childForm.parentName.trim() || !childForm.parentPhone.trim()) {
        toast.error('يرجى ملء جميع الحقول المطلوبة للطفل الجديد');
        return;
      }

      if (childForm.parentPhone.length < 11) {
        toast.error('رقم الهاتف ناقص، يجب أن يكون 11 رقم');
        return;
      }

      childToUse = addChild({
        name: childForm.name,
        age: parseInt(childForm.age),
        parentName: childForm.parentName,
        parentPhone: childForm.parentPhone,
        notes: childForm.notes
      });
      toast.success('تم تسجيل الطفل الجديد بنجاح');
    }

    if (!childToUse || !currentUser) {
      toast.error('حدث خطأ في تحديد الطفل أو المستخدم');
      return;
    }

    if (!selectedBranchId) {
      toast.error('يرجى تحديد الفرع');
      return;
    }

    // Retrieve active shift for non-super-admins
    const isSuperAdmin = currentUser && currentUser.role === 'super_admin';
    const activeShift = currentUser && !isSuperAdmin
      ? data.shifts?.find(s => s.status === 'active' && s.userId === currentUser.id && s.branchId === currentUser.branchId)
      : null;

    if (!isSuperAdmin && !activeShift) {
      toast.error('لا يمكن بدء جلسة جديدة بدون وجود شيفت نشطة. يرجى بدء شيفت أولاً.');
      return;
    }

    addSession({
      childId: childToUse.id,
      branchId: selectedBranchId,
      sessionType: sessionData.sessionType,
      pricePerHour: parseInt(sessionData.pricePerHour),
      fixedPrice: sessionData.sessionType === 'open' ? parseInt(sessionData.fixedPrice) : null,
      notes: sessionData.notes,
      createdBy: currentUser.id,
      checkIn: new Date().toISOString(),
      shiftId: activeShift ? activeShift.id : null
    });

    toast.success('تم بدء الجلسة بنجاح');
    navigate('/active-sessions');
  };

  const resetForm = () => {
    setSelectedChild(null);
    setIsNewChild(false);
    setChildForm({ name: '', age: '', parentName: '', parentPhone: '', notes: '' });
  };

  const isSuperAdmin = currentUser?.role === 'super_admin';

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8 pb-20">
      {/* Branch Selection Alert for Super Admin - Always visible to ensure context is clear */}
      {isSuperAdmin && (
        <div className="bg-indigo-600 p-4 rounded-2xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 text-white card-enter relative z-30">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
               <FaCodeBranch />
             </div>
             <div>
               <p className="text-[10px] font-black opacity-80 uppercase tracking-widest">أنت الآن تعمل بصلاحيات الإدارة</p>
               <p className="font-black">فرع العمل الحالي: {data.branches.find(b => b.id === selectedBranchId)?.name || "يرجى الاختيار"}</p>
             </div>
          </div>
          <Select
            value={selectedBranchId}
            onChange={setSelectedBranchId}
            options={data.branches.map(b => ({ value: b.id, label: b.name }))}
            className="w-full sm:min-w-[240px]"
          />
        </div>
      )}

      {/* Step 1: Search / Select Child */}
      {!selectedChild && !isNewChild && (
        <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold font-display text-[var(--text-primary)] mb-2">تسجيل دخول طفل</h2>
            <p className="text-[var(--text-secondary)] font-medium">خطوة 1: ابحث عن الطفل أو سجل طفل جديد</p>
          </div>

          <div className="relative mb-6 z-10">
            <Input
              placeholder="ابحث برقم هاتف ولي الأمر أو اسم الطفل..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<FaSearch />}
              className="text-lg"
            />
            
            {/* Search Results */}
            {filteredChildren.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-[var(--border-light)] z-50 overflow-hidden divide-y divide-[var(--border-light)] animate-in fade-in slide-in-from-top-2 duration-300">
                {filteredChildren.map(child => {
                  const visits = data.sessions.filter(s => s.childId === child.id).length;
                  const childSessions = data.sessions.filter(s => s.childId === child.id);
                  const lastSession = childSessions.length > 0 
                    ? [...childSessions].sort((a,b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())[0]
                    : null;
                  
                  return (
                    <div 
                      key={child.id}
                      onClick={() => navigate(`/children/${child.id}/history`)}
                      className="w-full p-4 flex items-center justify-between hover:bg-indigo-50 transition-colors text-right cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold">
                          {child.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-[var(--text-primary)]">{child.name}</p>
                          <p className="text-[10px] text-[var(--text-muted)] font-bold">
                             {child.parentPhone} — {child.parentName}
                             <br />
                             مسجل: {formatDate(child.createdAt).split(' ')[0]} 
                             {lastSession ? ` | آخر زيارة: ${formatDate(lastSession.checkIn).split(' ')[0]}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                          <Badge variant="indigo" dot>{visits} زيارات</Badge>
                          <Button 
                            size="sm" 
                            variant="indigo" 
                            className="text-xs"
                            onClick={(e) => { e.stopPropagation(); handleSelectChild(child); }}
                          >
                            تسجيل دخول
                          </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="h-px bg-[var(--border-light)] flex-grow" />
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">أو</span>
            <div className="h-px bg-[var(--border-light)] flex-grow" />
          </div>

          <button 
            onClick={() => setIsNewChild(true)}
            className="w-full mt-6 py-4 flex flex-col items-center justify-center border-2 border-dashed border-indigo-200 rounded-2xl hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
          >
            <span className="text-3xl text-indigo-400 group-hover:text-indigo-600 mb-2 transition-colors"><FaPlusCircle /></span>
            <span className="font-bold text-indigo-800">تسجيل طفل جديد لأول مرة</span>
          </button>
        </div>
      )}

      {/* Step 2A: Returning Child Details */}
      {selectedChild && !isNewChild && (
        <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter border-r-4 border-indigo-500">
           <div className="flex items-start justify-between mb-8">
             <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-600 text-white flex items-center justify-center rounded-3xl text-3xl font-bold shadow-lg">
                  {selectedChild.name.charAt(0)}
                </div>
                <div>
                   <h2 className="text-2xl font-bold font-display text-[var(--text-primary)]">{selectedChild.name}</h2>
                   <div className="flex gap-4 mt-2">
                      <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] font-bold">
                        <span className="text-indigo-400"><FaUser /></span> {selectedChild.parentName}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] font-bold">
                        <span className="text-indigo-400"><FaPhone /></span> {selectedChild.parentPhone}
                      </div>
                   </div>
                </div>
             </div>
             <Button variant="ghost" className="text-rose-500" onClick={resetForm}>تغيير الطفل</Button>
           </div>
           
            <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 mb-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-indigo-600 bg-white p-2 rounded-lg shadow-sm"><FaHistory size={16} /></span>
                <span className="font-black text-indigo-900 font-display">سجل زيارات الطفل في الفروع</span>
              </div>
              
              <div className="flex flex-wrap gap-3">
                {Object.entries(
                  data.sessions
                    .filter(s => s.childId === selectedChild.id)
                    .reduce((acc, s) => {
                      acc[s.branchId] = (acc[s.branchId] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                ).map(([bid, count]) => {
                  const bname = data.branches.find(b => b.id === bid)?.name || "فرع مجهول";
                  return (
                    <div key={bid} className="bg-white px-4 py-2 rounded-xl flex items-center gap-3 shadow-sm border border-indigo-50">
                       <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                       <span className="text-xs font-black text-gray-700">{bname}</span>
                       <Badge variant="indigo" className="text-[10px]">{count} زيارات</Badge>
                    </div>
                  );
                })}
                {data.sessions.filter(s => s.childId === selectedChild.id).length === 0 && (
                  <p className="text-sm text-indigo-400 font-bold italic">لا يوجد زيارات سابقة مسجلة</p>
                )}
              </div>
            </div>
        </div>
      )}

      {/* Step 2B: New Child Form */}
      {isNewChild && (
        <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold font-display text-[var(--text-primary)]">بيانات الطفل الجديد</h2>
            <Button variant="ghost" className="text-rose-500" onClick={resetForm}>إلغاء</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="اسم الطفل *" 
              icon={<FaChild />} 
              placeholder="الاسم الثلاثي..."
              value={childForm.name}
              onChange={(e) => setChildForm({ ...childForm, name: e.target.value })}
            />
            <Input 
              label="العمر *" 
              type="number"
              placeholder="1 - 15"
              value={childForm.age}
              onChange={(e) => setChildForm({ ...childForm, age: e.target.value })}
            />
            <Input 
              label="اسم ولي الأمر *" 
              icon={<FaUser />} 
              placeholder="الاسم كامل..."
              value={childForm.parentName}
              onChange={(e) => setChildForm({ ...childForm, parentName: e.target.value })}
            />
            <Input 
              label="رقم الهاتف *" 
              icon={<FaPhone />} 
              placeholder="01xxxxxxxxx"
              value={childForm.parentPhone}
              onChange={handlePhoneChange}
              maxLength={11}
            />
            <div className="md:col-span-2">
              <label className="text-sm font-semibold text-[var(--text-primary)] block mb-1.5 mr-1 text-right">ملاحظات طبية أو إضافية</label>
              <textarea 
                className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[var(--radius-input)] p-4 text-right min-h-[100px] outline-none focus:border-[var(--accent-primary)] transition-all"
                placeholder="حساسية، تعليمات خاصة..."
                value={childForm.notes}
                onChange={(e) => setChildForm({ ...childForm, notes: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Session Configuration */}
      {(selectedChild || isNewChild) && (
        <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
          <h2 className="text-xl font-bold font-display text-[var(--text-primary)] mb-8">إعدادات الجلسة</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Session Type Selector */}
            <button 
              onClick={() => setSessionData({ ...sessionData, sessionType: 'hourly' })}
              className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 text-center ${sessionData.sessionType === 'hourly' ? 'border-indigo-500 bg-indigo-50' : 'border-[var(--border-light)] hover:border-indigo-200'}`}
            >
              <div className={`p-4 rounded-full ${sessionData.sessionType === 'hourly' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                <FaClock size={24} />
              </div>
              <div>
                <p className="font-bold text-lg mb-1">بالساعة</p>
                <p className="text-xs text-[var(--text-muted)] font-medium">يُحسب الإجمالي عند الخروج بناءً على وقت اللعب</p>
              </div>
            </button>

            <button 
              onClick={() => setSessionData({ ...sessionData, sessionType: 'open' })}
              className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 text-center ${sessionData.sessionType === 'open' ? 'border-purple-500 bg-purple-50' : 'border-[var(--border-light)] hover:border-purple-200'}`}
            >
              <div className={`p-4 rounded-full ${sessionData.sessionType === 'open' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                <FaSun size={24} />
              </div>
              <div>
                <p className="font-bold text-lg mb-1">يوم مفتوح</p>
                <p className="text-xs text-[var(--text-muted)] font-medium">سعر ثابت بغض النظر عن المدة المقضاه</p>
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sessionData.sessionType === 'hourly' ? (
              <Input 
                label="سعر الساعة (ج) *" 
                type="number"
                value={sessionData.pricePerHour}
                onChange={(e) => setSessionData({ ...sessionData, pricePerHour: e.target.value })}
                placeholder="30"
              />
            ) : (
              <Input 
                label="السعر الإجمالي (ج) *" 
                type="number"
                value={sessionData.fixedPrice}
                onChange={(e) => setSessionData({ ...sessionData, fixedPrice: e.target.value })}
                placeholder="100"
              />
            )}
            
            <Input 
              label="وقت الدخول" 
              value={new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true })}
              disabled
              className="opacity-70"
            />
          </div>

          <Button 
             className="w-full mt-10 py-5 text-xl font-bold shadow-xl"
             size="lg"
             onClick={handleStartSession}
          >
             تسجيل الدخول وبدء الجلسة
          </Button>
        </div>
      )}
    </div>
  );
};

export default CheckInPage;
