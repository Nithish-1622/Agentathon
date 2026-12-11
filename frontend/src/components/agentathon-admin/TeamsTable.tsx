import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import type { PaginationMeta, TeamSummary } from '../../types/agentathon';
import { StatusBadge } from './StatusBadge';

interface TeamsTableProps {
  teams: TeamSummary[];
  pagination: PaginationMeta;
  loading: boolean;
  error: string | null;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

export const TeamsTable: React.FC<TeamsTableProps> = ({
  teams,
  pagination,
  loading,
  error,
  onPageChange,
  onRetry,
}) => {
  if (loading) {
    return (
      <div className="space-y-2 border border-white/15 bg-[#0b1118] p-5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-11 w-full animate-pulse bg-white/5" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="border border-red-500/60 bg-red-950/30 p-6 text-sm text-red-200">
        <p>{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 border border-white/20 bg-[#060a0e] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:border-gold-400"
        >
          Retry
        </button>
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <div className="border border-white/15 bg-[#0b1118] p-10 text-center">
        <p className="font-heading text-base font-bold text-white">No matching teams found</p>
        <p className="mt-1 text-xs text-neutral-400">
          Try clearing your search query or adjusting the status and problem statement filters.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-white/15 bg-[#0b1118]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1150px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/15 bg-[#060a0e] text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              <th className="px-4 py-3">Team ID</th>
              <th className="px-4 py-3">Team Name</th>
              <th className="px-4 py-3">Team Lead Name</th>
              <th className="px-4 py-3">Team Lead Email</th>
              <th className="px-4 py-3">Phone Number</th>
              <th className="px-4 py-3">College Name</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Team Size</th>
              <th className="px-4 py-3">Problem Statement</th>
              <th className="px-4 py-3">Project Name</th>
              <th className="px-4 py-3">Payment Status</th>
              <th className="px-4 py-3">Submission Status</th>
              <th className="px-4 py-3">Submitted Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {teams.map((team) => (
              <tr key={team.id} className="transition-colors hover:bg-white/[0.03]">
                <td className="px-4 py-3 font-bold text-gold-400">{team.teamId}</td>
                <td className="px-4 py-3 font-semibold text-white">{team.teamName}</td>
                <td className="px-4 py-3 text-neutral-200">{team.teamLeadName}</td>
                <td className="px-4 py-3 text-neutral-300">{team.teamLeadEmail}</td>
                <td className="px-4 py-3 whitespace-nowrap text-neutral-300">{team.teamLeadPhone}</td>
                <td className="max-w-[180px] truncate px-4 py-3 text-neutral-300" title={team.collegeName}>
                  {team.collegeName}
                </td>
                <td
                  className="max-w-[160px] truncate px-4 py-3 text-neutral-300"
                  title={team.teamHeadDepartment}
                >
                  {team.teamHeadDepartment || '—'}
                </td>
                <td className="px-4 py-3 tabular-nums text-neutral-200">{team.teamSize}</td>
                <td
                  className="max-w-[200px] truncate px-4 py-3 text-neutral-300"
                  title={team.problemStatementTitle}
                >
                  {team.problemStatementTitle}
                </td>
                <td className="max-w-[180px] truncate px-4 py-3 font-medium text-white" title={team.projectName}>
                  {team.projectName}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={team.paymentStatus} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={team.status} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-neutral-400">
                  {new Date(team.submittedAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/admin/teams/${team.id}`}
                    className="inline-flex items-center gap-1.5 border border-white/20 bg-[#060a0e] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white transition-colors hover:border-gold-400 hover:bg-gold-500 hover:text-[#060a0e]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Review</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-xs text-neutral-400">
        <span>
          Page <strong className="text-white">{pagination.page}</strong> of{' '}
          <strong className="text-white">{pagination.totalPages}</strong> &bull; {pagination.total}{' '}
          total teams
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="inline-flex items-center gap-1 border border-white/15 bg-[#060a0e] px-3 py-1.5 text-xs font-bold uppercase text-white hover:border-gold-400 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            className="inline-flex items-center gap-1 border border-white/15 bg-[#060a0e] px-3 py-1.5 text-xs font-bold uppercase text-white hover:border-gold-400 disabled:opacity-40"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
