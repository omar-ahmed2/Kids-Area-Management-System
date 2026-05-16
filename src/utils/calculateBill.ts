import { Session } from '../types/session.types';

export const calculateSessionCost = (session: Session): number => {
  if (session.sessionType === 'open') {
    return session.fixedPrice || 0;
  }

  // Hourly session
  if (!session.checkOut) {
    // Current running cost
    const durationMs = Date.now() - new Date(session.checkIn).getTime();
    const durationHours = durationMs / 3600000;
    return Math.ceil(durationHours * session.pricePerHour);
  }

  const durationMs = new Date(session.checkOut).getTime() - new Date(session.checkIn).getTime();
  const durationMinutes = Math.ceil(durationMs / 60000);
  const durationHours = durationMinutes / 60;
  return Math.ceil(durationHours * session.pricePerHour);
};

export const calculateDurationInMinutes = (checkIn: string, checkOut: string): number => {
  const durationMs = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.max(0, Math.ceil(durationMs / 60000));
};
