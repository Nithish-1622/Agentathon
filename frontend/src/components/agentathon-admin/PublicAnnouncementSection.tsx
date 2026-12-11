import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, Loader2, Megaphone, RefreshCw, Search, Send } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/apiClient';
import type { PublicAnnouncementResponse, TeamSummary } from '../../types/agentathon';
import { StatusBadge } from './StatusBadge';

interface PublicAnnouncementSectionProps {
  onAnnouncementSent?: () => void;
}

export const PublicAnnouncementSection: React.FC<PublicAnnouncementSectionProps> = ({
  onAnnouncementSent,
}) => {
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [subject, setSubject] = useState('AI Agentathon 2027 – Official Announcement');
  const [message, setMessage] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<PublicAnnouncementResponse | null>(null);

  const fetchTeams = async (targetStatus: string, searchQuery: string) => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await adminService.listTeams({
        limit: 500,
        status: targetStatus || undefined,
        search: searchQuery.trim() || undefined,
        sortOrder: 'asc',
      });
      setTeams(res.items);
    } catch (err) {
      setLoadError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const handle = setTimeout(async () => {
      try {
        const res = await adminService.listTeams({
          limit: 500,
          status: statusFilter || undefined,
          search: search.trim() || undefined,
          sortOrder: 'asc',
        });
        if (!active) return;
        setTeams(res.items);
        setLoadError(null);
      } catch (err) {
        if (!active) return;
        setLoadError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [statusFilter, search]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allVisibleSelected = teams.length > 0 && teams.every((team) => selectedSet.has(team.id));

  const toggleTeam = (teamUuid: string) => {
    setSelectedIds((prev) =>
      prev.includes(teamUuid) ? prev.filter((id) => id !== teamUuid) : [...prev, teamUuid]
    );
  };

  const handleToggleAllVisible = () => {
    const visibleIds = teams.map((t) => t.id);
    if (allVisibleSelected) {
      const visibleSet = new Set(visibleIds);
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleSelectApprovedVisible = () => {
    const approvedIds = teams.filter((t) => t.status === 'APPROVED').map((t) => t.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...approvedIds])));
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
  };

  const handleSendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanSubject.length < 3) {
      setSendError('Please enter an announcement subject (at least 3 characters).');
      return;
    }
    if (cleanMessage.length < 5) {
      setSendError('Please enter the announcement content (at least 5 characters).');
      return;
    }
    if (selectedIds.length === 0) {
      setSendError('Tick at least one team from the checklist below before sending.');
      return;
    }

    setSending(true);
    setSendError(null);
    setSentResult(null);
    try {
      const res = await adminService.sendPublicAnnouncement({
        subject: cleanSubject,
        message: cleanMessage,
        teamIds: selectedIds,
      });
      setSentResult(res);
      onAnnouncementSent?.();
    } catch (err) {
      setSendError(extractApiError(err).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Common Announcement Composer */}
      <form
        onSubmit={(e) => void handleSendAnnouncement(e)}
        className="space-y-5 border border-white/15 bg-[#0b1118] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <Megaphone className="h-5 w-5 text-gold-400" aria-hidden="true" />
            <div>
              <h2 className="font-heading text-base font-bold text-white">
                Common Public Announcement
              </h2>
              <p className="mt-0.5 text-xs text-neutral-400">
                Write the announcement content below, tick the target teams from the checklist, and send it to
                every ticked team lead&apos;s email.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex items-center gap-1.5 border border-white/20 bg-[#060a0e] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-neutral-200 hover:border-gold-400 hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showPreview ? 'Hide Mail Preview' : 'Preview Mail Template'}</span>
          </button>
        </div>

        {sendError && (
          <div
            role="alert"
            className="border border-red-500/70 bg-red-950/40 px-4 py-3 text-xs text-red-200"
          >
            {sendError}
          </div>
        )}

        {sentResult && (
          <div className="border border-emerald-500/50 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
            <div className="flex items-center gap-2 font-bold text-white">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>
                Announcement queued for {sentResult.queuedCount}{' '}
                {sentResult.queuedCount === 1 ? 'team' : 'teams'}
              </span>
            </div>
            <p className="mt-1 text-emerald-200/90">
              Sent to: {sentResult.recipients.map((r) => `${r.teamId} (${r.email})`).join(', ')}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5">
          <div>
            <label
              htmlFor="announcement-subject"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-300"
            >
              Announcement Subject
            </label>
            <input
              id="announcement-subject"
              type="text"
              maxLength={200}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. AI Agentathon 2027 – Reporting Schedule & Venue Instructions"
              className="h-11 w-full border border-white/15 bg-[#060a0e] px-3.5 text-sm text-white outline-none transition placeholder:text-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="announcement-message"
                className="block text-xs font-bold uppercase tracking-wider text-neutral-300"
              >
                Common Announcement Content
              </label>
              <span className="text-[11px] text-neutral-500">{message.length} / 5000</span>
            </div>
            <textarea
              id="announcement-message"
              rows={6}
              maxLength={5000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write the announcement text to send to every ticked team's lead email..."
              className="w-full border border-white/15 bg-[#060a0e] p-3.5 text-sm leading-relaxed text-white outline-none transition placeholder:text-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
            />
          </div>
        </div>

        {showPreview && (
          <div className="overflow-hidden border border-[#27272a] bg-[#111114] text-sm text-[#e4e4e7]">
            <div className="border-b-[3px] border-[#dcae26] bg-black px-6 py-4">
              <div className="text-[10px] font-bold uppercase tracking-[2px] text-[#fbbf24]">
                OFFICIAL ANNOUNCEMENT
              </div>
              <div className="mt-1 text-base font-extrabold uppercase tracking-wide text-white">
                AI <span className="text-[#dcae26]">AGENTATHON</span> 2027
              </div>
            </div>
            <div className="space-y-3 px-6 py-5 text-[13px]">
              <p>
                Hello <strong>Team Lead Name</strong> (Team Name &bull; AG101),
              </p>
              <p className="text-[#d4d4d8]">
                Please find an important announcement from the{' '}
                <strong className="text-white">AI Agentathon 2027</strong> organizing committee:
              </p>
              <div className="border border-[#3f3f46] bg-[#09090b] p-4 leading-relaxed text-[#f4f4f5]">
                {message.trim() ? (
                  <div className="whitespace-pre-wrap break-words">{message}</div>
                ) : (
                  <span className="italic text-neutral-500">
                    Your announcement content will appear here...
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div className="text-xs text-neutral-300">
            <strong className="text-gold-400">{selectedIds.length}</strong>{' '}
            {selectedIds.length === 1 ? 'team' : 'teams'} ticked for delivery
          </div>

          <button
            type="submit"
            disabled={sending || selectedIds.length === 0}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-400 px-6 py-2.5 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_30px_rgba(220,174,38,0.22)] transition hover:from-gold-400 hover:to-gold-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Sending Announcement...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Send to Selected Teams ({selectedIds.length})</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Team Recipient Checklist */}
      <div className="space-y-4 border border-white/15 bg-[#0b1118] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-heading text-base font-bold text-white">Select Target Teams</h3>
            <p className="mt-0.5 text-xs text-neutral-400">
              Tick the checkboxes for every team whose Team Lead should receive this announcement email.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleAllVisible}
              className="border border-white/20 bg-[#060a0e] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:border-gold-400"
            >
              {allVisibleSelected ? 'Untick All Visible' : 'Tick All Visible'}
            </button>
            <button
              type="button"
              onClick={handleSelectApprovedVisible}
              className="border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300 hover:border-emerald-400"
            >
              Tick Approved
            </button>
            <button
              type="button"
              onClick={handleClearSelection}
              disabled={selectedIds.length === 0}
              className="border border-white/15 bg-[#060a0e] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-neutral-300 hover:border-red-400 hover:text-white disabled:opacity-40"
            >
              Clear ({selectedIds.length})
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative min-w-[240px] flex-1 max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teams by ID, name, lead email, or college..."
                className="h-10 w-full border border-white/15 bg-[#060a0e] pl-9 pr-3 text-xs text-white outline-none placeholder:text-neutral-500 focus:border-gold-400"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter teams by status"
              className="h-10 border border-white/15 bg-[#060a0e] px-3 text-xs font-medium text-white focus:border-gold-400 focus:outline-none"
            >
              <option value="">All Team Statuses</option>
              <option value="APPROVED">Approved Only</option>
              <option value="PENDING">Pending Only</option>
              <option value="REJECTED">Rejected Only</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => void fetchTeams(statusFilter, search)}
            className="inline-flex items-center gap-2 border border-white/20 bg-[#060a0e] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-gold-400"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {loadError && (
          <div className="border border-red-500/60 bg-red-950/30 p-3 text-xs text-red-200">{loadError}</div>
        )}

        <div className="overflow-x-auto border border-white/15 bg-[#060a0e]">
          <table className="w-full min-w-[920px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/15 bg-[#080d14] text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                <th className="w-12 px-4 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={handleToggleAllVisible}
                    aria-label="Select all visible teams"
                    className="h-4 w-4 cursor-pointer accent-[#dcae26]"
                  />
                </th>
                <th className="px-4 py-3">Team ID</th>
                <th className="px-4 py-3">Team Name</th>
                <th className="px-4 py-3">Team Lead</th>
                <th className="px-4 py-3">Team Lead Email</th>
                <th className="px-4 py-3">College / Dept</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading && teams.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-neutral-400">
                    Loading teams...
                  </td>
                </tr>
              ) : teams.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-neutral-400">
                    No matching teams found.
                  </td>
                </tr>
              ) : (
                teams.map((team) => {
                  const checked = selectedSet.has(team.id);
                  return (
                    <tr
                      key={team.id}
                      onClick={() => toggleTeam(team.id)}
                      className={`cursor-pointer transition-colors ${
                        checked ? 'bg-gold-500/10 hover:bg-gold-500/15' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td
                        className="px-4 py-3 text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTeam(team.id)}
                          aria-label={`Select ${team.teamId} ${team.teamName}`}
                          className="h-4 w-4 cursor-pointer accent-[#dcae26]"
                        />
                      </td>
                      <td className="px-4 py-3 font-bold text-gold-400">{team.teamId}</td>
                      <td className="px-4 py-3 font-semibold text-white">{team.teamName}</td>
                      <td className="px-4 py-3 text-neutral-200">{team.teamLeadName}</td>
                      <td className="px-4 py-3 text-neutral-300">{team.teamLeadEmail}</td>
                      <td className="max-w-[220px] truncate px-4 py-3 text-neutral-300">
                        {team.collegeName}
                        {team.teamHeadDepartment ? ` (${team.teamHeadDepartment})` : ''}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={team.status} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
