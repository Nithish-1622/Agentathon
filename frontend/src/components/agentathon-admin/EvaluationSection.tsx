import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Award, CheckCircle2, ExternalLink, Loader2, RefreshCw, Search, Send } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/apiClient';
import type { EvaluationEmailResponse, TeamSummary } from '../../types/agentathon';
import { StatusBadge } from './StatusBadge';

interface EvaluationSectionProps {
  onEmailSent?: () => void;
}

export const EvaluationSection: React.FC<EvaluationSectionProps> = ({ onEmailSent }) => {
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedTeam, setSelectedTeam] = useState<TeamSummary | null>(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<EvaluationEmailResponse | null>(null);

  const fetchApprovedTeams = async (searchQuery: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.listTeams({
        status: 'APPROVED',
        limit: 200,
        search: searchQuery.trim() || undefined,
        sortOrder: 'asc',
      });
      setTeams(res.items);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const handle = setTimeout(async () => {
      try {
        const res = await adminService.listTeams({
          status: 'APPROVED',
          limit: 200,
          search: search.trim() || undefined,
          sortOrder: 'asc',
        });
        if (!active) return;
        setTeams(res.items);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(extractApiError(err).message);
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [search]);

  const handleOpenTeam = (team: TeamSummary) => {
    setSelectedTeam(team);
    setSubject(`AI Agentathon 2027 – Evaluation Update | ${team.teamId}`);
    setMessage('');
    setSendError(null);
    setSentResult(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeam || sending) return;

    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();
    if (cleanSubject.length < 3) {
      setSendError('Please enter a subject (at least 3 characters).');
      return;
    }
    if (cleanMessage.length < 5) {
      setSendError('Please enter the evaluation message (at least 5 characters).');
      return;
    }

    setSending(true);
    setSendError(null);
    setSentResult(null);
    try {
      const res = await adminService.sendEvaluationEmail(selectedTeam.id, {
        subject: cleanSubject,
        message: cleanMessage,
      });
      setSentResult(res);
      onEmailSent?.();
    } catch (err) {
      setSendError(extractApiError(err).message);
    } finally {
      setSending(false);
    }
  };

  if (selectedTeam) {
    const previewSubject =
      subject.trim() || `AI Agentathon 2027 – Evaluation Update | ${selectedTeam.teamId}`;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-white/15 bg-[#0b1118] p-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedTeam(null)}
              className="inline-flex items-center gap-2 border border-white/20 bg-[#060a0e] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-gold-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Approved Teams</span>
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-gold-400">{selectedTeam.teamId}</span>
                <span className="text-sm font-bold text-white">{selectedTeam.teamName}</span>
                <StatusBadge status={selectedTeam.status} />
              </div>
              <p className="mt-0.5 text-xs text-neutral-400">
                Lead: {selectedTeam.teamLeadName} ({selectedTeam.teamLeadEmail}) &bull; Project:{' '}
                {selectedTeam.projectName || '—'}
              </p>
            </div>
          </div>

          <Link
            to={`/admin/teams/${selectedTeam.id}`}
            className="inline-flex items-center gap-1.5 border border-white/20 bg-[#060a0e] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-neutral-200 hover:border-gold-400 hover:text-white"
          >
            <span>View Full Submission</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Evaluation Dialogue Box */}
          <form
            onSubmit={(e) => void handleSend(e)}
            className="flex flex-col space-y-5 border border-white/15 bg-[#0b1118] p-5"
          >
            <div className="border-b border-white/10 pb-3">
              <h2 className="font-heading text-base font-bold text-white">Evaluation Dialogue Box</h2>
              <p className="mt-1 text-xs text-neutral-400">
                What you type below updates the live mail template on the right and will be emailed directly to{' '}
                <strong className="text-white">{selectedTeam.teamLeadEmail}</strong>.
              </p>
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
              <div className="flex items-start gap-2.5 border border-emerald-500/50 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <div>
                  <div className="font-bold text-white">Evaluation email sent to queue</div>
                  <div className="mt-0.5">
                    Recipient: <strong>{sentResult.recipientEmail}</strong> &bull; Subject:{' '}
                    <strong>{sentResult.subject}</strong>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="eval-subject" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-300">
                Mail Subject
              </label>
              <input
                id="eval-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={200}
                placeholder={`AI Agentathon 2027 – Evaluation Update | ${selectedTeam.teamId}`}
                className="h-11 w-full border border-white/15 bg-[#060a0e] px-3.5 text-sm text-white outline-none transition placeholder:text-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
              />
            </div>

            <div className="flex-1">
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="eval-message" className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
                  Evaluation Content / Feedback
                </label>
                <span className="text-[11px] text-neutral-500">{message.length} / 5000</span>
              </div>
              <textarea
                id="eval-message"
                rows={11}
                maxLength={5000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type evaluation remarks, jury score notes, shortlist status, or next-round reporting instructions for the team lead..."
                className="w-full border border-white/15 bg-[#060a0e] p-3.5 text-sm leading-relaxed text-white outline-none transition placeholder:text-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
              />
            </div>

            <div className="flex items-center justify-end border-t border-white/10 pt-4">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-500 to-gold-400 px-6 py-2.5 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_30px_rgba(220,174,38,0.22)] transition hover:from-gold-400 hover:to-gold-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Sending Mail...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Send Mail to Team Lead</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Live Mail Template Preview */}
          <div className="border border-white/15 bg-[#0b1118] p-5">
            <div className="border-b border-white/10 pb-3">
              <h2 className="font-heading text-base font-bold text-white">Live Mail Template Preview</h2>
              <div className="mt-1.5 space-y-1 text-xs text-neutral-400">
                <div>
                  <span className="font-semibold text-neutral-300">To:</span> {selectedTeam.teamLeadEmail}
                </div>
                <div className="truncate">
                  <span className="font-semibold text-neutral-300">Subject:</span>{' '}
                  <span className="text-gold-300">{previewSubject}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 overflow-hidden border border-[#27272a] bg-[#111114] text-sm text-[#e4e4e7]">
              <div className="border-b-[3px] border-[#dcae26] bg-black px-6 py-5">
                <div className="text-[10px] font-bold uppercase tracking-[2px] text-[#fbbf24]">
                  EVALUATION UPDATE
                </div>
                <div className="mt-1 text-lg font-extrabold uppercase tracking-wide text-white">
                  AI <span className="text-[#dcae26]">AGENTATHON</span> 2027
                </div>
                <div className="mt-0.5 text-[11px] text-[#a1a1aa]">
                  Department of AI &amp; DS &bull; Sri Eshwar College of Engineering
                </div>
              </div>

              <div className="space-y-4 px-6 py-5">
                <p>
                  Hello <strong>{selectedTeam.teamLeadName || 'Team Lead'}</strong>,
                </p>
                <p className="text-[13px] text-[#d4d4d8]">
                  Here is an official evaluation update regarding your approved submission for{' '}
                  <strong className="text-white">AI Agentathon 2027</strong>.
                </p>

                <div className="border border-[#27272a] bg-[#09090b] p-4 text-xs">
                  <div className="grid grid-cols-[110px_1fr] gap-y-2">
                    <span className="text-[#a1a1aa]">Team ID</span>
                    <span className="font-extrabold text-[#dcae26]">{selectedTeam.teamId}</span>
                    <span className="text-[#a1a1aa]">Team Name</span>
                    <span className="font-semibold text-white">{selectedTeam.teamName}</span>
                    <span className="text-[#a1a1aa]">Project Name</span>
                    <span className="font-semibold text-white">{selectedTeam.projectName || '—'}</span>
                  </div>
                </div>

                <div className="min-h-[140px] border border-[#3f3f46] bg-[#09090b] p-4 text-[13px] leading-relaxed text-[#f4f4f5]">
                  {message.trim() ? (
                    <div className="whitespace-pre-wrap break-words">{message}</div>
                  ) : (
                    <span className="italic text-neutral-500">
                      Your typed message from the Evaluation Dialogue Box will appear right here inside the
                      email template...
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-[#27272a] bg-[#09090b] px-6 py-4 text-[11px] text-[#a1a1aa]">
                <div className="font-bold text-[#f4f4f5]">Official Organizer Contact</div>
                <div className="mt-1">
                  Automated notification &mdash; please retain your Team ID for all communication.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#0b1118] p-4">
        <div className="relative min-w-[260px] flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search approved teams by ID, name, lead email, or college..."
            className="h-10 w-full border border-white/15 bg-[#060a0e] pl-9 pr-3 text-xs text-white outline-none placeholder:text-neutral-500 focus:border-gold-400"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
            {teams.length} Approved {teams.length === 1 ? 'Team' : 'Teams'}
          </span>
          <button
            type="button"
            onClick={() => void fetchApprovedTeams(search)}
            className="inline-flex items-center gap-2 border border-white/20 bg-[#060a0e] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-gold-400"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-red-500/60 bg-red-950/30 p-4 text-xs text-red-200">{error}</div>
      )}

      <div className="overflow-x-auto border border-white/15 bg-[#0b1118]">
        <table className="w-full min-w-[960px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-white/15 bg-[#060a0e] text-[11px] font-bold uppercase tracking-wider text-neutral-400">
              <th className="px-4 py-3">Team ID</th>
              <th className="px-4 py-3">Team Name</th>
              <th className="px-4 py-3">Team Lead</th>
              <th className="px-4 py-3">Lead Email</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Project Name</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading && teams.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-neutral-400">
                  Loading approved teams...
                </td>
              </tr>
            ) : teams.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-neutral-400">
                  No approved teams found yet. Approve teams from Team Submissions first.
                </td>
              </tr>
            ) : (
              teams.map((team) => (
                <tr key={team.id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-bold text-gold-400">{team.teamId}</td>
                  <td className="px-4 py-3 font-semibold text-white">{team.teamName}</td>
                  <td className="px-4 py-3 text-neutral-200">{team.teamLeadName}</td>
                  <td className="px-4 py-3 text-neutral-300">{team.teamLeadEmail}</td>
                  <td className="max-w-[160px] truncate px-4 py-3 text-neutral-300" title={team.teamHeadDepartment}>
                    {team.teamHeadDepartment || '—'}
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 font-medium text-white" title={team.projectName}>
                    {team.projectName || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={team.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenTeam(team)}
                      className="inline-flex items-center gap-1.5 border border-gold-500/60 bg-gold-500/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-gold-300 transition-colors hover:bg-gold-500 hover:text-[#060a0e]"
                    >
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Evaluate &amp; Mail</span>
                    </button>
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
