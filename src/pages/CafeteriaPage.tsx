import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { 
  FaCoffee, FaPlus, FaUtensils, FaCookieBite, FaGlassMartiniAlt, 
  FaBoxOpen, FaEdit, FaTrash, FaCheckCircle, FaMinus, FaPlusCircle,
  FaSearch, FaClipboardList, FaArrowRight, FaChevronUp, FaUser, FaClock, FaPrint
} from 'react-icons/fa';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate, formatTime } from '../utils/formatDate';
import { normalizeArabic } from '../utils/normalizeArabic';
import toast from 'react-hot-toast';
import { MenuGrid } from '../components/cafeteria/MenuGrid';
import { ActiveBillsGrid } from '../components/cafeteria/ActiveBillsGrid';
import { OrdersTable } from '../components/cafeteria/OrdersTable';
import { ThermalPrintArea } from '../components/cafeteria/ThermalPrintArea';
import { OrderFormSection } from '../components/cafeteria/OrderFormSection';
import { MenuItemFormSection } from '../components/cafeteria/MenuItemFormSection';

const CafeteriaPage: React.FC = () => {
  const { 
    data, 
    addMenuItem, 
    updateMenuItem, 
    deleteMenuItem, 
    addCafeteriaOrder,
    updateCafeteriaOrder,
    completeCafeteriaOrder,
    deleteCafeteriaOrder
  } = useAppContext();
  const { currentUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'menu' | 'active_bills' | 'orders'>('menu');
  const [isItemAddingOpen, setIsItemAddingOpen] = useState(false);
  const [isOrderAddingOpen, setIsOrderAddingOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [printingOrder, setPrintingOrder] = useState<any>(null);
  const [collectingOrderId, setCollectingOrderId] = useState<string | null>(null);

  // Menu Item Form State
  const [itemForm, setItemForm] = useState({
    name: '',
    category: 'مشروبات',
    price: '',
    isAvailable: true
  });

  // Order Form State
  const [orderForm, setOrderForm] = useState({
    orderType: 'child' as 'child' | 'cafe',
    customerName: '',
    childSearch: '',
    selectedChildId: '',
    items: [] as { menuItemId: string, menuItemName: string, qty: number, unitPrice: number, subtotal: number }[],
    editingOrderId: null as string | null,
    discountPercent: 0
  });

  const categories = ['مشروبات', 'سناكس', 'وجبات', 'متنوعات'];

  const sequentialNumber = useMemo(() => {
    if (!printingOrder) return 1;
    const branchOrders = data.cafeteriaOrders
      .filter(o => o.branchId === printingOrder.branchId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    
    const index = branchOrders.findIndex(o => o.id === printingOrder.id);
    return index !== -1 ? index + 1 : 1;
  }, [printingOrder, data.cafeteriaOrders]);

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
    if (orderForm.orderType === 'child' && !orderForm.selectedChildId) {
      toast.error('يرجى اختيار الطفل أولاً');
      return;
    }
    if (orderForm.orderType === 'cafe' && !orderForm.customerName.trim()) {
      toast.error('يرجى إدخال اسم الزبون أو رقم الطاولة');
      return;
    }
    if (orderForm.items.length === 0) {
      toast.error('يرجى إضافة أصناف للطلب');
      return;
    }
    if (!currentUser) return;

    try {
      const baseTotal = orderForm.items.reduce((sum, item) => sum + item.subtotal, 0);
      const totalAmount = orderForm.discountPercent 
        ? Math.ceil(baseTotal - (baseTotal * orderForm.discountPercent / 100))
        : baseTotal;
      
      // Determine the correct branch:
      // 1. If child has an active session, use that session's branch.
      // 2. If no active session, use current user's branch.
      // 3. Last resort, use the first branch available.
      const session = orderForm.orderType === 'child' ? data.sessions.find(s => s.childId === orderForm.selectedChildId && s.status === 'active') : null;
      const orderBranchId = session?.branchId || currentUser.branchId || data.branches[0]?.id || 'branch_1';

      // Retrieve active shift for non-super-admins
      const isSuperAdmin = currentUser && currentUser.role === 'super_admin';
      const activeShift = currentUser && !isSuperAdmin
        ? data.shifts?.find(s => s.status === 'active' && s.userId === currentUser.id && s.branchId === currentUser.branchId)
        : null;

      if (!isSuperAdmin && !activeShift) {
        toast.error('لا يمكن تسجيل طلبات كافتيريا بدون وجود شيفت نشطة. يرجى بدء شيفت أولاً.');
        return;
      }

      if (orderForm.editingOrderId) {
        updateCafeteriaOrder(orderForm.editingOrderId, orderForm.items, totalAmount);
        toast.success('تم تحديث الطلب بنجاح');
      } else {
        if (orderForm.orderType === 'child') {
          addCafeteriaOrder({
            childId: orderForm.selectedChildId,
            branchId: orderBranchId,
            sessionId: session?.id || null,
            items: orderForm.items,
            totalAmount,
            createdBy: currentUser.id,
            shiftId: activeShift ? activeShift.id : null,
            status: 'completed',
            discountPercent: orderForm.discountPercent
          });
          toast.success('تم تسجيل الطلب للطفل بنجاح');
        } else {
          addCafeteriaOrder({
            childId: null,
            customerName: orderForm.customerName,
            branchId: orderBranchId,
            sessionId: null,
            items: orderForm.items,
            totalAmount,
            createdBy: currentUser.id,
            shiftId: activeShift ? activeShift.id : null,
            status: 'pending',
            discountPercent: orderForm.discountPercent
          });
          toast.success('تم فتح الفاتورة المفتوحة بنجاح');
        }
      }

      setIsOrderAddingOpen(false);
      setOrderForm({ 
        orderType: 'child', 
        customerName: '', 
        childSearch: '', 
        selectedChildId: '', 
        items: [], 
        editingOrderId: null,
        discountPercent: 0
      });
      
      if (orderForm.orderType === 'cafe' && !orderForm.editingOrderId) {
        setActiveTab('active_bills');
      }
    } catch (err) {
      toast.error('حدث خطأ أثناء تسجيل الطلب');
    }
  };

  const handleEditOpenOrder = (order: any) => {
    setOrderForm({
      orderType: 'cafe',
      customerName: order.customerName || '',
      childSearch: '',
      selectedChildId: '',
      items: order.items,
      editingOrderId: order.id,
      discountPercent: order.discountPercent || 0
    });
    setIsOrderAddingOpen(true);
    setIsItemAddingOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteOpenOrder = (order: any) => {
    if (!currentUser) return;
    
    const isSuperAdmin = currentUser && currentUser.role === 'super_admin';
    const activeShift = currentUser && !isSuperAdmin
      ? data.shifts?.find(s => s.status === 'active' && s.userId === currentUser.id && s.branchId === currentUser.branchId)
      : null;

    if (!isSuperAdmin && !activeShift) {
      toast.error('لا يمكن إغلاق وتحصيل فواتير كافتيريا بدون وجود شيفت نشطة. يرجى بدء شيفت أولاً.');
      return;
    }

    setCollectingOrderId(collectingOrderId === order.id ? null : order.id);
  };

  const handleDeleteOpenOrder = (id: string) => {
    if (window.confirm('هل أنت متأكد من إلغاء وحذف هذه الفاتورة المفتوحة؟ سيتم مسحها بالكامل.')) {
      deleteCafeteriaOrder(id);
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
            <OrderFormSection 
              orderForm={orderForm}
              setOrderForm={setOrderForm}
              filteredChildren={filteredChildren}
              children={data.children}
              menuItems={data.cafeteriaMenuItems}
              addItemToOrder={addItemToOrder}
              updateOrderQty={updateOrderQty}
              handleOrderSubmit={handleOrderSubmit}
              getCategoryIcon={getCategoryIcon}
            />
          )}

          {/* Menu Item Addition Form */}
          {isItemAddingOpen && (
            <MenuItemFormSection 
              itemForm={itemForm}
              setItemForm={setItemForm}
              editingItem={editingItem}
              categories={categories}
              getCategoryIcon={getCategoryIcon}
              handleItemSubmit={handleItemSubmit}
              handleCloseItemForm={handleCloseItemForm}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] p-1.5 border border-gray-100 flex flex-wrap gap-4 w-fit page-enter">
          <button 
            onClick={() => setActiveTab('menu')}
            className={`px-8 py-3 rounded-2xl font-black transition-all flex items-center gap-3 text-sm ${activeTab === 'menu' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-gray-400 hover:text-indigo-600'}`}
          >
            <FaUtensils size={14} /> قائمة الطعام
          </button>
          <button 
            onClick={() => setActiveTab('active_bills')}
            className={`px-8 py-3 rounded-2xl font-black transition-all flex items-center gap-3 text-sm relative ${activeTab === 'active_bills' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-gray-400 hover:text-indigo-600'}`}
          >
            <FaCoffee size={14} /> الفواتير المفتوحة / الطاولات
            {data.cafeteriaOrders.filter(o => o.status === 'pending').length > 0 && (
              <span className="absolute -top-1.5 -left-1.5 bg-rose-500 text-white w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold border-2 border-white animate-bounce">
                {data.cafeteriaOrders.filter(o => o.status === 'pending').length}
              </span>
            )}
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-8 py-3 rounded-2xl font-black transition-all flex items-center gap-3 text-sm ${activeTab === 'orders' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-gray-400 hover:text-indigo-600'}`}
          >
            <FaClipboardList size={14} /> سجل المبيعات والطلبات
          </button>
      </div>

      {activeTab === 'menu' ? (
        /* Menu Grid */
        <MenuGrid 
          items={data.cafeteriaMenuItems}
          onEdit={handleEditItem}
          onDelete={deleteMenuItem}
          onAddItem={() => setIsItemAddingOpen(true)}
        />
      ) : activeTab === 'active_bills' ? (
        /* Active Bills Grid */
        <ActiveBillsGrid 
          orders={data.cafeteriaOrders.filter(order => order.status === 'pending')}
          users={data.users}
          branches={data.branches}
          currentUser={currentUser}
          shifts={data.shifts}
          collectingOrderId={collectingOrderId}
          setCollectingOrderId={setCollectingOrderId}
          onEdit={handleEditOpenOrder}
          onComplete={handleCompleteOpenOrder}
          onDelete={handleDeleteOpenOrder}
          onConfirmComplete={(id, shiftId) => {
            completeCafeteriaOrder(id, shiftId);
            const order = data.cafeteriaOrders.find(o => o.id === id);
            if (order) setPrintingOrder(order);
            setCollectingOrderId(null);
            setActiveTab('orders');
            toast.success('تم تحصيل الفاتورة وإغلاقها بنجاح');
          }}
          onOpenNewOrder={() => {
            setIsOrderAddingOpen(true);
            setOrderForm({ orderType: 'cafe', customerName: '', childSearch: '', selectedChildId: '', items: [], editingOrderId: null, discountPercent: 0 });
          }}
        />
      ) : (
        /* Orders Table */
        <OrdersTable 
          orders={data.cafeteriaOrders}
          children={data.children}
          branches={data.branches}
          users={data.users}
          printingOrder={printingOrder}
          setPrintingOrder={setPrintingOrder}
        />
      )}

      {/* 80mm Thermal Receipt Layout for Printing ONLY */}
      {printingOrder && (
        <ThermalPrintArea 
          order={printingOrder}
          branch={data.branches.find(b => b.id === printingOrder.branchId)}
          cashierName={data.users.find(u => u.id === printingOrder.createdBy)?.name || '-'}
          customerName={printingOrder.childId 
            ? (data.children.find(c => c.id === printingOrder.childId)?.name || 'طفل مسجل') 
            : (printingOrder.customerName || 'زبون كافيه')}
          sequentialNumber={sequentialNumber}
        />
      )}

    </div>
  );
};

export default CafeteriaPage;
