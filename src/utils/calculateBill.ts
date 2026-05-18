import { Session } from '../types/session.types';

export const calculateSessionCost = (session: Session): number => {
  const childrenCount = session.childIds && session.childIds.length > 0 
    ? session.childIds.length 
    : (session.childId ? 1 : 1);

  let baseCost = 0;

  if (session.sessionType === 'open') {
    baseCost = (session.fixedPrice || 0) * childrenCount;
  } else {
    // Hourly session
    let durationMs = 0;
    if (!session.checkOut) {
      durationMs = Date.now() - new Date(session.checkIn).getTime();
    } else {
      durationMs = new Date(session.checkOut).getTime() - new Date(session.checkIn).getTime();
    }
    
    const durationMinutes = Math.ceil(durationMs / 60000);
    const durationHours = durationMinutes / 60;
    baseCost = Math.ceil(durationHours * session.pricePerHour) * childrenCount;
  }

  // Apply discount if present
  if (session.discountPercent) {
    const discountAmount = (baseCost * session.discountPercent) / 100;
    return Math.ceil(baseCost - discountAmount);
  }

  return baseCost;
};

export const calculateDurationInMinutes = (checkIn: string, checkOut: string): number => {
  const durationMs = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.max(0, Math.ceil(durationMs / 60000));
};

