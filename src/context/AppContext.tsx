import React, { createContext, useContext, useEffect } from 'react';
import { AppData } from '../types';
import { Branch } from '../types/branch.types';
import { User } from '../types/user.types';
import { Child } from '../types/child.types';
import { Session } from '../types/session.types';
import { MenuItem, CafeteriaOrder } from '../types/cafeteria.types';
import { FinanceEntry } from '../types/finance.types';
import { ShiftConfig, ShiftLog } from '../types/shift.types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { INITIAL_DATA } from '../utils/seedData';
import { calculateSessionCost, calculateDurationInMinutes } from '../utils/calculateBill';
import toast from 'react-hot-toast';

interface AppContextType {
  data: AppData;
  addBranch: (branch: Omit<Branch, 'id' | 'createdAt'>) => void;
  updateBranch: (id: string, branch: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;
  
  addChild: (child: Omit<Child, 'id' | 'createdAt'>) => Child;
  updateChild: (id: string, child: Partial<Child>) => void;
  
  addSession: (session: Omit<Session, 'id' | 'status' | 'checkOut' | 'durationMinutes' | 'totalSessionCost'>) => void;
  updateSession: (id: string, session: Partial<Session>) => void;
  completeSession: (id: string, activeShiftId?: string | null) => void;
  
  addMenuItem: (item: Omit<MenuItem, 'id' | 'createdAt'>) => void;
  updateMenuItem: (id: string, item: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  
  addCafeteriaOrder: (order: Omit<CafeteriaOrder, 'id' | 'createdAt'>) => void;
  updateCafeteriaOrder: (id: string, items: CafeteriaOrder['items'], totalAmount: number) => void;
  completeCafeteriaOrder: (id: string, activeShiftId?: string | null) => void;
  deleteCafeteriaOrder: (id: string) => void;
  
  addFinanceEntry: (entry: Omit<FinanceEntry, 'id' | 'createdAt'>) => void;
  
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  
  addShiftConfig: (config: Omit<ShiftConfig, 'id' | 'createdAt'>) => void;
  updateShiftConfig: (id: string, config: Partial<ShiftConfig>) => void;
  deleteShiftConfig: (id: string) => void;
  openShift: (shiftLog: Omit<ShiftLog, 'id' | 'openedAt' | 'closedAt' | 'closingBalance' | 'expectedClosingBalance' | 'status'>) => void;
  closeShift: (id: string, closingBalance: number, notes?: string) => void;

  resetAllData: () => void;
  addToast: (message: string, type: ToastType) => void;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rawData, setData] = useLocalStorage<AppData>('kidsarea_data', INITIAL_DATA);

  // Sanitize data to ensure all required fields exist (migration safety)
  const data = React.useMemo(() => ({
    ...INITIAL_DATA,
    ...rawData,
    // Ensure nested objects/arrays are preserved if they were missing
    users: rawData.users || INITIAL_DATA.users,
    branches: rawData.branches || INITIAL_DATA.branches,
    children: rawData.children || INITIAL_DATA.children,
    sessions: rawData.sessions || INITIAL_DATA.sessions,
    cafeteriaMenuItems: rawData.cafeteriaMenuItems || INITIAL_DATA.cafeteriaMenuItems,
    cafeteriaOrders: rawData.cafeteriaOrders || INITIAL_DATA.cafeteriaOrders,
    financeEntries: rawData.financeEntries || INITIAL_DATA.financeEntries,
    shiftConfigs: rawData.shiftConfigs || INITIAL_DATA.shiftConfigs || [],
    shifts: rawData.shifts || INITIAL_DATA.shifts || [],
  }), [rawData]);

  const addToast = (message: string, type: ToastType) => {
    switch(type) {
      case 'success': toast.success(message); break;
      case 'error': toast.error(message); break;
      default: toast(message);
    }
  };

  const addBranch = (branch: Omit<Branch, 'id' | 'createdAt'>) => {
    const newBranch: Branch = {
      ...branch,
      id: `branch_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setData(prev => ({ ...prev, branches: [...(prev.branches || []), newBranch] }));
  };

  const updateBranch = (id: string, branch: Partial<Branch>) => {
    setData(prev => ({
      ...prev,
      branches: (prev.branches || []).map(b => b.id === id ? { ...b, ...branch } : b)
    }));
  };

  const deleteBranch = (id: string) => {
    setData(prev => ({
      ...prev,
      branches: (prev.branches || []).filter(b => b.id !== id)
    }));
  };

  const addChild = (child: Omit<Child, 'id' | 'createdAt'>) => {
    const id = `child_${Date.now()}`;
    const newChild: Child = {
      ...child,
      id,
      createdAt: new Date().toISOString(),
    };
    
    // Use functional update to ensure we are working with the latest state
    setData(prev => {
      const updatedChildren = [...(prev.children || []), newChild];
      return { ...prev, children: updatedChildren };
    });
    
    return newChild;
  };

  const updateChild = (id: string, child: Partial<Child>) => {
    setData(prev => ({
      ...prev,
      children: (prev.children || []).map(c => c.id === id ? { ...c, ...child } : c)
    }));
  };

  const addSession = (session: Omit<Session, 'id' | 'status' | 'checkOut' | 'durationMinutes' | 'totalSessionCost'>) => {
    const newSession: Session = {
      ...session,
      id: `session_${Date.now()}`,
      status: 'active',
      checkOut: null,
      durationMinutes: null,
      totalSessionCost: null,
    };
    setData(prev => ({ ...prev, sessions: [...(prev.sessions || []), newSession] }));
  };

  const updateSession = (id: string, session: Partial<Session>) => {
    setData(prev => ({
      ...prev,
      sessions: (prev.sessions || []).map(s => s.id === id ? { ...s, ...session } : s)
    }));
  };

  const completeSession = (id: string, activeShiftId?: string | null) => {
    const now = new Date().toISOString();
    const sessionToUpdate = data.sessions.find(s => s.id === id);
    if (!sessionToUpdate) return;

    // Use passed activeShiftId if available, otherwise fallback to check-in shiftId
    const resolvedShiftId = activeShiftId !== undefined ? activeShiftId : sessionToUpdate.shiftId;
    const totalCost = calculateSessionCost({ ...sessionToUpdate, checkOut: now });
    const duration = calculateDurationInMinutes(sessionToUpdate.checkIn, now);

    setData(prev => ({
      ...prev,
      sessions: (prev.sessions || []).map(s => s.id === id ? {
        ...s,
        status: 'completed',
        checkOut: now,
        durationMinutes: duration,
        totalSessionCost: totalCost,
        shiftId: resolvedShiftId
      } : s),
      financeEntries: [...(prev.financeEntries || []), {
        id: `fin_${Date.now()}`,
        branchId: sessionToUpdate.branchId,
        type: 'session_revenue',
        amount: totalCost,
        description: `إيراد جلسة — ${
          sessionToUpdate.childIds && sessionToUpdate.childIds.length > 0
            ? sessionToUpdate.childIds.map(cid => prev.children?.find(c => c.id === cid)?.name || 'غير معروف').join('، ')
            : (prev.children?.find(c => c.id === sessionToUpdate.childId)?.name || 'غير معروف')
        } — ${prev.branches?.find(b => b.id === sessionToUpdate.branchId)?.name || ''} — مدة ${duration} دقيقة`,
        referenceId: id,
        referenceType: 'session',
        createdAt: now,
        createdBy: 'system',
        shiftId: resolvedShiftId
      }]
    }));
    
    addToast(`انتهت الجلسة — الإجمالي: ${totalCost} ج`, 'success');
  };

  const addMenuItem = (item: Omit<MenuItem, 'id' | 'createdAt'>) => {
    setData(prev => ({
      ...prev,
      cafeteriaMenuItems: [...(prev.cafeteriaMenuItems || []), {
        ...item,
        id: `item_${Date.now()}`,
        createdAt: new Date().toISOString()
      }]
    }));
  };

  const updateMenuItem = (id: string, item: Partial<MenuItem>) => {
    setData(prev => ({
      ...prev,
      cafeteriaMenuItems: (prev.cafeteriaMenuItems || []).map(i => i.id === id ? { ...i, ...item } : i)
    }));
  };

  const deleteMenuItem = (id: string) => {
    setData(prev => ({
      ...prev,
      cafeteriaMenuItems: (prev.cafeteriaMenuItems || []).filter(i => i.id !== id)
    }));
  };

  const addCafeteriaOrder = (order: Omit<CafeteriaOrder, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    const orderId = `order_${Date.now()}`;
    const newOrder: CafeteriaOrder = {
      ...order,
      id: orderId,
      createdAt: now,
      status: order.status || 'completed'
    };

    setData(prev => {
      const financeEntries = [...(prev.financeEntries || [])];
      
      // Only record finance entry if status is completed
      if (newOrder.status === 'completed') {
        const childName = order.childId 
          ? (prev.children?.find(c => c.id === order.childId)?.name || 'غير معروف')
          : (order.customerName || 'زبون كافيه خارجي');
          
        financeEntries.push({
          id: `fin_${Date.now()}_caf`,
          branchId: order.branchId,
          type: 'cafeteria_revenue',
          amount: order.totalAmount,
          description: `إيراد كافتيريا — ${childName} — ${order.items.map(i => i.qty + ' ' + i.menuItemName).join(', ')}`,
          referenceId: orderId,
          referenceType: 'cafeteria',
          createdAt: now,
          createdBy: order.createdBy,
          shiftId: order.shiftId
        });
      }

      return {
        ...prev,
        cafeteriaOrders: [...(prev.cafeteriaOrders || []), newOrder],
        financeEntries
      };
    });
  };

  const updateCafeteriaOrder = (id: string, items: CafeteriaOrder['items'], totalAmount: number) => {
    setData(prev => ({
      ...prev,
      cafeteriaOrders: (prev.cafeteriaOrders || []).map(o => 
        o.id === id 
          ? { ...o, items, totalAmount } 
          : o
      )
    }));
  };

  const completeCafeteriaOrder = (id: string, activeShiftId?: string | null) => {
    const now = new Date().toISOString();
    
    setData(prev => {
      const order = prev.cafeteriaOrders?.find(o => o.id === id);
      if (!order) return prev;
      
      const resolvedShiftId = activeShiftId !== undefined ? activeShiftId : order.shiftId;
      const childName = order.childId 
        ? (prev.children?.find(c => c.id === order.childId)?.name || 'غير معروف')
        : (order.customerName || 'زبون كافيه خارجي');

      const updatedOrders = (prev.cafeteriaOrders || []).map(o => 
        o.id === id 
          ? { ...o, status: 'completed' as const, shiftId: resolvedShiftId } 
          : o
      );

      const financeEntries = [...(prev.financeEntries || []), {
        id: `fin_${Date.now()}_caf`,
        branchId: order.branchId,
        type: 'cafeteria_revenue' as const,
        amount: order.totalAmount,
        description: `إيراد كافتيريا — ${childName} — ${order.items.map(i => i.qty + ' ' + i.menuItemName).join(', ')}`,
        referenceId: id,
        referenceType: 'cafeteria' as const,
        createdAt: now,
        createdBy: order.createdBy,
        shiftId: resolvedShiftId
      }];

      return {
        ...prev,
        cafeteriaOrders: updatedOrders,
        financeEntries
      };
    });
    
    addToast('تم تحصيل الحساب وإغلاق الفاتورة بنجاح', 'success');
  };

  const deleteCafeteriaOrder = (id: string) => {
    setData(prev => ({
      ...prev,
      cafeteriaOrders: (prev.cafeteriaOrders || []).filter(o => o.id !== id),
      financeEntries: (prev.financeEntries || []).filter(f => f.referenceId !== id)
    }));
    addToast('تم حذف الطلب بنجاح', 'success');
  };

  const addFinanceEntry = (entry: Omit<FinanceEntry, 'id' | 'createdAt'>) => {
    setData(prev => ({
      ...prev,
      financeEntries: [...(prev.financeEntries || []), {
        ...entry,
        id: `fin_${Date.now()}`,
        createdAt: new Date().toISOString()
      }]
    }));
  };

  const addUser = (user: Omit<User, 'id' | 'createdAt'>) => {
    setData(prev => ({
      ...prev,
      users: [...(prev.users || []), {
        ...user,
        id: `user_${Date.now()}`,
        createdAt: new Date().toISOString()
      }]
    }));
  };

  const updateUser = (id: string, user: Partial<User>) => {
    setData(prev => ({
      ...prev,
      users: (prev.users || []).map(u => u.id === id ? { ...u, ...user } : u)
    }));
  };

  const addShiftConfig = (config: Omit<ShiftConfig, 'id' | 'createdAt'>) => {
    setData(prev => ({
      ...prev,
      shiftConfigs: [...(prev.shiftConfigs || []), {
        ...config,
        id: `config_${Date.now()}`,
        createdAt: new Date().toISOString()
      }]
    }));
    addToast('تمت إضافة تهيئة شيفت بنجاح', 'success');
  };

  const updateShiftConfig = (id: string, config: Partial<ShiftConfig>) => {
    setData(prev => ({
      ...prev,
      shiftConfigs: (prev.shiftConfigs || []).map(c => c.id === id ? { ...c, ...config } : c)
    }));
  };

  const deleteShiftConfig = (id: string) => {
    setData(prev => ({
      ...prev,
      shiftConfigs: (prev.shiftConfigs || []).filter(c => c.id !== id)
    }));
    addToast('تم حذف تهيئة شيفت بنجاح', 'success');
  };

  const openShift = (shiftLog: Omit<ShiftLog, 'id' | 'openedAt' | 'closedAt' | 'closingBalance' | 'expectedClosingBalance' | 'status'>) => {
    const newShift: ShiftLog = {
      ...shiftLog,
      id: `shift_${Date.now()}`,
      openedAt: new Date().toISOString(),
      closedAt: null,
      closingBalance: null,
      expectedClosingBalance: null,
      status: 'active'
    };
    setData(prev => ({
      ...prev,
      shifts: [...(prev.shifts || []), newShift]
    }));
    addToast(`تم فتح شيفت "${shiftLog.shiftName}" بنجاح`, 'success');
  };

  const closeShift = (id: string, closingBalance: number, notes?: string) => {
    const now = new Date().toISOString();
    
    const shift = data.shifts?.find(s => s.id === id);
    if (!shift) return;

    const shiftFinance = data.financeEntries?.filter(f => f.shiftId === id) || [];
    const totalRevenues = shiftFinance
      .filter(f => f.type === 'session_revenue' || f.type === 'cafeteria_revenue')
      .reduce((sum, f) => sum + f.amount, 0);
    const totalExpenses = shiftFinance
      .filter(f => f.type === 'company_expense')
      .reduce((sum, f) => sum + f.amount, 0);

    const expectedClosing = shift.openingBalance + totalRevenues - totalExpenses;

    setData(prev => ({
      ...prev,
      shifts: (prev.shifts || []).map(s => s.id === id ? {
        ...s,
        status: 'closed',
        closedAt: now,
        closingBalance: closingBalance,
        expectedClosingBalance: expectedClosing,
        notes: notes
      } : s)
    }));

    const discrepancy = closingBalance - expectedClosing;
    if (discrepancy === 0) {
      addToast('تم إغلاق شيفت بنجاح ومطابقة الصندوق!', 'success');
    } else if (discrepancy < 0) {
      addToast(`تم إغلاق شيفت مع وجود عجز قدره ${Math.abs(discrepancy)} ج.`, 'error');
    } else {
      addToast(`تم إغلاق شيفت مع وجود زيادة قدرها ${discrepancy} ج.`, 'warning');
    }
  };

  const resetAllData = () => {
    setData(prev => ({
      ...prev,
      children: [],
      sessions: [],
      cafeteriaMenuItems: prev.cafeteriaMenuItems || [], // Usually keep menu items? User said "all transactions and dealings", maybe keep menu but clear orders/sessions/children
      cafeteriaOrders: [],
      financeEntries: []
    }));
    addToast('تم حذف كافة البيانات بنجاح', 'success');
  };

  return (
    <AppContext.Provider value={{
      data,
      addBranch, updateBranch, deleteBranch,
      addChild, updateChild,
      addSession, updateSession, completeSession,
      addMenuItem, updateMenuItem, deleteMenuItem,
      addCafeteriaOrder, updateCafeteriaOrder, completeCafeteriaOrder, deleteCafeteriaOrder,
      addFinanceEntry,
      addUser, updateUser,
      addShiftConfig, updateShiftConfig, deleteShiftConfig,
      openShift, closeShift,
      resetAllData,
      addToast
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
