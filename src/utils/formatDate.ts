export const formatDate = (date: string | Date | null): string => {
  if (!date) return '-';
  const d = new Date(date);
  return d.toLocaleDateString('ar-EG', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatTime = (date: string | Date | null): string => {
  if (!date) return '-';
  const d = new Date(date);
  return d.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatDateTime = (date: string | Date | null): string => {
  if (!date) return '-';
  return `${formatDate(date)} - ${formatTime(date)}`;
};

export const formatDuration = (minutes: number | null): string => {
  if (minutes === null) return '-';
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  const hText = hours > 0 ? `${hours} س ` : '';
  const mText = remainingMinutes > 0 ? `${remainingMinutes} د` : '';
  
  return (hText + mText).trim() || 'أقل من دقيقة';
};
