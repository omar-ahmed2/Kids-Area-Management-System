import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { FaPlus, FaCodeBranch, FaMapMarkerAlt, FaPhone, FaEdit, FaTrash, FaCheckCircle, FaTimesCircle, FaChevronUp } from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import toast from 'react-hot-toast';

const BranchesPage: React.FC = () => {
  const { data, addBranch, updateBranch, deleteBranch } = useAppContext();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddingOpen, setIsAddingOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<any>(null);

  const [form, setForm] = useState({
    name: '',
    location: '',
    phone: '',
    isActive: true
  });

  const validatePhone = (phone: string) => {
    if (!phone) return true;
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length !== phone.length) {
      toast.error('رقم الهاتف يجب أن يحتوي على أرقام فقط');
      return false;
    }
    if (phone.length < 11) {
      toast.error('رقم الهاتف ناقص، يجب أن يكون 11 رقم');
      return false;
    }
    return true;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^\d*$/.test(val) && val.length <= 11) {
      setForm({ ...form, phone: val });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim() || !form.location.trim()) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    if (form.phone && form.phone.length > 0 && form.phone.length < 11) {
      toast.error('رقم الهاتف ناقص، يجب أن يكون 11 رقم');
      return;
    }

    try {
      if (editingBranch) {
        updateBranch(editingBranch.id, form);
        toast.success('تم تحديث بيانات الفرع بنجاح');
        handleClose();
      } else {
        addBranch(form);
        toast.success('تم إضافة الفرع بنجاح');
        setIsAddingOpen(false);
        setForm({ name: '', location: '', phone: '', isActive: true });
      }
    } catch (err) {
      toast.error('حدث خطأ أثناء الحفظ');
    }
  };

  const handleEdit = (branch: any) => {
    setEditingBranch(branch);
    setForm({
      name: branch.name,
      location: branch.location,
      phone: branch.phone,
      isActive: branch.isActive
    });
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingBranch(null);
    setForm({ name: '', location: '', phone: '', isActive: true });
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
      {/* Integrated Page Header & Action Form */}
      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden border border-gray-100 page-enter">
        <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden group">
          <div className="relative z-10">
            <h1 className="text-2xl font-black font-display text-[var(--text-primary)] mb-2">إدارة الفروع</h1>
            <p className="text-[var(--text-secondary)] font-bold text-sm">إنشاء وإدارة فروع Kids Area والتحكم في إمكانية الوصول</p>
          </div>
          
          <div className="relative z-10">
            {!isAddingOpen ? (
              <Button onClick={() => setIsAddingOpen(true)} className="shrink-0 gap-2 font-black shadow-lg shadow-indigo-200">
                <FaPlus size={14} /> إضافة فرع جديد
              </Button>
            ) : (
              <Button variant="ghost" onClick={() => setIsAddingOpen(false)} className="shrink-0 gap-2 text-rose-500 font-black">
                <FaChevronUp size={14} /> إلغاء الإضافة
              </Button>
            )}
          </div>
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-50/50 rounded-full -mr-24 -mt-24 transition-all duration-700 group-hover:scale-125" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-50/30 rounded-full -ml-12 -mb-12 transition-all duration-700 group-hover:scale-150" />
        </div>

        <AnimatePresence>
          {isAddingOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="bg-gray-50/50 border-t border-gray-100"
            >
              <div className="p-8">
                <div className="mb-8 flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                    <FaCodeBranch size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-900 font-display italic">فرع جديد</h2>
                    <p className="text-xs text-gray-400 font-bold">ادخل بيانات الموقع الجديد لبدء العمل</p>
                  </div>
                </div>
                
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
                  <div className="space-y-6">
                    <Input 
                      label="اسم الفرع *" 
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      icon={<span className="text-indigo-400"><FaCodeBranch /></span>}
                      required
                      placeholder="مثال: فرع المطرية"
                      className="bg-white"
                    />
                    <Input 
                      label="الموقع / العنوان *" 
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      icon={<span className="text-indigo-400"><FaMapMarkerAlt /></span>}
                      required
                      placeholder="أدخل العنوان التفصيلي..."
                      className="bg-white"
                    />
                  </div>
                  <div className="space-y-6">
                    <Input 
                      label="رقم الهاتف" 
                      value={form.phone}
                      onChange={handlePhoneChange}
                      icon={<span className="text-indigo-400"><FaPhone /></span>}
                      placeholder="01xxxxxxxxx"
                      className="bg-white"
                      maxLength={11}
                    />
                    
                    <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-200 h-[58px] mt-7 cursor-pointer hover:border-indigo-200 transition-colors" onClick={() => setForm({ ...form, isActive: !form.isActive })}>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${form.isActive ? 'bg-emerald-500 shadow-md shadow-emerald-100' : 'bg-gray-200'}`}>
                         {form.isActive && <span className="text-white text-[10px]"><FaCheckCircle /></span>}
                      </div>
                      <span className="font-black text-gray-700 select-none text-sm">هذا الفرع نشط الآن</span>
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-6 flex flex-col sm:flex-row gap-4 border-t border-gray-100 mt-2">
                    <Button type="submit" className="px-12 h-12 shadow-lg shadow-indigo-200 font-black">حفظ وإضافة الفرع</Button>
                    <Button variant="outline" className="px-12 h-12 border-gray-200 text-gray-500 font-bold" onClick={() => setIsAddingOpen(false)}>تراجع</Button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {data.branches.map((branch, idx) => {
          const branchDailyRev = data.financeEntries
            .filter(e => e.branchId === branch.id && e.createdAt.startsWith(today) && e.type !== 'company_expense')
            .reduce((sum, e) => sum + e.amount, 0);
          const activeSess = data.sessions.filter(s => s.branchId === branch.id && s.status === 'active').length;
          const assignedAdmin = data.users.find(u => u.branchId === branch.id);

          return (
            <div key={branch.id} className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden card-enter group hover:shadow-[var(--shadow-hover)] transition-all cursor-pointer" onClick={() => navigate(`/branches/${branch.id}`)}>
              <div className={`h-2 bg-gradient-to-r ${idx % 3 === 0 ? 'from-indigo-500 to-blue-500' : idx % 3 === 1 ? 'from-purple-500 to-pink-500' : 'from-teal-500 to-emerald-500'}`} />
              <div className="p-6 space-y-6">
                <div className="flex justify-between items-start">
                   <div>
                     <h3 className="text-xl font-bold text-[var(--text-primary)] font-display mb-1">{branch.name}</h3>
                     <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-bold">
                       <span className="text-indigo-400"><FaMapMarkerAlt /></span> {branch.location}
                     </div>
                   </div>
                   <Badge variant={branch.isActive ? 'green' : 'rose'} dot>
                     {branch.isActive ? 'نشط' : 'متوقف'}
                   </Badge>
                </div>

                <div className="space-y-3 py-4 border-y border-[var(--border-light)]">
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-[var(--text-muted)] font-bold">الجلسات النشطة:</span>
                      <span className="font-extrabold text-indigo-600">{activeSess}</span>
                   </div>
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-[var(--text-muted)] font-bold">إيراد اليوم:</span>
                      <span className="font-extrabold text-emerald-600">{formatCurrency(branchDailyRev)}</span>
                   </div>
                   <div className="flex justify-between items-center text-sm">
                      <span className="text-[var(--text-muted)] font-bold">المدير المعين:</span>
                      <span className="font-bold text-[var(--text-primary)]">{assignedAdmin?.name || 'لم يعين'}</span>
                   </div>
                </div>

                <div className="flex gap-3 mt-auto">
                   <Button variant="secondary" fullWidth size="sm" className="gap-2" onClick={(e) => { e.stopPropagation(); handleEdit(branch); }}>
                     <FaEdit /> تعديل
                   </Button>
                   <Button 
                     variant="outline" 
                     className="text-rose-500 hover:text-rose-600 px-4" 
                     onClick={(e) => { e.stopPropagation(); deleteBranch(branch.id); }}
                   >
                     <FaTrash />
                   </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleClose}
        title={editingBranch ? 'تعديل بيانات الفرع' : 'إضافة فرع جديد'}
        footer={
          <div className="flex gap-4">
             <Button type="submit" form="branch-form" fullWidth>{editingBranch ? 'حفظ التعديلات' : 'إضافة الفرع الآن'}</Button>
             <Button variant="ghost" onClick={handleClose}>إلغاء</Button>
          </div>
        }
      >
        <form id="branch-form" onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="اسم الفرع *" 
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            icon={<FaCodeBranch />}
            required
            placeholder="مثال: فرع المطرية"
          />
          <Input 
            label="الموقع / العنوان *" 
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            icon={<FaMapMarkerAlt />}
            required
            placeholder="أدخل العنوان التفصيلي..."
          />
          <Input 
            label="رقم الهاتف" 
            value={form.phone}
            onChange={handlePhoneChange}
            icon={<FaPhone />}
            placeholder="01xxxxxxxxx"
            maxLength={11}
          />
          
          <div className="flex items-center gap-3 bg-[var(--bg-tertiary)] p-4 rounded-xl border border-indigo-100/50">
             <input 
               type="checkbox" 
               id="isActive"
               checked={form.isActive}
               onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
               className="w-5 h-5 accent-[var(--accent-primary)] rounded cursor-pointer"
             />
             <label htmlFor="isActive" className="font-bold text-[var(--text-primary)] cursor-pointer select-none">هذا الفرع نشط ومتاح للعمل حالياً</label>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BranchesPage;
