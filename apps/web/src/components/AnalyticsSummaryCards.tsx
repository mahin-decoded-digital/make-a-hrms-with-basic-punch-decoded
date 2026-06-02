import React, { useMemo } from 'react';
import { usePunchStore } from '@/stores/punchStore';
import type { PunchEntry } from '@/types/punch';
import { cn } from '@/lib/utils';

/* ── helpers ───────────────────────────────────────────────────────────── */

function getMondayOfWeek(d: Date): Date {
  const copy = new Date(d);
  const day = copy.getDay();
  copy.setDate(copy.getDate() - (day === 0 ? 6 : day - 1));
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function fmtHoursMinutes(ms: number): { hours: number; minutes: number } {
  return {
    hours: Math.floor(ms / 3600000),
    minutes: Math.floor((ms % 3600000) / 60000),
  };
}

interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  accent?: boolean;
  delay?: number;
  active?: boolean;
}

function StatCard({ label, value, unit, sub, accent, delay = 0, active }: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border border-l-[3px] p-5 bg-card flex flex-col gap-2',
        accent ? 'border-l-primary' : 'border-l-[hsl(var(--brand-accent))]'
      )}
      style={{
        boxShadow: 'var(--card-shadow)',
        animation: `fadeRise 180ms ${delay}ms cubic-bezier(0.2,0,0,1) both`,
      }}
    >
      <span
        className="uppercase text-muted-foreground"
        style={{ letterSpacing: '0.08em', fontSize: '0.68rem' }}
      >
        {label}
      </span>

      <div className="flex items-end gap-2 mt-1">
        {active !== undefined ? (
          /* Active status card */
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3 shrink-0">
              {active && (
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 motion-reduce:animate-none"
                />
              )}
              <span
                className={cn(
                  'relative inline-flex rounded-full h-3 w-3',
                  active ? 'bg-primary' : 'bg-muted-foreground/40'
                )}
              />
            </span>
            <span
              className={cn(
                'font-[family-name:var(--font-display)] font-semibold leading-none',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
              style={{ fontSize: '1.05rem' }}
            >
              {value}
            </span>
          </div>
        ) : (
          <>
            <span
              className={cn(
                'font-[family-name:var(--font-display)] font-semibold leading-none',
                accent
                  ? 'text-primary'
                  : 'text-[hsl(var(--brand-accent))]'
              )}
              style={{ fontSize: '2.2rem' }}
            >
              {value}
            </span>
            {unit && (
              <span
                className="uppercase text-muted-foreground mb-1"
                style={{ letterSpacing: '0.08em', fontSize: '0.68rem' }}
              >
                {unit}
              </span>
            )}
          </>
        )}
      </div>

      {sub && (
        <p className="text-xs text-muted-foreground leading-relaxed">{sub}</p>
      )}
    </div>
  );
}

/* ── main component ───────────────────────────────────────────────────── */

export function AnalyticsSummaryCards() {
  const entries = usePunchStore((s) => s.entries);
  const isPunchedIn = usePunchStore((s) => s.isPunchedIn);

  const { weekTotal, avgDaily, shiftCountThisWeek, dayCountThisWeek } = useMemo(() => {
    const now = new Date();
    const monday = getMondayOfWeek(now);

    const weekEntries = (entries ?? []).filter(
      (e: PunchEntry) => new Date(e.date + 'T00:00:00') >= monday
    );

    const weekTotalMs = weekEntries.reduce((acc: number, e: PunchEntry) => acc + e.durationMs, 0);

    const uniqueDays = new Set(weekEntries.map((e: PunchEntry) => e.date));
    const dayCount = uniqueDays.size;

    const avgMs = dayCount > 0 ? weekTotalMs / dayCount : 0;

    return {
      weekTotal: weekTotalMs,
      avgDaily: avgMs,
      shiftCountThisWeek: weekEntries.length,
      dayCountThisWeek: dayCount,
    };
  }, [entries]);

  const weekFmt = fmtHoursMinutes(weekTotal);
  const avgFmt = fmtHoursMinutes(avgDaily);

  const weekValueStr =
    weekFmt.hours > 0
      ? `${weekFmt.hours}h ${String(weekFmt.minutes).padStart(2, '0')}m`
      : `${weekFmt.minutes}m`;

  const avgValueStr =
    avgFmt.hours > 0
      ? `${avgFmt.hours}h ${String(avgFmt.minutes).padStart(2, '0')}m`
      : dayCountThisWeek === 0
      ? '—'
      : `${avgFmt.minutes}m`;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <StatCard
        label="This Week"
        value={weekValueStr}
        sub={`${shiftCountThisWeek} ${shiftCountThisWeek === 1 ? 'shift' : 'shifts'} across ${dayCountThisWeek} ${dayCountThisWeek === 1 ? 'day' : 'days'}`}
        delay={0}
      />
      <StatCard
        label="Average Daily"
        value={avgValueStr}
        sub={dayCountThisWeek > 0 ? `based on ${dayCountThisWeek} working ${dayCountThisWeek === 1 ? 'day' : 'days'} this week` : 'No shifts this week yet'}
        accent
        delay={30}
      />
      <StatCard
        label="Current Status"
        value={isPunchedIn ? 'Clocked In' : 'Clocked Out'}
        sub={isPunchedIn ? 'A shift is in progress right now.' : 'No active session at the moment.'}
        active={isPunchedIn}
        delay={60}
      />
    </div>
  );
}
