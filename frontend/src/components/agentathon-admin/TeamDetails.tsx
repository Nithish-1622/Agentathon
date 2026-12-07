import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ExternalLink, Save, XCircle } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/apiClient';
import type { SignedTeamFiles, TeamDetail } from '../../types/agentathon';
import { AdminLayout } from './AdminLayout';
import { StatusBadge } from './StatusBadge';
import { PaymentReview } from './PaymentReview';
import { DocumentPreview } from './DocumentPreview';
import { ApprovalDialog } from './ApprovalDialog';
import { RejectionDialog } from './RejectionDialog';
import { PencilLoader } from '../ui/loader-1';

export const TeamDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [files, setFiles] = useState<SignedTeamFiles | null>(null);
  const [loading, setLoading] = useState(true);
  const [filesLoading, setFilesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filesError, setFilesError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [adminNotes, setAdminNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedMsg, setNotesSavedMsg] = useState<string | null>(null);

  const [confirmAction, setConfirmAction] = useState<null | 'verify' | 'invalidate' | 'approve'>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const loadFiles = useCallback(async (teamUuid: string) => {
    setFilesLoading(true);
    setFilesError(null);
    try {
      const signed = await adminService.getTeamFiles(teamUuid);
      setFiles(signed);
    } catch (err) {
      setFilesError(extractApiError(err).message);
    } finally {
      setFilesLoading(false);
    }
  }, []);

  const loadTeam = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const detail = await adminService.getTeamDetails(id);
      setTeam(detail);
      setAdminNotes(detail.adminNotes || '');
      void loadFiles(detail.id);
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id, loadFiles]);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  const handleConfirmDialogAction = async () => {
    if (!team || !confirmAction) return;
    setActionBusy(true);
    setActionError(null);
    try {
      if (confirmAction === 'verify') {
        await adminService.verifyPayment(team.id);
      } else if (confirmAction === 'invalidate') {
        await adminService.invalidatePayment(team.id);
      } else if (confirmAction === 'approve') {
        await adminService.approveTeam(team.id);
      }
      setConfirmAction(null);
      await loadTeam();
    } catch (err) {
      setActionError(extractApiError(err).message);
      setConfirmAction(null);
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmReject = async (reason: string) => {
    if (!team) return;
    setActionBusy(true);
    setActionError(null);
    try {
      await adminService.rejectTeam(team.id, reason);
      setRejectOpen(false);
      await loadTeam();
    } catch (err) {
      setActionError(extractApiError(err).message);
      setRejectOpen(false);
    } finally {
      setActionBusy(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!team) return;
    setSavingNotes(true);
    setNotesSavedMsg(null);
    setActionError(null);
    try {
      await adminService.updateNotes(team.id, adminNotes);
      setNotesSavedMsg('Internal admin notes saved.');
    } catch (err) {
      setActionError(extractApiError(err).message);
    } finally {
      setSavingNotes(false);
    }
  };

  const dialogConfig =
    confirmAction === 'verify'
      ? {
          title: 'Confirm Payment Verification',
          description: `Mark payment for ${team?.teamId} (${team?.teamName}) as VERIFIED?`,
          confirmLabel: 'Verify Payment',
        }
      : confirmAction === 'invalidate'
      ? {
          title: 'Mark Payment as Invalid',
          description: `Mark payment for ${team?.teamId} (${team?.teamName}) as INVALID?`,
          confirmLabel: 'Mark Invalid',
        }
      : {
          title: 'Confirm Team Approval',
          description: `Approve ${team?.teamId} (${team?.teamName})? This terminal action will automatically queue a selection confirmation email to ${team?.teamLeadEmail}.`,
          confirmLabel: 'Approve Team',
        };

  return (
    <AdminLayout
      activeSection="submissions"
      onSelectSection={(next) => navigate('/admin/dashboard', { state: { section: next } })}
      title={team ? `${team.teamId} — ${team.teamName}` : 'Team Details'}
      subtitle={team ? `Submitted on ${new Date(team.createdAt).toLocaleString()}` : undefined}
      actions={
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 border border-white/20 bg-[#060a0e] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-gold-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      }
    >
      {loading && (
        <div className="flex min-h-[40vh] items-center justify-center border border-white/10 bg-[#0b1118]">
          <PencilLoader size={120} text="Loading team details..." />
        </div>
      )}

      {!loading && error && (
        <div className="border border-red-500/60 bg-red-950/30 p-6 text-sm text-red-200">{error}</div>
      )}

      {!loading && !error && team && (
        <div className="space-y-6">
          {actionError && (
            <div role="alert" className="border border-red-500/70 bg-red-950/40 p-4 text-sm text-red-200">
              {actionError}
            </div>
          )}

          {/* Status & Decision Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border border-white/15 bg-[#0b1118] p-5">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Team ID
                </div>
                <div className="font-heading text-xl font-bold text-gold-400">{team.teamId}</div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Submission Status
                </div>
                <div className="mt-1">
                  <StatusBadge status={team.status} />
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                  Payment Status
                </div>
                <div className="mt-1">
                  <StatusBadge status={team.paymentStatus} />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={
                  actionBusy ||
                  team.status !== 'PENDING' ||
                  team.paymentStatus !== 'VERIFIED'
                }
                title={
                  team.paymentStatus !== 'VERIFIED'
                    ? 'Verify payment before approving team'
                    : undefined
                }
                onClick={() => setConfirmAction('approve')}
                className="inline-flex items-center gap-2 border border-emerald-500 bg-emerald-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Approve Team</span>
              </button>

              <button
                type="button"
                disabled={actionBusy || team.status !== 'PENDING'}
                onClick={() => setRejectOpen(true)}
                className="inline-flex items-center gap-2 border border-[#dc2626] bg-[#dc2626] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                <span>Reject Team</span>
              </button>
            </div>
          </div>

          {team.rejectionReason && (
            <div className="border border-red-500/40 bg-red-950/25 p-4 text-sm text-red-200">
              <div className="text-xs font-bold uppercase tracking-wider text-red-400">
                Rejection Reason
              </div>
              <p className="mt-1">{team.rejectionReason}</p>
            </div>
          )}

          {/* Team & Project Information Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="border border-white/15 bg-[#0b1118] p-5">
              <h2 className="border-b border-white/10 pb-3 font-heading text-base font-bold text-white">
                Team Information
              </h2>
              <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-neutral-400">Team Name</dt>
                  <dd className="font-semibold text-white">{team.teamName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">College Name</dt>
                  <dd className="font-semibold text-white">{team.collegeName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Team Lead Name</dt>
                  <dd className="font-semibold text-white">{team.teamLeadName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Team Head Department</dt>
                  <dd className="font-semibold text-white">{team.teamHeadDepartment || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Team Lead Email</dt>
                  <dd className="break-all font-semibold text-white">{team.teamLeadEmail}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Primary Phone</dt>
                  <dd className="font-semibold text-white">{team.teamLeadPhone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Alternate Mobile</dt>
                  <dd className="font-semibold text-white">{team.alternateMobileNumber}</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Total Team Size</dt>
                  <dd className="font-semibold text-white">{team.teamSize} members</dd>
                </div>
                <div>
                  <dt className="text-xs text-neutral-400">Submission Date</dt>
                  <dd className="font-semibold text-white">
                    {new Date(team.createdAt).toLocaleString()}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Team Members (in addition to Team Lead)
                </div>
                <ul className="mt-2 space-y-1.5 text-sm text-neutral-200">
                  <li className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gold-400">Lead:</span>
                    <span>{team.teamLeadName}</span>
                  </li>
                  {team.members.map((member) => (
                    <li key={member.id} className="flex items-center gap-2">
                      <span className="text-xs font-bold text-neutral-400">#{member.order + 1}:</span>
                      <span>{member.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {team.project && (
              <div className="border border-white/15 bg-[#0b1118] p-5">
                <h2 className="border-b border-white/10 pb-3 font-heading text-base font-bold text-white">
                  Project Information
                </h2>
                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-neutral-400">Problem Statement</dt>
                    <dd className="mt-0.5 font-semibold text-gold-300">
                      {team.project.problemStatementTitle}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-400">Project Name</dt>
                    <dd className="mt-0.5 font-semibold text-white">{team.project.projectName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-neutral-400">Project Summary</dt>
                    <dd className="mt-1 leading-relaxed text-neutral-200">
                      {team.project.projectSummary}
                    </dd>
                  </div>
                  <div className="space-y-2 border-t border-white/10 pt-3">
                    <div>
                      <dt className="text-xs text-neutral-400">GitHub Repository</dt>
                      <dd className="mt-0.5">
                        {team.project.githubRepoUrl ? (
                          <a
                            href={team.project.githubRepoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 break-all text-xs font-medium text-gold-400 hover:underline"
                          >
                            <span>{team.project.githubRepoUrl}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-xs text-neutral-500">Not provided</span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-neutral-400">Demo Video (Google Drive)</dt>
                      <dd className="mt-0.5">
                        {team.project.demoVideoUrl ? (
                          <a
                            href={team.project.demoVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 break-all text-xs font-medium text-gold-400 hover:underline"
                          >
                            <span>{team.project.demoVideoUrl}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-xs text-neutral-500">Not provided</span>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-neutral-400">Live Demo Link</dt>
                      <dd className="mt-0.5">
                        {team.project.liveDemoUrl ? (
                          <a
                            href={team.project.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 break-all text-xs font-medium text-gold-400 hover:underline"
                          >
                            <span>{team.project.liveDemoUrl}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-xs text-neutral-500">Not provided</span>
                        )}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>
            )}
          </div>

          {/* Payment Review */}
          <PaymentReview
            paymentStatus={team.paymentStatus}
            teamStatus={team.status}
            busy={actionBusy}
            onVerify={() => setConfirmAction('verify')}
            onInvalidate={() => setConfirmAction('invalidate')}
          />

          {/* Signed Document Previews */}
          {team.project && (
            <DocumentPreview
              files={files}
              projectScreenshots={team.project.paymentScreenshots}
              screenshotSize={team.project.paymentScreenshotSize}
              pptSize={team.project.pptPdfSize}
              loading={filesLoading}
              error={filesError}
              onRefreshUrls={() => void loadFiles(team.id)}
            />
          )}

          {/* Internal Admin Notes */}
          <div className="border border-white/15 bg-[#0b1118] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="font-heading text-base font-bold text-white">Internal Admin Notes</h3>
                <p className="mt-0.5 text-xs text-neutral-400">
                  Private organizer notes only. Never sent in participant confirmation, approval, or rejection emails.
                </p>
              </div>
              {notesSavedMsg && (
                <span className="text-xs font-semibold text-emerald-400">{notesSavedMsg}</span>
              )}
            </div>

            <textarea
              rows={3}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Record internal verification checks or reviewer observations..."
              className="mt-4 w-full border border-white/15 bg-[#060a0e] p-3 text-sm text-white outline-none transition placeholder:text-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={savingNotes}
                onClick={() => void handleSaveNotes()}
                className="inline-flex items-center gap-2 border border-gold-500/40 bg-gold-500/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold-300 hover:border-gold-400 hover:bg-gold-500/20 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{savingNotes ? 'Saving...' : 'Save Internal Notes'}</span>
              </button>
            </div>
          </div>

          <ApprovalDialog
            open={Boolean(confirmAction)}
            title={dialogConfig.title}
            description={dialogConfig.description}
            confirmLabel={dialogConfig.confirmLabel}
            busy={actionBusy}
            onCancel={() => setConfirmAction(null)}
            onConfirm={() => void handleConfirmDialogAction()}
          />

          <RejectionDialog
            open={rejectOpen}
            teamId={team.teamId}
            teamName={team.teamName}
            busy={actionBusy}
            onCancel={() => setRejectOpen(false)}
            onConfirm={(reason) => void handleConfirmReject(reason)}
          />
        </div>
      )}
    </AdminLayout>
  );
};

export default TeamDetails;
