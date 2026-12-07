import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Send,
  Video,
  Link,
  CheckCircle,
  Code2,
  ChevronLeft,
  ChevronRight,
} from '@/components/ui/google-material-icons';
import { apiClient } from '../../api/client';
import type { Submission } from '../../types';

interface IdeaSubmissionFormProps {
  existingSubmission?: Submission | null;
  onSuccess: () => void;
}

const steps = [
  { title: 'Project Idea', description: 'Name the idea and explain the problem it addresses.' },
  { title: 'Solution', description: 'Describe your approach and the tools you plan to use.' },
  { title: 'PPT & Links', description: 'Add your presentation and any project links.' },
];

const fieldClassName =
  'w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 transition focus:border-[#b9921c] focus:outline-none focus:ring-2 focus:ring-[#b9921c]/15';

export const IdeaSubmissionForm: React.FC<IdeaSubmissionFormProps> = ({ existingSubmission, onSuccess }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [ideaTitle, setIdeaTitle] = useState(existingSubmission?.idea_title || '');
  const [summary, setSummary] = useState(existingSubmission?.executive_summary || '');
  const [solution, setSolution] = useState(existingSubmission?.proposed_solution || '');
  const [techStack, setTechStack] = useState(existingSubmission?.tech_stack || '');
  const [pptUrl, setPptUrl] = useState(existingSubmission?.ppt_url || '');
  const [githubUrl, setGithubUrl] = useState(existingSubmission?.github_url || '');
  const [videoUrl, setVideoUrl] = useState(existingSubmission?.demo_video_url || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const getStepError = (step: number): string | null => {
    if (step === 0) {
      if (!ideaTitle.trim()) return 'Enter a title for your project to continue.';
      if (!summary.trim()) return 'Add an executive summary to continue.';
    }

    if (step === 1 && !solution.trim()) {
      return 'Describe your proposed solution to continue.';
    }

    return null;
  };

  const goToNextStep = () => {
    const error = getStepError(currentStep);
    if (error) {
      setMsg({ type: 'error', text: error });
      return;
    }

    setMsg(null);
    setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (currentStep < steps.length - 1) {
      goToNextStep();
      return;
    }

    const firstInvalidStep = steps.findIndex((_, index) => getStepError(index));
    if (firstInvalidStep !== -1) {
      setCurrentStep(firstInvalidStep);
      setMsg({ type: 'error', text: getStepError(firstInvalidStep) || 'Complete the required fields.' });
      return;
    }

    try {
      setIsSubmitting(true);
      setMsg(null);
      const res = await apiClient.post('/submissions/submit', {
        idea_title: ideaTitle,
        executive_summary: summary,
        proposed_solution: solution,
        tech_stack: techStack,
        ppt_url: pptUrl,
        github_url: githubUrl,
        demo_video_url: videoUrl,
      });

      if (res.data.success) {
        setMsg({ type: 'success', text: 'Proposal submission saved and sent to evaluation queue!' });
        onSuccess();
      } else {
        setMsg({ type: 'error', text: res.data.error || 'Failed to submit proposal.' });
      }
    } catch (err: any) {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Submission error.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (setter: (value: string) => void, value: string) => {
    setter(value);
    setMsg(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="border-b border-slate-200 pb-4">
        <h3 className="text-xl font-bold uppercase tracking-wide text-[#b9921c]">IDEA SUBMISSION</h3>
      </div>

      {msg && (
        <div
          role="status"
          className={`flex items-center gap-3 rounded-xl border p-4 text-xs font-semibold ${
            msg.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-gold-200 bg-gold-50 text-gold-700'
          }`}
        >
          {msg.type === 'success' && <CheckCircle className="h-4 w-4 shrink-0" />}
          <span>{msg.text}</span>
        </div>
      )}

      <div aria-label="Submission progress">
        <div className="mb-2 flex justify-between gap-2">
          {steps.map((step, index) => (
            <button
              key={step.title}
              type="button"
              onClick={() => {
                if (index < currentStep) {
                  setCurrentStep(index);
                  setMsg(null);
                }
              }}
              disabled={index >= currentStep}
              aria-current={index === currentStep ? 'step' : undefined}
              className="flex min-w-0 flex-col items-center gap-1.5 disabled:cursor-default"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  index < currentStep
                    ? 'bg-[#b9921c] text-white'
                    : index === currentStep
                      ? 'bg-[#b9921c] text-white ring-4 ring-gold-100'
                      : 'bg-slate-200 text-slate-500'
                }`}
              >
                {index < currentStep ? <CheckCircle className="h-4 w-4" /> : index + 1}
              </span>
              <span
                className={`hidden text-center text-xs sm:block ${
                  index === currentStep ? 'font-bold text-[#b9921c]' : 'text-slate-500'
                }`}
              >
                {step.title}
              </span>
            </button>
          ))}
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-gold-100">
          <motion.div
            className="h-full rounded-full bg-[#b9921c]"
            animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentStep}
          initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
          className="min-h-64 space-y-5"
        >
          <div>
            <h4 className="text-base font-bold text-slate-900">{steps[currentStep].title}</h4>
            <p className="mt-1 text-sm text-slate-500">{steps[currentStep].description}</p>
          </div>

          {currentStep === 0 && (
            <>
              <div>
                <label htmlFor="idea-title" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Project / Idea Title *
                </label>
                <input
                  id="idea-title"
                  type="text"
                  required
                  value={ideaTitle}
                  onChange={(e) => updateField(setIdeaTitle, e.target.value)}
                  placeholder="e.g. CampusGrid AI: Smart Microgrid Optimization"
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="idea-summary" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Executive Summary & Problem Alignment *
                </label>
                <textarea
                  id="idea-summary"
                  required
                  rows={5}
                  value={summary}
                  onChange={(e) => updateField(setSummary, e.target.value)}
                  placeholder="Summarize the problem and how your team's idea will address it."
                  className={fieldClassName}
                />
              </div>
            </>
          )}

          {currentStep === 1 && (
            <>
              <div>
                <label htmlFor="idea-solution" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Proposed Technical Architecture & Methodology *
                </label>
                <textarea
                  id="idea-solution"
                  required
                  rows={6}
                  value={solution}
                  onChange={(e) => updateField(setSolution, e.target.value)}
                  placeholder="Explain your approach, data flow, hardware or software components, and any AI/ML methods."
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="idea-tech-stack" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Tech Stack & Frameworks <span className="font-normal normal-case text-slate-500">(optional)</span>
                </label>
                <input
                  id="idea-tech-stack"
                  type="text"
                  value={techStack}
                  onChange={(e) => updateField(setTechStack, e.target.value)}
                  placeholder="e.g. Python, React, PostgreSQL, Docker"
                  className={fieldClassName}
                />
              </div>
            </>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="idea-ppt" className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Link className="h-4 w-4 text-[#b9921c]" />
                  <span>PPT / Presentation PDF Link <span className="font-normal text-slate-500">(optional)</span></span>
                </label>
                <input
                  id="idea-ppt"
                  type="url"
                  value={pptUrl}
                  onChange={(e) => updateField(setPptUrl, e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="idea-github" className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Code2 className="h-4 w-4 text-[#b9921c]" />
                  <span>GitHub Repository Link <span className="font-normal text-slate-500">(optional)</span></span>
                </label>
                <input
                  id="idea-github"
                  type="url"
                  value={githubUrl}
                  onChange={(e) => updateField(setGithubUrl, e.target.value)}
                  placeholder="https://github.com/..."
                  className={fieldClassName}
                />
              </div>
              <div>
                <label htmlFor="idea-video" className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Video className="h-4 w-4 text-[#b9921c]" />
                  <span>Demo Video Link <span className="font-normal text-slate-500">(optional)</span></span>
                </label>
                <input
                  id="idea-video"
                  type="url"
                  value={videoUrl}
                  onChange={(e) => updateField(setVideoUrl, e.target.value)}
                  placeholder="https://youtube.com/..."
                  className={fieldClassName}
                />
              </div>
              <p className="rounded-xl bg-gold-50 px-4 py-3 text-xs leading-relaxed text-gold-900">
                Make sure any shared PPT, repository, or video links are accessible to your evaluators.
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={() => {
            setCurrentStep((step) => Math.max(step - 1, 0));
            setMsg(null);
          }}
          disabled={currentStep === 0 || isSubmitting}
          className="flex items-center gap-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>

        {currentStep < steps.length - 1 ? (
          <button
            type="button"
            onClick={goToNextStep}
            className="flex items-center gap-2 rounded-xl bg-[#b9921c] px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#997a1b]"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-xl bg-[#b9921c] px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#997a1b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4 text-white" />
            <span>{isSubmitting ? 'Saving Proposal...' : 'Submit Idea Proposal'}</span>
          </button>
        )}
      </div>

      <p className="text-center text-xs text-slate-500">
        Step {currentStep + 1} of {steps.length}: {steps[currentStep].title}
      </p>
    </form>
  );
};
