import React from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface ApprovalDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ApprovalDialog: React.FC<ApprovalDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  busy,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md border border-white/20 bg-[#0b1118] p-6 shadow-2xl">
        <div className="flex items-center gap-2.5 text-emerald-400">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <h3 className="font-heading text-lg font-bold text-white">{title}</h3>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-neutral-300">{description}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="border border-white/20 bg-[#060a0e] px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300 hover:border-gold-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 border border-emerald-500 bg-emerald-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
