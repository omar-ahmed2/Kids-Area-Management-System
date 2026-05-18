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
  FaSearch, FaChild, FaUser, FaPhone, FaTimes, 
  FaStickyNote, FaClock, FaSun, FaPlusCircle, FaPlus,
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
  const [selectedChildren, setSelectedChildren] = useState<Child[]>([]);
  const [isNewChild, setIsNewChild] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState(currentUser?.branchId || '');

  // New/Returning Child Form State
  const [parentForm, setParentForm] = useState({
    parentName: '',
    parentPhone: ''
  });
  const [newChildren, setNewChildren] = useState<{ name: string; age: string; notes: string }[]>([
    { name: '', age: '', notes: '' }
  ]);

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
    notes: '',
    discountPercent: '0'
  });

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^\d*$/.test(val) && val.length <= 11) {
      setParentForm({ ...parentForm, parentPhone: val });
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
    setSelectedChildren(prev => {
      if (prev.find(c => c.id === child.id)) return prev;
      return [...prev, child];
    });
    setSearchTerm('');
  };

  const handleStartSession = () => {
    let childrenToUse = [...selectedChildren];
    
    if (isNewChild) {
      if (!parentForm.parentName.trim() || !parentForm.parentPhone.trim()) {
        toast.error('يرجى ملء بيانات ولي الأمر');
        return;
      }
      if (parentForm.parentPhone.length < 11) {
        toast.error('رقم الهاتف ناقص، يجب أن يكون 11 رقم');
        return;
      }
      
      const validChildren = newChildren.filter(c => c.name.trim() && c.age.trim());
      if (validChildren.length === 0) {
        toast.error('يرجى إضافة طفل واحد على الأقل ببيانات صحيحة');
        return;
      }

      validChildren.forEach(c => {
        const newChild = addChild({
          name: c.name,
          age: parseInt(c.age),
          parentName: parentForm.parentName,
          parentPhone: parentForm.parentPhone,
          notes: c.notes
        });
        childrenToUse.push(newChild);
      });
      toast.success(`تم تسجيل ${validChildren.length} أطفال جدد بنجاح`);
    }

    if (childrenToUse.length === 0 || !currentUser) {
      toast.error('حدث خطأ في تحديد الأطفال أو المستخدم');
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
      childIds: childrenToUse.map(c => c.id),
      parentPhone: childrenToUse[0]?.parentPhone,
      branchId: selectedBranchId,
      sessionType: sessionData.sessionType,
      pricePerHour: parseInt(sessionData.pricePerHour),
      fixedPrice: sessionData.sessionType === 'open' ? parseInt(sessionData.fixedPrice) : null,
      notes: sessionData.notes,
      createdBy: currentUser.id,
      checkIn: new Date().toISOString(),
      shiftId: activeShift ? activeShift.id : null,
      discountPercent: parseInt(sessionData.discountPercent) || 0
    });

    toast.success('تم بدء الجلسة بنجاح');
    navigate('/active-sessions');
  };

  const resetForm = () => {
    setSelectedChildren([]);
    setIsNewChild(false);
    setParentForm({ parentName: '', parentPhone: '' });
    setNewChildren([{ name: '', age: '', notes: '' }]);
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
      {!isNewChild && (
        <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold font-display text-[var(--text-primary)] mb-2">تسجيل دخول طفل</h2>
            <p className="text-[var(--text-secondary)] font-medium">خطوة 1: ابحث عن الطفل أو سجل طفل جديد</p>
          </div>

          {selectedChildren.length > 0 && (
            <div className="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
              <p className="text-sm font-bold text-indigo-900 mb-2">الأطفال المضافون للجلسة:</p>
              <div className="flex flex-wrap gap-2">
                {selectedChildren.map(c => (
                  <Badge key={c.id} variant="indigo" className="flex items-center gap-1">
                    {c.name}
                    <button 
                      onClick={() => setSelectedChildren(prev => prev.filter(child => child.id !== c.id))}
                      className="text-rose-500 hover:text-rose-700 font-bold ml-1"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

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
                  const visits = data.sessions.filter(s => s.childIds ? s.childIds.includes(child.id) : s.childId === child.id).length;
                  const childSessions = data.sessions.filter(s => s.childIds ? s.childIds.includes(child.id) : s.childId === child.id);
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
      {selectedChildren.length === 1 && !isNewChild && (
        <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter border-r-4 border-indigo-500">
           <div className="flex items-start justify-between mb-8">
             <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-600 text-white flex items-center justify-center rounded-3xl text-3xl font-bold shadow-lg">
                  {selectedChildren[0].name.charAt(0)}
                </div>
                <div>
                   <h2 className="text-2xl font-bold font-display text-[var(--text-primary)]">{selectedChildren[0].name}</h2>
                   <div className="flex gap-4 mt-2">
                      <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] font-bold">
                        <span className="text-indigo-400"><FaUser /></span> {selectedChildren[0].parentName}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] font-bold">
                        <span className="text-indigo-400"><FaPhone /></span> {selectedChildren[0].parentPhone}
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
                    .filter(s => s.childIds ? s.childIds.includes(selectedChildren[0].id) : s.childId === selectedChildren[0].id)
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
                {data.sessions.filter(s => s.childIds ? s.childIds.includes(selectedChildren[0].id) : s.childId === selectedChildren[0].id).length === 0 && (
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
            <h2 className="text-2xl font-bold font-display text-[var(--text-primary)]">بيانات ولي الأمر والأطفال</h2>
            <Button variant="ghost" className="text-rose-500" onClick={resetForm}>إلغاء</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Input 
              label="اسم ولي الأمر *" 
              icon={<FaUser />} 
              placeholder="الاسم كامل..."
              value={parentForm.parentName}
              onChange={(e) => setParentForm({ ...parentForm, parentName: e.target.value })}
            />
            <Input 
              label="رقم الهاتف *" 
              icon={<FaPhone />} 
              placeholder="01xxxxxxxxx"
              value={parentForm.parentPhone}
              onChange={handlePhoneChange}
              maxLength={11}
            />
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--text-primary)]">الأطفال</h3>
              <Button 
                size="sm" 
                variant="secondary" 
                onClick={() => setNewChildren([...newChildren, { name: '', age: '', notes: '' }])}
                className="gap-2"
              >
                <FaPlus /> إضافة طفل آخر
              </Button>
            </div>

            {newChildren.map((child, index) => (
              <div key={index} className="p-6 bg-gray-50 rounded-2xl relative space-y-4">
                {newChildren.length > 1 && (
                  <button 
                    onClick={() => setNewChildren(newChildren.filter((_, i) => i !== index))}
                    className="absolute top-4 left-4 text-rose-500 hover:text-rose-700 transition-colors"
                    title="حذف هذا الطفل"
                  >
                    <FaTimes />
                  </button>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input 
                    label={`اسم الطفل ${index + 1} *`} 
                    icon={<FaChild />} 
                    placeholder="الاسم الثلاثي..."
                    value={child.name}
                    onChange={(e) => {
                      const updated = [...newChildren];
                      updated[index].name = e.target.value;
                      setNewChildren(updated);
                    }}
                  />
                  <Input 
                    label="العمر *" 
                    type="number"
                    placeholder="1 - 15"
                    value={child.age}
                    onChange={(e) => {
                      const updated = [...newChildren];
                      updated[index].age = e.target.value;
                      setNewChildren(updated);
                    }}
                  />
                  <div className="md:col-span-2">
                    <label className="text-sm font-semibold text-[var(--text-primary)] block mb-1.5 mr-1 text-right">ملاحظات طبية أو إضافية</label>
                    <textarea 
                      className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[var(--radius-input)] p-4 text-right min-h-[80px] outline-none focus:border-[var(--accent-primary)] transition-all"
                      placeholder="حساسية، تعليمات خاصة..."
                      value={child.notes}
                      onChange={(e) => {
                        const updated = [...newChildren];
                        updated[index].notes = e.target.value;
                        setNewChildren(updated);
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Session Configuration */}
      {(selectedChildren.length > 0 || isNewChild) && (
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
              label="نسبة الخصم (%)" 
              type="number"
              value={sessionData.discountPercent}
              onChange={(e) => setSessionData({ ...sessionData, discountPercent: e.target.value })}
              placeholder="0"
            />
            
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
