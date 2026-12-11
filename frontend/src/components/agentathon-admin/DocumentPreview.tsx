import React from 'react';
import { Download, ExternalLink, FileText, Image as ImageIcon, RefreshCw } from 'lucide-react';
import type {
  MemberPaymentScreenshot,
  SignedMemberPaymentScreenshot,
  SignedTeamFiles,
} from '../../types/agentathon';
import { formatBytes } from '../../utils/submissionValidation';

interface DocumentPreviewProps {
  files: SignedTeamFiles | null;
  projectScreenshots?: MemberPaymentScreenshot[];
  screenshotSize: number;
  pptSize: number;
  loading: boolean;
  error: string | null;
  onRefreshUrls: () => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  files,
  projectScreenshots,
  screenshotSize,
  pptSize,
  loading,
  error,
  onRefreshUrls,
}) => {
  const screenshots: SignedMemberPaymentScreenshot[] =
    files?.paymentScreenshots && files.paymentScreenshots.length > 0
      ? files.paymentScreenshots
      : projectScreenshots && projectScreenshots.length > 0
        ? projectScreenshots.map((shot) => ({
            memberName: shot.memberName,
            isLead: shot.isLead,
            memberOrder: shot.memberOrder,
            size: shot.size,
            url: null,
          }))
        : files?.paymentScreenshotUrl
          ? [
              {
                memberName: 'Team Lead',
                isLead: true,
                memberOrder: 0,
                size: screenshotSize,
                url: files.paymentScreenshotUrl,
              },
            ]
          : [];

  return (
    <div className="border border-white/15 bg-[#0b1118] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h3 className="font-heading text-base font-bold text-white">Uploaded Documents</h3>
          <p className="mt-0.5 text-xs text-neutral-400">
            Accessed via short-lived private signed URLs ({files?.expiresInSeconds || 300}s expiry).
          </p>
        </div>

        <button
          type="button"
          onClick={onRefreshUrls}
          disabled={loading}
          className="inline-flex items-center gap-1.5 border border-white/20 bg-[#060a0e] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:border-gold-400 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Signed URLs</span>
        </button>
      </div>

      {error && (
        <div className="mt-4 border border-red-500/60 bg-red-950/30 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="mt-5 space-y-6">
        {/* Per-Member Payment Screenshots */}
        <div className="border border-white/15 bg-[#060a0e] p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <ImageIcon className="h-4 w-4 text-gold-400" aria-hidden="true" />
              <span>Payment Screenshots ({screenshots.length})</span>
            </div>
            <span className="text-xs text-neutral-400">
              One payment confirmation per registered team member
            </span>
          </div>

          {screenshots.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {screenshots.map((shot, idx) => (
                <div
                  key={`${shot.memberOrder}-${shot.memberName}-${idx}`}
                  className="flex flex-col border border-white/15 bg-[#0b1118] p-3.5"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            shot.isLead
                              ? 'border-gold-500/40 bg-gold-500/10 text-gold-300'
                              : 'border-white/15 bg-white/5 text-neutral-300'
                          }`}
                        >
                          {shot.isLead ? 'Team Lead' : `Member #${shot.memberOrder + 1}`}
                        </span>
                        <span className="truncate text-sm font-semibold text-white">
                          {shot.memberName || `Member ${idx + 1}`}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-neutral-400">
                        {shot.size > 0 ? formatBytes(shot.size) : 'Payment screenshot'}
                      </div>
                    </div>

                    {shot.url && (
                      <div className="flex items-center gap-2">
                        <a
                          href={shot.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:border-gold-400"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open</span>
                        </a>
                        <a
                          href={shot.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:border-gold-400"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Download</span>
                        </a>
                      </div>
                    )}
                  </div>

                  {shot.url ? (
                    <a
                      href={shot.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden border border-white/10 bg-[#05080c]"
                    >
                      <img
                        src={shot.url}
                        alt={`Payment proof for ${shot.memberName || `Member ${idx + 1}`}`}
                        className="mx-auto max-h-72 w-full object-contain"
                      />
                    </a>
                  ) : (
                    <div className="flex h-48 items-center justify-center border border-white/10 text-xs text-neutral-500">
                      {loading ? 'Generating signed preview...' : 'Preview unavailable'}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-48 items-center justify-center border border-white/10 text-xs text-neutral-500">
              {loading ? 'Generating signed preview...' : 'No payment screenshots found'}
            </div>
          )}
        </div>

        {/* Project PPT PDF */}
        <div className="flex flex-col border border-white/15 bg-[#060a0e] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <FileText className="h-4 w-4 text-gold-400" aria-hidden="true" />
              <span>Project PPT PDF ({formatBytes(pptSize)})</span>
            </div>
            {files?.pptPdfUrl && (
              <div className="flex items-center gap-2">
                <a
                  href={files.pptPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:border-gold-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open</span>
                </a>
                <a
                  href={files.pptPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:border-gold-400"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download</span>
                </a>
              </div>
            )}
          </div>

          {files?.pptPdfUrl ? (
            <iframe
              title="Project PPT PDF Preview"
              src={files.pptPdfUrl}
              className="h-80 w-full border border-white/10 bg-white"
            />
          ) : (
            <div className="flex h-48 items-center justify-center border border-white/10 text-xs text-neutral-500">
              {loading ? 'Generating signed PDF preview...' : 'PDF preview unavailable'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
