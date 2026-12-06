import React, { useState } from 'react';
import { Loader2, XCircle } from 'lucide-react';

interface RejectionDialogProps {
  open: boolean;
  teamId: string;
  teamName: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export const RejectionDialog: React.FC<RejectionDialogProps> = ({
  open,
  teamId,
  teamName,
  busy,
  onCancel,
  onConfirm,
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 5) {
      setError('Please enter a clear rejection reason (at least 5 characters).');
      return;
    }
    setError(null);
    onConfirm(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md border border-red-500/50 bg-[#0d0d10] p-6 shadow-2xl"
      >
        <div className="flex items-center gap-2.5 text-red-400">
          <XCircle className="h-5 w-5" aria-hidden="true" />
          <h3 className="font-heading text-lg font-bold text-white">
            Reject Team {teamId}
          </h3>
        </div>
        <p className="mt-2 text-xs text-neutral-400">
          Rejecting <strong className="text-white">{teamName}</strong> is a terminal action and will
          automatically queue a rejection email containing the reason below.
        </p>

        <div className="mt-4">
          <label htmlFor="rejection-reason" className="mb-1.5 block text-xs font-bold uppercase text-white">
            Participant-Facing Rejection Reason <span className="text-[#dc2626]">*</span>
          </label>
          <textarea
            id="rejection-reason"
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain clearly why this submission was rejected..."
            className="w-full border border-white/20 bg-black p-3 text-sm text-white placeholder:text-neutral-500 focus:border-[#dc2626] focus:outline-none"
          />
          {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="border border-white/20 bg-black px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 border border-[#dc2626] bg-[#dc2626] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#b91c1c] disabled:opacity-50"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Confirm Rejection</span>
          </button>
        </div>
      </form>
    </div>
  );
};
