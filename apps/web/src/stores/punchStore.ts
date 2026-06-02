import { create } from 'zustand';
import { apiUrl } from '@/lib/api';
import { toast } from 'sonner';
import type { PunchEntry, PunchState } from '@/types/punch';

interface PunchStore extends PunchState {
  loading: boolean;
  error: string | null;
  loaded: boolean;
  punchIn: () => void;
  punchOut: () => Promise<void>;
  getTodayEntries: () => PunchEntry[];
  getTodayTotalMs: () => number;
  fetchPunches: () => Promise<void>;
}

const todayString = () => new Date().toISOString().slice(0, 10);

export const usePunchStore = create<PunchStore>()(
  (set, get) => ({
    isPunchedIn: false,
    currentSessionStart: null,
    entries: [],
    loading: false,
    error: null,
    loaded: false,

    punchIn: () => {
      set({
        isPunchedIn: true,
        currentSessionStart: new Date().toISOString(),
      });
    },

    punchOut: async () => {
      const { currentSessionStart, entries } = get();
      if (!currentSessionStart) return;

      const now = new Date();
      const start = new Date(currentSessionStart);
      const durationMs = now.getTime() - start.getTime();

      const body = {
        date: todayString(),
        startTime: currentSessionStart,
        endTime: now.toISOString(),
        durationMs,
      };

      set({
        isPunchedIn: false,
        currentSessionStart: null,
      });

      try {
        const res = await fetch(apiUrl('/api/punches'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const entry: PunchEntry = await res.json();
        set({ entries: [...get().entries, entry] });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to save punch';
        set({
          isPunchedIn: true,
          currentSessionStart,
          error: message,
        });
        toast.error(message);
      }
    },

    getTodayEntries: () => {
      const { entries } = get();
      const today = todayString();
      return entries.filter((e) => e.date === today);
    },

    getTodayTotalMs: () => {
      const { entries, isPunchedIn, currentSessionStart } = get();
      const today = todayString();
      const logged = entries
        .filter((e) => e.date === today)
        .reduce((acc, e) => acc + e.durationMs, 0);

      if (isPunchedIn && currentSessionStart) {
        const liveMs = Date.now() - new Date(currentSessionStart).getTime();
        return logged + liveMs;
      }
      return logged;
    },

    fetchPunches: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/punches'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const entries = await res.json();
        set({ entries, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load punches';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },
  })
);