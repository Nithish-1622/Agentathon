import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/apiClient';
import type { EmailLogItem, PaginationMeta } from '../../types/agentathon';
import { StatusBadge } from './StatusBadge';

export const EmailLogs: React.FC<{ onRetrySuccess?: () => void }> = ({ onRetrySuccess }) => {
  const [logs, setLogs] = useState<EmailLogItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState('');
  const [emailTypeFilter, setEmailTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const fetchLogs = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listEmailLogs({
        page,
        limit: 20,
        status: statusFilter,
        emailType: emailTypeFilter,
      });
      setLogs(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, emailTypeFilter]);

  useEffect(() => {
    void fetchLogs(1);
  }, [fetchLogs]);

  const handleRetry = async (emailId: string) => {
    setRetryingId(emailId);
    try {
      await adminService.retryEmail(emailId);
      await fetchLogs(pagination.page);
      onRetrySuccess?.();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setRetryingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#0b1118] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter email logs by status"
            className="h-10 border border-white/15 bg-[#060a0e] px-3 text-xs font-medium text-white focus:border-gold-400 focus:outline-none"
          >
            <option value="">All Email Statuses</option>
            <option value="QUEUED">Queued</option>
            <option value="PROCESSING">Processing</option>
            <option value="SENT">Sent</option>
            <option value="FAILED">Failed</option>
          </select>

          <select
            value={emailTypeFilter}
            onChange={(e) => setEmailTypeFilter(e.target.value)}
            aria-label="Filter email logs by type"
            className="h-10 border border-white/15 bg-[#060a0e] px-3 text-xs font-medium text-white focus:border-gold-400 focus:outline-none"
          >
            <option value="">All Email Types</option>
            <option value="SUBMISSION_CONFIRMATION">Submission Confirmation</option>
            <option value="TEAM_APPROVED">Team Approved</option>
            <option value="TEAM_REJECTED">Team Rejected</option>
            <option value="EVALUATION_FEEDBACK">Evaluation Feedback</option>
            <option value="PUBLIC_ANNOUNCEMENT">Public Announcement</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => void fetchLogs(pagination.page)}
          className="inline-flex items-center gap-2 border border-white/20 bg-[#060a0e] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-gold-400"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="border border-red-500/60 bg-red-950/30 p-4 text-xs text-red-200">{error}</div>
      )}

      <div className="overflow-x-auto border border-white/15 bg-[#0b1118]">
        <table className="w-full min-w-[900px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/15 bg-[#060a0e] text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              <th className="px-4 py-3">Team</th>
              <th className="px-4 py-3">Recipient</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Attempts</th>
              <th className="px-4 py-3">Last Error</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-neutral-400">
                  {loading ? 'Loading email logs...' : 'No email logs found.'}
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-bold text-gold-400">{log.teamId || '—'}</td>
                  <td className="px-4 py-3 text-neutral-200">{log.recipientEmail}</td>
                  <td className="px-4 py-3 font-medium text-neutral-300">{log.emailType}</td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-white" title={log.subject}>
                    {log.subject}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={log.status} />
                  </td>
                  <td className="px-4 py-3 tabular-nums text-neutral-300">{log.attemptCount}</td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-red-300" title={log.lastError || ''}>
                    {log.lastError || '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {(log.status === 'FAILED' || log.status === 'QUEUED') && (
                      <button
                        type="button"
                        disabled={retryingId === log.id}
                        onClick={() => void handleRetry(log.id)}
                        className="inline-flex items-center gap-1.5 border border-gold-500/60 bg-gold-500/15 px-3 py-1 text-[11px] font-bold uppercase text-gold-300 hover:bg-gold-500 hover:text-[#060a0e] disabled:opacity-50"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>{retryingId === log.id ? 'Retrying...' : 'Retry'}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
