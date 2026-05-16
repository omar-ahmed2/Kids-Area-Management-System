import React, { useMemo } from 'react';
import { useLiveTimer } from '../../hooks/useLiveTimer';
import { Session } from '../../types/session.types';
import { useAppContext } from '../../context/AppContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { FaClock, FaSignOutAlt, FaCoffee, FaUser } from 'react-icons/fa';
import { formatTime } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';

interface SessionCardProps {
  session: Session;
  onCheckOut: (id: string) => void;
  onAddCafeteria: (sessionId: string, childId: string) => void;
  onExtendSession: (id: string) => void;
}

export const SessionCard: React.FC<SessionCardProps> = React.memo(({ 
  session, 
  onCheckOut, 
  onAddCafeteria,
  onExtendSession
}) => {
  const { data } = useAppContext();
  const timer = useLiveTimer(session.checkIn);
  
  const child = data.children.find(c => c.id === session.childId);
  const branch = data.branches.find(b => b.id === session.branchId);

  // Alert condition: e.g., > 1h 55m for hourly, or > 2h for open
  const shouldAlert = useMemo(() => {
    if (session.sessionType === 'hourly') {
       // Assuming 2 hours limit default for timed, alert at 1h 55m
       return timer.hours === 1 && timer.minutes >= 55;
    }
    // Open sessions: alert at 2h
    return timer.hours >= 2;
  }, [timer.hours, timer.minutes, session.sessionType]);

  // Dynamic border based on alert
  const borderColor = shouldAlert ? 'border-[var(--accent-rose)]' : 'border-indigo-500';

  // Calculate live cost for hourly sessions
  const liveCost = useMemo(() => {
    if (session.sessionType === 'open') return session.fixedPrice || 0;
    const hours = timer.totalSeconds / 3600;
    return Math.ceil(hours * session.pricePerHour);
  }, [timer.totalSeconds, session.pricePerHour, session.sessionType, session.fixedPrice]);

  // Dynamic color based on time
  const timeColor = useMemo(() => {
    if (shouldAlert) return 'text-[var(--accent-rose)] font-black animate-pulse';
    if (timer.hours >= 3) return 'text-[var(--accent-rose)]';
    if (timer.hours >= 2) return 'text-[var(--accent-orange)]';
    return 'text-[var(--accent-primary)]';
  }, [timer.hours, shouldAlert]);

  return (
    <div className={`bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] p-6 flex flex-col gap-4 border-r-4 ${borderColor} hover:shadow-[var(--shadow-hover)] transition-all card-enter group`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-[var(--accent-primary)] text-2xl font-bold group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
            {child?.name.charAt(0) || <FaUser size={20} />}
          </div>
          <div>
            <h3 className="font-bold text-[var(--text-primary)] font-display text-lg">{child?.name}</h3>
            <p className="text-xs text-[var(--text-muted)] font-bold">{child?.parentPhone}</p>
          </div>
        </div>
        <Badge variant={session.sessionType === 'hourly' ? 'blue' : 'purple'}>
          {session.sessionType === 'hourly' ? 'بالساعة' : 'يوم مفتوح'}
        </Badge>
      </div>

      {shouldAlert && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs font-black animate-bounce flex items-center justify-between">
             <span>⚠️ اقتربت نهاية الجلسة!</span>
             <Button variant="danger" size="sm" className="h-6 text-[10px]" onClick={() => onExtendSession(session.id)}>تمديد</Button>
          </div>
      )}

      <div className="bg-[var(--bg-tertiary)] bg-opacity-50 p-4 rounded-xl flex flex-col gap-2">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-secondary)]">
              <span className={`text-indigo-400 ${shouldAlert ? 'animate-pulse' : ''}`}><FaClock /></span>
              <span className={timeColor}>الآن: {timer.hours} س {timer.minutes} د {timer.seconds} ث</span>
           </div>
           <span className={`font-extrabold text-lg ${timeColor}`}>
              {formatCurrency(liveCost)}
           </span>
        </div>
        <p className="text-[10px] text-[var(--text-muted)] font-bold">
           بدأت الساعة: {formatTime(session.checkIn)} {branch ? `— فرع: ${branch.name}` : ''}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-2">
         <Button 
           variant="teal" 
           size="sm" 
           className="gap-2"
           onClick={() => onAddCafeteria(session.id, session.childId)}
         >
           <FaCoffee size={14} /> إضافة بوفيه
         </Button>
         <Button 
           variant="danger" 
           size="sm" 
           className="gap-2"
           onClick={() => onCheckOut(session.id)}
         >
           <FaSignOutAlt size={14} /> خروج
         </Button>
      </div>
    </div>
  );
});
