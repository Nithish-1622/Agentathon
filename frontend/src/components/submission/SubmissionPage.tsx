import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ExternalLink, X } from 'lucide-react';
import { submissionService } from '../../services/submissionService';
import { extractApiError } from '../../services/apiClient';
import type {
  EventConfig,
  ProblemStatementItem,
  SubmissionDraft,
  SubmissionResult,
} from '../../types/agentathon';
import { BloomFilter, normalizeTeamName } from '../../utils/bloomFilter';
import { validateStep1, validateStep2 } from '../../utils/submissionValidation';
import { PencilLoader } from '../ui/loader-1';
import { StepIndicator } from './StepIndicator';
import { TeamRegistrationForm } from './TeamRegistrationForm';
import { ProjectSubmissionForm } from './ProjectSubmissionForm';
import { SubmissionSuccess } from './SubmissionSuccess';

const DRAFT_STORAGE_KEY = 'agentathon_submission_draft';

function createInitialDraft(minTeamSize = 3): SubmissionDraft {
  const initialAdditionalCount = Math.max(0, minTeamSize - 1);
  return {
    teamName: '',
    teamLeadName: '',
    teamLeadEmail: '',
    teamLeadPhone: '',
    alternateMobileNumber: '',
    collegeName: '',
    teamHeadDepartment: '',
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

function resizeScreenshotsList(prev: Array<File | null>, expectedLength: number): Array<File | null> {
  return Array.from({ length: expectedLength }, (_, idx) => prev[idx] ?? null);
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
      teamMembers: Array.isArray(parsed.teamMembers) ? parsed.teamMembers : base.teamMembers,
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
  const [paymentScreenshots, setPaymentScreenshots] = useState<Array<File | null>>(() =>
    Array.from({ length: 1 + loadSessionDraft(3).teamMembers.length }, () => null)
  );
  const [projectPpt, setProjectPpt] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
  const [paymentPopupOpen, setPaymentPopupOpen] = useState(false);
  const [teamNameStatus, setTeamNameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const bloomFilterRef = useRef<BloomFilter | null>(null);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [cfg, ps, bloomSnapshot] = await Promise.all([
          submissionService.getConfig(),
          submissionService.getProblemStatements(),
          submissionService.getTeamNameBloom().catch(() => null),
        ]);
        if (!active) return;
        if (bloomSnapshot) {
          bloomFilterRef.current = BloomFilter.fromSerialized(bloomSnapshot);
        }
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
        setPaymentScreenshots((prev) =>
          resizeScreenshotsList(prev, Math.max(prev.length, cfg.minTeamSize))
        );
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

  useEffect(() => {
    const normalized = normalizeTeamName(draft.teamName);
    let active = true;
    const handle = setTimeout(async () => {
      if (normalized.length < 2) {
        if (active) setTeamNameStatus('idle');
        return;
      }

      if (bloomFilterRef.current && !bloomFilterRef.current.mightContain(normalized)) {
        if (!active) return;
        setTeamNameStatus('available');
        return;
      }

      try {
        const res = await submissionService.checkTeamNameAvailability(draft.teamName);
        if (!active) return;
        if (res.available) {
          setTeamNameStatus('available');
        } else {
          setTeamNameStatus('taken');
          setErrors((prev) => ({
            ...prev,
            teamName: 'This team name is already taken. Please choose a different name.',
          }));
        }
      } catch {
        if (active) setTeamNameStatus('idle');
      }
    }, 280);

    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [draft.teamName, loading]);

  const updateField = <K extends keyof SubmissionDraft>(field: K, value: SubmissionDraft[K]) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (field === 'teamName') {
      const normalized = normalizeTeamName(String(value));
      if (normalized.length < 2) {
        setTeamNameStatus('idle');
      } else if (bloomFilterRef.current && !bloomFilterRef.current.mightContain(normalized)) {
        setTeamNameStatus('available');
      } else {
        setTeamNameStatus('checking');
      }
    }
    if (field === 'teamMembers' && Array.isArray(value)) {
      const nextCount = 1 + value.length;
      setPaymentScreenshots((prev) => resizeScreenshotsList(prev, nextCount));
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.teamMembers;
        delete copy.paymentScreenshots;
        Object.keys(copy).forEach((key) => {
          if (key.startsWith('paymentScreenshots.')) {
            delete copy[key];
          }
        });
        return copy;
      });
      return;
    }
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const verifyTeamNameBeforeAdvance = async (): Promise<boolean> => {
    const normalized = normalizeTeamName(draft.teamName);
    if (normalized.length < 2) return true;

    if (teamNameStatus === 'taken') {
      setErrors((prev) => ({
        ...prev,
        teamName: 'This team name is already taken. Please choose a different name.',
      }));
      return false;
    }

    if (bloomFilterRef.current && !bloomFilterRef.current.mightContain(normalized)) {
      return true;
    }

    try {
      setTeamNameStatus('checking');
      const res = await submissionService.checkTeamNameAvailability(draft.teamName);
      if (!res.available) {
        setTeamNameStatus('taken');
        setErrors((prev) => ({
          ...prev,
          teamName: 'This team name is already taken. Please choose a different name.',
        }));
        return false;
      }
      setTeamNameStatus('available');
      return true;
    } catch {
      return true;
    }
  };

  const handleProceedToPayment = async () => {
    if (!config) return;
    const step1Errors = validateStep1(draft, config.minTeamSize, config.maxTeamSize);
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      return;
    }
    const available = await verifyTeamNameBeforeAdvance();
    if (!available) return;
    setErrors({});
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
    setPaymentPopupOpen(true);
  };

  const handleConfirmProceedToTicket9 = () => {
    if (!config) return;
    const updated = { ...draft, paymentInitiated: true };
    setDraft(updated);
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setPaymentPopupOpen(false);
    window.open(config.paymentGatewayUrl, '_blank', 'noopener,noreferrer');
  };

  const handleNextStep = async () => {
    if (!config) return;
    const step1Errors = validateStep1(draft, config.minTeamSize, config.maxTeamSize);
    if (Object.keys(step1Errors).length > 0) {
      setErrors(step1Errors);
      return;
    }
    const available = await verifyTeamNameBeforeAdvance();
    if (!available) return;
    setErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScreenshotChange = (index: number, file: File | null) => {
    setPaymentScreenshots((prev) => {
      const next = resizeScreenshotsList(prev, 1 + draft.teamMembers.length);
      next[index] = file;
      return next;
    });
    setErrors((prev) => {
      const c = { ...prev };
      delete c[`paymentScreenshots.${index}`];
      delete c.paymentScreenshots;
      return c;
    });
  };

  const handleValidateStep2 = (): boolean => {
    const step2Errors = validateStep2({
      draft,
      paymentScreenshots,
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
    const expectedCount = 1 + draft.teamMembers.length;
    if (
      paymentScreenshots.length !== expectedCount ||
      paymentScreenshots.some((f) => !f) ||
      !projectPpt ||
      isSubmitting
    ) {
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submissionService.registerTeam({
        draft,
        paymentScreenshots: paymentScreenshots as File[],
        projectPpt,
      });
      bloomFilterRef.current?.add(draft.teamName);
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
    <div className="min-h-screen bg-[#060a0e] text-white selection:bg-[#dcae26] selection:text-[#060a0e]">
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(ellipse_80%_60%_at_15%_15%,rgba(220,174,38,0.12),transparent_65%),radial-gradient(ellipse_75%_60%_at_85%_85%,rgba(185,146,28,0.1),transparent_65%)]"
      />

      <header className="sticky top-0 z-30 border-b border-gold-500/20 bg-[#060a0e]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/images/agentathon-mark.svg"
              alt="AI Agentathon"
              className="h-8 w-8 object-contain"
            />
            <span className="font-serif text-sm font-bold uppercase tracking-wider text-white sm:text-base">
              AI <span className="text-gold-400">Agentathon</span>
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-2 border border-white/15 bg-[#0b1118] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-gold-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
        <div className="mb-8 sm:mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-400">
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
          <div className="flex min-h-[40vh] items-center justify-center border border-white/10 bg-[#0b1118]/90">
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
          <div className="border border-gold-500/40 bg-[#0b1118]/90 p-6 sm:p-8">
            <div className="flex items-center gap-3 text-gold-400">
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

            <div className="border border-white/15 border-t-gold-500/70 bg-[#0b1118]/90 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.4)] sm:p-10 lg:p-12">
              {step === 1 ? (
                <TeamRegistrationForm
                  config={config}
                  draft={draft}
                  errors={errors}
                  teamNameStatus={teamNameStatus}
                  onUpdateField={updateField}
                  onProceedToPayment={() => void handleProceedToPayment()}
                  onNext={() => void handleNextStep()}
                />
              ) : (
                <ProjectSubmissionForm
                  draft={draft}
                  problemStatements={problems}
                  optionalFields={config.optionalFields}
                  paymentScreenshots={paymentScreenshots}
                  projectPpt={projectPpt}
                  errors={errors}
                  submitError={submitError}
                  isSubmitting={isSubmitting}
                  onUpdateField={updateField}
                  onScreenshotChange={handleScreenshotChange}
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

        {paymentPopupOpen && config && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-hold-on-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-lg border border-gold-500/50 bg-[#0b1118] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3 text-gold-400">
                  <AlertTriangle className="h-6 w-6 shrink-0" aria-hidden="true" />
                  <h3 id="payment-hold-on-title" className="font-heading text-xl font-bold text-white">
                    Hold On!
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close payment reminder"
                  onClick={() => setPaymentPopupOpen(false)}
                  className="text-neutral-400 transition-colors hover:text-white"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {(() => {
                const teamSize = 1 + draft.teamMembers.length;
                const totalFee = config.registrationFee * teamSize;
                return (
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-neutral-300">
                    <p>
                      Before continuing to <strong className="text-white">Ticket9</strong>, please keep the
                      following instructions in mind:
                    </p>
                    <ul className="list-disc space-y-2 pl-5 text-xs sm:text-sm">
                      <li>
                        Complete the total fee payment of{' '}
                        <strong className="text-white">
                          {config.currency} {totalFee.toLocaleString()}
                        </strong>{' '}
                        ({teamSize} {teamSize === 1 ? 'member' : 'members'}).
                      </li>
                      <li>
                        <strong className="text-gold-300">
                          Take a screenshot of the payment of each team member in Ticket9
                        </strong>{' '}
                        (JPG, JPEG, or PNG, max 1 MB each).
                      </li>
                      <li>
                        <strong className="text-white">Come back to this same page</strong> — your entered team
                        details remain saved — and proceed to Step 2 with the{' '}
                        <strong className="text-white">proofs of payment</strong> and your{' '}
                        <strong className="text-white">project details</strong>.
                      </li>
                    </ul>
                  </div>
                );
              })()}

              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setPaymentPopupOpen(false)}
                  className="border border-white/20 bg-[#060a0e] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-neutral-300 transition-colors hover:border-gold-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmProceedToTicket9}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-400 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_30px_rgba(220,174,38,0.22)] transition hover:from-gold-400 hover:to-gold-300"
                >
                  <span>Continue to Ticket9</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SubmissionPage;
