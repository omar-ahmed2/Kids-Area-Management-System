import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaBuilding, FaEye, FaChevronUp, FaMoneyBillWave, FaChild, FaCoffee, FaSignOutAlt } from 'react-icons/fa';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatTime } from '../../utils/formatDate';

interface ShiftsTableProps {
  filteredShifts: any[];
  data: any;
  selectedShiftId: string | null;
  setSelectedShiftId: (val: string | null) => void;
}

export const ShiftsTable: React.FC<ShiftsTableProps> = ({
  filteredShifts,
  data,
  selectedShiftId,
  setSelectedShiftId
}) => {
  const selectedShiftDetails = useMemo(() => {
    if (!selectedShiftId) return null;
    const shift = data.shifts.find((s: any) => s.id === selectedShiftId);
    if (!shift) return null;

    // Filter transactions associated with this shift
    const sessions = data.sessions.filter((s: any) => s.shiftId === shift.id);
    const cafeteriaOrders = data.cafeteriaOrders.filter((o: any) => o.shiftId === shift.id);
    const financeEntries = data.financeEntries.filter((f: any) => f.shiftId === shift.id);

    const totalSessionsRev = financeEntries
      .filter((f: any) => f.type === 'session_revenue')
      .reduce((sum: number, f: any) => sum + f.amount, 0);

    const totalCafeteriaRev = financeEntries
      .filter((f: any) => f.type === 'cafeteria_revenue')
      .reduce((sum: number, f: any) => sum + f.amount, 0);

    const totalExpenses = financeEntries
      .filter((f: any) => f.type === 'company_expense')
      .reduce((sum: number, f: any) => sum + Math.abs(f.amount), 0);

    return {
      shift,
      sessions,
      cafeteriaOrders,
      financeEntries,
      summary: {
        totalSessionsRev,
        totalCafeteriaRev,
        totalExpenses,
        calculatedTotal: shift.openingBalance + totalSessionsRev + totalCafeteriaRev - totalExpenses
      }
    };
  }, [selectedShiftId, data.shifts, data.sessions, data.cafeteriaOrders, data.financeEntries]);

  return (
    <motion.div 
      key="history"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="bg-white rounded-(--radius-card) shadow-(--shadow-card) overflow-hidden card-enter border border-slate-100"
      dir="rtl"
    >
      <div className="p-6 border-b border-slate-100">
        <h3 className="text-lg font-black font-display text-slate-800 text-right">سجل الشيفتات المنتهية والنشطة</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">اسم شيفت</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">الموظف المسؤول</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">الفرع</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">الحالة</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">وقت الفتح</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">وقت الإغلاق</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">العهدة الابتدائية</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">المطابقة (عجز/زيادة)</th>
              <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredShifts.map((log) => {
              const openedDate = new Date(log.openedAt);
              const closedDate = log.closedAt ? new Date(log.closedAt) : null;
              
              // Calculate dynamic or saved discrepancy
              const hasDiscrepancy = log.status === 'closed' && log.closingBalance !== null && log.expectedClosingBalance !== null;
              const discrepancy = hasDiscrepancy ? log.closingBalance! - log.expectedClosingBalance! : 0;

              const isDetailsExpanded = selectedShiftId === log.id;

              return (
                <React.Fragment key={log.id}>
                  <tr className={`transition-colors ${isDetailsExpanded ? 'bg-indigo-50/20' : 'hover:bg-slate-50/50'}`}>
                    <td className="px-6 py-4">
                      <span className="font-black text-slate-800 text-sm">{log.shiftName}</span>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-600 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400"><FaUser size={10} /></span>
                        <span>{log.userName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-indigo-600 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="text-indigo-400"><FaBuilding size={10} /></span>
                        <span>{log.branchName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={log.status === 'active' ? 'teal' : 'gray'} dot={log.status === 'active'}>
                        {log.status === 'active' ? 'نشطة حالياً' : 'مغلقة'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-600">
                      {openedDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} ({openedDate.toLocaleDateString('ar-EG')})
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-slate-600">
                      {closedDate ? (
                        `${closedDate.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })} (${closedDate.toLocaleDateString('ar-EG')})`
                      ) : (
                        <span className="text-teal-600 font-black animate-pulse">قيد التشغيل</span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-extrabold text-slate-800 text-xs">
                      {formatCurrency(log.openingBalance)}
                    </td>
                    <td className="px-6 py-4 font-black text-xs">
                      {log.status === 'active' ? (
                        <span className="text-slate-400 italic">تحدد عند الإغلاق</span>
                      ) : discrepancy === 0 ? (
                        <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">مطابق ✔</span>
                      ) : discrepancy < 0 ? (
                        <span className="text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">عجز: {formatCurrency(Math.abs(discrepancy))}</span>
                      ) : (
                        <span className="text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">زيادة: {formatCurrency(discrepancy)}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Button 
                        variant={isDetailsExpanded ? 'secondary' : 'ghost'} 
                        size="sm" 
                        className={`font-black gap-1 rounded-xl transition-all cursor-pointer ${
                          isDetailsExpanded ? 'text-rose-600 bg-rose-50 hover:bg-rose-100' : 'text-indigo-600 hover:bg-indigo-50'
                        }`}
                        onClick={() => setSelectedShiftId(isDetailsExpanded ? null : log.id)}
                      >
                        {isDetailsExpanded ? (
                          <>
                            <FaChevronUp size={12} />
                            <span>إغلاق التفاصيل</span>
                          </>
                        ) : (
                          <>
                            <FaEye size={12} />
                            <span>عرض التقرير</span>
                          </>
                        )}
                      </Button>
                    </td>
                  </tr>
                  
                  {/* Inline Collapsible Detailed Shift Report */}
                  {isDetailsExpanded && selectedShiftDetails && (
                    <tr className="bg-indigo-50/10">
                      <td colSpan={9} className="px-6 py-8 border-b border-indigo-100/50">
                        <motion.div
                          initial={{ opacity: 0, height: 0, y: -15 }}
                          animate={{ opacity: 1, height: 'auto', y: 0 }}
                          exit={{ opacity: 0, height: 0, y: -15 }}
                          transition={{ duration: 0.35, ease: 'easeInOut' }}
                          className="space-y-6 text-right w-full overflow-hidden"
                          dir="rtl"
                        >
                          {/* Top overview statistics */}
                          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 shadow-inner">
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-6">
                              <div>
                                <h4 className="text-lg font-black text-slate-800 font-display">تفاصيل {selectedShiftDetails.shift.shiftName}</h4>
                                <p className="text-[10px] text-slate-400 font-bold mt-1">
                                  بواسطة: <span className="text-slate-600">{selectedShiftDetails.shift.userName}</span> | الفرع: <span className="text-indigo-600">{selectedShiftDetails.shift.branchName}</span>
                                </p>
                              </div>
                              <Badge variant={selectedShiftDetails.shift.status === 'active' ? 'teal' : 'gray'}>
                                {selectedShiftDetails.shift.status === 'active' ? 'قيد التشغيل' : 'مغلقة'}
                              </Badge>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                                <span className="text-[10px] text-slate-400 font-black block mb-1">العهدة الابتدائية</span>
                                <span className="text-sm font-extrabold text-slate-700">{formatCurrency(selectedShiftDetails.shift.openingBalance)}</span>
                              </div>
                              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                                <span className="text-[10px] text-slate-400 font-black block mb-1">إيراد اللعب</span>
                                <span className="text-sm font-extrabold text-indigo-600">+{formatCurrency(selectedShiftDetails.summary.totalSessionsRev)}</span>
                              </div>
                              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                                <span className="text-[10px] text-slate-400 font-black block mb-1">إيراد الكافتيريا</span>
                                <span className="text-sm font-extrabold text-emerald-600">+{formatCurrency(selectedShiftDetails.summary.totalCafeteriaRev)}</span>
                              </div>
                              <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
                                <span className="text-[10px] text-slate-400 font-black block mb-1">إجمالي المصروفات</span>
                                <span className="text-sm font-extrabold text-rose-600">-{formatCurrency(selectedShiftDetails.summary.totalExpenses)}</span>
                              </div>
                            </div>
                          </div>

                          {/* Financial Ledger matching */}
                          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mt-16" />
                            
                            <h4 className="text-xs font-black uppercase tracking-widest text-indigo-300 mb-4 flex items-center gap-2">
                              <FaMoneyBillWave />
                              <span>مطابقة الصندوق والدرج</span>
                            </h4>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 relative z-10">
                              <div className="border-l border-white/10 pl-4">
                                <span className="text-[10px] text-indigo-200 font-black block mb-1">الرصيد الفعلي المتوقع بالدرج</span>
                                <span className="text-lg font-black">{formatCurrency(selectedShiftDetails.summary.calculatedTotal)}</span>
                              </div>
                              
                              <div className="border-l border-white/10 pl-4">
                                <span className="text-[10px] text-indigo-200 font-black block mb-1">المبلغ الفعلي المجرود يدوياً</span>
                                <span className="text-lg font-black text-yellow-300">
                                  {selectedShiftDetails.shift.closingBalance !== null ? (
                                    formatCurrency(selectedShiftDetails.shift.closingBalance)
                                  ) : (
                                    'شيفت مستمر...'
                                  )}
                                </span>
                              </div>

                              <div>
                                <span className="text-[10px] text-indigo-200 font-black block mb-1">نتيجة المطابقة والتدقيق</span>
                                {selectedShiftDetails.shift.status === 'active' ? (
                                  <span className="text-teal-400 font-black text-xs block mt-1 animate-pulse">الشيفت لا يزال مفتوح</span>
                                ) : (() => {
                                  const discrepancy = selectedShiftDetails.shift.closingBalance! - selectedShiftDetails.summary.calculatedTotal;
                                  if (discrepancy === 0) {
                                    return <span className="text-emerald-400 font-black text-sm block mt-1">مطابق ومتوازن ✔</span>;
                                  } else if (discrepancy < 0) {
                                    return (
                                      <div className="text-rose-400 font-black block mt-1">
                                        <span className="text-sm">عجز بقيمة {formatCurrency(Math.abs(discrepancy))}</span>
                                        <span className="text-[9px] block text-rose-300 font-medium">النقود الفعلية أقل من المسجل</span>
                                      </div>
                                    );
                                  } else {
                                    return (
                                      <div className="text-amber-400 font-black block mt-1">
                                        <span className="text-sm">زيادة بقيمة {formatCurrency(discrepancy)}</span>
                                        <span className="text-[9px] block text-amber-300 font-medium">النقود الفعلية أكثر من المسجل</span>
                                      </div>
                                    );
                                  }
                                })()}
                              </div>
                            </div>
                          </div>

                          {/* Hand-over Notes */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                              <span className="text-[10px] text-slate-400 font-black block mb-1">ملاحظات فتح شيفت</span>
                              <p className="text-xs font-bold text-slate-700 italic">
                                {selectedShiftDetails.shift.notes || 'لا توجد ملاحظات مسجلة عند الفتح.'}
                              </p>
                            </div>
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                              <span className="text-[10px] text-slate-400 font-black block mb-1">ملاحظات إغلاق شيفت</span>
                              <p className="text-xs font-bold text-slate-700 italic">
                                {selectedShiftDetails.shift.closingNotes || 'لا توجد ملاحظات مسجلة عند الإغلاق.'}
                              </p>
                            </div>
                          </div>

                          {/* Detail Lists for Operations */}
                          <div className="space-y-6">
                            <h4 className="text-xs font-black text-slate-800 border-b pb-2 uppercase tracking-wide">العمليات التفصيلية للشيفت</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              
                              {/* Play Area Sessions */}
                              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 h-[280px] flex flex-col">
                                <h5 className="font-black text-xs text-indigo-600 border-b pb-2 flex items-center gap-1.5">
                                  <FaChild />
                                  <span>منطقة الألعاب ({selectedShiftDetails.sessions.length})</span>
                                </h5>
                                <div className="grow overflow-y-auto divide-y divide-slate-50 py-2 custom-scrollbar text-xs text-right">
                                  {selectedShiftDetails.sessions.map((s: any) => {
                                    const childName = data.children.find((c: any) => c.id === s.childId)?.name || 'غير معروف';
                                    return (
                                      <div key={s.id} className="py-2 flex justify-between items-center text-right">
                                        <div className="text-right">
                                          <span className="font-black text-slate-700 block text-[11px] text-right">{childName}</span>
                                          <span className="text-[9px] text-slate-400 font-bold block text-right" dir="ltr">
                                            {formatTime(s.checkIn)} - {s.checkOut ? formatTime(s.checkOut) : 'مستمر...'}
                                          </span>
                                        </div>
                                        <span className={`font-extrabold ${s.status === 'completed' ? 'text-indigo-600' : 'text-teal-600'}`}>
                                          {s.totalSessionCost !== null ? `${s.totalSessionCost} ج` : 'نشطة'}
                                        </span>
                                      </div>
                                    );
                                  })}
                                  {selectedShiftDetails.sessions.length === 0 && (
                                    <p className="text-slate-300 font-black italic text-center py-10">لا توجد زيارات أطفال.</p>
                                  )}
                                </div>
                              </div>

                              {/* Cafeteria orders */}
                              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 h-[280px] flex flex-col">
                                <h5 className="font-black text-xs text-emerald-600 border-b pb-2 flex items-center gap-1.5">
                                  <FaCoffee />
                                  <span>طلبات الكافتيريا ({selectedShiftDetails.cafeteriaOrders.length})</span>
                                </h5>
                                <div className="grow overflow-y-auto divide-y divide-slate-50 py-2 custom-scrollbar text-xs text-right">
                                  {selectedShiftDetails.cafeteriaOrders.map((o: any) => {
                                    const childName = data.children.find((c: any) => c.id === o.childId)?.name || 'غير معروف';
                                    return (
                                      <div key={o.id} className="py-2 flex justify-between items-center text-right">
                                        <div className="max-w-[70%] text-right">
                                          <span className="font-black text-slate-700 block text-[11px] text-right">{childName}</span>
                                          <span className="text-[9px] text-slate-400 font-bold block truncate text-right">
                                            {o.items.map((i: any) => i.qty + ' × ' + i.menuItemName).join(', ')}
                                          </span>
                                        </div>
                                        <span className="font-extrabold text-emerald-600">
                                          {o.totalAmount} ج
                                        </span>
                                      </div>
                                    );
                                  })}
                                  {selectedShiftDetails.cafeteriaOrders.length === 0 && (
                                    <p className="text-slate-300 font-black italic text-center py-10">لا توجد طلبات كافتيريا.</p>
                                  )}
                                </div>
                              </div>

                              {/* Expenses / Cash Outs */}
                              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 h-[280px] flex flex-col">
                                <h5 className="font-black text-xs text-rose-600 border-b pb-2 flex items-center gap-1.5">
                                  <FaSignOutAlt />
                                  <span>المصروفات النثرية ({selectedShiftDetails.financeEntries.filter((f: any) => f.type === 'company_expense').length})</span>
                                </h5>
                                <div className="grow overflow-y-auto divide-y divide-slate-50 py-2 custom-scrollbar text-xs text-right">
                                  {selectedShiftDetails.financeEntries
                                    .filter((f: any) => f.type === 'company_expense')
                                    .map((f: any) => (
                                      <div key={f.id} className="py-2 flex justify-between items-center text-right">
                                        <div className="max-w-[70%] text-right">
                                          <span className="font-black text-slate-700 block text-[11px] truncate text-right">{f.description}</span>
                                          <span className="text-[9px] text-slate-400 font-bold block text-right">
                                            {formatTime(f.createdAt)}
                                          </span>
                                        </div>
                                        <span className="font-extrabold text-rose-600">
                                          {Math.abs(f.amount)}- ج
                                        </span>
                                      </div>
                                  ))}
                                  {selectedShiftDetails.financeEntries.filter((f: any) => f.type === 'company_expense').length === 0 && (
                                    <p className="text-slate-300 font-black italic text-center py-10">لا توجد مصروفات مسجلة.</p>
                                  )}
                                </div>
                              </div>

                            </div>
                          </div>
                        </motion.div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}

            {filteredShifts.length === 0 && (
              <tr>
                <td colSpan={9} className="px-6 py-20 text-center text-slate-400 font-bold italic">
                  لا توجد ورديات مسجلة حالياً بالفرع.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};
