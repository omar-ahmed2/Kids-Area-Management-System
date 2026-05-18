import React from 'react';
import { motion } from 'framer-motion';
import { FaUtensils, FaBoxOpen, FaPlusCircle, FaCheckCircle } from 'react-icons/fa';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface MenuItemFormSectionProps {
  itemForm: {
    name: string;
    category: string;
    price: string;
    isAvailable: boolean;
  };
  setItemForm: (val: any) => void;
  editingItem: any;
  categories: string[];
  getCategoryIcon: (cat: string) => React.ReactNode;
  handleItemSubmit: (e: React.FormEvent) => void;
  handleCloseItemForm: () => void;
}

export const MenuItemFormSection: React.FC<MenuItemFormSectionProps> = ({
  itemForm,
  setItemForm,
  editingItem,
  categories,
  getCategoryIcon,
  handleItemSubmit,
  handleCloseItemForm
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="bg-emerald-50/10 border-t border-gray-100"
    >
      <div className="p-8">
        <div className="mb-8 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-200">
            <FaUtensils size={20} />
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900 font-display italic">{editingItem ? 'تعديل الصنف' : 'صنف جديد في المنيو'}</h2>
            <p className="text-xs text-gray-400 font-bold">إضافة أصناف جديدة متاحة للطلب في الكافتيريا</p>
          </div>
        </div>

        <form onSubmit={handleItemSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
          <div className="space-y-6">
            <Input 
               label="اسم الصنف *" 
               required 
               value={itemForm.name}
               onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
               placeholder="عصير برتقال، شيبسي، إلخ..."
               icon={<span className="text-emerald-400"><FaBoxOpen /></span>}
               className="bg-white"
            />
            <Input 
               label="السعر (ج) *" 
               type="number" 
               required 
               value={itemForm.price}
               onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
               placeholder="0.00"
               icon={<span className="text-emerald-400"><FaPlusCircle /></span>}
               className="bg-white"
            />
          </div>

          <div className="space-y-6">
            <div className="flex flex-col gap-3">
              <label className="text-sm font-black text-gray-700 mr-1">اختر التصنيف المناسب *</label>
              <div className="grid grid-cols-2 gap-3">
                 {categories.map(cat => (
                   <button 
                    key={cat}
                    type="button"
                    onClick={() => setItemForm({ ...itemForm, category: cat })}
                    className={`py-3.5 rounded-2xl text-xs font-black transition-all border-2 flex items-center justify-center gap-3 ${itemForm.category === cat ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white border-gray-100 text-gray-400 hover:border-emerald-200 hover:text-emerald-600'}`}
                   >
                     <span className="text-lg">{getCategoryIcon(cat)}</span>
                     {cat}
                   </button>
                 ))}
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-gray-200 h-[58px] cursor-pointer hover:border-emerald-200 transition-colors" onClick={() => setItemForm({ ...itemForm, isAvailable: !itemForm.isAvailable })}>
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${itemForm.isAvailable ? 'bg-emerald-500 shadow-md shadow-emerald-100' : 'bg-gray-200'}`}>
                 {itemForm.isAvailable && <span className="text-white text-[10px]"><FaCheckCircle /></span>}
              </div>
              <span className="font-black text-gray-700 select-none text-sm">هذا الصنف متوفر للطلب الآن</span>
            </div>
          </div>

          <div className="md:col-span-2 pt-6 flex flex-col sm:flex-row gap-4 border-t border-gray-100 mt-2">
            <Button type="submit" className="px-12 h-12 shadow-lg shadow-emerald-200 font-black" variant="secondary">
               {editingItem ? 'حفظ التعديلات' : 'إضافة الصنف الآن'}
            </Button>
            <Button variant="outline" className="px-12 h-12 border-gray-200 text-gray-500 font-bold" onClick={handleCloseItemForm}>تراجع</Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};
