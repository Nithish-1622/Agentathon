import React from 'react';
import { Download, ExternalLink, FileText, Image as ImageIcon, RefreshCw } from 'lucide-react';
import type { SignedTeamFiles } from '../../types/agentathon';
import { formatBytes } from '../../utils/submissionValidation';

interface DocumentPreviewProps {
  files: SignedTeamFiles | null;
  screenshotSize: number;
  pptSize: number;
  loading: boolean;
  error: string | null;
  onRefreshUrls: () => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  files,
  screenshotSize,
  pptSize,
  loading,
  error,
  onRefreshUrls,
}) => {
  return (
    <div className="border border-white/15 bg-[#0a0a0b] p-5">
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
          className="inline-flex items-center gap-1.5 border border-white/20 bg-black px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:border-[#dc2626] disabled:opacity-50"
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

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Payment Screenshot */}
        <div className="flex flex-col border border-white/15 bg-black p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <ImageIcon className="h-4 w-4 text-red-400" aria-hidden="true" />
              <span>Payment Screenshot ({formatBytes(screenshotSize)})</span>
            </div>
            {files?.paymentScreenshotUrl && (
              <a
                href={files.paymentScreenshotUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:border-[#dc2626]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </a>
            )}
          </div>

          {files?.paymentScreenshotUrl ? (
            <a
              href={files.paymentScreenshotUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block overflow-hidden border border-white/10 bg-[#050507]"
            >
              <img
                src={files.paymentScreenshotUrl}
                alt="Team payment proof"
                className="mx-auto max-h-80 w-full object-contain"
              />
            </a>
          ) : (
            <div className="flex h-48 items-center justify-center border border-white/10 text-xs text-neutral-500">
              {loading ? 'Generating signed preview...' : 'Preview unavailable'}
            </div>
          )}
        </div>

        {/* Project PPT PDF */}
        <div className="flex flex-col border border-white/15 bg-black p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <FileText className="h-4 w-4 text-red-400" aria-hidden="true" />
              <span>Project PPT PDF ({formatBytes(pptSize)})</span>
            </div>
            {files?.pptPdfUrl && (
              <div className="flex items-center gap-2">
                <a
                  href={files.pptPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:border-[#dc2626]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open</span>
                </a>
                <a
                  href={files.pptPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:border-[#dc2626]"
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
