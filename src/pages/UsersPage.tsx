import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { FaPlus, FaUsers, FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaEdit, FaTrash, FaCheckCircle, FaTimesCircle, FaBuilding, FaShieldAlt, FaChevronUp } from 'react-icons/fa';
import { UserRole } from '../types/user.types';
import toast from 'react-hot-toast';

const UsersPage: React.FC = () => {
  const { data, addUser, updateUser } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddingOpen, setIsAddingOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'branch_admin' as UserRole,
    branchId: '',
    isActive: true
  });

  const roleOptions = [
    { value: 'employee', label: 'موظف ', icon: <FaUser /> },
    { value: 'branch_admin', label: 'مدير فرع', icon: <FaUser /> },
    { value: 'super_admin', label: 'سوبر أدمن', icon: <FaShieldAlt /> }
  ];

  const branchOptions = data.branches.map(b => ({
    value: b.id,
    label: b.name,
    icon: <FaBuilding />
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.name.trim() || !form.email.trim() || (!editingUser && !form.password.trim())) {
      toast.error('يرجى ملء كافة الحقول المطلوبة');
      return;
    }

    try {
      if (editingUser) {
        updateUser(editingUser.id, form);
        toast.success('تم تحديث بيانات المستخدم بنجاح');
        handleClose();
      } else {
        addUser(form);
        toast.success('تم إضافة المستخدم الجديد بنجاح');
        setIsAddingOpen(false);
        setForm({ name: '', email: '', password: '', role: 'branch_admin', branchId: '', isActive: true });
      }
    } catch (err) {
      toast.error('حدث خطأ أثناء الحفظ');
    }
  };

  const handleEdit = (user: any) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: user.password,
      role: user.role,
      branchId: user.branchId || '',
      isActive: user.isActive
    });
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setForm({ name: '', email: '', password: '', role: 'branch_admin', branchId: '', isActive: true });
  };

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
      {/* Integrated Page Header & Action Form */}
      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden border border-gray-100 page-enter">
        <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden group">
          <div className="relative z-10">
            <h1 className="text-2xl font-black font-display text-[var(--text-primary)] mb-2">إدارة المستخدمين</h1>
            <p className="text-[var(--text-secondary)] font-bold text-sm">إضافة وإدارة حسابات مديري الفروع والأدوار المختلفة</p>
          </div>
          
          <div className="relative z-10">
            {!isAddingOpen ? (
              <Button onClick={() => setIsAddingOpen(true)} className="shrink-0 gap-2 font-black shadow-lg shadow-indigo-200">
                <FaPlus size={14} /> إضافة مستخدم جديد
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
                    <FaUsers size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-900 font-display italic">مستخدم جديد</h2>
                    <p className="text-xs text-gray-400 font-bold">قم بإنشاء حساب جديد وتحديد الصلاحيات</p>
                  </div>
                </div>
                
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
                  <div className="space-y-6">
                    <Input 
                      label="الاسم بالكامل *" 
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      icon={<span className="text-indigo-400"><FaUser /></span>}
                      required
                      placeholder="أدخل اسم المستخدم..."
                      className="bg-white"
                    />
                    <Input 
                      label="البريد الإلكتروني *" 
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      icon={<span className="text-indigo-400"><FaEnvelope /></span>}
                      required
                      placeholder="example@gmail.com"
                      className="bg-white"
                    />
                  </div>
                  <div className="space-y-6">
                    <div className="relative">
                      <Input 
                        label="كلمة المرور *" 
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        icon={<span className="text-indigo-400"><FaLock /></span>}
                        required
                        placeholder="••••••••"
                        className="bg-white"
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute left-4 top-[42px] text-gray-400 hover:text-indigo-600 transition-colors"
                      >
                        {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Select 
                        label="الدور الوظيفي *"
                        options={roleOptions}
                        value={form.role}
                        onChange={(val) => setForm({ ...form, role: val as UserRole })}
                        className="bg-white"
                      />
                      <Select 
                        label="الفرع المعين *"
                        options={branchOptions}
                        value={form.branchId || ''}
                        onChange={(val) => setForm({ ...form, branchId: val })}
                        placeholder="بجميع الفروع"
                        className="bg-white"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-4">
                    <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-200 h-[58px] cursor-pointer hover:border-indigo-200 transition-colors" onClick={() => setForm({ ...form, isActive: !form.isActive })}>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${form.isActive ? 'bg-emerald-500 shadow-md shadow-emerald-100' : 'bg-gray-200'}`}>
                         {form.isActive && <span className="text-white text-[10px]"><FaCheckCircle /></span>}
                      </div>
                      <span className="font-black text-gray-700 select-none text-sm">هذا الحساب نشط الآن</span>
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-6 flex flex-col sm:flex-row gap-4 border-t border-gray-100 mt-2">
                    <Button type="submit" className="px-12 h-12 shadow-lg shadow-indigo-200 font-black">إضافة المستخدم الآن</Button>
                    <Button variant="outline" className="px-12 h-12 border-gray-200 text-gray-500 font-bold" onClick={() => setIsAddingOpen(false)}>تراجع</Button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] border border-gray-100 overflow-hidden card-enter">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">المستخدم</th>
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">البريد الإلكتروني</th>
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">الدور</th>
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">الفرع المعين</th>
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">الحالة</th>
                <th className="px-6 py-5 text-xs font-black text-gray-400 uppercase tracking-widest text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-light)]">
              {data.users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[var(--accent-primary)] flex items-center justify-center font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-bold text-[var(--text-primary)]">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-[var(--text-secondary)]">{user.email}</td>
                  <td className="px-6 py-4 text-xs">
                    <Badge variant={user.role === 'super_admin' ? 'indigo' : user.role === 'branch_admin' ? 'purple' : 'teal'}>
                      {user.role === 'super_admin' ? 'سوبر أدمن' : user.role === 'branch_admin' ? 'مدير فرع' : 'موظف استقبال'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-[var(--text-secondary)]">
                    {user.branchId ? data.branches.find(b => b.id === user.branchId)?.name : 'بجميع الفروع'}
                  </td>
                  <td className="px-6 py-4 text-xs">
                    <Badge variant={user.isActive ? 'green' : 'rose'} dot>
                      {user.isActive ? 'نشط' : 'معطل'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" className="text-indigo-500 hover:bg-indigo-50" onClick={() => handleEdit(user)}>
                        <FaEdit size={14} />
                      </Button>
                      {user.role !== 'super_admin' && (
                        <Button variant="ghost" size="icon" className="text-rose-500 hover:bg-rose-50">
                          <FaTrash size={14} />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleClose}
        title={editingUser ? 'تعديل بيانات المستخدم' : 'إضافة مستخدم جديد'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label="الاسم بالكامل *" 
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            icon={<FaUser />}
            required
            placeholder="أدخل اسم المستخدم..."
          />
          <Input 
            label="البريد الإلكتروني *" 
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            icon={<FaEnvelope />}
            required
            placeholder="example@gmail.com"
          />
          <div className="relative">
             <Input 
              label="كلمة المرور *" 
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              icon={<FaLock />}
              required
              placeholder="••••••••"
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-4 top-[42px] text-[var(--text-muted)]"
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select 
              label="الدور الوظيفي *"
              options={roleOptions}
              value={form.role}
              onChange={(val) => setForm({ ...form, role: val as UserRole })}
            />
            <Select 
              label="الفرع المعين *"
              options={branchOptions}
              value={form.branchId || ''}
              onChange={(val) => setForm({ ...form, branchId: val })}
              placeholder="اختر الفرع..."
            />
          </div>

          <div className="flex items-center gap-3 bg-[var(--bg-tertiary)] p-4 rounded-xl">
             <input 
               type="checkbox" 
               id="userActive"
               checked={form.isActive}
               onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
               className="w-5 h-5 accent-[var(--accent-primary)]"
             />
             <label htmlFor="userActive" className="font-bold text-[var(--text-primary)] cursor-pointer">هذا الحساب نشط ويمكنه الدخول للنظام</label>
          </div>

          <div className="pt-4 flex gap-4">
             <Button type="submit" fullWidth>{editingUser ? 'حفظ التعديلات' : 'إضافة المستخدم الآن'}</Button>
             <Button variant="ghost" onClick={handleClose}>إلغاء</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UsersPage;
