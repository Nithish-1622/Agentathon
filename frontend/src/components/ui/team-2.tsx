import { motion, useReducedMotion } from 'motion/react';
import { TeamAvatarPicker } from '../student/TeamAvatarPicker';
import { getTeamAvatarOption, type TeamAvatarId } from '../student/teamAvatarData';

export interface Team2Member {
  id?: string;
  name: string;
  email: string;
  role_in_team: string;
  gender?: string;
  college_id_no?: string;
  avatar_id?: string;
}

type MemberField = 'name' | 'email' | 'role_in_team' | 'gender' | 'college_id_no';

interface Team2Props {
  members: Team2Member[];
  editable?: boolean;
  memberNumberOffset?: number;
  className?: string;
  usedAvatarIds?: string[];
  onChange?: (index: number, field: MemberField, value: string) => void;
  onAvatarChange?: (index: number, avatarId: TeamAvatarId) => void;
}

const fieldClassName =
  'w-full rounded-md border border-white/15 bg-white/5 px-2.5 py-2 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-gold-400 focus:ring-2 focus:ring-gold-500/30';

export function Team2({
  members,
  editable = false,
  memberNumberOffset = 0,
  className = '',
  usedAvatarIds = [],
  onChange,
  onAvatarChange,
}: Team2Props) {
  const prefersReducedMotion = useReducedMotion();
  const gridClassName =
    className || 'grid grid-cols-1 gap-8 sm:grid-cols-2 md:gap-6 lg:grid-cols-4';

  return (
    <div className={gridClassName}>
      {members.map((member, index) => {
        const memberNumber = memberNumberOffset + index + 1;
        const labelId = `team-member-${memberNumber}`;
        const initial = member.name.trim().charAt(0).toUpperCase() || '?';
        const avatar = getTeamAvatarOption(member.avatar_id);

        return (
          <motion.article
            key={member.id || memberNumber}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={prefersReducedMotion ? undefined : { y: -5, scale: 1.015 }}
            transition={{ duration: 0.3, delay: index * 0.07 }}
            className="group relative mt-10 overflow-visible rounded-[18px] border border-gold-300/15 bg-[#3d3314] px-5 pb-5 pt-[7.25rem] text-center text-white shadow-lg shadow-black/25 transition-shadow duration-300 hover:border-gold-200/30 hover:shadow-xl hover:shadow-black/35"
          >
            <div className="absolute inset-x-0 -top-10 flex justify-center">
              {editable ? (
                <TeamAvatarPicker
                  name={member.name}
                  gender={member.gender}
                  selectedAvatarId={member.avatar_id || 'initial'}
                  usedAvatarIds={usedAvatarIds}
                  onChange={(avatarId) => onAvatarChange?.(index, avatarId)}
                />
              ) : (
                <div className="size-[136px] rounded-full border-[10px] border-[#27200d] bg-[#534826] p-2 shadow-lg shadow-black/40 transition-transform duration-300 group-hover:-translate-y-1">
                  <div
                    aria-hidden="true"
                    className="flex size-full items-center justify-center overflow-hidden rounded-full bg-gold-700 text-white"
                  >
                    {avatar ? (
                      <img src={avatar.src} alt="" className="size-full object-cover" />
                    ) : (
                      <span
                        className="text-5xl leading-none"
                        style={{ fontFamily: '"Climate Crisis", sans-serif' }}
                      >
                        {initial}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex min-h-[15rem] flex-col items-center">
              {editable ? (
                <div className="w-full">
                  <label htmlFor={`${labelId}-name`} className="sr-only">
                    Team Member {memberNumber} full name
                  </label>
                  <input
                    id={`${labelId}-name`}
                    aria-label={`Team Member ${memberNumber} full name`}
                    type="text"
                    required
                    placeholder="Full name"
                    value={member.name}
                    onChange={(event) => onChange?.(index, 'name', event.target.value)}
                    className={`${fieldClassName} text-center text-xl font-semibold`}
                  />
                </div>
              ) : (
                <h3 className="mb-1 w-full break-words text-xl font-semibold text-white">
                  {member.name || 'Team Member'}
                </h3>
              )}

              <div className="mt-4 w-full">
                {editable ? (
                  <input
                    aria-label={`Team Member ${memberNumber} role`}
                    type="text"
                    placeholder="e.g. AI Developer"
                    value={member.role_in_team}
                    onChange={(event) => onChange?.(index, 'role_in_team', event.target.value)}
                    className={`${fieldClassName} text-center`}
                  />
                ) : (
                  <p className="break-words text-sm font-medium text-slate-300">
                    {member.role_in_team || 'Team Member'}
                  </p>
                )}
              </div>

              <div className="mt-4 w-full">
                {editable ? (
                  <input
                    aria-label={`Team Member ${memberNumber} email`}
                    type="email"
                    required
                    placeholder="name@sece.ac.in"
                    value={member.email}
                    onChange={(event) => onChange?.(index, 'email', event.target.value)}
                    className={`${fieldClassName} text-center text-xs`}
                  />
                ) : (
                  <a
                    href={member.email ? `mailto:${member.email}` : undefined}
                    className="block break-all text-xs text-slate-400 transition-colors hover:text-gold-300"
                  >
                    {member.email || 'No email available'}
                  </a>
                )}
              </div>

              <div className="mt-auto w-full border-t border-white/10 pt-4">
                {editable ? (
                  <div className="grid grid-cols-1 gap-3 text-left text-slate-300">
                    <label className="block text-[10px] font-semibold uppercase tracking-wider">
                      Gender
                      <select
                        aria-label={`Team Member ${memberNumber} gender`}
                        value={member.gender}
                        onChange={(event) => onChange?.(index, 'gender', event.target.value)}
                        className={`${fieldClassName} mt-1 text-xs font-normal normal-case tracking-normal`}
                      >
                        <option className="bg-[#3d3314]" value="Female">Female</option>
                        <option className="bg-[#3d3314]" value="Male">Male</option>
                        <option className="bg-[#3d3314]" value="Other">Other</option>
                      </select>
                    </label>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider">
                      College Roll No.
                      <input
                        aria-label={`Team Member ${memberNumber} college roll number`}
                        type="text"
                        placeholder="e.g. 24AD001"
                        value={member.college_id_no}
                        onChange={(event) => onChange?.(index, 'college_id_no', event.target.value.toUpperCase())}
                        className={`${fieldClassName} mt-1 text-xs font-normal normal-case tracking-normal`}
                      />
                    </label>
                  </div>
                ) : (
                  <>
                    <span className="mb-1 block text-3xl font-bold text-white">{memberNumber}</span>
                    <span className="text-sm text-slate-400">
                      {member.gender ? `${member.gender} · ` : ''}Team Member
                    </span>
                  </>
                )}
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}

export default Team2;
