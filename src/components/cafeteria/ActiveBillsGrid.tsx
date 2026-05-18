import React from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FaCoffee, FaClock, FaEdit, FaCheckCircle, FaTrash } from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatTime } from '../../utils/formatDate';
import { motion, AnimatePresence } from 'motion/react';
import { CafeteriaOrder } from '../../types/cafeteria.types';
import { User } from '../../types/user.types';
import { Branch } from '../../types/branch.types';
import { ShiftLog } from '../../types/shift.types';

interface ActiveBillsGridProps {
  orders: CafeteriaOrder[];
  users: User[];
  branches: Branch[];
  currentUser: User | null;
  shifts: ShiftLog[];
  collectingOrderId: string | null;
  setCollectingOrderId: (id: string | null) => void;
  onEdit: (order: CafeteriaOrder) => void;
  onComplete: (order: CafeteriaOrder) => void;
  onDelete: (id: string) => void;
  onConfirmComplete: (id: string, activeShiftId: string | null) => void;
  onOpenNewOrder: () => void;
}

export const ActiveBillsGrid: React.FC<ActiveBillsGridProps> = ({
  orders,
  users,
  branches,
  currentUser,
  shifts,
  collectingOrderId,
  setCollectingOrderId,
  onEdit,
  onComplete,
  onDelete,
  onConfirmComplete,
  onOpenNewOrder
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {orders.map(order => {
        const creator = users.find(u => u.id === order.createdBy)?.name || '-';
        const isSuperAdmin = currentUser && currentUser.role === 'super_admin';
        const activeShift = currentUser && !isSuperAdmin
          ? shifts?.find(s => s.status === 'active' && s.userId === currentUser.id && s.branchId === currentUser.branchId)
          : null;
            
        return (
          <div key={order.id} className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] flex flex-col gap-4 border-t-4 border-indigo-600 hover:shadow-[var(--shadow-hover)] transition-all card-enter relative overflow-hidden group">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-xl font-bold">
                  <FaCoffee />
                </div>
                <div>
                  <h3 className="text-lg font-black text-gray-900 font-display">{order.customerName || 'زبون خارجي'}</h3>
                  <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1"><FaClock size={8} /> {formatTime(order.createdAt)}</span>
                </div>
              </div>
              <p className="text-2xl font-black text-emerald-600">{formatCurrency(order.totalAmount)}</p>
            </div>
            
            <div className="bg-gray-50 rounded-2xl p-4 flex-grow">
              <p className="text-xs font-black text-gray-400 mb-3 border-b border-gray-200/50 pb-2">تفاصيل الطلب ({order.items.reduce((s,i) => s + i.qty, 0)} أصناف):</p>
              <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1 custom-scrollbar">
                {order.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs font-bold text-gray-700">
                    <span>{it.qty} × {it.menuItemName}</span>
                    <span className="text-gray-400">{formatCurrency(it.subtotal)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-[10px] text-gray-400 font-bold border-t border-gray-100 pt-3 flex justify-between">
              <span>الفرع: {branches.find(b => b.id === order.branchId)?.name || '-'}</span>
              <span>بواسطة: {creator}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={() => onEdit(order)} 
                className="font-black text-[11px] h-9 gap-1 shadow-sm bg-indigo-50 hover:bg-indigo-600 hover:text-white border-transparent text-indigo-600"
              >
                <FaEdit size={10} /> تعديل
              </Button>
              <Button 
                variant="success" 
                size="sm" 
                onClick={() => onComplete(order)} 
                className="font-black text-[11px] h-9 gap-1 shadow-sm shadow-emerald-100"
              >
                <FaCheckCircle size={10} /> تحصيل
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onDelete(order.id)} 
                className="font-black text-[11px] h-9 gap-1 border-rose-100 hover:bg-rose-500 hover:text-white hover:border-rose-500 text-rose-500"
              >
                <FaTrash size={10} /> إلغاء
              </Button>
            </div>

            {/* Inline Receipt Details (Dropdown) */}
            <AnimatePresence>
              {collectingOrderId === order.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-gray-100 pt-3 mt-1 overflow-hidden"
                >
                  <div className="bg-amber-50/50 p-4 rounded-xl space-y-2 text-xs border border-amber-100">
                    <p className="font-black text-amber-800 mb-2">تأكيد عملية الدفع والتحصيل:</p>
                    <div className="flex justify-between">
                      <span className="text-gray-500">المبلغ المطلوب:</span>
                      <span className="font-black text-emerald-600 text-sm">{formatCurrency(order.totalAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">طريقة الدفع:</span>
                      <span className="font-bold">نقداً (Cash)</span>
                    </div>
                    
                    <div className="flex gap-2 mt-3">
                      <Button
                        fullWidth
                        variant="success"
                        size="sm"
                        onClick={() => onConfirmComplete(order.id, activeShift ? activeShift.id : null)}
                        className="font-black h-9 text-[11px]"
                      >
                        تأكيد
                      </Button>
                      <Button
                        fullWidth
                        variant="outline"
                        size="sm"
                        onClick={() => setCollectingOrderId(null)}
                        className="font-bold h-9 text-[11px] text-gray-500 border-gray-200"
                      >
                        تراجع
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      {orders.length === 0 && (
        <div className="col-span-full py-24 text-center bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] border border-gray-100">
           <span className="mx-auto mb-6 text-indigo-100 flex justify-center"><FaCoffee size={64} /></span>
           <p className="text-xl font-black font-display text-gray-900 italic">لا توجد فواتير مفتوحة حالياً للزبائن</p>
           <Button variant="ghost" onClick={onOpenNewOrder} className="mt-4 text-indigo-600 font-black">افتح فاتورة جديدة لطاولة أو زبون كافيه</Button>
        </div>
      )}
    </div>
  );
};
