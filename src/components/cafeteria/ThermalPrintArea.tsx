import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate, formatTime } from '../../utils/formatDate';
import { CafeteriaOrder } from '../../types/cafeteria.types';
import { Branch } from '../../types/branch.types';

interface ThermalPrintAreaProps {
  order: CafeteriaOrder;
  branch?: Branch;
  cashierName: string;
  customerName: string;
  sequentialNumber: number;
}

export const ThermalPrintArea: React.FC<ThermalPrintAreaProps> = ({
  order,
  branch,
  cashierName,
  customerName,
  sequentialNumber
}) => {
  return (
    <div id="thermal-print-area" className="hidden print:block text-black bg-white p-4 font-mono text-[12px] leading-tight text-right w-[80mm] max-w-[80mm] mx-auto" style={{ direction: 'rtl' }}>
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden !important;
          }
          #thermal-print-area, #thermal-print-area * {
            visibility: visible !important;
          }
          #thermal-print-area {
            position: absolute !important;
            left: 0 !important;
            right: 0 !important;
            top: 0 !important;
            width: 76mm !important;
            max-width: 76mm !important;
            margin: 0 auto !important;
            padding: 2mm !important;
            color: #000 !important;
            background: #fff !important;
          }
          @page {
            size: 80mm auto;
            margin: 0 !important;
          }
        }
      `}} />
      
      {/* Header */}
      <div className="text-center space-y-1 mb-3">
        <h2 className="text-base font-bold tracking-tight">كافتيريا Kids Area</h2>
        <p className="text-[10px] font-bold">{branch?.name || 'الفرع الرئيسي'}</p>
        {branch?.phone && (
          <p className="text-[9px]">تليفون: {branch.phone}</p>
        )}
        <p className="text-[9px] text-gray-500">تاريخ الطباعة: {formatDate(new Date().toISOString())} - {formatTime(new Date().toISOString())}</p>
      </div>
      
      <div className="border-t border-dashed border-black my-2" />
      
      {/* Metadata */}
      <div className="space-y-1 text-[10px]">
        <div className="flex justify-between">
          <span>رقم الفاتورة:</span>
          <span className="font-bold font-mono">#{sequentialNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>التاريخ والوقت:</span>
          <span>{formatDate(order.createdAt)} {formatTime(order.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span>الكاشير:</span>
          <span>{cashierName}</span>
        </div>
        <div className="flex justify-between">
          <span>العميل / الطاولة:</span>
          <span className="font-bold">{customerName}</span>
        </div>
      </div>
      
      <div className="border-t border-dashed border-black my-2" />
      
      <table className="w-full text-[10px] text-right">
        <thead>
          <tr className="border-b border-black">
            <th className="pb-1 text-right">الصنف</th>
            <th className="pb-1 text-center w-10">الكمية</th>
            <th className="pb-1 text-left w-16">الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item: any, idx: number) => (
            <tr key={idx} className="border-b border-dotted border-gray-300">
              <td className="py-1">
                <span className="block font-bold">{item.menuItemName}</span>
                <span className="text-[8px] text-gray-700">@ {formatCurrency(item.unitPrice)}</span>
              </td>
              <td className="py-1 text-center font-bold">{item.qty}</td>
              <td className="py-1 text-left font-bold">{formatCurrency(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="border-t border-dashed border-black my-2" />
      
      <div className="space-y-1">
        {order.discountPercent ? (
          <>
            <div className="flex justify-between text-[10px]">
              <span>الإجمالي قبل الخصم:</span>
              <span>{formatCurrency(order.items.reduce((sum: number, i: any) => sum + i.subtotal, 0))}</span>
            </div>
            <div className="flex justify-between text-[10px] text-rose-600">
              <span>نسبة الخصم:</span>
              <span>{order.discountPercent}%</span>
            </div>
          </>
        ) : null}
        <div className="flex justify-between text-xs font-bold">
          <span>المبلغ المستحق:</span>
          <span>{formatCurrency(order.totalAmount)}</span>
        </div>
        <div className="flex justify-between text-[9px] text-gray-700">
          <span>طريقة الدفع:</span>
          <span>نقداً (Cash)</span>
        </div>
      </div>
      
      <div className="border-t border-dashed border-black my-3" />
      
      <div className="text-center space-y-0.5 text-[9px] text-gray-800">
        <p className="font-bold">شكراً لزيارتكم!</p>
        <p>نظام Kids Area لإدارة ألعاب الأطفال</p>
      </div>
    </div>
  );
};
