export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  isAvailable: boolean;
  createdAt: string;
}

export interface CafeteriaOrder {
  id: string;
  childId: string | null;
  customerName?: string;
  status?: 'pending' | 'completed';
  branchId: string;
  sessionId: string | null;
  items: {
    menuItemId: string;
    menuItemName: string;
    qty: number;
    unitPrice: number;
    subtotal: number;
  }[];
  totalAmount: number;
  createdAt: string;
  createdBy: string;
  shiftId?: string | null;
  discountPercent?: number; // New: discount percentage
}
