import React from 'react';
import { ChevronLeft, ChevronRight } from '@/components/ui/google-material-icons';
import { teamAvatarOptions, type TeamAvatarId } from './teamAvatarData';

interface TeamAvatarPickerProps {
  name: string;
  selectedAvatarId: string;
  usedAvatarIds: string[];
  gender?: string;
  compact?: boolean;
  onChange: (avatarId: TeamAvatarId) => void;
}

export const TeamAvatarPicker: React.FC<TeamAvatarPickerProps> = ({
  name,
  selectedAvatarId,
  usedAvatarIds,
  gender,
  compact = false,
  onChange,
}) => {
  const allowedAvatars = teamAvatarOptions.filter((avatar) => {
    const matchesGender = !gender || avatar.gender.toLowerCase() === gender.toLowerCase();
    const isAvailable = !usedAvatarIds.includes(avatar.id) || avatar.id === selectedAvatarId;
    return matchesGender && isAvailable;
  });
  const options: Array<{ id: TeamAvatarId; src?: string }> = [
    { id: 'initial' },
    ...allowedAvatars,
  ];
  const currentOptionIndex = Math.max(options.findIndex((option) => option.id === selectedAvatarId), 0);
  const currentOption = options[currentOptionIndex];
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  const circleSize = compact ? 'size-24' : 'size-[136px]';
  const arrowSize = compact ? 'size-6' : 'size-7';
  const arrowIconSize = compact ? 'size-4' : 'size-5';

  const moveSelection = (direction: -1 | 1) => {
    const nextIndex = (currentOptionIndex + direction + options.length) % options.length;
    onChange(options[nextIndex].id);
  };

  return (
    <div className={`group relative mx-auto ${circleSize} rounded-full border-[10px] border-[#27200d] bg-[#534826] p-2 shadow-lg shadow-black/40`}>
      <div className="flex size-full items-center justify-center overflow-hidden rounded-full bg-gold-700 text-white">
        {currentOption?.src ? (
          <img
            src={currentOption.src}
            alt={`${name || 'Team member'} avatar`}
            className="size-full object-cover"
          />
        ) : (
          <span
            aria-label={`${name || 'Team member'} initial avatar`}
            className={`${compact ? 'text-4xl' : 'text-5xl'} leading-none`}
            style={{ fontFamily: '"Climate Crisis", sans-serif' }}
          >
            {initial}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={() => moveSelection(-1)}
        disabled={options.length < 2}
        aria-label={`Previous avatar for ${name || 'team member'}`}
        className={`absolute -left-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#27200d] text-white shadow-md transition hover:bg-[#b9921c] disabled:cursor-not-allowed disabled:opacity-40 ${arrowSize}`}
      >
        <ChevronLeft className={arrowIconSize} />
      </button>
      <button
        type="button"
        onClick={() => moveSelection(1)}
        disabled={options.length < 2}
        aria-label={`Next avatar for ${name || 'team member'}`}
        className={`absolute -right-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#27200d] text-white shadow-md transition hover:bg-[#b9921c] disabled:cursor-not-allowed disabled:opacity-40 ${arrowSize}`}
      >
        <ChevronRight className={arrowIconSize} />
      </button>
    </div>
  );
};

export default TeamAvatarPicker;
