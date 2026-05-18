import React from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FaPrint } from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate, formatTime } from '../../utils/formatDate';
import { CafeteriaOrder } from '../../types/cafeteria.types';
import { Child } from '../../types/child.types';
import { Branch } from '../../types/branch.types';
import { User } from '../../types/user.types';

interface OrdersTableProps {
  orders: CafeteriaOrder[];
  children: Child[];
  branches: Branch[];
  users: User[];
  printingOrder: CafeteriaOrder | null;
  setPrintingOrder: (order: CafeteriaOrder | null) => void;
}

export const OrdersTable: React.FC<OrdersTableProps> = ({
  orders,
  children,
  branches,
  users,
  printingOrder,
  setPrintingOrder
}) => {
  const getSequentialNumber = (order: CafeteriaOrder) => {
    const branchOrders = orders
      .filter(o => o.branchId === order.branchId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    
    const index = branchOrders.findIndex(o => o.id === order.id);
    return index !== -1 ? index + 1 : 1;
  };

  return (
    <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden card-enter">
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead>
            <tr className="bg-[var(--bg-tertiary)] bg-opacity-30 border-b border-[var(--border-light)]">
               <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">التاريخ</th>
               <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الطفل / الزبون</th>
               <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الفرع</th>
               <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الأصناف</th>
               <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الإجمالي</th>
               <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الحالة</th>
               <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">بواسطة</th>
               <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest text-center">العمليات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-light)]">
            {orders
              .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map(order => {
                const seqNum = getSequentialNumber(order);
                return (
                  <React.Fragment key={order.id}>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-[var(--text-primary)] text-sm">{formatDate(order.createdAt)}</p>
                        <p className="text-[10px] text-[var(--text-muted)] font-bold">{formatTime(order.createdAt)}</p>
                      </td>
                      <td className="px-6 py-4 font-bold text-[var(--text-primary)]">
                        {order.childId 
                          ? (children.find(c => c.id === order.childId)?.name || 'مجهول')
                          : (order.customerName || 'زبون كافيه خارجي')}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-[var(--accent-primary)]">
                        {branches.find(b => b.id === order.branchId)?.name || '-'}
                      </td>
                      <td className="px-6 py-4">
                         <div className="flex flex-wrap gap-1.5">
                            {order.items.map((it, idx) => (
                              <Badge key={idx} variant="gray">{it.qty} × {it.menuItemName}</Badge>
                            ))}
                         </div>
                      </td>
                      <td className="px-6 py-4 font-extrabold text-emerald-600">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-6 py-4">
                        {order.status === 'pending' ? (
                          <Badge variant="orange" dot={true}>فاتورة مفتوحة</Badge>
                        ) : (
                          <Badge variant="teal" dot={true}>مدفوعة ومغلقة</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-[var(--text-muted)]">
                        {users.find(u => u.id === order.createdBy)?.name || '-'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => setPrintingOrder(printingOrder?.id === order.id ? null : order)} 
                            className="px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl transition-all flex items-center gap-1.5 font-black text-xs shadow-sm border border-indigo-100"
                            title="عرض الفاتورة الحرارية"
                          >
                            <FaPrint size={12} /> {printingOrder?.id === order.id ? 'إغلاق' : 'عرض'}
                          </button>
                        </div>
                      </td>
                    </tr>
                    {printingOrder && printingOrder.id === order.id && (
                      <tr className="bg-gray-50/50">
                        <td colSpan={8} className="px-6 py-4">
                          <div className="flex justify-center">
                            {/* Inline Receipt Details (Thermal Look) */}
                            <div
                              style={{
                                direction: 'rtl',
                                width: '320px',
                                backgroundColor: '#fffef9',
                                boxShadow: '0 4px 16px rgba(0,0,0,0.05)',
                                borderRadius: '16px',
                                overflow: 'hidden',
                                border: '1px solid #e5e7eb',
                                padding: '20px'
                              }}
                              className="animate-fadeIn"
                            >
                              {/* Receipt Content */}
                              <div style={{ textAlign: 'center', marginBottom: '15px' }}>
                                <div style={{ fontSize: '16px', fontWeight: 900, color: '#1e1b4b' }}>☕ كافتيريا Kids Area</div>
                                <div style={{ fontSize: '11px', color: '#6366f1', fontWeight: 700 }}>{branches.find(b => b.id === order.branchId)?.name}</div>
                              </div>
                              
                              <div style={{ fontSize: '11px', color: '#6b7280', marginBottom: '10px' }}>
                                <div>رقم الفاتورة: #{seqNum}</div>
                                <div>التاريخ: {formatDate(order.createdAt)} - {formatTime(order.createdAt)}</div>
                                <div>العميل: {order.customerName || 'زبون خارجي'}</div>
                                <div>الكاشير: {users.find(u => u.id === order.createdBy)?.name || '-'}</div>
                              </div>
                              
                              <div style={{ borderTop: '1px dashed #e0e7ff', margin: '10px 0' }} />
                              
                              <div style={{ fontSize: '11px' }}>
                                {order.items.map((item: any, idx: number) => (
                                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                                    <span>{item.qty} × {item.menuItemName}</span>
                                    <span className="font-bold">{formatCurrency(item.subtotal)}</span>
                                  </div>
                                ))}
                              </div>
                              
                              <div style={{ borderTop: '1px dashed #e0e7ff', margin: '10px 0' }} />
                              
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '8px 12px', borderRadius: '8px' }}>
                                <span style={{ fontSize: '12px', fontWeight: 700 }}>الإجمالي:</span>
                                <span style={{ fontSize: '16px', fontWeight: 900, color: '#059669' }}>{formatCurrency(order.totalAmount)}</span>
                              </div>
                              
                              <div className="mt-4 flex gap-2">
                                <Button size="sm" fullWidth onClick={() => window.print()} className="h-8 text-[11px] font-black"><FaPrint /> طباعة</Button>
                                <Button size="sm" variant="outline" fullWidth onClick={() => setPrintingOrder(null)} className="h-8 text-[11px] font-bold text-gray-500 border-gray-200">إغلاق</Button>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
