import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import { FaPlay, FaMoneyBillWave, FaLock, FaBuilding, FaSignOutAlt, FaChevronDown } from 'react-icons/fa';

export interface OpenShiftScreenProps {
  onClose?: () => void;
  isDropdown?: boolean;
}

export const OpenShiftScreen: React.FC<OpenShiftScreenProps> = ({ onClose, isDropdown }) => {
  const { currentUser, logout } = useAuth();
  const { data, openShift } = useAppContext();
  
  const [selectedConfigId, setSelectedConfigId] = useState('');
  const [openingBalance, setOpeningBalance] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  // Find the last closed shift for the current user's branch
  const lastClosedShift = useMemo(() => {
    if (!currentUser?.branchId) return null;
    const branchClosedShifts = data.shifts
      ?.filter(s => s.branchId === currentUser.branchId && s.status === 'closed' && s.closingBalance !== null)
      .sort((a, b) => new Date(b.closedAt || 0).getTime() - new Date(a.closedAt || 0).getTime());
    return branchClosedShifts?.[0] || null;
  }, [data.shifts, currentUser]);

  // Pre-fill openingBalance with previous shift's closingBalance if available
  useEffect(() => {
    if (lastClosedShift && lastClosedShift.closingBalance !== null) {
      setOpeningBalance(lastClosedShift.closingBalance);
    } else {
      setOpeningBalance('');
    }
  }, [lastClosedShift]);

  if (!currentUser) return null;

  // Filter shift configurations for the current employee's branch and assigned userIds
  const availableConfigs = data.shiftConfigs.filter(
    (c) => 
      c.branchId === currentUser.branchId && 
      c.isActive &&
      (!c.userIds || c.userIds.length === 0 || c.userIds.includes(currentUser.id))
  );

  const branchName = data.branches.find((b) => b.id === currentUser.branchId)?.name || 'الفرع الحالي';

  const handleStartShift = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedConfigId) {
      setError('الرجاء اختيار شيفت للبدء');
      return;
    }

    if (openingBalance === '' || openingBalance < 0) {
      setError('الرجاء إدخال عهدة افتتاح صحيحة (0 أو أكثر)');
      return;
    }

    const config = availableConfigs.find((c) => c.id === selectedConfigId);
    if (!config) return;

    openShift({
      shiftConfigId: config.id,
      shiftName: config.name,
      userId: currentUser.id,
      userName: currentUser.name,
      branchId: currentUser.branchId || '',
      branchName: branchName,
      openingBalance: Number(openingBalance),
      notes: notes
    });
  };

  if (isDropdown) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.95 }}
        className="w-full bg-white text-right"
        dir="rtl"
      >
        {/* Dropdown Header with vibrant premium gradient */}
        <div className="bg-linear-to-tr from-indigo-600 via-indigo-700 to-violet-600 p-5 text-white relative">
          <div className="absolute top-4 left-4 bg-white/10 px-2 py-0.5 rounded-full text-[9px] font-black flex items-center gap-1 backdrop-blur-sm">
            <span className="text-yellow-300"><FaLock size={8} /></span>
            <span>مغلق</span>
          </div>
          
          <h3 className="text-sm font-black font-display mb-0.5 text-right">بدء شيفت جديدة</h3>
          <p className="text-indigo-100 text-[10px] text-right font-medium leading-relaxed">
            الرجاء فتح شيفت اليومية لتتمكن من تسجيل الحالات والمبيعات
          </p>
        </div>

        <form onSubmit={handleStartShift} className="p-5 space-y-4 text-right">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-rose-50 border border-rose-100 text-rose-600 px-3 py-2 rounded-xl text-[10px] font-bold text-center"
            >
              {error}
            </motion.div>
          )}

          {/* Branch Details Banner (Mini) */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm shadow-sm">
                <FaBuilding size={14} />
              </div>
              <div className="text-right">
                <span className="text-[9px] text-slate-400 font-bold block">الفرع الحالي</span>
                <span className="text-xs font-black text-slate-700">{branchName}</span>
              </div>
            </div>
            <div className="text-left font-black text-[10px] text-indigo-600 bg-indigo-50/50 px-2 py-0.5 rounded-md">
              {currentUser.name}
            </div>
          </div>

          {/* Shift Selection */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-black text-slate-600">اختر شيفت المطلوبة</label>
            {availableConfigs.length > 0 ? (
              <div className="grid grid-cols-1 gap-2 max-h-[150px] overflow-y-auto pr-1">
                {availableConfigs.map((config) => {
                  const isSelected = selectedConfigId === config.id;
                  return (
                    <button
                      key={config.id}
                      type="button"
                      onClick={() => setSelectedConfigId(config.id)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-right transition-all cursor-pointer ${
                        isSelected 
                          ? 'border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-600/10' 
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                          isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-slate-700 block">{config.name}</span>
                          <span className="text-[9px] text-slate-400 font-bold block" dir="ltr">
                            {config.startTime} - {config.endTime}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center p-4 border border-dashed border-slate-200 rounded-xl bg-slate-50">
                <p className="text-xs text-slate-500 font-bold">لا توجد ورديات مهيأة لهذا الفرع حالياً.</p>
                <p className="text-[10px] text-slate-400 mt-0.5">يرجى تهيئة الشيفتات من الإعدادات أولاً.</p>
              </div>
            )}
          </div>

          {/* Opening Cash Balance */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-600 flex items-center gap-1">
              <span className="text-indigo-500"><FaMoneyBillWave size={12} /></span>
              <span>مبلغ الدرج الابتدائي (العهدة الافتتاحية)</span>
            </label>
            <div className="relative">
              <input
                type="number"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="أدخل المبلغ النقدي بالدرج للبدء..."
                className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-black text-slate-700 text-xs"
                required
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">جنيه</span>
            </div>
            {lastClosedShift && lastClosedShift.closingBalance !== null && (
              <p className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 flex items-center gap-1.5 mt-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>العهدة الختامية للشيفت السابق ({lastClosedShift.shiftName || 'الشيفت السابق'}): {lastClosedShift.closingBalance} ج (تم التعبئة تلقائياً)</span>
              </p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="block text-[10px] font-black text-slate-600">ملاحظات الفتح (اختياري)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: استلمت الدرج مع وجود كسر 50 جنيه..."
              rows={2}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-[11px] font-bold text-slate-700"
            />
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-1">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={availableConfigs.length === 0}
              className="w-full bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-black py-3 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 text-xs transition-all cursor-pointer disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed"
            >
              <FaPlay size={10} />
              <span>بدء تفعيل شيفت</span>
            </motion.button>

            {onClose && (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={onClose}
                className="w-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-500 font-black py-2 rounded-xl flex items-center justify-center gap-2 text-[10px] transition-all cursor-pointer"
              >
                <span>إلغاء والعودة</span>
              </motion.button>
            )}
          </div>
        </form>
      </motion.div>
    );
  }

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-999 overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden my-8"
      >
        {/* Card Header with vibrant premium gradient */}
        <div className="bg-linear-to-tr from-indigo-600 via-indigo-700 to-violet-600 p-8 text-white relative">
          <div className="absolute top-4 left-4 bg-white/10 px-3 py-1 rounded-full text-xs font-black flex items-center gap-1.5 backdrop-blur-sm">
            <span className="text-yellow-300"><FaLock size={10} /></span>
            <span>تسجيل العمليات مغلق</span>
          </div>
          
          <h3 className="text-2xl font-black font-display mb-1 text-right">بدء شيفت جديدة</h3>
          <p className="text-indigo-100 text-sm text-right font-medium">الرجاء فتح شيفت اليومية لتتمكن من تسجيل الحالات والمبيعات</p>
        </div>

        <form onSubmit={handleStartShift} className="p-8 space-y-6 text-right" dir="rtl">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-xl text-xs font-bold text-center"
            >
              {error}
            </motion.div>
          )}

          {/* Branch Details Banner */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg shadow-sm">
                <FaBuilding />
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold block">الفرع الحالي</span>
                <span className="text-sm font-black text-slate-700">{branchName}</span>
              </div>
            </div>
            <div className="text-left font-black text-xs text-indigo-600 bg-indigo-50/50 px-3 py-1 rounded-lg">
              {currentUser.name}
            </div>
          </div>

          {/* Shift Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-600">اختر شيفت المطلوبة</label>
            {availableConfigs.length > 0 ? (
              <div className="grid grid-cols-1 gap-3">
                {availableConfigs.map((config) => {
                  const isSelected = selectedConfigId === config.id;
                  return (
                    <button
                      key={config.id}
                      type="button"
                      onClick={() => setSelectedConfigId(config.id)}
                      className={`flex items-center justify-between p-4 rounded-2xl border text-right transition-all cursor-pointer ${
                        isSelected 
                          ? 'border-indigo-600 bg-indigo-50/30 ring-2 ring-indigo-600/10' 
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                          isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'
                        }`}>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white"></span>}
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-black text-slate-700 block">{config.name}</span>
                          <span className="text-[10px] text-slate-400 font-bold block" dir="ltr">
                            {config.startTime} - {config.endTime}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-center p-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                <p className="text-sm text-slate-500 font-bold">لا توجد ورديات مهيأة لهذا الفرع حالياً.</p>
                <p className="text-xs text-slate-400 mt-1">يرجى من المدير الرئيسي تهيئة الشيفتات من صفحة الإعدادات أولاً.</p>
              </div>
            )}
          </div>

          {/* Opening Cash Balance */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-600 flex items-center gap-1">
              <span className="text-indigo-500"><FaMoneyBillWave /></span>
              <span>مبلغ الدرج الابتدائي (العهدة الافتتاحية)</span>
            </label>
            <div className="relative">
              <input
                type="number"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="أدخل المبلغ النقدي بالدرج للبدء..."
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-black text-slate-700 text-sm"
                required
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">جنيه</span>
            </div>
            {lastClosedShift && lastClosedShift.closingBalance !== null && (
              <p className="text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-100 flex items-center gap-2 mt-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>العهدة الختامية من شيفت السابقة للفرع ({lastClosedShift.shiftName || 'الشيفت السابق'}): {lastClosedShift.closingBalance} جنيه (تم التعبئة تلقائياً لتسهيل التسليم والتدقيق المالي)</span>
              </p>
            )}
            <p className="text-[10px] text-slate-400 font-medium">مهم جداً: قم بعد النقود يدوياً بالدرج قبل إدخالها للتأكد من مطابقة شيفت السابقة.</p>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="block text-xs font-black text-slate-600">ملاحظات الفتح (اختياري)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: استلمت الدرج مع وجود كسر 50 جنيه..."
              rows={2}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-xs font-bold text-slate-700"
            />
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={availableConfigs.length === 0}
              className="w-full bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 text-sm transition-all cursor-pointer disabled:from-slate-400 disabled:to-slate-400 disabled:cursor-not-allowed"
            >
              <FaPlay size={12} />
              <span>بدء تسجيل المعاملات وتفعيل شيفت</span>
            </motion.button>

            {onClose ? (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={onClose}
                className="w-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-500 font-black py-3.5 rounded-2xl flex items-center justify-center gap-2 text-xs transition-all cursor-pointer"
              >
                <span>إلغاء والعودة</span>
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={logout}
                className="w-full border border-slate-200 hover:border-rose-200 hover:bg-rose-50/50 text-slate-500 hover:text-rose-600 font-black py-3.5 rounded-2xl flex items-center justify-center gap-2 text-xs transition-all cursor-pointer"
              >
                <span className="rotate-180"><FaSignOutAlt size={14} /></span>
                <span>تسجيل الخروج من الحساب</span>
              </motion.button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
};
