import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { FaUser, FaLock, FaBuilding, FaMapMarkerAlt, FaCheckCircle, FaInfoCircle, FaPhone, FaTrashAlt, FaExclamationTriangle } from 'react-icons/fa';
import toast from 'react-hot-toast';

const SettingsPage: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { resetAllData } = useAppContext();
  
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  
  const [passwordForm, setPasswordForm] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const [businessForm, setBusinessForm] = useState({
    name: 'Kids Area',
    address: 'القاهرة، مصر',
    phone: '01000000000'
  });

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^\d*$/.test(val) && val.length <= 11) {
      setBusinessForm({ ...businessForm, phone: val });
    }
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.current || !passwordForm.new) {
       toast.error('يرجى ملء جميع حقول كلمة المرور');
       return;
    }
    if (passwordForm.new !== passwordForm.confirm) {
      toast.error('كلمات المرور الجديدة غير متطابقة');
      return;
    }
    toast.success('تم تغيير كلمة المرور بنجاح');
    setPasswordForm({ current: '', new: '', confirm: '' });
  };

  const handleBusinessSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (businessForm.phone.length < 11) {
      toast.error('رقم الهاتف يجب أن يكون 11 رقم');
      return;
    }
    toast.success('تم حفظ بيانات المنشأة');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Profile Info */}
      <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] page-enter">
        <h2 className="text-xl font-bold font-display text-[var(--text-primary)] mb-8 flex items-center gap-3">
          <span className="text-indigo-500"><FaUser /></span> معلومات الحساب
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-[var(--accent-primary)] text-3xl font-bold border border-indigo-100">
                {currentUser?.name.charAt(0)}
              </div>
              <div>
                <p className="text-2xl font-bold text-[var(--text-primary)] font-display">{currentUser?.name}</p>
                <p className="text-[var(--text-muted)] font-medium">{currentUser?.email}</p>
              </div>
           </div>
           <div className="flex items-center justify-center md:justify-end">
              <Button variant="ghost" className="text-rose-500 font-bold" onClick={logout}>تسجيل الخروج</Button>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Password Reset */}
        <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] card-enter">
          <h2 className="text-xl font-bold font-display text-[var(--text-primary)] mb-8 flex items-center gap-3">
            <span className="text-rose-500"><FaLock /></span> تغيير كلمة المرور
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-6">
             <Input 
              label="كلمة المرور الحالية" 
              type="password" 
              placeholder="••••••••"
              value={passwordForm.current}
              onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
            />
             <Input 
              label="كلمة المرور الجديدة" 
              type="password" 
              placeholder="••••••••"
              value={passwordForm.new}
              onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })}
            />
             <Input 
              label="تأكيد كلمة المرور الجديدة" 
              type="password" 
              placeholder="••••••••"
              value={passwordForm.confirm}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
            />
            <Button type="submit" fullWidth>تحديث كلمة المرور</Button>
          </form>
        </div>

        {/* Business Settings */}
        <div className="bg-white p-8 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] card-enter">
          <h2 className="text-xl font-bold font-display text-[var(--text-primary)] mb-8 flex items-center gap-3">
            <span className="text-emerald-500"><FaBuilding /></span> إعدادات المنشأة
          </h2>
          <form onSubmit={handleBusinessSave} className="space-y-6">
             <Input 
              label="اسم المنشأة" 
              value={businessForm.name}
              onChange={(e) => setBusinessForm({ ...businessForm, name: e.target.value })}
              icon={<FaBuilding />}
            />
             <Input 
              label="العنوان الرئيسي" 
              value={businessForm.address}
              onChange={(e) => setBusinessForm({ ...businessForm, address: e.target.value })}
              icon={<FaMapMarkerAlt />}
            />
             <Input 
              label="رقم الهاتف للتواصل" 
              value={businessForm.phone}
              onChange={handlePhoneChange}
              icon={<FaPhone />}
              maxLength={11}
            />
            <Button type="submit" variant="secondary" fullWidth>حفظ بيانات المنشأة</Button>
          </form>
        </div>
      </div>

      {/* Danger Zone */}
      {currentUser?.role === 'super_admin' && (
        <div className="bg-rose-50 border-2 border-rose-100 p-8 rounded-[var(--radius-card)] card-enter">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center text-xl shrink-0">
                <FaExclamationTriangle />
              </div>
              <div>
                <h3 className="text-lg font-black text-rose-900 font-display">منطقة الخطر - حذف البيانات</h3>
                <p className="text-sm text-rose-700 font-bold">هذا الإجراء سيقوم بحذف كافة الجلسات، الأطفال، والكشوفات المالية بشكل نهائي. لا يمكن التراجع.</p>
              </div>
            </div>
            
            <div className="w-full md:w-auto">
              {!showConfirmReset ? (
                <Button 
                  variant="ghost" 
                  className="bg-white border-2 border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white font-black w-full"
                  onClick={() => setShowConfirmReset(true)}
                >
                  <span className="ml-2"><FaTrashAlt /></span> حذف كافة بيانات النظام
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button 
                    className="bg-rose-600 text-white font-black px-8"
                    onClick={() => {
                      resetAllData();
                      setShowConfirmReset(false);
                    }}
                  >
                    تأكيد الحذف النهائي
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="text-gray-500 font-black"
                    onClick={() => setShowConfirmReset(false)}
                  >
                    إلغاء
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* About App */}
      <div className="bg-indigo-600 rounded-[var(--radius-card)] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-8 card-enter">
         <div className="flex items-center gap-6 text-center md:text-right">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-3xl shrink-0">
               <FaInfoCircle />
            </div>
            <div>
               <h3 className="text-2xl font-bold font-display mb-1">Kids Area Management</h3>
               <p className="text-white/70 font-medium">الإصدار 1.0.0 — نسخة معاينة AI Studio</p>
            </div>
         </div>
         <div className="bg-white/10 px-6 py-2 rounded-full border border-white/20 font-bold text-sm">
            نظام مستقر ✓
         </div>
      </div>
    </div>
  );
};

export default SettingsPage;
