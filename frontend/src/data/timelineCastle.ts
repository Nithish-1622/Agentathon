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
    day: '18 DEC',
    yr: '2026',
    what: 'Problem Statements Released',
    at: 'First-come, first-served · Max 15 teams per PS',
    z: -14,
    fy: CASTLE_FLOOR_A,
  },
  {
    k: '02',
    n: '02',
    day: '18 DEC',
    yr: '2026',
    what: 'Submission Form Open',
    at: 'Round 1 FREE for all 3–4 Member Teams',
    z: -48,
    fy: CASTLE_FLOOR_A,
  },
  {
    k: '03',
    n: '03',
    day: '11 JAN',
    yr: '2027',
    what: 'Round 1 Submission Deadline',
    at: '11:59 PM IST · PPT, GitHub & Prototype',
    z: -86,
    fy: CASTLE_FLOOR_A,
  },
  {
    k: '04',
    n: '04',
    day: '21 JAN',
    yr: '2027',
    what: 'Round 1 Results Declaration',
    at: 'Top 5 Teams per PS · Assign Comments',
    z: -122,
    fy: CASTLE_FLOOR_A,
  },
  {
    k: '05',
    n: '05',
    day: '21 JAN',
    yr: '2027',
    what: 'Round 2 Guidelines & Fee',
    at: 'Finalists Complete ₹400 Ticket9 Entry',
    z: -154,
    fy: CASTLE_FLOOR_A,
  },
  {
    k: '06',
    n: '06',
    day: '28 JAN',
    yr: '2027',
    what: 'Grand Finale',
    at: '9:30 AM – 5:00 PM IST · Collab Space',
    z: -184,
    fy: CASTLE_FLOOR_A,
  },
];
