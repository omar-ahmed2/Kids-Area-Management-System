import React from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { 
  FaGlassMartiniAlt, FaCookieBite, FaUtensils, 
  FaBoxOpen, FaEdit, FaTrash, FaCoffee 
} from 'react-icons/fa';
import { formatCurrency } from '../../utils/formatCurrency';
import { MenuItem } from '../../types/cafeteria.types';

interface MenuGridProps {
  items: MenuItem[];
  onEdit: (item: MenuItem) => void;
  onDelete: (id: string) => void;
  onAddItem: () => void;
}

export const MenuGrid: React.FC<MenuGridProps> = ({ items, onEdit, onDelete, onAddItem }) => {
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map(item => (
        <div key={item.id} className="bg-white p-6 rounded-[var(--radius-card)] shadow-[var(--shadow-card)] flex flex-col gap-4 border-r-4 border-emerald-500 card-enter hover:shadow-[var(--shadow-hover)] transition-all group">
           <div className="flex justify-between items-start">
              <Badge variant={getCategoryBadgeColor(item.category) as any}>
                <span className="flex items-center gap-1.5">{getCategoryIcon(item.category)} {item.category}</span>
              </Badge>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => onEdit(item)} className="p-1.5 text-indigo-500 hover:bg-indigo-50 rounded-lg">
                  <FaEdit size={14} />
                </button>
                <button onClick={() => onDelete(item.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg">
                  <FaTrash size={14} />
                </button>
              </div>
           </div>
           <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)] font-display mb-1">{item.name}</h3>
              <p className="text-2xl font-black text-emerald-600">{formatCurrency(item.price)}</p>
           </div>
           <div className="flex items-center justify-between pt-2 border-t border-[var(--border-light)]">
              <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">{item.isAvailable ? 'متاح بالفرع' : 'غير متوفر حالياً'}</span>
              <div className={`w-3 h-3 rounded-full ${item.isAvailable ? 'bg-emerald-500' : 'bg-rose-500'}`} />
           </div>
           
           <div className="flex gap-2">
               <Button variant="ghost" size="sm" fullWidth className="text-indigo-500 font-bold" onClick={() => onEdit(item)}>تعديل</Button>
               <Button variant="ghost" size="sm" fullWidth className="text-rose-500 font-bold" onClick={() => onDelete(item.id)}>حذف</Button>
           </div>
        </div>
      ))}
      
      {items.length === 0 && (
        <div className="col-span-full py-24 text-center bg-white rounded-[var(--radius-card)] shadow-[var(--shadow-card)] border border-gray-100">
           <span className="mx-auto mb-6 text-indigo-100 flex justify-center"><FaCoffee size={64} /></span>
           <p className="text-xl font-black font-display text-gray-900 italic">قائمة الطعام فارغة تماماً</p>
           <Button variant="ghost" onClick={onAddItem} className="mt-4 text-indigo-600 font-black">أضف أول صنف للمنيو الآن</Button>
        </div>
      )}
    </div>
  );
};
