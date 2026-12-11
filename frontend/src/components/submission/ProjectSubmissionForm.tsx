import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ExternalLink, FileText, Info, Loader2, Send } from 'lucide-react';
import type {
  OptionalFieldsConfig,
  ProblemStatementItem,
  SubmissionDraft,
} from '../../types/agentathon';
import { MAX_SUMMARY_WORDS } from '../../utils/submissionValidation';
import { FileUpload } from './FileUpload';
import { WordCounter } from './WordCounter';

interface ProjectSubmissionFormProps {
  draft: SubmissionDraft;
  problemStatements: ProblemStatementItem[];
  optionalFields: OptionalFieldsConfig;
  paymentScreenshots: Array<File | null>;
  projectPpt: File | null;
  errors: Record<string, string>;
  submitError: string | null;
  isSubmitting: boolean;
  onUpdateField: <K extends keyof SubmissionDraft>(field: K, value: SubmissionDraft[K]) => void;
  onScreenshotChange: (index: number, file: File | null) => void;
  onPptChange: (file: File | null) => void;
  onPrevious: () => void;
  onValidateAndOpenConfirm: () => boolean;
  onConfirmSubmit: () => Promise<void>;
}

export const ProjectSubmissionForm: React.FC<ProjectSubmissionFormProps> = ({
  draft,
  problemStatements,
  optionalFields,
  paymentScreenshots,
  projectPpt,
  errors,
  submitError,
  isSubmitting,
  onUpdateField,
  onScreenshotChange,
  onPptChange,
  onPrevious,
  onValidateAndOpenConfirm,
  onConfirmSubmit,
}) => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedProblem = problemStatements.find((p) => p.id === draft.problemStatementId) || null;
  const memberSlots = [
    {
      role: 'Team Lead',
      name: draft.teamLeadName.trim() || 'Member 1',
    },
    ...draft.teamMembers.map((name, idx) => ({
      role: `Member ${idx + 2}`,
      name: name.trim() || `Team Member ${idx + 2}`,
    })),
  ];
  const uploadedScreenshotCount = memberSlots.filter((_, idx) => Boolean(paymentScreenshots[idx])).length;

  const inputClass = (hasError?: string) =>
    `h-12 w-full border bg-[#060a0e] px-4 text-[15px] text-white outline-none transition placeholder:text-neutral-500 ${
      hasError
        ? 'border-red-500 focus:border-red-400 focus:ring-2 focus:ring-red-500/20'
        : 'border-white/15 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20'
    }`;

  const handleSubmitAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const isValid = onValidateAndOpenConfirm();
    if (isValid) {
      setConfirmOpen(true);
    }
  };

  const handleConfirm = async () => {
    setConfirmOpen(false);
    await onConfirmSubmit();
  };

  return (
    <form onSubmit={handleSubmitAttempt} noValidate className="space-y-8">
      <div className="border-b border-white/10 pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-400">Step 2</p>
        <h2 className="mt-1 font-heading text-2xl font-bold text-white sm:text-[1.75rem]">
          Project Submission
        </h2>
        <p className="mt-1.5 text-sm text-neutral-400">
          Upload one payment screenshot for every team member, your project presentation PDF, and project links to complete registration.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="border border-red-500/70 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {submitError}
        </div>
      )}

      <div className="space-y-5 border border-white/15 bg-[#060a0e]/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-base font-bold text-white">
              Member Payment Screenshots <span className="text-gold-400">*</span>
            </h3>
            <p className="mt-1 text-xs text-neutral-400">
              Upload one clear payment confirmation screenshot per team member (JPG, JPEG, or PNG, max 1 MB each).
            </p>
          </div>
          <span
            className={`border px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              uploadedScreenshotCount === memberSlots.length
                ? 'border-emerald-500/50 bg-emerald-950/30 text-emerald-300'
                : 'border-gold-500/40 bg-gold-500/10 text-gold-300'
            }`}
          >
            {uploadedScreenshotCount} / {memberSlots.length} Uploaded
          </span>
        </div>

        {errors.paymentScreenshots && (
          <div
            role="alert"
            className="border border-red-500/70 bg-red-950/40 px-4 py-2.5 text-xs text-red-200"
          >
            {errors.paymentScreenshots}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {memberSlots.map((slot, idx) => (
            <FileUpload
              key={`${idx}-${slot.role}`}
              label={`${slot.role}: ${slot.name}`}
              required
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              helperText="Payment proof for this member (JPG, JPEG, or PNG, max 1 MB)."
              file={paymentScreenshots[idx] ?? null}
              error={errors[`paymentScreenshots.${idx}`]}
              mode="image"
              onFileSelect={(file) => onScreenshotChange(idx, file)}
            />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-gold-500/40 bg-[#0b1118]/90 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-gold-500/40 bg-gold-500/15 text-gold-400">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
                Official PPT Template
              </div>
              <p className="mt-0.5 text-xs text-neutral-300">
                Prepare your presentation using the official Agentathon template, then export and upload it
                below as a PDF (&lt; 2 MB).
              </p>
            </div>
          </div>

          <a
            href="https://docs.google.com/presentation/d/1PQWwG0YWz7xlqOrB6XQBSxAHmReMqGy6fi1ufbFRnmw/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-gold-500/60 bg-gold-500/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold-300 transition-colors hover:bg-gold-500 hover:text-[#060a0e]"
          >
            <span>Open PPT Template</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <FileUpload
          label="Project PPT (PDF)"
          required
          accept=".pdf,application/pdf"
          helperText="Compress your presentation into PDF format before uploading. File size must be strictly less than 2 MB (2,097,152 bytes)."
          file={projectPpt}
          error={errors.projectPpt}
          mode="pdf"
          onFileSelect={onPptChange}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7">
        <div className="space-y-2">
          <label htmlFor="problemStatementId" className="block text-sm font-semibold text-white">
            Problem Statement <span className="text-gold-400">*</span>
          </label>
          <select
            id="problemStatementId"
            value={draft.problemStatementId}
            onChange={(e) => onUpdateField('problemStatementId', e.target.value)}
            required
            className={inputClass(errors.problemStatementId)}
          >
            <option value="">-- Select an active Agentathon problem statement --</option>
            {problemStatements.map((ps) => (
              <option key={ps.id} value={ps.id}>
                {ps.title}
              </option>
            ))}
          </select>
          {errors.problemStatementId && (
            <p role="alert" className="text-xs text-red-400">
              {errors.problemStatementId}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="projectName" className="mb-2 block text-sm font-semibold text-white">
            Project Name <span className="text-gold-400">*</span>
          </label>
          <input
            id="projectName"
            type="text"
            value={draft.projectName}
            onChange={(e) => onUpdateField('projectName', e.target.value)}
            placeholder="e.g. Autonomous Supply Chain Agent"
            required
            className={inputClass(errors.projectName)}
          />
          {errors.projectName && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.projectName}
            </p>
          )}
        </div>
      </div>

      {selectedProblem && (
        <div className="border border-gold-500/30 bg-[#060a0e]/85 p-4 text-xs leading-relaxed text-neutral-300 sm:text-sm">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-gold-400">
            Selected Problem Description
          </div>
          <p>{selectedProblem.description}</p>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label htmlFor="projectSummary" className="block text-sm font-semibold text-white">
            Project Summary <span className="text-gold-400">*</span>
          </label>
          <WordCounter text={draft.projectSummary} maxWords={MAX_SUMMARY_WORDS} />
        </div>
        <textarea
          id="projectSummary"
          rows={4}
          value={draft.projectSummary}
          onChange={(e) => onUpdateField('projectSummary', e.target.value)}
          placeholder="Describe your AI agent solution concisely in 30 words or fewer."
          required
          className={`w-full border bg-[#060a0e] p-4 text-[15px] text-white outline-none transition placeholder:text-neutral-500 ${
            errors.projectSummary
              ? 'border-red-500 focus:border-red-400 focus:ring-2 focus:ring-red-500/20'
              : 'border-white/15 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20'
          }`}
        />
        {errors.projectSummary && (
          <p role="alert" className="mt-1 text-xs text-red-400">
            {errors.projectSummary}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7">
        <div>
          <label htmlFor="githubRepoUrl" className="mb-1.5 block text-sm font-semibold text-white">
            GitHub Repository {!optionalFields.githubRepoUrl && <span className="text-gold-400">*</span>}
          </label>
          <input
            id="githubRepoUrl"
            type="url"
            value={draft.githubRepoUrl}
            onChange={(e) => onUpdateField('githubRepoUrl', e.target.value)}
            placeholder="https://github.com/organization/repository"
            required={!optionalFields.githubRepoUrl}
            className={inputClass(errors.githubRepoUrl)}
          />
          <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400">
            <Info className="h-3.5 w-3.5 shrink-0 text-gold-400" aria-hidden="true" />
            <span>Ensure the repository is accessible to the Agentathon reviewing team.</span>
          </p>
          {errors.githubRepoUrl && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.githubRepoUrl}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="demoVideoUrl" className="mb-1.5 block text-sm font-semibold text-white">
            Demo Video (Google Drive Link){' '}
            <span className="text-xs font-normal text-neutral-400">(Optional)</span>
          </label>
          <input
            id="demoVideoUrl"
            type="url"
            value={draft.demoVideoUrl}
            onChange={(e) => onUpdateField('demoVideoUrl', e.target.value)}
            placeholder="https://drive.google.com/file/d/..."
            className={inputClass(errors.demoVideoUrl)}
          />
          <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400">
            <Info className="h-3.5 w-3.5 shrink-0 text-gold-400" aria-hidden="true" />
            <span>
              Enable Google Drive viewing permissions (&ldquo;Anyone with the link can view&rdquo;) so reviewers can play your demo.
            </span>
          </p>
          {errors.demoVideoUrl && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.demoVideoUrl}
            </p>
          )}
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="liveDemoUrl" className="mb-1.5 block text-sm font-semibold text-white">
            Live Demo Link {!optionalFields.liveDemoUrl && <span className="text-gold-400">*</span>}
          </label>
          <input
            id="liveDemoUrl"
            type="url"
            value={draft.liveDemoUrl}
            onChange={(e) => onUpdateField('liveDemoUrl', e.target.value)}
            placeholder="https://your-agent-demo.example.com"
            required={!optionalFields.liveDemoUrl}
            className={inputClass(errors.liveDemoUrl)}
          />
          {errors.liveDemoUrl && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.liveDemoUrl}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <button
          type="button"
          onClick={onPrevious}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 border border-white/20 bg-[#060a0e] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-gold-400 disabled:opacity-50 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-400 px-7 py-3.5 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_30px_rgba(220,174,38,0.22)] transition hover:from-gold-400 hover:to-gold-300 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Submitting Project...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit Project</span>
            </>
          )}
        </button>
      </div>

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md border border-gold-500/40 bg-[#0b1118] p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-gold-400">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              <h3 id="confirm-submit-title" className="font-heading text-lg font-bold text-white">
                Confirm Final Submission
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-neutral-300">
              Please verify that your team details, all {memberSlots.length} member payment{' '}
              {memberSlots.length === 1 ? 'screenshot' : 'screenshots'}, project PPT, and links are accurate.
              Once submitted, your Team ID will be generated and sent to{' '}
              <strong className="text-white">{draft.teamLeadEmail}</strong>.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="border border-white/20 bg-[#060a0e] px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300 hover:border-gold-400 hover:text-white"
              >
                Review Again
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="bg-gradient-to-r from-gold-500 to-gold-400 px-4 py-2 text-xs font-black uppercase tracking-wider text-[#060a0e] hover:from-gold-400 hover:to-gold-300"
              >
                Confirm &amp; Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
};
