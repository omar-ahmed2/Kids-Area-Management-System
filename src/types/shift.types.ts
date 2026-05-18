export interface ShiftConfig {
  id: string;
  name: string;          // e.g., "شيفت الصباح", "شيفت المساء", "الشيفت الإضافي"
  startTime: string;     // format "HH:MM", e.g., "08:00"
  endTime: string;       // format "HH:MM", e.g., "16:00"
  branchId: string;      // associated branch
  isActive: boolean;
  createdAt: string;
}

export interface ShiftLog {
  id: string;
  shiftConfigId: string | null;
  shiftName: string;
  userId: string;
  userName: string;
  branchId: string;
  branchName: string;
  openedAt: string;             // ISO String
  closedAt: string | null;      // ISO String
  openingBalance: number;
  closingBalance: number | null;
  expectedClosingBalance: number | null;
  status: 'active' | 'closed';
  notes?: string;
}
