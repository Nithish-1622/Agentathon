import React, { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, FileText, GitBranch, Globe } from 'lucide-react';
import { GlowDialog } from '../ui/glow-dialog';
import { submissionService } from '../../services/submissionService';

const DEFAULT_TICKET9_URL = 'https://www.theticket9.com/event/thiran-2027';

export interface RegistrationInstructionsModalProps {
  onClose: () => void;
}

export const RegistrationInstructionsModal: React.FC<RegistrationInstructionsModalProps> = ({
  onClose,
}) => {
  const [ticket9Url, setTicket9Url] = useState(DEFAULT_TICKET9_URL);

  useEffect(() => {
    let active = true;
    submissionService
      .getConfig()
      .then((cfg) => {
        if (active && cfg?.paymentGatewayUrl) {
          setTicket9Url(cfg.paymentGatewayUrl);
        }
      })
      .catch(() => {
        // Fall back to default Ticket9 URL if config fetch fails
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <GlowDialog title="Registration & Payment Instructions" onClose={onClose}>
      <div className="space-y-4 text-sm text-neutral-300" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Highlighted Mandatory Payment Callout */}
        <div className="rounded-xl border-2 border-[#dcae26] bg-[#dcae26]/15 p-4 shadow-[0_0_26px_rgba(220,174,38,0.22)] sm:p-5">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffcf67]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Important &middot; Mandatory for Every Teammate</span>
          </div>
          <p
            className="mt-2 text-base font-extrabold leading-snug text-white sm:text-lg"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Make payment on Ticket9{' '}
            <span className="text-[#ffcf67] underline decoration-[#dcae26]/70 underline-offset-4">
              for EACH member in your team
            </span>
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-neutral-200 sm:text-sm">
            Every teammate must complete their Ticket9 payment individually to receive the{' '}
            <strong className="text-white">One-Day Pass</strong> on the date of the event (
            <strong className="text-[#ffcf67]">28 Jan 2027</strong>).
          </p>
        </div>

        {/* Step Cards */}
        <div className="space-y-3">
          <div className="rounded-xl border border-white/10 bg-[#0b1118]/90 p-4">
            <p
              className="text-xs font-bold uppercase tracking-[0.16em] text-[#ffcf67]"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Step 01 &mdash; Complete Payment on Ticket9
            </p>
            <p className="mt-1.5 leading-relaxed text-neutral-300">
              Make the payment in Ticket9{' '}
              <strong className="text-[#ffcf67]">for each teammate</strong> in your team (3&ndash;5
              members) to get the One-Day Pass on the event date.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b1118]/90 p-4">
            <p
              className="text-xs font-bold uppercase tracking-[0.16em] text-[#ffcf67]"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Step 02 &mdash; Receive Submission Link via Email
            </p>
            <p className="mt-1.5 leading-relaxed text-neutral-300">
              After registration, we will send you an{' '}
              <strong className="text-white">email with the official submission link</strong> to
              submit your team and project submission details.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0b1118]/90 p-4">
            <p
              className="text-xs font-bold uppercase tracking-[0.16em] text-[#ffcf67]"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Step 03 &mdash; Keep Your Project Details Ready
            </p>
            <p className="mt-1.5 leading-relaxed text-neutral-300">
              Once your payment in Ticket9 is completed, prepare and keep the following ready for
              your project submission:
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-lg border border-[#dcae26]/35 bg-[#060a0e]/80 px-3 py-2 text-xs font-semibold text-white">
                <FileText className="h-4 w-4 shrink-0 text-[#ffcf67]" aria-hidden="true" />
                <span>Project PPT</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-[#dcae26]/35 bg-[#060a0e]/80 px-3 py-2 text-xs font-semibold text-white">
                <GitBranch className="h-4 w-4 shrink-0 text-[#ffcf67]" aria-hidden="true" />
                <span>GitHub Link</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-[#dcae26]/35 bg-[#060a0e]/80 px-3 py-2 text-xs font-semibold text-white">
                <Globe className="h-4 w-4 shrink-0 text-[#ffcf67]" aria-hidden="true" />
                <span>Live Link</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            style={{ fontFamily: "'Outfit', sans-serif" }}
            className="inline-flex min-h-[2.75rem] items-center justify-center rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-neutral-200 transition hover:border-white/30 hover:bg-white/10"
          >
            Close
          </button>
          <a
            href={ticket9Url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontFamily: "'Outfit', sans-serif" }}
            className="inline-flex min-h-[2.75rem] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#dcae26] to-[#f5c842] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[#060a0e] shadow-[0_10px_28px_rgba(220,174,38,0.28)] transition hover:from-[#efc444] hover:to-[#ffe082]"
          >
            <span>Proceed to Ticket9</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </GlowDialog>
  );
};

export default RegistrationInstructionsModal;
