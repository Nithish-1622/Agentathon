import React from 'react';
import { CreditCard, ExternalLink, Info } from 'lucide-react';
import type { EventConfig } from '../../types/agentathon';

interface PaymentSectionProps {
  config: EventConfig;
  teamSize: number;
  paymentInitiated: boolean;
  onProceedToPayment: () => void;
}

export const PaymentSection: React.FC<PaymentSectionProps> = ({
  config,
  teamSize,
  paymentInitiated,
  onProceedToPayment,
}) => {
  const perPersonFee = config.registrationFee;
  const totalFee = perPersonFee * teamSize;
  const formattedPerPersonFee = `${config.currency} ${perPersonFee.toLocaleString()}`;
  const formattedTotalFee = `${config.currency} ${totalFee.toLocaleString()}`;

  return (
    <div className="border border-gold-500/35 bg-gradient-to-br from-[#161207] via-[#0b1118] to-[#0b1118] p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold-500/50 bg-gold-500/15 text-gold-400">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-heading text-lg font-bold uppercase tracking-wide text-white">
              Registration Fee &amp; Payment
            </h3>
            <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
              Registration fee is {formattedPerPersonFee} per person. Complete the external payment
              before uploading payment screenshots for every team member in Step 2.
            </p>
          </div>
        </div>

        <div className="border border-gold-500/60 bg-[#060a0e] px-5 py-2.5 text-right">
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
            Total Registration Fee
          </div>
          <div className="font-heading text-2xl font-bold text-white">{formattedTotalFee}</div>
          <div className="mt-0.5 text-[11px] font-medium text-gold-300">
            {formattedPerPersonFee} &times; {teamSize} {teamSize === 1 ? 'member' : 'members'}{' '}
            {teamSize === 1 ? '(Solo — Team Lead only)' : '(incl. Team Lead)'}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4 text-sm text-neutral-300">
        <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed text-neutral-300 sm:text-sm">
          <li>
            Pay <strong className="text-white">{formattedTotalFee}</strong> ({formattedPerPersonFee} per
            person for {teamSize} {teamSize === 1 ? 'member' : 'members'}) via the official payment portal.
          </li>
          <li>
            Click <strong className="text-white">Proceed to Payment</strong> below to validate your Step 1
            details and open the official payment portal in a new browser tab.
          </li>
          <li>
            <strong className="text-gold-300">
              Save a payment confirmation screenshot for every team member
            </strong>{' '}
            (JPG, JPEG, or PNG, max 1 MB each). You will upload {teamSize}{' '}
            {teamSize === 1 ? 'screenshot' : 'screenshots'} in Step 2.
          </li>
          <li>
            Your entered team details are preserved for this browser session while you complete payment.
            Payment status remains <em>Pending Verification</em> until manually verified by our admin team.
          </li>
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={onProceedToPayment}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-400 px-6 py-3 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_30px_rgba(220,174,38,0.22)] transition hover:from-gold-400 hover:to-gold-300 sm:text-sm"
          >
            <span>Proceed to Payment</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </button>

          {paymentInitiated && (
            <span className="inline-flex items-center gap-1.5 border border-amber-500/40 bg-amber-950/30 px-3 py-1.5 text-xs font-medium text-amber-300">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              Payment portal opened — save your screenshot and click Next to continue.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
