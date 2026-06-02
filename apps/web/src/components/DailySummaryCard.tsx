import React, { useEffect, useState, useMemo } from 'react';
import { usePunchStore } from '@/stores/punchStore';
import type { PunchEntry } from '@/types/punch';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatMs(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${pad(hours)}h ${pad(minutes)}m`;
}

function formatTime(isoString: string): string {
  return new Date(isoString).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function DailySummaryCard() {
  const isPunchedIn = usePunchStore((s) => s.isPunchedIn);
  const currentSessionStart = usePunchStore((s) => s.currentSessionStart);
  const entries = usePunchStore((s) => s.entries);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const todayEntries = useMemo(
    () => (entries ?? []).filter((e: PunchEntry) => e.date === todayStr),
    [entries, todayStr]
  );

  const loggedMs = useMemo(
    () => todayEntries.reduce((acc, e) => acc + e.durationMs, 0),
    [todayEntries]
  );

  const [liveMs, setLiveMs] = useState(0);

  useEffect(() => {
    if (!isPunchedIn || !currentSessionStart) {
      setLiveMs(0);
      return;
    }
    const tick = () => {
      setLiveMs(Date.now() - new Date(currentSessionStart).getTime());
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isPunchedIn, currentSessionStart]);

  const totalMs = loggedMs + liveMs;

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      className="rounded-lg border border-border border-l-[3px] border-l-primary p-5 flex flex-col gap-4 bg-card"
      style={{
        boxShadow: 'var(--card-shadow)',
      }}
    >
      {/* Header */}
      <div className="flex flex-col gap-0.5">
        <span
          className="uppercase text-muted-foreground"
          style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
        >
          Today's Record
        </span>
        <p className="text-sm text-muted-foreground">{today}</p>
      </div>

      {/* Total hours */}
      <div className="flex items-end gap-2">
        <span
          className="font-[family-name:var(--font-display)] font-semibold leading-none text-[hsl(var(--brand-accent))]"
          style={{ fontSize: '2.5rem' }}
        >
          {formatMs(totalMs)}
        </span>
        <span
          className="uppercase text-muted-foreground mb-1"
          style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
        >
          Logged Today
        </span>
      </div>

      {/* Divider */}
      <div className="h-px bg-primary/20" />

      {/* Shift list */}
      {todayEntries.length === 0 ? (
        <div className="py-3 flex flex-col items-center gap-1 text-center">
          <span className="text-muted-foreground text-xs" style={{ letterSpacing: '0.05em' }}>
            —
          </span>
          <p className="font-[family-name:var(--font-display)] italic text-muted-foreground text-sm">
            No shifts recorded yet. Start the clock when you're ready.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {todayEntries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-muted-foreground">
                {formatTime(entry.startTime)} — {formatTime(entry.endTime)}
              </span>
              <span className="font-medium text-foreground">
                {formatMs(entry.durationMs)}
              </span>
            </li>
          ))}
        </ul>
      )}

      {isPunchedIn && (
        <p className="text-xs text-center italic text-primary">
          Shift is live — total updates as you work.
        </p>
      )}
    </div>
  );
}
