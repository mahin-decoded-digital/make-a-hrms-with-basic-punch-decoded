export interface PunchEntry {
  id: string;
  date: string;           // ISO date string YYYY-MM-DD
  startTime: string;      // ISO datetime string
  endTime: string;        // ISO datetime string
  durationMs: number;     // milliseconds
}

export interface PunchState {
  isPunchedIn: boolean;
  currentSessionStart: string | null;   // ISO datetime string when clocked in
  entries: PunchEntry[];
}
