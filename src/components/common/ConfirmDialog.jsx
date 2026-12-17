import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed? This action cannot be undone.',
  confirmLabel = 'Confirm',
  tone = 'danger',
}) {
  const btnClass =
    tone === 'danger'
      ? 'bg-[#E45B5B] hover:bg-[#cc4a4a] text-white'
      : 'bg-[#078C91] hover:bg-[#06757a] text-white';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#E7ECF2] bg-white px-3.5 py-2 text-xs font-semibold text-[#172B45] hover:bg-[#F5F7FA] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${btnClass}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E45B5B]/10 text-[#E45B5B]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm leading-relaxed text-[#758397]">{message}</p>
      </div>
    </Modal>
  );
}
