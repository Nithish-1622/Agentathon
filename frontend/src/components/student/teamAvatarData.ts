function createAvatarSvgDataUri(label: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0a0a0b"/><stop offset="100%" stop-color="${accent}"/></linearGradient></defs><rect width="128" height="128" fill="url(#g)"/><circle cx="64" cy="46" r="22" fill="#f8fafc" opacity="0.92"/><path d="M26 116c4-22 20-34 38-34s34 12 38 34" fill="#f8fafc" opacity="0.92"/><text x="64" y="53" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#111111">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export type TeamAvatarId = 'initial' | 'Boy1' | 'Boy2' | 'Boy3' | 'Boy4' | 'Girl1' | 'Girl2' | 'Girl3' | 'Girl4';

export interface TeamAvatarOption {
  id: Exclude<TeamAvatarId, 'initial'>;
  gender: 'Male' | 'Female';
  src: string;
}

export const teamAvatarOptions: TeamAvatarOption[] = [
  { id: 'Boy1', gender: 'Male', src: createAvatarSvgDataUri('B1', '#dc2626') },
  { id: 'Boy2', gender: 'Male', src: createAvatarSvgDataUri('B2', '#b91c1c') },
  { id: 'Boy3', gender: 'Male', src: createAvatarSvgDataUri('B3', '#991b1b') },
  { id: 'Boy4', gender: 'Male', src: createAvatarSvgDataUri('B4', '#7f1d1d') },
  { id: 'Girl1', gender: 'Female', src: createAvatarSvgDataUri('G1', '#dc2626') },
  { id: 'Girl2', gender: 'Female', src: createAvatarSvgDataUri('G2', '#b91c1c') },
  { id: 'Girl3', gender: 'Female', src: createAvatarSvgDataUri('G3', '#991b1b') },
  { id: 'Girl4', gender: 'Female', src: createAvatarSvgDataUri('G4', '#7f1d1d') },
];

export function getTeamAvatarOption(avatarId?: string): TeamAvatarOption | undefined {
  return teamAvatarOptions.find((avatar) => avatar.id === avatarId);
}
