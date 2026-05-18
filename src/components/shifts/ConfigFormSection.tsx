import React from 'react';
import { motion } from 'framer-motion';
import { FaCog, FaUser } from 'react-icons/fa';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface ConfigFormSectionProps {
  configForm: {
    name: string;
    branchId: string;
    startTime: string;
    endTime: string;
    userIds: string[];
  };
  setConfigForm: (val: any) => void;
  filteredBranches: any[];
  branchEmployees: any[];
  handleConfigSubmit: (e: React.FormEvent) => void;
  setIsConfigModalOpen: (val: boolean) => void;
  setEditingConfigId: (val: string | null) => void;
}

export const ConfigFormSection: React.FC<ConfigFormSectionProps> = ({
  configForm,
  setConfigForm,
  filteredBranches,
  branchEmployees,
  handleConfigSubmit,
  setIsConfigModalOpen,
  setEditingConfigId
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="bg-indigo-50/5 border-t border-slate-100"
    >
      <div className="p-8">
        <div className="mb-6 flex items-center gap-4 text-right" dir="rtl">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
            <FaCog size={20} />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-800 font-display">
              تهيئة شيفت جديد
            </h2>
            <p className="text-xs text-slate-400 font-bold">حدد اسم شيفت ومواعيده والموظفين العاملين به بالأسفل</p>
          </div>
        </div>

        <form onSubmit={handleConfigSubmit} className="space-y-6 text-right" dir="rtl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <Input 
                label="اسم شيفت *" 
                required 
                placeholder="مثال: شيفت الصباح..."
                value={configForm.name}
                onChange={(e) => setConfigForm({ ...configForm, name: e.target.value })}
                className="bg-white"
              />

              <div className="flex flex-col gap-2">
                <label className="text-sm font-black text-slate-700 mr-1">توجيه شيفت لفرع معين *</label>
                <div className="grid grid-cols-2 gap-2">
                  {filteredBranches.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setConfigForm({ ...configForm, branchId: b.id, userIds: [] })}
                      className={`p-3 rounded-xl text-xs font-black transition-all border-2 text-center cursor-pointer ${
                        configForm.branchId === b.id 
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                          : 'bg-white border-slate-100 text-slate-400 hover:border-indigo-200 hover:text-indigo-600'
                      }`}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Assigned Employees */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-black text-slate-700 mr-1">الموظفون المعينون شيفت (اختياري)</label>
                {branchEmployees.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {branchEmployees.map(emp => {
                      const isSelected = configForm.userIds.includes(emp.id);
                      return (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => {
                            setConfigForm(prev => {
                              const userIds = prev.userIds.includes(emp.id)
                                ? prev.userIds.filter(id => id !== emp.id)
                                : [...prev.userIds, emp.id];
                              return { ...prev, userIds };
                            });
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 ${
                            isSelected 
                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm' 
                              : 'bg-white border-slate-200 text-slate-500 hover:border-emerald-300'
                          }`}
                        >
                          <FaUser size={10} />
                          <span>{emp.name}</span>
                          {isSelected && <span className="text-[10px]">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">لا يوجد موظفو استقبال مسجلين في هذا الفرع حالياً.</p>
                )}
                <p className="text-[10px] text-slate-400">إذا لم يتم تحديد أي موظف، سيكون شيفت متاح لجميع موظفي الفرع المختار.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="توقيت البدء المعتاد" 
                  type="time" 
                  value={configForm.startTime}
                  onChange={(e) => setConfigForm({ ...configForm, startTime: e.target.value })}
                  className="bg-white"
                />
                <Input 
                  label="توقيت الانتهاء المعتاد" 
                  type="time" 
                  value={configForm.endTime}
                  onChange={(e) => setConfigForm({ ...configForm, endTime: e.target.value })}
                  className="bg-white"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-100">
            <Button type="submit" className="px-10">
              إضافة شيفت
            </Button>
            <Button 
              variant="ghost" 
              type="button"
              onClick={() => {
                setIsConfigModalOpen(false);
                setEditingConfigId(null);
              }} 
              className="text-slate-400"
            >
              إلغاء
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};
