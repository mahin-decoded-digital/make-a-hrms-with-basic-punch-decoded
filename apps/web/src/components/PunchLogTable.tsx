import React, { useMemo } from 'react';
import { usePunchStore } from '@/stores/punchStore';
import type { PunchEntry } from '@/types/punch';
import { cn } from '@/lib/utils';

/* ── helpers ───────────────────────────────────────────────────────────── */

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function fmtDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

function fmtDuration(ms: number): string {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h === 0) return `${m}m`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

function getWeekKey(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const dayOfWeek = d.getDay();
  const monday = new Date(d);
  monday.setDate(d.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  return monday.toISOString().slice(0, 10);
}

interface DayGroup {
  date: string;
  entries: PunchEntry[];
  dailyMs: number;
}

interface WeekGroup {
  weekStart: string;
  days: DayGroup[];
  weeklyMs: number;
}

/* ── empty state ───────────────────────────────────────────────────────── */

function EmptyLog() {
  return (
    <div
      className="flex flex-col items-center gap-3 py-16 text-center"
      style={{ animation: 'fadeRise 180ms cubic-bezier(0.2,0,0,1) both' }}
    >
      <span className="text-muted-foreground" style={{ fontSize: '0.85rem', letterSpacing: '0.05em' }}>
        —
      </span>
      <p
        className="font-[family-name:var(--font-display)] italic text-muted-foreground"
        style={{ fontSize: '1rem', maxWidth: '22rem' }}
      >
        No shifts recorded yet. Start the clock when you are ready.
      </p>
    </div>
  );
}

/* ── row animation helper ─────────────────────────────────────────────── */

function Row({
  children,
  delay,
  className,
}: {
  children: React.ReactNode;
  delay: number;
  className?: string;
}) {
  return (
    <tr
      className={cn('motion-reduce:!transform-none motion-reduce:!opacity-100', className)}
      style={{ animation: `fadeRise 180ms ${delay}ms cubic-bezier(0.2,0,0,1) both` }}
    >
      {children}
    </tr>
  );
}

/* ── main component ───────────────────────────────────────────────────── */

export function PunchLogTable() {
  const entries = usePunchStore((s) => s.entries);

  const weekGroups = useMemo<WeekGroup[]>(() => {
    const sorted = [...(entries ?? [])].sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );

    const weekMap = new Map<string, WeekGroup>();

    for (const entry of sorted) {
      const wk = getWeekKey(entry.date);
      if (!weekMap.has(wk)) {
        weekMap.set(wk, { weekStart: wk, days: [], weeklyMs: 0 });
      }
      const week = weekMap.get(wk)!;

      let day = week.days.find((d) => d.date === entry.date);
      if (!day) {
        day = { date: entry.date, entries: [], dailyMs: 0 };
        week.days.push(day);
      }
      day.entries.push(entry);
      day.dailyMs += entry.durationMs;
      week.weeklyMs += entry.durationMs;
    }

    return Array.from(weekMap.values());
  }, [entries]);

  if (!entries?.length) return <EmptyLog />;

  return (
    <div className="w-full">
      <style>{`
        @keyframes fadeRise {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {weekGroups.map((week, wi) => {
        const weekLabel = (() => {
          const d = new Date(week.weekStart + 'T00:00:00');
          return `Week of ${d.toLocaleDateString([], { month: 'long', day: 'numeric' })}`;
        })();

        return (
          <div key={week.weekStart} className={wi > 0 ? 'mt-8' : ''}>
            {/* Week header */}
            <div
              className="flex items-center justify-between mb-2 px-1"
              style={{ animation: `fadeRise 180ms ${wi * 30}ms cubic-bezier(0.2,0,0,1) both` }}
            >
              <span
                className="uppercase text-muted-foreground"
                style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
              >
                {weekLabel}
              </span>
              <span
                className="font-[family-name:var(--font-display)] font-semibold text-[hsl(var(--brand-accent))]"
                style={{ fontSize: '0.9rem' }}
              >
                {fmtDuration(week.weeklyMs)} total
              </span>
            </div>

            {/* Table */}
            <div
              className="rounded-lg border border-border overflow-hidden"
              style={{
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th
                        className="px-4 py-2.5 text-left font-medium text-muted-foreground"
                        style={{ letterSpacing: '0.06em', fontSize: '0.68rem' }}
                      >
                        DATE
                      </th>
                      <th
                        className="px-4 py-2.5 text-left font-medium text-muted-foreground"
                        style={{ letterSpacing: '0.06em', fontSize: '0.68rem' }}
                      >
                        START
                      </th>
                      <th
                        className="px-4 py-2.5 text-left font-medium text-muted-foreground"
                        style={{ letterSpacing: '0.06em', fontSize: '0.68rem' }}
                      >
                        END
                      </th>
                      <th
                        className="px-4 py-2.5 text-right font-medium text-muted-foreground"
                        style={{ letterSpacing: '0.06em', fontSize: '0.68rem' }}
                      >
                        DURATION
                      </th>
                      <th
                        className="px-4 py-2.5 text-right font-medium text-muted-foreground"
                        style={{ letterSpacing: '0.06em', fontSize: '0.68rem' }}
                      >
                        DAILY TOTAL
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-card divide-y divide-border">
                    {week.days.map((day, di) =>
                      day.entries.map((entry, ei) => {
                        const isLastOfDay = ei === day.entries.length - 1;
                        const rowDelay = (wi * 5 + di * 2 + ei) * 30;
                        return (
                          <Row
                            key={entry.id}
                            delay={rowDelay}
                            className={cn(
                              'hover:bg-primary/5 transition-colors duration-100',
                              isLastOfDay && di < week.days.length - 1
                                ? 'border-b-2 border-b-primary/15'
                                : ''
                            )}
                          >
                            <td className="px-4 py-3 text-foreground font-medium">
                              {ei === 0 ? fmtDate(day.date) : ''}
                            </td>
                            <td className="px-4 py-3 text-foreground tabular-nums">
                              {fmtTime(entry.startTime)}
                            </td>
                            <td className="px-4 py-3 text-foreground tabular-nums">
                              {fmtTime(entry.endTime)}
                            </td>
                            <td className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                              {fmtDuration(entry.durationMs)}
                            </td>
                            <td className="px-4 py-3 text-right">
                              {isLastOfDay ? (
                                <span
                                  className="font-[family-name:var(--font-display)] font-semibold text-primary"
                                  style={{ fontSize: '0.85rem' }}
                                >
                                  {fmtDuration(day.dailyMs)}
                                </span>
                              ) : null}
                            </td>
                          </Row>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
