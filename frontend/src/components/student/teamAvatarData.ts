import boy1 from '@/assets/team-avatars/Boy1.jpg';
import boy2 from '@/assets/team-avatars/Boy2.jpg';
import boy3 from '@/assets/team-avatars/Boy3.jpg';
import boy4 from '@/assets/team-avatars/Boy4.jpg';
import girl1 from '@/assets/team-avatars/Girl1.jpg';
import girl2 from '@/assets/team-avatars/Girl2.jpg';
import girl3 from '@/assets/team-avatars/Girl3.jpg';
import girl4 from '@/assets/team-avatars/Girl4.jpg';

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
