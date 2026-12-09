export interface TimelineGateSeed {
  k: string;
  n: string;
  day: string;
  yr: string;
  what: string;
  at: string;
  z: number;
  fy: number;
}

export interface TimelineGate extends TimelineGateSeed {
  p: number;
}

export const CASTLE_FLOOR_A = -2.2;

/** Hanging timeline gate plaques along the AI Agentathon 3D corridor run. */
export const NIGHT_GATES: TimelineGateSeed[] = [
  {
    k: '01',
    n: '01',
    day: '10 DEC',
    yr: '2026',
    what: 'Problem Statements Release',
    at: 'Six Software Challenges · 3–5 Member Teams',
    z: -24,
    fy: CASTLE_FLOOR_A,
  },
  {
    k: '02',
    n: '02',
    day: '11 DEC',
    yr: '2026',
    what: 'Ideation Submission Starts',
    at: 'Submit Agent Architecture & Ideation Proposal',
    z: -58,
    fy: CASTLE_FLOOR_A,
  },
  {
    k: '03',
    n: '03',
    day: '14 DEC',
    yr: '2026',
    what: 'Registration Starts',
    at: 'Official Team Registration Opens',
    z: -126,
    fy: CASTLE_FLOOR_A,
  },
  {
    k: '04',
    n: '04',
    day: '18 JAN',
    yr: '2027',
    what: 'Registration & Ideation Ends',
    at: 'Final Cutoff · 11:59 PM IST',
    z: -176,
    fy: CASTLE_FLOOR_A,
  },
];
