import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { FaExclamationTriangle } from 'react-icons/fa';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  type?: 'danger' | 'warning' | 'info';
  confirmLabel?: string;
  cancelLabel?: string;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'danger',
  confirmLabel = 'تأكيد الحذف',
  cancelLabel = 'إلغاء'
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex gap-4 justify-end">
          <Button variant="ghost" onClick={onClose}>{cancelLabel}</Button>
          <Button 
            variant={type === 'danger' ? 'danger' : 'primary'} 
            onClick={() => { onConfirm(); onClose(); }}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="flex gap-4">
        <div className={`p-4 rounded-full h-fit ${type === 'danger' ? 'bg-rose-100 text-rose-500' : 'bg-amber-100 text-amber-500'}`}>
          <FaExclamationTriangle size={24} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">{title}</h3>
          <p className="text-[var(--text-secondary)] font-medium leading-relaxed">{message}</p>
        </div>
      </div>
    </Modal>
  );
};
