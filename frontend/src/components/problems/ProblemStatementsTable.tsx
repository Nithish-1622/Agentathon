import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpDown, Lock, Search } from 'lucide-react';
import type { AgentathonProblem } from '../../data/problems';

interface ProblemStatementsTableProps {
  problems: AgentathonProblem[];
  lockedPsId: string | null;
  onSelectProblem: (problem: AgentathonProblem) => void;
}

type SortField = 'sno' | 'category' | 'id' | 'submissions';

export const ProblemStatementsTable: React.FC<ProblemStatementsTableProps> = ({
  problems,
  lockedPsId,
  onSelectProblem,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Software' | 'Hardware'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('sno');
  const [sortAsc, setSortAsc] = useState(true);

  const indexedProblems = useMemo(
    () => problems.map((p, idx) => ({ ...p, sno: idx + 1 })),
    [problems],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return indexedProblems
      .filter((p) => {
        if (categoryFilter !== 'All' && p.domain_bucket !== categoryFilter) return false;
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.organization.toLowerCase().includes(q) ||
          p.domain_bucket.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'sno') cmp = a.sno - b.sno;
        else if (sortField === 'category') cmp = a.domain_bucket.localeCompare(b.domain_bucket);
        else if (sortField === 'id') cmp = a.id.localeCompare(b.id);
        else cmp = a.submissions_count - b.submissions_count;
        return sortAsc ? cmp : -cmp;
      });
  }, [indexedProblems, categoryFilter, searchQuery, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((v) => !v);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div
      className="mx-auto mt-12 max-w-6xl px-5 sm:px-8"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Top Controls Bar (Show / Filter + Search) */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-300">
          <span>Show</span>
          <select
            aria-label="Filter category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | 'Software' | 'Hardware')}
            className="border border-white/20 bg-[#111114] px-3 py-1.5 text-sm font-medium text-white outline-none transition-colors focus:border-gold-500"
          >
            <option value="All">All Tracks ({problems.length})</option>
            <option value="Software">Software</option>
            <option value="Hardware">Hardware</option>
          </select>
          <span className="text-neutral-400">
            · Showing <strong className="text-white">{filtered.length}</strong> entries
          </span>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-neutral-300">
          <span>Search:</span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="PS ID, title, track..."
              className="w-56 border border-white/20 bg-[#111114] py-1.5 pl-8 pr-3 text-sm text-white placeholder:text-neutral-500 outline-none transition-colors focus:border-gold-500 sm:w-64"
            />
          </div>
        </label>
      </div>

      {/* Table with smooth vertical roll-out animation */}
      <motion.div
        initial={{ opacity: 0, y: 24, scaleY: 0.94 }}
        whileInView={{ opacity: 1, y: 0, scaleY: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'top center' }}
        className="overflow-x-auto border border-white/15 bg-[#0b0b0d] shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
      >
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/15 bg-[#131317] text-xs font-bold uppercase tracking-wider text-neutral-200">
              <th className="w-20 px-4 py-4">
                <button
                  type="button"
                  onClick={() => toggleSort('sno')}
                  className="inline-flex items-center gap-1.5 hover:text-gold-400"
                >
                  S.No.
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </button>
              </th>
              <th className="px-4 py-4">Organization / Track</th>
              <th className="px-4 py-4">Problem Statement Title</th>
              <th className="w-32 px-4 py-4">
                <button
                  type="button"
                  onClick={() => toggleSort('category')}
                  className="inline-flex items-center gap-1.5 hover:text-gold-400"
                >
                  Category
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </button>
              </th>
              <th className="w-32 px-4 py-4">
                <button
                  type="button"
                  onClick={() => toggleSort('id')}
                  className="inline-flex items-center gap-1.5 hover:text-gold-400"
                >
                  PS Number
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </button>
              </th>
              <th className="w-40 px-4 py-4 text-center">
                <button
                  type="button"
                  onClick={() => toggleSort('submissions')}
                  className="inline-flex items-center gap-1.5 hover:text-gold-400"
                >
                  Submitted Count
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </button>
              </th>
              <th className="w-32 px-4 py-4 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/10">
            {filtered.map((ps, idx) => {
              const isLocked = lockedPsId === ps.id;
              return (
                <motion.tr
                  key={ps.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{
                    duration: 0.38,
                    delay: Math.min(0.4, 0.06 + idx * 0.055),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group transition-colors hover:bg-gold-950/20"
                >
                  <td className="px-4 py-4 font-semibold text-neutral-400">{ps.sno}</td>
                  <td className="px-4 py-4 text-neutral-300">{ps.organization}</td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => onSelectProblem(ps)}
                      className="text-left font-medium text-white transition-colors group-hover:text-gold-400 hover:underline"
                    >
                      {ps.title}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 text-xs font-semibold ${
                        ps.domain_bucket === 'Hardware'
                          ? 'border border-amber-500/40 bg-amber-500/10 text-amber-300'
                          : 'border border-gold-500/40 bg-gold-500/10 text-gold-300'
                      }`}
                    >
                      {ps.domain_bucket}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-semibold tracking-wide text-gold-400">{ps.id}</td>
                  <td className="px-4 py-4 text-center">
                    <span className="inline-block border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-neutral-200">
                      {ps.submissions_count} / 15 Teams
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => onSelectProblem(ps)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                        isLocked
                          ? 'bg-emerald-600 text-white'
                          : 'border border-gold-500/60 bg-gold-600/15 text-gold-300 hover:bg-[#dcae26] hover:text-white'
                      }`}
                    >
                      {isLocked ? (
                        <>
                          <Lock className="h-3 w-3" />
                          Locked
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" />
                          Lock
                        </>
                      )}
                    </button>
                  </td>
                </motion.tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-neutral-400">
                  No problem statements match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
};

export default ProblemStatementsTable;
