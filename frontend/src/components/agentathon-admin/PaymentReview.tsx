import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { PaymentStatus, SubmissionStatus } from '../../types/agentathon';
import { StatusBadge } from './StatusBadge';

interface PaymentReviewProps {
  paymentStatus: PaymentStatus;
  teamStatus: SubmissionStatus;
  busy: boolean;
  onVerify: () => void;
  onInvalidate: () => void;
}

export const PaymentReview: React.FC<PaymentReviewProps> = ({
  paymentStatus,
  teamStatus,
  busy,
  onVerify,
  onInvalidate,
}) => {
  const isTerminalTeam = teamStatus !== 'PENDING';

  return (
    <div className="border border-white/15 bg-[#0b1118] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h3 className="font-heading text-base font-bold text-white">Payment Verification</h3>
          <p className="mt-0.5 text-xs text-neutral-400">
            Review all uploaded member payment screenshots before verifying. Approval requires verified payment.
          </p>
        </div>
        <StatusBadge status={paymentStatus} />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy || isTerminalTeam || paymentStatus === 'VERIFIED'}
          onClick={onVerify}
          className="inline-flex items-center gap-2 border border-emerald-500/60 bg-emerald-950/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300 transition-colors hover:bg-emerald-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Verify Payment</span>
        </button>

        <button
          type="button"
          disabled={busy || isTerminalTeam || paymentStatus === 'INVALID'}
          onClick={onInvalidate}
          className="inline-flex items-center gap-2 border border-red-500/60 bg-red-950/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-300 transition-colors hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
          <span>Mark Payment as Invalid</span>
        </button>
      </div>
    </div>
  );
};
