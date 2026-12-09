import React, { useEffect, useState } from 'react';
import { Users, FileText, Plus } from '@/components/ui/google-material-icons';
import { apiClient } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { PencilLoader } from '../ui/loader-1';
import Team2 from '../ui/team-2';
import type { Team } from '../../types';
import { CreateTeamModal } from './CreateTeamModal';
import { IdeaSubmissionForm } from './IdeaSubmissionForm';
import { TeamTicket } from './TeamTicket';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [teamData, setTeamData] = useState<Team | null>(null);
  const [hasTeam, setHasTeam] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<'roster' | 'submission'>('roster');
  const [paymentProofName, setPaymentProofName] = useState<string>('');
  const [paymentSubmitted, setPaymentSubmitted] = useState<boolean>(() =>
    typeof window !== 'undefined' && localStorage.getItem('agentathon_r2_payment_submitted') === 'true',
  );

  const fetchTeam = async () => {
    try {
      setIsLoading(true);
      const res = await apiClient.get('/teams/my-team');
      let resolvedHasTeam = Boolean(res.data?.hasTeam);
      let resolvedTeam: any = res.data?.team || null;

      // Also check localStorage team fallback for the logged-in user
      if (!resolvedTeam && user?.email) {
        const localRaw =
          localStorage.getItem(`vyugam_team_${user.email.toLowerCase()}`) ||
          localStorage.getItem(`vyugam_team_${user.email}`);
        if (localRaw) {
          try {
            resolvedTeam = JSON.parse(localRaw);
            resolvedHasTeam = true;
          } catch {
            // ignore
          }
        }
      }

      // Always merge any locked problem statement from localStorage so PS selection reflects immediately
      const savedPsRaw = localStorage.getItem('vyugam_selected_ps');
      if (resolvedTeam && savedPsRaw) {
        try {
          const savedPs = JSON.parse(savedPsRaw);
          if (savedPs?.id) {
            resolvedTeam = {
              ...resolvedTeam,
              problem_statement_id: savedPs.id,
              problem_title: savedPs.title || resolvedTeam.problem_title || savedPs.id,
              problem_category: savedPs.category || resolvedTeam.problem_category || 'AI & Machine Learning',
            };
          }
        } catch {
          // ignore
        }
      }

      setHasTeam(resolvedHasTeam);
      setTeamData(resolvedTeam);
    } catch (err) {
      console.error('Error fetching team:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, [user?.email]);

  const leaderDisplayName = (() => {
    const leaderMember = teamData?.members?.find((m: any) => 
      m.is_leader || 
      (m.role_in_team && m.role_in_team.toLowerCase().includes('lead')) ||
      (m.role && m.role.toLowerCase().includes('lead'))
    );
    if (leaderMember?.name) {
      return leaderMember.name.replace(/\(.*?\)/g, '').trim();
    }
    if ((teamData as any)?.leader_name) {
      return (teamData as any).leader_name.replace(/\(.*?\)/g, '').trim();
    }
    if (user?.name) {
      return user.name.replace(/\(.*?\)/g, '').trim();
    }
    return 'Leader';
  })();

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <PencilLoader size={160} text="Loading Student Portal Dashboard..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-16 max-w-2xl mx-auto px-4">
        <div className="bg-white p-8 sm:p-10 rounded-none text-center border border-slate-200 space-y-6 shadow-sm">
          <div className="w-16 h-16 bg-gold-50 border border-gold-200 rounded-none flex items-center justify-center mx-auto text-[#b9921c]">
            <Users className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900 font-serif">Student Portal Access</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Please sign in with your official Sri Eshwar College of Engineering (@sece.ac.in) student account to form or manage your 3- or 4-member hackathon team.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => {
                window.location.hash = '#login';
              }}
              className="w-full sm:w-auto px-6 py-3 bg-[#b9921c] hover:bg-[#997a1b] text-white font-mono text-xs font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer"
            >
              Sign In with SECE Mail
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!hasTeam) {
    return (
      <div className="py-12 max-w-4xl mx-auto px-4">
        <div className="bg-white p-10 rounded-none text-center border border-slate-200 space-y-6 shadow-2xs">
          <div className="w-16 h-16 bg-gold-50 border border-gold-200 rounded-none flex items-center justify-center mx-auto text-[#b9921c]">
            <Users className="w-8 h-8" />
          </div>

          <div className="max-w-lg mx-auto space-y-3">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold text-slate-800 tracking-tight flex items-center justify-center gap-2.5">
              <span>Hello,</span>
              <span className="font-serif italic font-normal tracking-tight vyugam-shimmer-text text-3xl sm:text-4xl">
                {leaderDisplayName}
              </span>
            </h1>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-serif">Register Your Hackathon Team</h2>
            <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
              Form a team of 3 or 4 students to select a problem statement, collaborate on your GitHub repository, and submit your AI Agentathon proposal.
            </p>
          </div>

          <button
            onClick={() => setIsTeamModalOpen(true)}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-none bg-[#b9921c] hover:bg-[#997a1b] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-5 h-5 text-white" />
            <span>Create Team Now</span>
          </button>

          <CreateTeamModal
            isOpen={isTeamModalOpen}
            onClose={() => setIsTeamModalOpen(false)}
            onSuccess={fetchTeam}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      <TeamTicket
        teamName={teamData?.name || 'Your Team'}
        leaderName={leaderDisplayName}
        department={user?.department || 'Department of AI & DS'}
      />

      {/* Dashboard Navigation */}
      <nav
        aria-label="Team dashboard navigation"
        className="flex w-fit max-w-full flex-wrap items-center gap-2 rounded-full border border-gold-100 bg-white/80 p-1.5 shadow-sm"
      >
        <button
          type="button"
          onClick={() => setActiveSubTab('roster')}
          aria-current={activeSubTab === 'roster' ? 'page' : undefined}
          className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:px-5 sm:text-base ${
            activeSubTab === 'roster'
              ? 'bg-[#b9921c] text-white shadow-md'
              : 'text-slate-600 hover:bg-gold-50 hover:text-[#b9921c]'
          }`}
        >
          <Users className="h-5 w-5" />
          <span>Team Roster ({teamData?.members?.length || 0} Members)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('submission')}
          aria-current={activeSubTab === 'submission' ? 'page' : undefined}
          className={`flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:px-5 sm:text-base ${
            activeSubTab === 'submission'
              ? 'bg-[#b9921c] text-white shadow-md'
              : 'text-slate-600 hover:bg-gold-50 hover:text-[#b9921c]'
          }`}
        >
          <FileText className="h-5 w-5" />
          <span>Idea Submission & PPT</span>
        </button>
      </nav>

      {/* Tab Content 1: Roster */}
      {activeSubTab === 'roster' && (
        <div className="space-y-6">
          <Team2
            members={teamData?.members ?? []}
            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          />
        </div>
      )}

      {/* Tab Content 2: Proposal Submission Form + Round 2 Ticket9 Payment & WhatsApp */}
      {activeSubTab === 'submission' && (
        <div className="space-y-8">
          <IdeaSubmissionForm
            existingSubmission={teamData?.submission}
            onSuccess={fetchTeam}
          />

          <div className="border border-gold-900/50 bg-[#121215] p-6 text-white sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="inline-block bg-[#dcae26] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">
                  Round 2 Finalist Step
                </span>
                <h3 className="mt-2 text-xl font-bold text-white sm:text-2xl">
                  Ticket9 Payment (₹400 per person) &amp; Final Confirmation
                </h3>
                <p className="mt-1 text-sm text-neutral-300">
                  After completing your Round 1 submission, shortlisted Round 2 finalists pay ₹400 per person on Ticket9,
                  upload the payment proof screenshot below, and unlock the official WhatsApp group link.
                </p>
              </div>
              <a
                href="https://www.ticket9.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center bg-[#dcae26] px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-gold-700"
              >
                Redirect to Ticket9 ↗
              </a>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div className="border border-white/15 bg-[#060a0e]/50 p-5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gold-400">
                  Upload Payment Proof Screenshot
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setPaymentProofName(file.name);
                      setPaymentSubmitted(false);
                    }
                  }}
                  className="mt-3 block w-full text-xs text-neutral-300 file:mr-3 file:border-0 file:bg-[#dcae26] file:px-3 file:py-2 file:text-xs file:font-bold file:uppercase file:text-white hover:file:bg-gold-700"
                />
                {paymentProofName && (
                  <p className="mt-2 text-xs text-neutral-400">Selected: {paymentProofName}</p>
                )}
                <button
                  type="button"
                  disabled={!paymentProofName && !paymentSubmitted}
                  onClick={() => {
                    setPaymentSubmitted(true);
                    localStorage.setItem('agentathon_r2_payment_submitted', 'true');
                  }}
                  className="mt-4 inline-flex items-center justify-center bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {paymentSubmitted ? 'Final Proof Submitted ✓' : 'Submit Final Proof'}
                </button>
              </div>

              <div className="flex flex-col justify-center border border-white/15 bg-[#060a0e]/50 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-gold-400">
                  Official WhatsApp Group
                </p>
                {paymentSubmitted ? (
                  <div className="mt-2 space-y-3">
                    <p className="text-sm text-neutral-200">
                      Submission confirmed! Join the official AI Agentathon Round 2 WhatsApp group:
                    </p>
                    <a
                      href="https://chat.whatsapp.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#dcae26] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-gold-700"
                    >
                      Join WhatsApp Group ↗
                    </a>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-neutral-400">
                    Upload your Ticket9 payment proof screenshot and submit to unlock the WhatsApp group join link.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
