import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Info, Loader2, Send } from 'lucide-react';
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
  paymentScreenshot: File | null;
  projectPpt: File | null;
  errors: Record<string, string>;
  submitError: string | null;
  isSubmitting: boolean;
  onUpdateField: <K extends keyof SubmissionDraft>(field: K, value: SubmissionDraft[K]) => void;
  onScreenshotChange: (file: File | null) => void;
  onPptChange: (file: File | null) => void;
  onPrevious: () => void;
  onValidateAndOpenConfirm: () => boolean;
  onConfirmSubmit: () => Promise<void>;
}

export const ProjectSubmissionForm: React.FC<ProjectSubmissionFormProps> = ({
  draft,
  problemStatements,
  optionalFields,
  paymentScreenshot,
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

  const inputClass = (hasError?: string) =>
    `h-12 w-full border bg-black px-4 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none ${
      hasError ? 'border-red-500 focus:border-red-400' : 'border-white/15 focus:border-[#dc2626]'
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
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-red-400">Step 2</p>
        <h2 className="mt-1 font-heading text-2xl font-bold text-white sm:text-[1.75rem]">
          Project Submission
        </h2>
        <p className="mt-1.5 text-sm text-neutral-400">
          Upload your payment screenshot, project presentation PDF, and project links to complete registration.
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7">
        <FileUpload
          label="Payment Screenshot"
          required
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          helperText="Upload a clear screenshot of your registration fee payment (JPG, JPEG, or PNG, max 1 MB / 1,048,576 bytes)."
          file={paymentScreenshot}
          error={errors.paymentScreenshot}
          mode="image"
          onFileSelect={onScreenshotChange}
        />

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
            Problem Statement <span className="text-[#dc2626]">*</span>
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
            Project Name <span className="text-[#dc2626]">*</span>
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
        <div className="border border-white/15 bg-black/70 p-4 text-xs leading-relaxed text-neutral-300 sm:text-sm">
          <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-red-400">
            Selected Problem Description
          </div>
          <p>{selectedProblem.description}</p>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label htmlFor="projectSummary" className="block text-sm font-semibold text-white">
            Project Summary <span className="text-[#dc2626]">*</span>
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
          className={`w-full border bg-black p-4 text-[15px] text-white placeholder:text-neutral-500 focus:outline-none ${
            errors.projectSummary
              ? 'border-red-500 focus:border-red-400'
              : 'border-white/15 focus:border-[#dc2626]'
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
            GitHub Repository {!optionalFields.githubRepoUrl && <span className="text-[#dc2626]">*</span>}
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
            <Info className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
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
            {!optionalFields.demoVideoUrl && <span className="text-[#dc2626]">*</span>}
          </label>
          <input
            id="demoVideoUrl"
            type="url"
            value={draft.demoVideoUrl}
            onChange={(e) => onUpdateField('demoVideoUrl', e.target.value)}
            placeholder="https://drive.google.com/file/d/..."
            required={!optionalFields.demoVideoUrl}
            className={inputClass(errors.demoVideoUrl)}
          />
          <p className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400">
            <Info className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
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
            Live Demo Link {!optionalFields.liveDemoUrl && <span className="text-[#dc2626]">*</span>}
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
          className="inline-flex items-center gap-2 border border-white/20 bg-black px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white disabled:opacity-50 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 border border-[#dc2626] bg-[#dc2626] px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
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
          <div className="w-full max-w-md border border-white/20 bg-[#0d0d10] p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              <h3 id="confirm-submit-title" className="font-heading text-lg font-bold text-white">
                Confirm Final Submission
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-neutral-300">
              Please verify that your team details, payment screenshot, project PPT, and links are accurate.
              Once submitted, your Team ID will be generated and sent to{' '}
              <strong className="text-white">{draft.teamLeadEmail}</strong>.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="border border-white/20 bg-black px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300 hover:text-white"
              >
                Review Again
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="border border-[#dc2626] bg-[#dc2626] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#b91c1c]"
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
