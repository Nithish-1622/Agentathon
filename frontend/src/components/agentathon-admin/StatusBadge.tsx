import React from 'react';
import type { EmailStatus, PaymentStatus, SubmissionStatus } from '../../types/agentathon';

type AnyStatus = SubmissionStatus | PaymentStatus | EmailStatus | string;

const STATUS_STYLES: Record<string, { classes: string; label: string }> = {
  PENDING: {
    classes: 'border-amber-500/40 bg-amber-950/35 text-amber-300',
    label: 'Pending Review',
  },
  APPROVED: {
    classes: 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300',
    label: 'Approved',
  },
  REJECTED: {
    classes: 'border-red-500/40 bg-red-950/35 text-red-300',
    label: 'Rejected',
  },
  PENDING_VERIFICATION: {
    classes: 'border-amber-500/40 bg-amber-950/35 text-amber-300',
    label: 'Pending Verification',
  },
  VERIFIED: {
    classes: 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300',
    label: 'Verified',
  },
  INVALID: {
    classes: 'border-red-500/40 bg-red-950/35 text-red-300',
    label: 'Invalid',
  },
  QUEUED: {
    classes: 'border-amber-500/40 bg-amber-950/35 text-amber-300',
    label: 'Queued',
  },
  PROCESSING: {
    classes: 'border-sky-500/40 bg-sky-950/35 text-sky-300',
    label: 'Processing',
  },
  SENT: {
    classes: 'border-emerald-500/40 bg-emerald-950/35 text-emerald-300',
    label: 'Sent',
  },
  FAILED: {
    classes: 'border-red-500/40 bg-red-950/35 text-red-300',
    label: 'Failed',
  },
};

export const StatusBadge: React.FC<{ status: AnyStatus }> = ({ status }) => {
  const style = STATUS_STYLES[status] || {
    classes: 'border-white/20 bg-white/5 text-neutral-300',
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${style.classes}`}
    >
      {style.label}
    </span>
  );
};
