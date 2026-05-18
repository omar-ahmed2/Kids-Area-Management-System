import React from 'react';
import { motion } from 'framer-motion';
import { FaEdit, FaTrash, FaBuilding, FaClock, FaUser } from 'react-icons/fa';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface ConfigsGridProps {
  filteredConfigs: any[];
  data: any;
  isSuperAdmin: boolean;
  editingConfigId: string | null;
  setEditingConfigId: (val: string | null) => void;
  handleEditConfig: (config: any) => void;
  deleteShiftConfig: (id: string) => void;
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
}

export const ConfigsGrid: React.FC<ConfigsGridProps> = ({
  filteredConfigs,
  data,
  isSuperAdmin,
  editingConfigId,
  setEditingConfigId,
  handleEditConfig,
  deleteShiftConfig,
  configForm,
  setConfigForm,
  filteredBranches,
  branchEmployees,
  handleConfigSubmit
}) => {
  return (
    <motion.div 
      key="configs"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      dir="rtl"
    >
      {filteredConfigs.map((config) => {
        const bname = data.branches.find((b: any) => b.id === config.branchId)?.name || 'فرع مجهول';
        const isEditing = editingConfigId === config.id;

        return (
          <div 
            key={config.id} 
            className={`bg-white rounded-3xl p-6 shadow-md border ${isEditing ? 'border-indigo-400 ring-4 ring-indigo-50 md:col-span-2 lg:col-span-3' : 'border-slate-100'} flex flex-col justify-between transition-all group relative overflow-hidden text-right`}
          >
            {!isEditing ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Badge variant="indigo">تهيئة ثابتة</Badge>
                  <div className="flex gap-1">
                    {isSuperAdmin && (
                      <>
                        <button 
                          onClick={() => handleEditConfig(config)}
                          className="text-indigo-500 hover:bg-indigo-50 p-2 rounded-xl transition-colors cursor-pointer"
                          title="تعديل شيفت"
                        >
                          <FaEdit size={12} />
                        </button>
                        <button 
                          onClick={() => deleteShiftConfig(config.id)}
                          className="text-rose-500 hover:bg-rose-50 p-2 rounded-xl transition-colors cursor-pointer"
                          title="حذف شيفت"
                        >
                          <FaTrash size={12} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-black text-lg text-slate-800 font-display mb-1">{config.name}</h4>
                  <p className="text-xs text-slate-400 font-bold flex items-center gap-1 mb-2">
                    <FaBuilding size={10} />
                    <span>فرع العمل: {bname}</span>
                  </p>

                  {/* Assigned Employees */}
                  <div className="space-y-1 mt-1">
                    <span className="text-[10px] text-slate-400 font-bold block">الموظفون المعينون للشيفت:</span>
                    <div className="flex flex-wrap gap-1">
                      {config.userIds && config.userIds.length > 0 ? (
                        config.userIds.map((id: string) => {
                          const empName = data.users.find((u: any) => u.id === id)?.name || 'موظف غير معروف';
                          return (
                            <Badge key={id} variant="emerald" className="text-[9px] py-0.5 px-2">
                              {empName}
                            </Badge>
                          );
                        })
                      ) : (
                        <Badge variant="gray" className="text-[9px] py-0.5 px-2">
                          جميع موظفي الفرع
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 flex justify-between text-xs font-black text-slate-700">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block mb-0.5">ساعة البدء المفترضة</span>
                    <span className="flex items-center gap-1" dir="ltr">
                      <span className="text-indigo-500"><FaClock size={10} /></span>
                      {config.startTime}
                    </span>
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-slate-400 block mb-0.5">ساعة النهاية المفترضة</span>
                    <span className="flex items-center gap-1" dir="ltr">
                      <span className="text-indigo-500"><FaClock size={10} /></span>
                      {config.endTime}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                     <FaEdit size={16} />
                  </div>
                  <div>
                    <h4 className="font-black text-lg text-slate-800">تعديل شيفت: {config.name}</h4>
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
                      />

                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-black text-slate-700 mr-1">توجيه شيفت لفرع معين *</label>
                        <div className="grid grid-cols-2 gap-2">
                          {filteredBranches.map((b: any) => (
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
                      <div className="flex flex-col gap-2">
                        <label className="text-sm font-black text-slate-700 mr-1">الموظفون المعينون شيفت (اختياري)</label>
                        {branchEmployees.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {branchEmployees.map((emp: any) => {
                              const isSelected = configForm.userIds.includes(emp.id);
                              return (
                                <button
                                  key={emp.id}
                                  type="button"
                                  onClick={() => {
                                    setConfigForm(prev => {
                                      const userIds = prev.userIds.includes(emp.id)
                                        ? prev.userIds.filter((id: string) => id !== emp.id)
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
                        <p className="text-[10px] text-slate-400">إذا لم يتم تحديد أي موظف، ستكون شيفت متاحة لجميع موظفي الفرع المختار.</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <Input 
                          label="توقيت البدء المعتاد" 
                          type="time" 
                          value={configForm.startTime}
                          onChange={(e) => setConfigForm({ ...configForm, startTime: e.target.value })}
                        />
                        <Input 
                          label="توقيت الانتهاء المعتاد" 
                          type="time" 
                          value={configForm.endTime}
                          onChange={(e) => setConfigForm({ ...configForm, endTime: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4 border-t border-slate-100">
                    <Button type="submit" className="px-10">
                      حفظ التعديلات
                    </Button>
                    <Button 
                      variant="ghost" 
                      type="button"
                      onClick={() => setEditingConfigId(null)} 
                      className="text-slate-400"
                    >
                      إلغاء
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}
          </div>
        );
      })}

      {filteredConfigs.length === 0 && (
        <div className="col-span-full bg-white py-20 text-center rounded-(--radius-card) border border-dashed border-slate-200">
          <p className="text-slate-400 font-bold italic text-sm">لا توجد تهيئات شيفت مسجلة لهذا الفرع.</p>
          <p className="text-xs text-slate-400 mt-1">يرجى من السوبر أدمن إضافة شيفت جديدة للمتابعة.</p>
        </div>
      )}
    </motion.div>
  );
};
