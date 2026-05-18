import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { FaPlus, FaChevronUp, FaHistory, FaCog } from 'react-icons/fa';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';
import { ConfigFormSection } from '../components/shifts/ConfigFormSection';
import { ShiftsTable } from '../components/shifts/ShiftsTable';
import { ConfigsGrid } from '../components/shifts/ConfigsGrid';

export const ShiftsPage: React.FC = () => {
  const { data, addShiftConfig, deleteShiftConfig, updateShiftConfig } = useAppContext();
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'history' | 'configs'>('history');
  
  // Modals state
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [selectedShiftId, setSelectedShiftId] = useState<string | null>(null);
  const [editingConfigId, setEditingConfigId] = useState<string | null>(null);

  // Predefined shift config form state
  const [configForm, setConfigForm] = useState({
    name: '',
    branchId: currentUser?.branchId || (data.branches[0]?.id || ''),
    startTime: '09:00',
    endTime: '17:00',
    userIds: [] as string[]
  });

  const branchEmployees = useMemo(() => {
    return data.users.filter(
      u => u.role === 'employee' && u.branchId === configForm.branchId
    );
  }, [data.users, configForm.branchId]);

  const handleEditConfig = (config: any) => {
    setIsConfigModalOpen(false);
    setEditingConfigId(config.id);
    setConfigForm({
      name: config.name,
      branchId: config.branchId,
      startTime: config.startTime,
      endTime: config.endTime,
      userIds: config.userIds || []
    });
  };

  const handleOpenAddConfig = () => {
    setEditingConfigId(null);
    setConfigForm({
      name: '',
      branchId: currentUser?.branchId || (data.branches[0]?.id || ''),
      startTime: '09:00',
      endTime: '17:00',
      userIds: []
    });
    setIsConfigModalOpen(true);
  };

  const isSuperAdmin = currentUser?.role === 'super_admin';

  // Filter branches and configurations based on role
  const filteredBranches = useMemo(() => {
    if (isSuperAdmin) return data.branches;
    return data.branches.filter(b => b.id === currentUser?.branchId);
  }, [data.branches, currentUser, isSuperAdmin]);

  const filteredConfigs = useMemo(() => {
    if (isSuperAdmin) return data.shiftConfigs;
    return data.shiftConfigs.filter(c => c.branchId === currentUser?.branchId);
  }, [data.shiftConfigs, currentUser, isSuperAdmin]);

  const filteredShifts = useMemo(() => {
    let list = [...(data.shifts || [])].sort(
      (a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime()
    );
    if (!isSuperAdmin) {
      list = list.filter(s => s.branchId === currentUser?.branchId);
    }
    return list;
  }, [data.shifts, currentUser, isSuperAdmin]);

  const handleConfigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!configForm.name.trim() || !configForm.branchId) {
      toast.error('الرجاء إدخال اسم شيفت والفرع');
      return;
    }

    if (editingConfigId) {
      updateShiftConfig(editingConfigId, {
        name: configForm.name,
        branchId: configForm.branchId,
        startTime: configForm.startTime,
        endTime: configForm.endTime,
        userIds: configForm.userIds
      });
      toast.success('تم تحديث تهيئة شيفت بنجاح');
    } else {
      addShiftConfig({
        name: configForm.name,
        branchId: configForm.branchId,
        startTime: configForm.startTime,
        endTime: configForm.endTime,
        userIds: configForm.userIds,
        isActive: true
      });
    }

    setConfigForm({
      name: '',
      branchId: currentUser?.branchId || (data.branches[0]?.id || ''),
      startTime: '09:00',
      endTime: '17:00',
      userIds: []
    });
    setEditingConfigId(null);
    setIsConfigModalOpen(false);
  };

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
      {/* Integrated Page Header & Action Form */}
      <div className="bg-white rounded-(--radius-card) shadow-(--shadow-card) overflow-hidden border border-slate-100 page-enter">
        <div className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden group">
          <div className="relative z-10 text-right" dir="rtl">
            <h1 className="text-2xl font-black font-display text-slate-800 mb-2">مراقبة وإدارة الشيفتات (Shifts)</h1>
            <p className="text-slate-400 font-bold text-sm">
              {isSuperAdmin 
                ? 'متابعة فتح وإغلاق الصناديق اشيفتات بكافة الفروع، تقارير العجز والزيادة والعمليات اليومية.'
                : 'متابعة شيفت فرعك الحالي والاطلاع على التقارير المالية اليومية.'}
            </p>
          </div>
          
          {isSuperAdmin && (
            <div className="relative z-10">
              {!isConfigModalOpen ? (
                <Button 
                  onClick={handleOpenAddConfig} 
                  className="shrink-0 gap-2 font-black shadow-lg shadow-indigo-100"
                >
                  <FaPlus size={12} /> تهيئة شيفت جديدة
                </Button>
              ) : (
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setIsConfigModalOpen(false);
                    setEditingConfigId(null);
                  }} 
                  className="shrink-0 gap-2 text-rose-500 font-black cursor-pointer"
                >
                  <FaChevronUp size={12} /> إلغاء العملية
                </Button>
              )}
            </div>
          )}
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-16 -mt-16 transition-all duration-700 group-hover:scale-125" />
        </div>

        <AnimatePresence>
          {isConfigModalOpen && (
            <ConfigFormSection 
              configForm={configForm}
              setConfigForm={setConfigForm}
              filteredBranches={filteredBranches}
              branchEmployees={branchEmployees}
              handleConfigSubmit={handleConfigSubmit}
              setIsConfigModalOpen={setIsConfigModalOpen}
              setEditingConfigId={setEditingConfigId}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-(--radius-card) shadow-(--shadow-card) p-1.5 border border-slate-100 flex gap-4 w-fit page-enter">
        <button 
          onClick={() => setActiveTab('history')}
          className={`px-10 py-3 rounded-2xl font-black transition-all flex items-center gap-3 text-sm cursor-pointer ${
            activeTab === 'history' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
              : 'text-slate-400 hover:text-indigo-600'
          }`}
        >
          <FaHistory size={14} /> سجل الشيفتات
        </button>
        <button 
          onClick={() => setActiveTab('configs')}
          className={`px-10 py-3 rounded-2xl font-black transition-all flex items-center gap-3 text-sm cursor-pointer ${
            activeTab === 'configs' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
              : 'text-slate-400 hover:text-indigo-600'
          }`}
        >
          <FaCog size={14} /> تهيئة الشيفتات
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'history' ? (
          <ShiftsTable 
            filteredShifts={filteredShifts}
            data={data}
            selectedShiftId={selectedShiftId}
            setSelectedShiftId={setSelectedShiftId}
          />
        ) : (
          <ConfigsGrid 
            filteredConfigs={filteredConfigs}
            data={data}
            isSuperAdmin={isSuperAdmin}
            editingConfigId={editingConfigId}
            setEditingConfigId={setEditingConfigId}
            handleEditConfig={handleEditConfig}
            deleteShiftConfig={deleteShiftConfig}
            configForm={configForm}
            setConfigForm={setConfigForm}
            filteredBranches={filteredBranches}
            branchEmployees={branchEmployees}
            handleConfigSubmit={handleConfigSubmit}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShiftsPage;
