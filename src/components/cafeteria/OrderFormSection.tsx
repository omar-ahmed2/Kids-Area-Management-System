import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlusCircle, FaSearch, FaUser, FaPlus, FaMinus, FaCoffee } from 'react-icons/fa';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../utils/formatCurrency';
import { Child } from '../../types/child.types';
import { MenuItem } from '../../types/cafeteria.types';

interface OrderFormSectionProps {
  orderForm: {
    orderType: 'child' | 'cafe';
    customerName: string;
    childSearch: string;
    selectedChildId: string;
    items: { menuItemId: string, menuItemName: string, qty: number, unitPrice: number, subtotal: number }[];
    editingOrderId: string | null;
    discountPercent: number;
  };
  setOrderForm: (val: any) => void;
  filteredChildren: Child[];
  children: Child[];
  menuItems: MenuItem[];
  addItemToOrder: (item: MenuItem) => void;
  updateOrderQty: (itemId: string, delta: number) => void;
  handleOrderSubmit: () => void;
  getCategoryIcon: (cat: string) => React.ReactNode;
}

export const OrderFormSection: React.FC<OrderFormSectionProps> = ({
  orderForm,
  setOrderForm,
  filteredChildren,
  children,
  menuItems,
  addItemToOrder,
  updateOrderQty,
  handleOrderSubmit,
  getCategoryIcon
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="bg-indigo-50/10 border-t border-gray-100"
    >
      <div className="p-8">
        <div className="mb-8 flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
            <FaPlusCircle size={20} />
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900 font-display italic">
              {orderForm.editingOrderId ? 'تعديل الفاتورة المفتوحة' : 'طلب كافتيريا جديد'}
            </h2>
            <p className="text-xs text-gray-400 font-bold">
              {orderForm.editingOrderId ? 'تعديل الطلبات أو الإضافة لزبون الكافيه' : 'تسجيل طلب لأحد الأطفال المتواجدين أو لزبون كافيه خارجي'}
            </p>
          </div>
        </div>

        {!orderForm.editingOrderId && (
          <div className="flex gap-4 p-1 bg-gray-100 rounded-2xl w-fit mb-8">
            <button 
              type="button"
              onClick={() => setOrderForm({ ...orderForm, orderType: 'child' })}
              className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${orderForm.orderType === 'child' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:text-indigo-600'}`}
            >
              طلب لطفل مسجل بالمنطقة
            </button>
            <button 
              type="button"
              onClick={() => setOrderForm({ ...orderForm, orderType: 'cafe' })}
              className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${orderForm.orderType === 'cafe' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:text-indigo-600'}`}
            >
              طلب لزبون كافيه خارجي / طاولة
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Step 1: Select Child or Customer Name */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
               <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-[10px]">1</span>
               {orderForm.orderType === 'child' ? 'اختر الطفل' : 'اسم الزبون / رقم الطاولة'}
            </h3>
            
            {orderForm.orderType === 'child' ? (
              <>
                {!orderForm.selectedChildId ? (
                  <div className="relative">
                    <Input 
                      placeholder="ابحث باسم الطفل أو رقم الهاتف..."
                      value={orderForm.childSearch}
                      onChange={(e) => setOrderForm({ ...orderForm, childSearch: e.target.value })}
                      icon={<span className="text-indigo-400"><FaSearch /></span>}
                      className="bg-white"
                      autoFocus
                    />
                    <AnimatePresence>
                      {filteredChildren.length > 0 && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden divide-y divide-gray-50"
                        >
                          {filteredChildren.map(child => (
                            <button 
                              key={child.id}
                              type="button"
                              onClick={() => setOrderForm({ ...orderForm, selectedChildId: child.id, childSearch: '' })}
                              className="w-full p-4 flex items-center justify-between hover:bg-indigo-50 transition-colors text-right group font-black"
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-black group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                  {child.name.charAt(0)}
                                </div>
                                <div>
                                  <span className="font-black text-gray-900 block">{child.name}</span>
                                  <span className="text-[10px] text-gray-400 font-bold">{child.parentPhone}</span>
                                </div>
                              </div>
                              <Badge variant={child.isActive ? "teal" : "gray"} dot={child.isActive}>
                                {child.isActive ? 'نشط حالياً' : 'غير مسجل دخول'}
                              </Badge>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-indigo-600 p-6 rounded-2xl flex items-center justify-between text-white shadow-xl shadow-indigo-100 relative overflow-hidden"
                  >
                     <div className="flex items-center gap-4 relative z-10">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-xl font-bold">
                          {children.find(c => c.id === orderForm.selectedChildId)?.name.charAt(0)}
                        </div>
                        <div>
                           <p className="font-black text-lg">{children.find(c => c.id === orderForm.selectedChildId)?.name}</p>
                           <p className="text-xs text-indigo-100 font-bold opacity-80">رقم الوالد: {children.find(c => c.id === orderForm.selectedChildId)?.parentPhone}</p>
                        </div>
                     </div>
                     <button type="button" onClick={() => setOrderForm({ ...orderForm, selectedChildId: '' })} className="relative z-10 bg-white/10 hover:bg-white/20 p-2.5 rounded-xl transition-all font-black text-xs">تغيير الطفل</button>
                     <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
                  </motion.div>
                )}
              </>
            ) : (
              <div className="relative">
                <Input 
                  placeholder="مثال: طاولة 5، أو أستاذ محمد..."
                  value={orderForm.customerName}
                  onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                  icon={<span className="text-indigo-400"><FaUser /></span>}
                  className="bg-white font-black"
                  disabled={!!orderForm.editingOrderId}
                  autoFocus
                />
              </div>
            )}

            {orderForm.orderType === 'cafe' && (
              <div className="mt-4">
                <Input 
                  label="نسبة الخصم (%)" 
                  type="number"
                  value={orderForm.discountPercent || ''}
                  onChange={(e) => setOrderForm({ ...orderForm, discountPercent: parseInt(e.target.value) || 0 })}
                  placeholder="0"
                  className="bg-white"
                />
              </div>
            )}

            <div className="space-y-4">
              <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-[10px]">2</span>
                قائمة الأصناف
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {menuItems.filter(i => i.isAvailable).map(item => (
                  <button 
                    key={item.id}
                    onClick={() => addItemToOrder(item)}
                    className="flex items-center justify-between p-4 bg-white rounded-2xl hover:border-emerald-400 border-2 border-gray-100 transition-all text-right group shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${item.category === 'مشروبات' ? 'bg-blue-50 text-blue-500' : item.category === 'سناكس' ? 'bg-orange-50 text-orange-500' : 'bg-green-50 text-green-500'}`}>
                         {getCategoryIcon(item.category)}
                       </div>
                       <div>
                         <span className="font-black text-gray-900 block text-sm">{item.name}</span>
                         <span className="text-[10px] text-emerald-600 font-black">{formatCurrency(item.price)}</span>
                       </div>
                    </div>
                    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                       <FaPlus size={10} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 3: Current Order Summary */}
          <div className="space-y-6">
            <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-[10px]">3</span>
              سلة الطلبات
            </h3>
            <div className="bg-white border-2 border-gray-100 rounded-3xl overflow-hidden flex flex-col h-[520px] shadow-sm">
              <div className="grow overflow-y-auto divide-y divide-gray-50 p-2 custom-scrollbar">
                 {orderForm.items.length > 0 ? orderForm.items.map(item => (
                   <div key={item.menuItemId} className="p-4 flex items-center justify-between animate-fadeIn">
                     <div className="grow">
                        <p className="font-black text-sm text-gray-900">{item.menuItemName}</p>
                        <p className="text-xs text-emerald-600 font-bold">{formatCurrency(item.unitPrice)} للواحد</p>
                     </div>
                     <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-2xl">
                        <button onClick={() => updateOrderQty(item.menuItemId, -1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-xl shadow-sm text-gray-400 hover:text-rose-500 transition-colors"><FaMinus size={10} /></button>
                        <span className="font-black text-base w-6 text-center text-indigo-900">{item.qty}</span>
                        <button onClick={() => updateOrderQty(item.menuItemId, 1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-xl shadow-sm text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all"><FaPlus size={10} /></button>
                     </div>
                   </div>
                 )) : (
                   <div className="flex flex-col items-center justify-center h-full text-gray-300 px-8 text-center bg-gray-50/30">
                      <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center mb-6 text-gray-100 animate-pulse">
                        <FaCoffee size={32} />
                      </div>
                      <p className="text-xs font-black uppercase tracking-widest leading-relaxed">لم يتم اختيار أي أصناف بعد. ابدأ بإضافة بعض العناصر من القائمة.</p>
                   </div>
                 )}
              </div>
              <div className="p-8 bg-gray-50/50 border-t border-gray-100 space-y-6">
                 <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-indigo-100">
                   <span className="font-black text-gray-400 text-xs uppercase tracking-widest">المبلغ المستحق</span>
                   <span className="text-2xl font-black text-indigo-600 font-display">
                     {formatCurrency(orderForm.discountPercent 
                          ? Math.ceil(orderForm.items.reduce((sum, i) => sum + i.subtotal, 0) * (1 - orderForm.discountPercent / 100))
                          : orderForm.items.reduce((sum, i) => sum + i.subtotal, 0))}
                   </span>
                 </div>
                  <Button 
                    fullWidth 
                    className="h-14 font-black shadow-lg shadow-indigo-100"
                    disabled={
                      (orderForm.orderType === 'child' && !orderForm.selectedChildId) || 
                      (orderForm.orderType === 'cafe' && !orderForm.customerName.trim()) || 
                      orderForm.items.length === 0
                    }
                    onClick={handleOrderSubmit}
                  >
                    {orderForm.editingOrderId 
                      ? 'حفظ تعديلات الفاتورة' 
                      : orderForm.orderType === 'child' 
                        ? 'تأكيد وحفظ الطلب الآن' 
                        : 'فتح وحفظ الفاتورة المفتوحة'}
                  </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
