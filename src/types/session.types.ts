export type SessionType = 'hourly' | 'open';
export type SessionStatus = 'active' | 'completed' | 'overtime';

export interface Session {
  id: string;
  childId?: string; // Kept for backwards compatibility
  childIds: string[]; // New: support multiple children
  parentPhone?: string; // New: identify parent
  branchId: string;
  sessionType: SessionType;
  pricePerHour: number;        // Set manually at check-in for hourly sessions
  fixedPrice: number | null;   // Set manually for open/day sessions
  checkIn: string;             // ISO string
  checkOut: string | null;
  durationMinutes: number | null;   // Calculated on checkout
  totalSessionCost: number | null;  // Calculated on checkout
  status: SessionStatus;
  notes: string;
  createdBy: string;
  shiftId?: string | null;
  discountPercent?: number; // New: discount percentage
}
