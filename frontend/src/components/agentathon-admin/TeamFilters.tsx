import React from 'react';
import { ArrowUpDown, Download, RefreshCw, Search } from 'lucide-react';
import type { ProblemStatementItem } from '../../types/agentathon';

export interface TeamFilterValues {
  search: string;
  problemStatementId: string;
  status: string;
  paymentStatus: string;
  sortOrder: 'asc' | 'desc';
}

interface TeamFiltersProps {
  values: TeamFilterValues;
  problemStatements: ProblemStatementItem[];
  isRefreshing: boolean;
  isExporting: boolean;
  onChange: (next: Partial<TeamFilterValues>) => void;
  onRefresh: () => void;
  onExportCsv: () => void;
}

export const TeamFilters: React.FC<TeamFiltersProps> = ({
  values,
  problemStatements,
  isRefreshing,
  isExporting,
  onChange,
  onRefresh,
  onExportCsv,
}) => {
  return (
    <div className="space-y-3 border border-white/15 bg-[#0b1118] p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        <div className="relative xl:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
          <input
            type="text"
            value={values.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search Team ID, team name, lead email, or college..."
            aria-label="Search teams"
            className="h-10 w-full border border-white/15 bg-[#060a0e] pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
          />
        </div>

        <select
          value={values.problemStatementId}
          onChange={(e) => onChange({ problemStatementId: e.target.value })}
          aria-label="Filter by problem statement"
          className="h-10 border border-white/15 bg-[#060a0e] px-3 text-xs font-medium text-white focus:border-gold-400 focus:outline-none"
        >
          <option value="">All Problem Statements</option>
          {problemStatements.map((ps) => (
            <option key={ps.id} value={ps.id}>
              {ps.title}
            </option>
          ))}
        </select>

        <select
          value={values.status}
          onChange={(e) => onChange({ status: e.target.value })}
          aria-label="Filter by submission status"
          className="h-10 border border-white/15 bg-[#060a0e] px-3 text-xs font-medium text-white focus:border-gold-400 focus:outline-none"
        >
          <option value="">All Submission Statuses</option>
          <option value="PENDING">Pending Review</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select
          value={values.paymentStatus}
          onChange={(e) => onChange({ paymentStatus: e.target.value })}
          aria-label="Filter by payment status"
          className="h-10 border border-white/15 bg-[#060a0e] px-3 text-xs font-medium text-white focus:border-gold-400 focus:outline-none"
        >
          <option value="">All Payment Statuses</option>
          <option value="PENDING_VERIFICATION">Pending Verification</option>
          <option value="VERIFIED">Verified</option>
          <option value="INVALID">Invalid</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={() => onChange({ sortOrder: values.sortOrder === 'desc' ? 'asc' : 'desc' })}
          className="inline-flex items-center gap-2 border border-white/15 bg-[#060a0e] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-neutral-300 hover:border-gold-400 hover:text-white"
        >
          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Submitted Date: {values.sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 border border-white/20 bg-[#060a0e] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white hover:border-gold-400 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={isExporting}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-400 px-3.5 py-1.5 text-xs font-black uppercase tracking-wider text-[#060a0e] transition hover:from-gold-400 hover:to-gold-300 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isExporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
