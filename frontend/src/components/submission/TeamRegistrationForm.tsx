import React from 'react';
import { ArrowRight, CheckCircle2, Info, Loader2 } from 'lucide-react';
import type { EventConfig, SubmissionDraft } from '../../types/agentathon';
import { TeamMemberFields } from './TeamMemberFields';
import { PaymentSection } from './PaymentSection';

interface TeamRegistrationFormProps {
  config: EventConfig;
  draft: SubmissionDraft;
  errors: Record<string, string>;
  teamNameStatus?: 'idle' | 'checking' | 'available' | 'taken';
  onUpdateField: <K extends keyof SubmissionDraft>(field: K, value: SubmissionDraft[K]) => void;
  onProceedToPayment: () => void;
  onNext: () => void;
}

export const TeamRegistrationForm: React.FC<TeamRegistrationFormProps> = ({
  config,
  draft,
  errors,
  teamNameStatus = 'idle',
  onUpdateField,
  onProceedToPayment,
  onNext,
}) => {
  const inputClass = (hasError?: string) =>
    `h-12 w-full border bg-[#060a0e] px-4 text-[15px] text-white outline-none transition placeholder:text-neutral-500 ${
      hasError
        ? 'border-red-500 focus:border-red-400 focus:ring-2 focus:ring-red-500/20'
        : 'border-white/15 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20'
    }`;

  return (
    <div className="space-y-8">
      <div className="border-b border-white/10 pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-400">Step 1</p>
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
            Team Name <span className="text-gold-400">*</span>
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
          {errors.teamName ? (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.teamName}
            </p>
          ) : teamNameStatus === 'checking' ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-gold-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Checking team name availability...</span>
            </p>
          ) : teamNameStatus === 'available' ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Team name is available</span>
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="collegeName" className="mb-1.5 block text-sm font-semibold text-white">
            College Name of the Team <span className="text-gold-400">*</span>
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
            Team Lead Name <span className="text-gold-400">*</span>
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
          <label
            htmlFor="teamHeadDepartment"
            className="mb-1.5 block text-sm font-semibold text-white"
          >
            Team Head Department <span className="text-gold-400">*</span>
          </label>
          <input
            id="teamHeadDepartment"
            type="text"
            value={draft.teamHeadDepartment}
            onChange={(e) => onUpdateField('teamHeadDepartment', e.target.value)}
            placeholder="e.g. Computer Science and Engineering"
            required
            className={inputClass(errors.teamHeadDepartment)}
          />
          {errors.teamHeadDepartment && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.teamHeadDepartment}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="teamLeadEmail" className="mb-1.5 block text-sm font-semibold text-white">
            Team Lead Email <span className="text-gold-400">*</span>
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
            Team Lead Phone Number <span className="text-gold-400">*</span>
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
            Alternate Mobile Number <span className="text-gold-400">*</span>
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

      <div className="flex items-start gap-3 border border-gold-700/40 bg-gold-950/10 px-4 py-3 text-xs leading-relaxed text-neutral-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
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
          className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-400 px-7 py-3.5 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_30px_rgba(220,174,38,0.22)] transition hover:from-gold-400 hover:to-gold-300 sm:text-sm"
        >
          <span>Next: Project Submission</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
