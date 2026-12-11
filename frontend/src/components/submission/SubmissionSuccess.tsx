import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Copy, ExternalLink, Home, MessageCircle } from 'lucide-react';
import type { SubmissionResult } from '../../types/agentathon';

interface SubmissionSuccessProps {
  result: SubmissionResult;
}

export const SubmissionSuccess: React.FC<SubmissionSuccessProps> = ({ result }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.teamId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="border border-emerald-500/40 bg-[#0b1118]/95 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.4)] sm:p-8">
      <div className="flex flex-col items-start gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-emerald-500/50 bg-emerald-950/40 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
              Submission Confirmed
            </p>
            <h2 className="font-heading text-2xl font-bold text-white">
              Project Submitted Successfully
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 border border-gold-500/60 bg-[#060a0e] px-4 py-2">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
              Generated Team ID
            </div>
            <div className="font-heading text-2xl font-bold tracking-wider text-gold-400">
              {result.teamId}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="ml-2 inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-gold-400"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Team ID</span>
              </>
            )}
          </button>
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-neutral-300">
        Your project has been successfully submitted to Agentathon. Your Team ID is{' '}
        <strong className="text-white">{result.teamId}</strong>. Please save this ID for future
        communication. Our organizing team will review your submission and notify you through your
        registered email address.
      </p>

      <dl className="mt-6 grid grid-cols-1 gap-4 border border-white/15 bg-[#060a0e] p-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wider text-neutral-400">Team Name</dt>
          <dd className="mt-1 text-sm font-semibold text-white">{result.teamName}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-neutral-400">Project Name</dt>
          <dd className="mt-1 text-sm font-semibold text-white">{result.projectName}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-neutral-400">Team Lead Email</dt>
          <dd className="mt-1 text-sm font-semibold text-white">{result.teamLeadEmail}</dd>
        </div>
        <div className="flex flex-wrap gap-6">
          <div>
            <dt className="text-xs uppercase tracking-wider text-neutral-400">Submission Status</dt>
            <dd className="mt-1 inline-flex items-center border border-amber-500/40 bg-amber-950/30 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              Pending Review
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-neutral-400">Payment Status</dt>
            <dd className="mt-1 inline-flex items-center border border-amber-500/40 bg-amber-950/30 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              Pending Verification
            </dd>
          </div>
        </div>
      </dl>

      <div className="mt-6 flex flex-col justify-between gap-4 border border-emerald-500/60 bg-gradient-to-r from-emerald-950/60 via-[#0b1118] to-[#0b1118] p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-emerald-400/50 bg-emerald-500/20 text-emerald-300">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
              Important Next Step &mdash; Join Official Community
            </p>
            <h3 className="mt-0.5 font-heading text-base font-bold text-white">
              Join the Official AI Agentathon WhatsApp Community
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-300">
              All shortlisted teams and registered participants must join the official WhatsApp community for
              important schedule updates, reporting instructions, and organizer announcements.
            </p>
          </div>
        </div>

        <a
          href="https://chat.whatsapp.com/FeugduuksiY3UaXA7Z2Iar"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 bg-emerald-500 px-5 py-3 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_28px_rgba(16,185,129,0.28)] transition hover:bg-emerald-400"
        >
          <span>Join WhatsApp Community</span>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <div className="mt-6 flex justify-end">
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-400 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_30px_rgba(220,174,38,0.22)] transition hover:from-gold-400 hover:to-gold-300"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Return to Homepage</span>
        </Link>
      </div>
    </div>
  );
};
