import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { submissionService } from '../../services/submissionService';
import { extractApiError } from '../../services/apiClient';
import type {
  EventConfig,
  ProblemStatementItem,
  SubmissionDraft,
  SubmissionResult,
} from '../../types/agentathon';
import { validateStep1, validateStep2 } from '../../utils/submissionValidation';
import { PencilLoader } from '../ui/loader-1';
import { StepIndicator } from './StepIndicator';
import { TeamRegistrationForm } from './TeamRegistrationForm';
import { ProjectSubmissionForm } from './ProjectSubmissionForm';
import { SubmissionSuccess } from './SubmissionSuccess';

const DRAFT_STORAGE_KEY = 'agentathon_submission_draft';

function createInitialDraft(minTeamSize = 3): SubmissionDraft {
  const initialAdditionalCount = Math.max(1, minTeamSize - 1);
  return {
    teamName: '',
    teamLeadName: '',
    teamLeadEmail: '',
    teamLeadPhone: '',
    alternateMobileNumber: '',
    collegeName: '',
    teamMembers: Array.from({ length: initialAdditionalCount }, () => ''),
    problemStatementId: '',
    projectName: '',
    projectSummary: '',
    githubRepoUrl: '',
    demoVideoUrl: '',
    liveDemoUrl: '',
    paymentInitiated: false,
    idempotencyKey:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sub-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  };
}

function loadSessionDraft(minTeamSize: number): SubmissionDraft {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return createInitialDraft(minTeamSize);
    const parsed = JSON.parse(raw) as Partial<SubmissionDraft>;
    const base = createInitialDraft(minTeamSize);
    return {
      ...base,
      ...parsed,
      teamMembers:
        Array.isArray(parsed.teamMembers) && parsed.teamMembers.length > 0
          ? parsed.teamMembers
          : base.teamMembers,
      idempotencyKey: parsed.idempotencyKey || base.idempotencyKey,
    };
  } catch {
    return createInitialDraft(minTeamSize);
  }
}

export const SubmissionPage: React.FC = () => {
  const [config, setConfig] = useState<EventConfig | null>(null);
  const [problems, setProblems] = useState<ProblemStatementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [step, setStep] = useState<1 | 2>(1);
  const [draft, setDraft] = useState<SubmissionDraft>(() => loadSessionDraft(3));
  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [projectPpt, setProjectPpt] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [cfg, ps] = await Promise.all([
          submissionService.getConfig(),
          submissionService.getProblemStatements(),
        ]);
        if (!active) return;
        setConfig(cfg);
        setProblems(ps);
        setDraft((prev) => {
          const minAdd = Math.max(0, cfg.minTeamSize - 1);
          if (prev.teamMembers.length < minAdd) {
            return {
              ...prev,
              teamMembers: [
                ...prev.teamMembers,
                ...Array.from({ length: minAdd - prev.teamMembers.length }, () => ''),
              ],
            };
          }
          return prev;
        });
      } catch (err) {
        if (!active) return;
        setLoadError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (submissionResult) return;
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage quota failures
    }
  }, [draft, submissionResult]);

  const updateField = <K extends keyof SubmissionDraft>(field: K, value: SubmissionDraft[K]) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleProceedToPayment = () => {
    if (!config) return;
    const step1Errors = validateStep1(draft, config.minTeamSize, config.maxTeamSize);
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      return;
    }
    setErrors({});
    const updated = { ...draft, paymentInitiated: true };
    setDraft(updated);
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    window.open(config.paymentGatewayUrl, '_blank', 'noopener,noreferrer');
  };

  const handleNextStep = () => {
    if (!config) return;
    const step1Errors = validateStep1(draft, config.minTeamSize, config.maxTeamSize);
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      return;
    }
    setErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleValidateStep2 = (): boolean => {
    const step2Errors = validateStep2({
      draft,
      paymentScreenshot,
      projectPpt,
      optionalFields: config?.optionalFields,
    });
    if (Object.keys(step2Errors).length > 0) {
      setErrors(step2Errors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleConfirmSubmit = async () => {
    if (!paymentScreenshot || !projectPpt || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submissionService.registerTeam({
        draft,
        paymentScreenshot,
        projectPpt,
      });
      setSubmissionResult(result);
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const parsed = extractApiError(err);
      setSubmitError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setErrors(parsed.fieldErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white selection:bg-[#dc2626] selection:text-white">
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_80%_60%_at_15%_15%,rgba(220,38,38,0.12),transparent_65%),radial-gradient(ellipse_75%_60%_at_85%_85%,rgba(185,28,28,0.1),transparent_65%)]"
      />

      <header className="sticky top-0 z-30 border-b border-red-900/40 bg-[#050507]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/agentathon-logo.png"
              alt="AI Agentathon"
              className="h-8 w-auto object-contain"
            />
            <span className="font-serif text-sm font-bold uppercase tracking-wider text-white sm:text-base">
              AI <span className="text-[#dc2626]">Agentathon</span>
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 border border-white/20 bg-black px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-[#dc2626] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-400">
            Team &amp; Project Portal
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
            {config?.eventName || 'AI Agentathon 2027'} Submission
          </h1>
          <p className="mt-2 text-sm text-neutral-400 sm:text-base">
            Complete team registration, payment confirmation, and project submission in two structured steps.
          </p>
        </div>

        {loading && (
          <div className="flex min-h-[40vh] items-center justify-center border border-white/10 bg-[#0a0a0b]">
            <PencilLoader size={120} text="Loading submission portal..." />
          </div>
        )}

        {!loading && loadError && (
          <div className="border border-red-500/60 bg-red-950/30 p-6 text-sm text-red-200">
            <div className="flex items-center gap-2 font-bold text-white">
              <AlertTriangle className="h-5 w-5 text-red-400" aria-hidden="true" />
              <span>Unable to load submission configuration</span>
            </div>
            <p className="mt-2 text-neutral-300">{loadError}</p>
          </div>
        )}

        {!loading && !loadError && config && !config.isRegistrationOpen && !submissionResult && (
          <div className="border border-amber-500/50 bg-[#0a0a0b] p-6 sm:p-8">
            <div className="flex items-center gap-3 text-amber-300">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              <h2 className="font-heading text-xl font-bold text-white">
                {config.isDeadlinePassed ? 'Registration Deadline Has Passed' : 'Registrations Are Closed'}
              </h2>
            </div>
            <p className="mt-3 text-sm text-neutral-300">
              Submissions for {config.eventName} are no longer being accepted. Deadline:{' '}
              {new Date(config.registrationDeadline).toLocaleString()}.
            </p>
          </div>
        )}

        {!loading && !loadError && config && submissionResult && (
          <SubmissionSuccess result={submissionResult} />
        )}

        {!loading && !loadError && config && config.isRegistrationOpen && !submissionResult && (
          <div className="space-y-8">
            <StepIndicator currentStep={step} />

            <div className="border border-white/15 bg-[#0a0a0b] p-6 sm:p-10 lg:p-12">
              {step === 1 ? (
                <TeamRegistrationForm
                  config={config}
                  draft={draft}
                  errors={errors}
                  onUpdateField={updateField}
                  onProceedToPayment={handleProceedToPayment}
                  onNext={handleNextStep}
                />
              ) : (
                <ProjectSubmissionForm
                  draft={draft}
                  problemStatements={problems}
                  optionalFields={config.optionalFields}
                  paymentScreenshot={paymentScreenshot}
                  projectPpt={projectPpt}
                  errors={errors}
                  submitError={submitError}
                  isSubmitting={isSubmitting}
                  onUpdateField={updateField}
                  onScreenshotChange={(file) => {
                    setPaymentScreenshot(file);
                    setErrors((prev) => {
                      const c = { ...prev };
                      delete c.paymentScreenshot;
                      return c;
                    });
                  }}
                  onPptChange={(file) => {
                    setProjectPpt(file);
                    setErrors((prev) => {
                      const c = { ...prev };
                      delete c.projectPpt;
                      return c;
                    });
                  }}
                  onPrevious={() => {
                    setErrors({});
                    setStep(1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onValidateAndOpenConfirm={handleValidateStep2}
                  onConfirmSubmit={handleConfirmSubmit}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SubmissionPage;
