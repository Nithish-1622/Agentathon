import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  AlertCircle,
  LogIn,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from '@/components/ui/google-material-icons';
import Team2 from '@/components/ui/team-2';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../api/client';
import TeamAvatarPicker from './TeamAvatarPicker';
import type { TeamAvatarId } from './teamAvatarData';

interface CreateTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface TeamFormMember {
  name: string;
  email: string;
  role_in_team: string;
  gender: string;
  college_id_no: string;
  year_of_study: string;
  avatar_id: TeamAvatarId;
}

export const CreateTeamModal: React.FC<CreateTeamModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [teamName, setTeamName] = useState('');
  const [college] = useState(user?.college || 'Sri Eshwar College of Engineering');
  const [track, setTrack] = useState('Software');
  const [teamSize, setTeamSize] = useState<3 | 4>(4);
  const [leaderAvatarId, setLeaderAvatarId] = useState<TeamAvatarId>('initial');
  const [leaderCollegeIdNo, setLeaderCollegeIdNo] = useState('');
  
  // Keep the largest roster in state so switching from 3 to 4 members preserves entered details.
  const [members, setMembers] = useState<TeamFormMember[]>([
    { name: '', email: '', role_in_team: 'Full Stack Developer', gender: 'Female', college_id_no: '', year_of_study: '3rd Year', avatar_id: 'initial' },
    { name: '', email: '', role_in_team: 'AI / Data Engineer', gender: 'Male', college_id_no: '', year_of_study: '3rd Year', avatar_id: 'initial' },
    { name: '', email: '', role_in_team: 'UI / UX & Research', gender: 'Female', college_id_no: '', year_of_study: '3rd Year', avatar_id: 'initial' }
  ]);
  const [currentMemberIndex, setCurrentMemberIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleMemberChange = (idx: number, field: string, value: string) => {
    setMembers((prev) => prev.map((member, index) => {
      if (index !== idx) return member;
      if (field === 'gender') return { ...member, gender: value, avatar_id: 'initial' };
      return { ...member, [field]: value };
    }));
  };

  const handleMemberAvatarChange = (idx: number, avatarId: TeamAvatarId) => {
    setMembers((prev) => prev.map((member, index) => (
      index === idx ? { ...member, avatar_id: avatarId } : member
    )));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeMembers = members.slice(0, teamSize - 1);

    if (!user) {
      setError('You must be signed in with your @sece.ac.in student account to register a team.');
      return;
    }

    if (!teamName.trim()) {
      setError('Please provide a unique team name.');
      return;
    }

    if (!leaderCollegeIdNo.trim()) {
      setError("Please enter the Team Leader's college roll number.");
      return;
    }

    for (let i = 0; i < activeMembers.length; i++) {
      const m = activeMembers[i];
      if (!m.name.trim()) {
        setError(`Student Member #${i + 2} of ${teamSize} is missing a full name.`);
        return;
      }
      if (!m.email.trim()) {
        setError(`Student Member #${i + 2} of ${teamSize} is missing an email address.`);
        return;
      }

      const email = m.email.trim().toLowerCase();
      if (!email.endsWith('@sece.ac.in')) {
        setError(`Student Member #${i + 2} (${m.email}) must have an official @sece.ac.in email address.`);
        return;
      }

      if (user?.email && email === user.email.trim().toLowerCase()) {
        setError(`Student Member #${i + 2} cannot have the same email as the Team Leader (${user.email}).`);
        return;
      }
    }

    // Check duplicate emails among members
    const memberEmails = activeMembers.map(m => m.email.trim().toLowerCase());
    if (new Set(memberEmails).size !== memberEmails.length) {
      setError('Each of the team members must have a distinct, unique email address.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      let savedPsId: string | null = null;
      try {
        const savedPsRaw = localStorage.getItem('vyugam_selected_ps');
        if (savedPsRaw) {
          const parsedPs = JSON.parse(savedPsRaw);
          if (parsedPs?.id) savedPsId = parsedPs.id;
        }
      } catch {
        // ignore
      }

      const res = await apiClient.post('/teams/create', {
        name: teamName.trim(),
        college,
        track,
        problem_statement_id: savedPsId,
        leader_avatar_id: leaderAvatarId,
        leader_college_id_no: leaderCollegeIdNo.trim(),
        members: activeMembers.map(m => ({
          name: m.name.trim(),
          email: m.email.trim().toLowerCase(),
          role_in_team: m.role_in_team,
          gender: m.gender,
          college_id_no: m.college_id_no.trim() || '24AD001',
          year_of_study: m.year_of_study,
          avatar_id: m.avatar_id,
        }))
      });

      if (res.data.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.data.error || 'Failed to create team.');
      }
    } catch (err: any) {
      console.error('Create team error:', err);
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Cannot connect to the backend API. Ensure the backend is running and VITE_API_URL is configured correctly.');
      } else if (err.response?.status === 401) {
        setError('Your login session has expired. Please sign in again.');
      } else {
        setError('Server error encountered while registering team. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeMembers = members.slice(0, teamSize - 1);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="min-w-0 pr-3">
            <h3 className="text-xl sm:text-2xl font-black uppercase tracking-wide text-slate-900">Forge Your Team</h3>
            <p className="text-xs font-semibold text-slate-800">AI Agentathon teams must have 3 or 4 members.</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-900 rounded-none bg-slate-200 hover:bg-slate-300 transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* If user is not authenticated, show sign-in prompt */}
        {!user ? (
          <div className="p-8 text-center space-y-5">
            <div className="w-14 h-14 bg-amber-50 border border-amber-200 rounded-none flex items-center justify-center mx-auto text-amber-600">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-slate-900 font-serif">Authentication Required</h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                You must be logged in with your official Sri Eshwar College of Engineering (@sece.ac.in) account to form a team and act as Team Leader.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  window.location.hash = '#login';
                }}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#b9921c] hover:bg-[#997a1b] text-white text-xs font-mono font-bold uppercase tracking-wider rounded-none cursor-pointer flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Go to Student Login</span>
              </button>
            </div>
          </div>
        ) : (
          /* Form Body */
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
            
            {error && (
              <div className="p-3.5 bg-gold-50 border border-gold-200 text-gold-700 rounded-none font-semibold flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                <span className="leading-tight">{error}</span>
              </div>
            )}

            {/* Team Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-900 font-bold mb-1">Team Name *</label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Neural Knights"
                  className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-slate-900 focus:border-[#b9921c] focus:ring-1 focus:ring-[#b9921c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-900 font-bold mb-1">Team Size</label>
                <select
                  value={teamSize}
                  onChange={(event) => {
                    const nextSize = event.target.value === '3' ? 3 : 4;
                    setTeamSize(nextSize);
                    setCurrentMemberIndex((index) => Math.min(index, nextSize - 2));
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-slate-900 focus:border-[#b9921c] focus:ring-1 focus:ring-[#b9921c] focus:outline-none"
                >
                  <option value={3}>3 members</option>
                  <option value={4}>4 members</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-900 font-bold mb-1">Track Category</label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-none px-3 py-2 text-slate-900 focus:border-[#b9921c] focus:ring-1 focus:ring-[#b9921c] focus:outline-none"
                >
                  <option value="Software">Software Track</option>
                  <option value="Hardware">Hardware & Embedded Track</option>
                </select>
              </div>
            </div>

            {/* Team Leader Badge */}
            <div className="p-3.5 bg-gold-50 border border-gold-200 rounded-none flex items-center justify-between text-slate-900">
              <div className="flex items-center gap-2.5">
                <span className="font-medium text-xs">
                  Team Leader (1 of {teamSize}): <strong className="text-[#b9921c] font-bold">{user?.name}</strong>{' '}
                  <span className="text-slate-600">({user?.email})</span>
                </span>
              </div>
              <span className="text-[10px] bg-[#b9921c] text-white px-2 py-0.5 rounded-none font-bold uppercase tracking-wider">Leader</span>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-900">{user.name || 'Team Leader'}'s Avatar</h4>
                <p className="mt-1 text-xs text-slate-600">Choose any portrait or keep your initial.</p>
              </div>
              <div className="flex flex-col items-center gap-3">
                <TeamAvatarPicker
                  compact
                  name={user.name || 'Team Leader'}
                  selectedAvatarId={leaderAvatarId}
                  usedAvatarIds={activeMembers.map((member) => member.avatar_id)}
                  onChange={setLeaderAvatarId}
                />
                <label htmlFor="team-leader-roll-no" className="w-full max-w-48 text-[10px] font-semibold uppercase tracking-wider text-slate-700">
                  Team Leader Roll No. *
                  <input
                    id="team-leader-roll-no"
                    type="text"
                    required
                    value={leaderCollegeIdNo}
                    onChange={(event) => setLeaderCollegeIdNo(event.target.value.toUpperCase())}
                    placeholder="e.g. 24AD001"
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 outline-none transition focus:border-[#b9921c] focus:ring-2 focus:ring-[#b9921c]/20"
                  />
                </label>
              </div>
            </div>

            {/* Member carousel */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-2">
                  <span>Student Members ({activeMembers.length} additional)</span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-none">
                    {teamSize} Members Total
                  </span>
                </h4>
              </div>

              <div className="mx-auto flex w-full max-w-sm items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentMemberIndex((index) => Math.max(index - 1, 0))}
                  disabled={currentMemberIndex === 0}
                  aria-label="Previous teammate"
                  className="flex size-10 items-center justify-center rounded-full border border-slate-300 text-slate-700 transition-colors hover:border-[#b9921c] hover:text-[#b9921c] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <span aria-live="polite" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Teammate {currentMemberIndex + 1} of {activeMembers.length}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentMemberIndex((index) => Math.min(index + 1, activeMembers.length - 1))}
                  disabled={currentMemberIndex === activeMembers.length - 1}
                  aria-label="Next teammate"
                  className="flex size-10 items-center justify-center rounded-full border border-slate-300 text-slate-700 transition-colors hover:border-[#b9921c] hover:text-[#b9921c] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="size-5" />
                </button>
              </div>

              <Team2
                members={[activeMembers[currentMemberIndex]]}
                editable
                memberNumberOffset={currentMemberIndex + 1}
                usedAvatarIds={[
                  leaderAvatarId,
                  ...activeMembers
                    .filter((_, index) => index !== currentMemberIndex)
                    .map((member) => member.avatar_id),
                ]}
                className="mx-auto grid w-full max-w-sm grid-cols-1 items-start"
                onChange={(_, field, value) => handleMemberChange(currentMemberIndex, field, value)}
                onAvatarChange={(_, avatarId) => handleMemberAvatarChange(currentMemberIndex, avatarId)}
              />
            </div>

            {/* Form Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-none font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-[#b9921c] hover:bg-[#997a1b] text-white font-bold rounded-none shadow-md transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Registering Team...' : `Create Team of ${teamSize}`}</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>,
    document.body,
  );
};

export default CreateTeamModal;
