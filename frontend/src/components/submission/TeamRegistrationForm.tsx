import React from 'react';
import { ArrowRight, Info } from 'lucide-react';
import type { EventConfig, SubmissionDraft } from '../../types/agentathon';
import { TeamMemberFields } from './TeamMemberFields';
import { PaymentSection } from './PaymentSection';

interface TeamRegistrationFormProps {
  config: EventConfig;
  draft: SubmissionDraft;
  errors: Record<string, string>;
  onUpdateField: <K extends keyof SubmissionDraft>(field: K, value: SubmissionDraft[K]) => void;
  onProceedToPayment: () => void;
  onNext: () => void;
}

export const TeamRegistrationForm: React.FC<TeamRegistrationFormProps> = ({
  config,
  draft,
  errors,
  onUpdateField,
  onProceedToPayment,
  onNext,
}) => {
  const inputClass = (hasError?: string) =>
    `h-12 w-full border bg-black px-4 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none ${
      hasError ? 'border-red-500 focus:border-red-400' : 'border-white/15 focus:border-[#dc2626]'
    }`;

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-red-400">Step 1</p>
        <h2 className="mt-1 font-heading text-2xl font-bold text-white sm:text-[1.75rem]">
          Team Registration &amp; Payment
        </h2>
        <p className="mt-1.5 text-sm text-neutral-400">
          Enter your team details and complete the registration fee before proceeding to project submission.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-7">
        <div>
          <label htmlFor="teamName" className="mb-1.5 block text-sm font-semibold text-white">
            Team Name <span className="text-[#dc2626]">*</span>
          </label>
          <input
            id="teamName"
            type="text"
            value={draft.teamName}
            onChange={(e) => onUpdateField('teamName', e.target.value)}
            placeholder="e.g. Neural Mavericks"
            required
            className={inputClass(errors.teamName)}
          />
          {errors.teamName && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.teamName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="collegeName" className="mb-1.5 block text-sm font-semibold text-white">
            College Name of the Team <span className="text-[#dc2626]">*</span>
          </label>
          <input
            id="collegeName"
            type="text"
            value={draft.collegeName}
            onChange={(e) => onUpdateField('collegeName', e.target.value)}
            placeholder="e.g. Sri Eshwar College of Engineering"
            required
            className={inputClass(errors.collegeName)}
          />
          {errors.collegeName && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.collegeName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="teamLeadName" className="mb-1.5 block text-sm font-semibold text-white">
            Team Lead Name <span className="text-[#dc2626]">*</span>
          </label>
          <input
            id="teamLeadName"
            type="text"
            value={draft.teamLeadName}
            onChange={(e) => onUpdateField('teamLeadName', e.target.value)}
            placeholder="Full name of team leader"
            required
            className={inputClass(errors.teamLeadName)}
          />
          {errors.teamLeadName && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.teamLeadName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="teamLeadEmail" className="mb-1.5 block text-sm font-semibold text-white">
            Team Lead Email <span className="text-[#dc2626]">*</span>
          </label>
          <input
            id="teamLeadEmail"
            type="email"
            value={draft.teamLeadEmail}
            onChange={(e) => onUpdateField('teamLeadEmail', e.target.value)}
            placeholder="leader@college.edu"
            required
            className={inputClass(errors.teamLeadEmail)}
          />
          {errors.teamLeadEmail && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.teamLeadEmail}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="teamLeadPhone" className="mb-1.5 block text-sm font-semibold text-white">
            Team Lead Phone Number <span className="text-[#dc2626]">*</span>
          </label>
          <input
            id="teamLeadPhone"
            type="tel"
            value={draft.teamLeadPhone}
            onChange={(e) => onUpdateField('teamLeadPhone', e.target.value)}
            placeholder="+91 98765 43210"
            required
            className={inputClass(errors.teamLeadPhone)}
          />
          {errors.teamLeadPhone && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.teamLeadPhone}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="alternateMobileNumber"
            className="mb-1.5 block text-sm font-semibold text-white"
          >
            Alternate Mobile Number <span className="text-[#dc2626]">*</span>
          </label>
          <input
            id="alternateMobileNumber"
            type="tel"
            value={draft.alternateMobileNumber}
            onChange={(e) => onUpdateField('alternateMobileNumber', e.target.value)}
            placeholder="+91 91234 56780"
            required
            className={inputClass(errors.alternateMobileNumber)}
          />
          {errors.alternateMobileNumber && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.alternateMobileNumber}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-start gap-3 border border-white/15 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-neutral-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
        <p>
          All official Agentathon communications will be sent to the email address and contact numbers
          provided above. Please ensure that the details are accurate and accessible.
        </p>
      </div>

      <TeamMemberFields
        teamLeadName={draft.teamLeadName}
        members={draft.teamMembers}
        minTeamSize={config.minTeamSize}
        maxTeamSize={config.maxTeamSize}
        error={errors.teamMembers}
        onChange={(members) => onUpdateField('teamMembers', members)}
      />

      <PaymentSection
        config={config}
        teamSize={1 + draft.teamMembers.length}
        paymentInitiated={draft.paymentInitiated}
        onProceedToPayment={onProceedToPayment}
      />

      <div className="flex justify-end border-t border-white/10 pt-6">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 border border-white/20 bg-white px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-black transition-colors hover:border-[#dc2626] hover:bg-[#dc2626] hover:text-white sm:text-sm"
        >
          <span>Next: Project Submission</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
