import React from 'react';
import { Plus, Trash2, Users } from 'lucide-react';

interface TeamMemberFieldsProps {
  teamLeadName: string;
  members: string[];
  minTeamSize: number;
  maxTeamSize: number;
  error?: string;
  onChange: (members: string[]) => void;
}

export const TeamMemberFields: React.FC<TeamMemberFieldsProps> = ({
  teamLeadName,
  members,
  minTeamSize,
  maxTeamSize,
  error,
  onChange,
}) => {
  const maxAdditional = Math.max(0, maxTeamSize - 1);
  const minAdditional = Math.max(0, minTeamSize - 1);
  const totalSize = 1 + members.length;
  const isSizeValid = totalSize >= minTeamSize && totalSize <= maxTeamSize;

  const handleMemberChange = (index: number, value: string) => {
    const next = [...members];
    next[index] = value;
    onChange(next);
  };

  const handleAddMember = () => {
    if (members.length >= maxAdditional) return;
    onChange([...members, '']);
  };

  const handleRemoveMember = (index: number) => {
    if (members.length <= minAdditional) return;
    const next = members.filter((_, i) => i !== index);
    onChange(next);
  };

  return (
    <div className="space-y-5 border border-white/15 bg-[#060a0e]/70 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <label className="block text-sm font-bold text-white">
            Team Members Name{' '}
            {minAdditional > 0 ? (
              <span className="text-gold-400">*</span>
            ) : (
              <span className="text-xs font-normal text-neutral-400">(Optional for Solo Entry)</span>
            )}
          </label>
          <p className="mt-1 text-xs text-neutral-400">
            Do not enter the Team Lead again below. Team Lead ({teamLeadName.trim() || 'Member 1'}) is
            counted automatically.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${
            isSizeValid
              ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
              : 'border-amber-500/40 bg-amber-950/30 text-amber-300'
          }`}
        >
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            Team Size: {totalSize} / {minTeamSize === maxTeamSize ? maxTeamSize : `${minTeamSize}–${maxTeamSize}`}
          </span>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="border border-dashed border-gold-500/30 bg-[#0b1118] px-4 py-3 text-xs text-neutral-300">
          Solo participation selected (<strong className="text-white">1 member</strong> — Team Lead
          only). Click <strong className="text-gold-300">Add Member</strong> below to add up to{' '}
          {maxAdditional} {maxAdditional === 1 ? 'teammate' : 'teammates'}.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {members.map((member, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="flex h-12 w-11 shrink-0 items-center justify-center border border-white/15 bg-[#0b1118] text-xs font-bold text-gold-400">
                #{index + 2}
              </div>
              <input
                type="text"
                value={member}
                onChange={(e) => handleMemberChange(index, e.target.value)}
                placeholder={`Team Member ${index + 2} Full Name`}
                aria-label={`Team Member ${index + 2} Name`}
                required
                maxLength={120}
                className="h-12 w-full border border-white/15 bg-[#0b1118] px-4 text-[15px] text-white outline-none transition placeholder:text-neutral-500 focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20"
              />
              <button
                type="button"
                onClick={() => handleRemoveMember(index)}
                disabled={members.length <= minAdditional}
                aria-label={`Remove Team Member ${index + 2}`}
                className="inline-flex h-12 w-11 shrink-0 items-center justify-center border border-white/15 bg-[#0b1118] text-neutral-400 transition-colors hover:border-red-500 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleAddMember}
          disabled={members.length >= maxAdditional}
          className="inline-flex items-center gap-2 border border-gold-500/40 bg-gold-500/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold-300 transition-colors hover:border-gold-400 hover:bg-gold-500/20 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Member</span>
        </button>

        <span className="text-xs text-neutral-400">
          Allowed total size: {minTeamSize} to {maxTeamSize} members (including Team Lead)
        </span>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};
