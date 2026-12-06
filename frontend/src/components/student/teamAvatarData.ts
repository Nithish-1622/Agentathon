const boy1 = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&h=240&fit=crop&crop=faces';
const boy2 = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=faces';
const boy3 = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&h=240&fit=crop&crop=faces';
const boy4 = 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=240&h=240&fit=crop&crop=faces';
const girl1 = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=240&h=240&fit=crop&crop=faces';
const girl2 = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&h=240&fit=crop&crop=faces';
const girl3 = 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&h=240&fit=crop&crop=faces';
const girl4 = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&h=240&fit=crop&crop=faces';

export type TeamAvatarId = 'initial' | 'Boy1' | 'Boy2' | 'Boy3' | 'Boy4' | 'Girl1' | 'Girl2' | 'Girl3' | 'Girl4';

export interface TeamAvatarOption {
  id: Exclude<TeamAvatarId, 'initial'>;
  gender: 'Male' | 'Female';
  src: string;
}

export const teamAvatarOptions: TeamAvatarOption[] = [
  { id: 'Boy1', gender: 'Male', src: boy1 },
  { id: 'Boy2', gender: 'Male', src: boy2 },
  { id: 'Boy3', gender: 'Male', src: boy3 },
  { id: 'Boy4', gender: 'Male', src: boy4 },
  { id: 'Girl1', gender: 'Female', src: girl1 },
  { id: 'Girl2', gender: 'Female', src: girl2 },
  { id: 'Girl3', gender: 'Female', src: girl3 },
  { id: 'Girl4', gender: 'Female', src: girl4 },
];

export function getTeamAvatarOption(avatarId?: string): TeamAvatarOption | undefined {
  return teamAvatarOptions.find((avatar) => avatar.id === avatarId);
}
