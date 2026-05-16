import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { 
  FaCoffee, FaPlus, FaUtensils, FaCookieBite, FaGlassMartiniAlt, 
  FaBoxOpen, FaEdit, FaTrash, FaCheckCircle, FaMinus, FaPlusCircle,
  FaSearch, FaClipboardList, FaArrowRight, FaChevronUp
} from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, formatTime } from '../utils/formatDate';
import { normalizeArabic } from '../utils/normalizeArabic';
import toast from 'react-hot-toast';

const CafeteriaPage: React.FC = () => {
  const { data, addMenuItem, updateMenuItem, deleteMenuItem, addCafeteriaOrder } = useAppContext();
  const { currentUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'menu' | 'orders'>('menu');
  const [isItemAddingOpen, setIsItemAddingOpen] = useState(false);
  const [isOrderAddingOpen, setIsOrderAddingOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Menu Item Form State
  const [itemForm, setItemForm] = useState({
    name: '',
    category: 'مشروبات',
    price: '',
    isAvailable: true
  });

  // Order Form State
  const [orderForm, setOrderForm] = useState({
    childSearch: '',
    selectedChildId: '',
    items: [] as { menuItemId: string, menuItemName: string, qty: number, unitPrice: number, subtotal: number }[]
  });

  const categories = ['مشروبات', 'سناكس', 'وجبات', 'متنوعات'];

  const filteredChildren = useMemo(() => {
    if (!orderForm.childSearch.trim()) return [];
    const term = normalizeArabic(orderForm.childSearch);
    
    const activeSess = data.sessions.filter(s => s.status === 'active');
    const activeChildIds = new Set(activeSess.map(s => s.childId));
    
    return data.children
      .filter(c => 
        normalizeArabic(c.name).includes(term) || 
        c.parentPhone.includes(term) ||
        (c.parentName && normalizeArabic(c.parentName).includes(term))
      )
      .map(c => ({
        ...c,
        isActive: activeChildIds.has(c.id)
      }))
      .slice(0, 5);
  }, [orderForm.childSearch, data.children, data.sessions, currentUser]);

  const handleItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!itemForm.name.trim() || !itemForm.price.trim()) {
      toast.error('يرجى إكمال بيانات الصنف');
      return;
    }

    const priceNum = parseFloat(itemForm.price);
    if (isNaN(priceNum) || priceNum < 0) {
      toast.error('يرجى إدخال سعر صحيح');
      return;
    }

    const payload = { ...itemForm, price: priceNum };
    
    try {
      if (editingItem) {
        updateMenuItem(editingItem.id, payload);
        toast.success('تم تحديث الصنف بنجاح');
        handleCloseItemForm();
      } else {
        addMenuItem(payload);
        toast.success('تم إضافة الصنف للمنيو');
        setIsItemAddingOpen(false);
        setItemForm({ name: '', category: 'مشروبات', price: '', isAvailable: true });
      }
    } catch (err) {
      toast.error('حدث خطأ أثناء الحفظ');
    }
  };

  const handleCloseItemForm = () => {
    setIsItemAddingOpen(false);
    setEditingItem(null);
    setItemForm({ name: '', category: 'مشروبات', price: '', isAvailable: true });
  };

  const handleEditItem = (item: any) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      isAvailable: item.isAvailable
    });
    setIsItemAddingOpen(true);
    setIsOrderAddingOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addItemToOrder = (item: any) => {
    const existing = orderForm.items.find(i => i.menuItemId === item.id);
    if (existing) {
      setOrderForm({
        ...orderForm,
        items: orderForm.items.map(i => i.menuItemId === item.id ? { ...i, qty: i.qty + 1, subtotal: (i.qty + 1) * i.unitPrice } : i)
      });
      toast.success(`${item.name} +1`);
    } else {
      setOrderForm({
        ...orderForm,
        items: [...orderForm.items, { menuItemId: item.id, menuItemName: item.name, qty: 1, unitPrice: item.price, subtotal: item.price }]
      });
      toast.success(`تمت إضافة ${item.name}`);
    }
  };

  const updateOrderQty = (menuItemId: string, delta: number) => {
    setOrderForm({
      ...orderForm,
      items: orderForm.items.map(i => {
        if (i.menuItemId === menuItemId) {
          const newQty = Math.max(0, i.qty + delta);
          return { ...i, qty: newQty, subtotal: newQty * i.unitPrice };
        }
        return i;
      }).filter(i => i.qty > 0)
    });
  };

  const handleOrderSubmit = () => {
    if (!orderForm.selectedChildId) {
      toast.error('يرجى اختيار الطفل أولاً');
      return;
    }
    if (orderForm.items.length === 0) {
      toast.error('يرجى إضافة أصناف للطلب');
      return;
    }
    if (!currentUser) return;

    try {
      const totalAmount = orderForm.items.reduce((sum, item) => sum + item.subtotal, 0);
      const session = data.sessions.find(s => s.childId === orderForm.selectedChildId && s.status === 'active');
      
      // Determine the correct branch:
      // 1. If child has an active session, use that session's branch.
      // 2. If no active session, use current user's branch.
      // 3. Last resort, use the first branch available.
      const orderBranchId = session?.branchId || currentUser.branchId || data.branches[0]?.id || 'branch_1';

      addCafeteriaOrder({
        childId: orderForm.selectedChildId,
        branchId: orderBranchId,
        sessionId: session?.id || null,
        items: orderForm.items,
        totalAmount,
        createdBy: currentUser.id
      });

      toast.success('تم تسجيل الطلب بنجاح');
      setIsOrderAddingOpen(false);
      setOrderForm({ childSearch: '', selectedChildId: '', items: [] });
    } catch (err) {
      toast.error('حدث خطأ أثناء تسجيل الطلب');
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'مشروبات': return <FaGlassMartiniAlt />;
      case 'سناكس': return <FaCookieBite />;
      case 'وجبات': return <FaUtensils />;
      default: return <FaBoxOpen />;
    }
  };

  const getCategoryBadgeColor = (cat: string) => {
    switch (cat) {
      case 'مشروبات': return 'blue';
      case 'سناكس': return 'orange';
      case 'وجبات': return 'green';
      default: return 'purple';
    }
  };

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
      {/* Integrated Page Header & Action Form */}
      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden border border-gray-100 page-enter">
        <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden group">
          <div className="relative z-10">
            <h1 className="text-2xl font-black font-display text-[var(--text-primary)] mb-2">كافتيريا Kids Area</h1>
            <p className="text-[var(--text-secondary)] font-bold text-sm">إدارة قائمة الطعام والطلبات والتحصيل المالي للكافتيريا</p>
          </div>
          
          <div className="flex gap-4 relative z-10">
            {!isItemAddingOpen && !isOrderAddingOpen && (
              <>
                <Button onClick={() => { setIsItemAddingOpen(true); setIsOrderAddingOpen(false); }} variant="secondary" className="shrink-0 gap-2 font-black shadow-lg shadow-emerald-100">
                  <FaPlus size={14} /> إضافة صنف
                </Button>
                <Button onClick={() => { setIsOrderAddingOpen(true); setIsItemAddingOpen(false); }} className="shrink-0 gap-2 font-black shadow-lg shadow-indigo-200">
                  <FaPlusCircle size={14} /> طلب جديد
                </Button>
              </>
            )}
            {(isItemAddingOpen || isOrderAddingOpen) && (
              <Button variant="ghost" onClick={() => { setIsItemAddingOpen(false); setIsOrderAddingOpen(false); setEditingItem(null); }} className="shrink-0 gap-2 text-rose-500 font-black">
                <FaChevronUp size={14} /> إلغاء العملية
              </Button>
            )}
          </div>
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-50/50 rounded-full -mr-24 -mt-24 transition-all duration-700 group-hover:scale-125" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-50/30 rounded-full -ml-12 -mb-12 transition-all duration-700 group-hover:scale-150" />
        </div>

        <AnimatePresence>
          {/* Order Addition Form */}
          {isOrderAddingOpen && (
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
                    <h2 className="text-xl font-black text-gray-900 font-display italic">طلب كافتيريا جديد</h2>
                    <p className="text-xs text-gray-400 font-bold">تسجيل طلب لأحد الأطفال المتواجدين حالياً</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  {/* Step 1: Select Child */}
                  <div className="space-y-6">
                    <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                       <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-[10px]">1</span>
                       اختر الطفل
                    </h3>
                    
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
                                  onClick={() => setOrderForm({ ...orderForm, selectedChildId: child.id, childSearch: '' })}
                                  className="w-full p-4 flex items-center justify-between hover:bg-indigo-50 transition-colors text-right group"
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
                              {data.children.find(c => c.id === orderForm.selectedChildId)?.name.charAt(0)}
                            </div>
                            <div>
                               <p className="font-black text-lg">{data.children.find(c => c.id === orderForm.selectedChildId)?.name}</p>
                               <p className="text-xs text-indigo-100 font-bold opacity-80">رقم الوالد: {data.children.find(c => c.id === orderForm.selectedChildId)?.parentPhone}</p>
                            </div>
                         </div>
                         <button onClick={() => setOrderForm({ ...orderForm, selectedChildId: '' })} className="relative z-10 bg-white/10 hover:bg-white/20 p-2.5 rounded-xl transition-all font-black text-xs">تغيير الطفل</button>
                         <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
                      </motion.div>
                    )}

                    <div className="space-y-4">
                      <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-50 flex items-center justify-center text-[10px]">2</span>
                        قائمة الأصناف
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {data.cafeteriaMenuItems.filter(i => i.isAvailable).map(item => (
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
                      <div className="flex-grow overflow-y-auto divide-y divide-gray-50 p-2 custom-scrollbar">
                         {orderForm.items.length > 0 ? orderForm.items.map(item => (
                           <div key={item.menuItemId} className="p-4 flex items-center justify-between animate-fadeIn">
                             <div className="flex-grow">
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
                             {formatCurrency(orderForm.items.reduce((sum, i) => sum + i.subtotal, 0))}
                           </span>
                         </div>
                         <Button 
                           fullWidth 
                           className="h-14 font-black shadow-lg shadow-indigo-100"
                           disabled={!orderForm.selectedChildId || orderForm.items.length === 0}
                           onClick={handleOrderSubmit}
                         >
                           تأكيد وحفظ الطلب الآن
                         </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Menu Item Addition Form */}
          {isItemAddingOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="bg-emerald-50/10 border-t border-gray-100"
            >
              <div className="p-8">
                <div className="mb-8 flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-200">
                    <FaUtensils size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-900 font-display italic">{editingItem ? 'تعديل الصنف' : 'صنف جديد في المنيو'}</h2>
                    <p className="text-xs text-gray-400 font-bold">إضافة أصناف جديدة متاحة للطلب في الكافتيريا</p>
                  </div>
                </div>

                <form onSubmit={handleItemSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
                  <div className="space-y-6">
                    <Input 
                       label="اسم الصنف *" 
                       required 
                       value={itemForm.name}
                       onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                       placeholder="عصير برتقال، شيبسي، إلخ..."
                       icon={<span className="text-emerald-400"><FaBoxOpen /></span>}
                       className="bg-white"
                    />
                    <Input 
                       label="السعر (ج) *" 
                       type="number" 
                       required 
                       value={itemForm.price}
                       onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                       placeholder="0.00"
                       icon={<span className="text-emerald-400"><FaPlusCircle /></span>}
                       className="bg-white"
                    />
                  </div>

                  <div className="space-y-6">
                    <div className="flex flex-col gap-3">
                      <label className="text-sm font-black text-gray-700 mr-1">اختر التصنيف المناسب *</label>
                      <div className="grid grid-cols-2 gap-3">
                         {categories.map(cat => (
                           <button 
                            key={cat}
                            type="button"
                            onClick={() => setItemForm({ ...itemForm, category: cat })}
                            className={`py-3.5 rounded-2xl text-xs font-black transition-all border-2 flex items-center justify-center gap-3 ${itemForm.category === cat ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white border-gray-100 text-gray-400 hover:border-emerald-200 hover:text-emerald-600'}`}
                           >
                             <span className="text-lg">{getCategoryIcon(cat)}</span>
                             {cat}
                           </button>
                         ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-200 h-[58px] cursor-pointer hover:border-emerald-200 transition-colors" onClick={() => setItemForm({ ...itemForm, isAvailable: !itemForm.isAvailable })}>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${itemForm.isAvailable ? 'bg-emerald-500 shadow-md shadow-emerald-100' : 'bg-gray-200'}`}>
                         {itemForm.isAvailable && <span className="text-white text-[10px]"><FaCheckCircle /></span>}
                      </div>
                      <span className="font-black text-gray-700 select-none text-sm">هذا الصنف متوفر للطلب الآن</span>
                    </div>
                  </div>

                  <div className="md:col-span-2 pt-6 flex flex-col sm:flex-row gap-4 border-t border-gray-100 mt-2">
                    <Button type="submit" className="px-12 h-12 shadow-lg shadow-emerald-200 font-black" variant="secondary">
                       {editingItem ? 'حفظ التعديلات' : 'إضافة الصنف الآن'}
                    </Button>
                    <Button variant="outline" className="px-12 h-12 border-gray-200 text-gray-500 font-bold" onClick={handleCloseItemForm}>تراجع</Button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] p-1.5 border border-gray-100 flex gap-4 w-fit page-enter">
          <button 
            onClick={() => setActiveTab('menu')}
            className={`px-10 py-3 rounded-2xl font-black transition-all flex items-center gap-3 text-sm ${activeTab === 'menu' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-gray-400 hover:text-indigo-600'}`}
          >
            <FaUtensils size={14} /> قائمة الطعام
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-10 py-3 rounded-2xl font-black transition-all flex items-center gap-3 text-sm ${activeTab === 'orders' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-gray-400 hover:text-indigo-600'}`}
          >
            <FaClipboardList size={14} /> سجل الطلبات
          </button>
      </div>

      {activeTab === 'menu' ? (
        /* Menu Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {data.cafeteriaMenuItems.map(item => (
            <div key={item.id} className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] flex flex-col gap-4 border-r-4 border-emerald-500 card-enter hover:shadow-[var(--shadow-hover)] transition-all">
               <div className="flex justify-between items-start">
                  <Badge variant={getCategoryBadgeColor(item.category) as any}>
                    <span className="flex items-center gap-1.5">{getCategoryIcon(item.category)} {item.category}</span>
                  </Badge>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEditItem(item)} className="p-1.5 text-indigo-500 hover:bg-indigo-50 rounded-lg">
                      <FaEdit size={14} />
                    </button>
                    <button onClick={() => deleteMenuItem(item.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg">
                      <FaTrash size={14} />
                    </button>
                  </div>
               </div>
               <div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)] font-display mb-1">{item.name}</h3>
                  <p className="text-2xl font-black text-emerald-600">{formatCurrency(item.price)}</p>
               </div>
               <div className="flex items-center justify-between pt-2 border-t border-[var(--border-light)]">
                  <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">{item.isAvailable ? 'متاح بالفرع' : 'غير متوفر حالياً'}</span>
                  <div className={`w-3 h-3 rounded-full ${item.isAvailable ? 'bg-emerald-500' : 'bg-rose-500'}`} />
               </div>
               
               {/* Hover specific actions */}
               <div className="flex gap-2">
                   <Button variant="ghost" size="sm" fullWidth className="text-indigo-500 font-bold" onClick={() => handleEditItem(item)}>تعديل</Button>
                   <Button variant="ghost" size="sm" fullWidth className="text-rose-500 font-bold" onClick={() => deleteMenuItem(item.id)}>حذف</Button>
               </div>
            </div>
          ))}
          
          {data.cafeteriaMenuItems.length === 0 && (
            <div className="col-span-full py-24 text-center bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] border border-gray-100">
               <span className="mx-auto mb-6 text-indigo-100 flex justify-center"><FaCoffee size={64} /></span>
               <p className="text-xl font-black font-display text-gray-900 italic">قائمة الطعام فارغة تماماً</p>
               <Button variant="ghost" onClick={() => setIsItemAddingOpen(true)} className="mt-4 text-indigo-600 font-black">أضف أول صنف للمنيو الآن</Button>
            </div>
          )}
        </div>
      ) : (
        /* Orders Table */
        <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] overflow-hidden card-enter">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-[var(--bg-tertiary)] bg-opacity-30 border-b border-[var(--border-light)]">
                   <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">التاريخ</th>
                   <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الطفل</th>
                   <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الفرع</th>
                   <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الأصناف</th>
                   <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">الإجمالي</th>
                   <th className="px-6 py-4 text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest">بواسطة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-light)]">
                {data.cafeteriaOrders
                  .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map(order => (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-[var(--text-primary)] text-sm">{formatDate(order.createdAt)}</p>
                        <p className="text-[10px] text-[var(--text-muted)] font-bold">{formatTime(order.createdAt)}</p>
                      </td>
                      <td className="px-6 py-4 font-bold text-[var(--text-primary)]">
                        {data.children.find(c => c.id === order.childId)?.name || 'مجهول'}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-[var(--accent-primary)]">
                        {data.branches.find(b => b.id === order.branchId)?.name || '-'}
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
                      <td className="px-6 py-4 text-xs font-bold text-[var(--text-muted)]">
                        {data.users.find(u => u.id === order.createdBy)?.name || '-'}
                      </td>
                    </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CafeteriaPage;
