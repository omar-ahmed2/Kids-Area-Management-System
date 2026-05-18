export type FinanceEntryType =
  | 'session_revenue'
  | 'cafeteria_revenue'
  | 'company_expense';

export interface FinanceEntry {
  id: string;
  branchId: string;
  type: FinanceEntryType;
  amount: number;
  description: string;
  referenceId: string | null;
  referenceType: 'session' | 'cafeteria' | null;
  createdAt: string;
  createdBy: string;
  shiftId?: string | null;
}
