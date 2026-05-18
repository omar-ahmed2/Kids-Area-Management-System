import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import { FaMoneyBillWave, FaSave } from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatCurrency';

interface CloseShiftModalProps {
  onClose: () => void;
  activeShift: {
    id: string;
    shiftName: string;
    openedAt: string;
    openingBalance: number;
  };
}

export const CloseShiftModal: React.FC<CloseShiftModalProps> = ({ onClose, activeShift }) => {
  const { logout } = useAuth();
  const { data, closeShift } = useAppContext();
  
  const [closingBalance, setClosingBalance] = useState<number | ''>('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const expectedTotal = useMemo(() => {
    if (!activeShift) return 0;
    
    const sessions = data.sessions.filter((s: any) => s.shiftId === activeShift.id);
    const cafeteriaOrders = data.cafeteriaOrders.filter((o: any) => o.shiftId === activeShift.id);
    const financeEntries = data.financeEntries.filter((f: any) => f.shiftId === activeShift.id);

    const totalSessionsRev = financeEntries
      .filter((f: any) => f.type === 'session_revenue')
      .reduce((sum: number, f: any) => sum + f.amount, 0);

    const totalCafeteriaRev = financeEntries
      .filter((f: any) => f.type === 'cafeteria_revenue')
      .reduce((sum: number, f: any) => sum + f.amount, 0);

    const totalExpenses = financeEntries
      .filter((f: any) => f.type === 'company_expense')
      .reduce((sum: number, f: any) => sum + Math.abs(f.amount), 0);

    return activeShift.openingBalance + totalSessionsRev + totalCafeteriaRev - totalExpenses;
  }, [activeShift, data.sessions, data.cafeteriaOrders, data.financeEntries]);

  const handleCloseShift = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (closingBalance === '' || closingBalance < 0) {
      setError('الرجاء إدخال مبلغ الإغلاق الفعلي (0 أو أكثر)');
      return;
    }

    setIsSubmitting(true);
    try {
      closeShift(activeShift.id, Number(closingBalance), notes);
      logout();
      onClose();
    } catch (err) {
      setError('حدث خطأ أثناء إغلاق شيفت يرجى المحاولة مرة أخرى.');
      setIsSubmitting(false);
    }
  };

  const openedDate = new Date(activeShift.openedAt);
  const formattedOpenedTime = openedDate.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <motion.form
      onSubmit={handleCloseShift}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="p-6 space-y-6 text-right"
      dir="rtl"
    >
      <h3 className="text-sm font-black font-display text-slate-800 border-b pb-2">إنهاء وإغلاق شيفت</h3>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-xl text-xs font-bold text-center">
          {error}
        </div>
      )}

      {/* Expected Amount Info */}
      <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex justify-between items-center text-xs">
        <span className="text-slate-400 font-bold">المبلغ المتوقع بالدرج:</span>
        <span className="text-emerald-600 font-black text-sm">{formatCurrency(expectedTotal)}</span>
      </div>

      {/* Shift Info */}
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-400 font-bold">الشيفت النشط:</span>
          <span className="text-slate-700 font-black">{activeShift.shiftName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400 font-bold">وقت بدء التشغيل:</span>
          <span className="text-slate-700 font-bold">{formattedOpenedTime} ({openedDate.toLocaleDateString('ar-EG')})</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400 font-bold">رصيد عهدة البداية:</span>
          <span className="text-slate-700 font-black">{formatCurrency(activeShift.openingBalance)}</span>
        </div>
      </div>

      {/* Closing Cash Count */}
      <div className="space-y-2">
        <label className="text-xs font-black text-slate-600 flex items-center gap-1">
          <span className="text-rose-500"><FaMoneyBillWave /></span>
          <span>إجمالي المبلغ الفعلي بالدرج</span>
        </label>
        <div className="relative">
          <input
            type="number"
            value={closingBalance}
            onChange={(e) => setClosingBalance(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="أدخل المبلغ المجرود..."
            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all font-black text-slate-700 text-sm"
            required
            disabled={isSubmitting}
          />
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">جنيه</span>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label className="block text-xs font-black text-slate-600">ملاحظات إضافية (اختياري)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="ملاحظات تسليم الشيفت..."
          rows={2}
          className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all text-xs font-bold text-slate-700"
          disabled={isSubmitting}
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-black py-3 rounded-2xl text-xs transition-colors cursor-pointer text-center"
          disabled={isSubmitting}
        >
          إلغاء
        </button>
        
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 bg-linear-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-black py-3 rounded-2xl shadow-lg shadow-rose-600/20 flex items-center justify-center gap-1.5 text-xs transition-colors cursor-pointer"
        >
          <FaSave size={12} />
          <span>{isSubmitting ? 'جاري الإغلاق...' : 'تأكيد إغلاق الشيفت'}</span>
        </button>
      </div>
    </motion.form>
  );
};
