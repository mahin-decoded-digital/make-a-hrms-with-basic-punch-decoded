import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { usePunchStore } from '@/stores/punchStore';
import type { PunchEntry } from '@/types/punch';

/* ── helpers ───────────────────────────────────────────────────────────── */

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getMondayOfWeek(d: Date): Date {
  const copy = new Date(d);
  const day = copy.getDay();
  copy.setDate(copy.getDate() - (day === 0 ? 6 : day - 1));
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

interface DayDatum {
  day: string;
  hours: number;
  isToday: boolean;
}

/* ── custom tooltip ───────────────────────────────────────────────────── */

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  const hours = payload[0]?.value ?? 0;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  const display = h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;

  return (
    <div
      className="rounded-lg border border-border bg-card px-3 py-2"
      style={{
        fontSize: '0.8rem',
        boxShadow: 'var(--card-shadow-md)',
      }}
    >
      <p
        className="uppercase text-muted-foreground mb-1"
        style={{ letterSpacing: '0.08em', fontSize: '0.65rem' }}
      >
        {label}
      </p>
      <p className="font-[family-name:var(--font-display)] font-semibold text-[hsl(var(--brand-accent))]">
        {hours === 0 ? 'No shifts' : display}
      </p>
    </div>
  );
}

/* ── main component ───────────────────────────────────────────────────── */

export function WeeklyHoursChart() {
  const entries = usePunchStore((s) => s.entries);

  const data = useMemo<DayDatum[]>(() => {
    const now = new Date();
    const monday = getMondayOfWeek(now);
    const todayStr = isoDate(now);

    return DAY_NAMES.map((dayName, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const dateStr = isoDate(d);

      const dayMs = (entries ?? [])
        .filter((e: PunchEntry) => e.date === dateStr)
        .reduce((acc: number, e: PunchEntry) => acc + e.durationMs, 0);

      return {
        day: dayName,
        hours: parseFloat((dayMs / 3600000).toFixed(2)),
        isToday: dateStr === todayStr,
      };
    });
  }, [entries]);

  const hasData = data.some((d) => d.hours > 0);

  return (
    <div
      className="rounded-lg border border-border bg-card p-6"
      style={{
        boxShadow: 'var(--card-shadow)',
        animation: 'fadeRise 180ms 90ms cubic-bezier(0.2,0,0,1) both',
      }}
    >
      {/* Section header */}
      <div className="mb-5">
        <span
          className="uppercase text-muted-foreground"
          style={{ letterSpacing: '0.08em', fontSize: '0.68rem' }}
        >
          Weekly Hours
        </span>
        <div className="mt-2 h-px bg-primary/20" />
      </div>

      {!hasData ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <span
            className="text-primary/40 select-none"
            style={{ letterSpacing: '0.3em', fontSize: '0.85rem' }}
            aria-hidden="true"
          >
            — — —
          </span>
          <p
            className="font-[family-name:var(--font-display)] italic text-muted-foreground"
            style={{ fontSize: '1rem', maxWidth: '22rem' }}
          >
            — No hours logged this week. Your chart will take shape as you clock in. —
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barCategoryGap="30%" margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid
              vertical={false}
              stroke="hsl(var(--border))"
              strokeDasharray="3 3"
              opacity={0.6}
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: 'hsl(var(--muted-foreground))',
                fontSize: 11,
                letterSpacing: '0.05em',
              }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fill: 'hsl(var(--muted-foreground))',
                fontSize: 10,
              }}
              tickFormatter={(v: number) => (v === 0 ? '' : `${v}h`)}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--primary) / 0.06)' }} />
            <Bar dataKey="hours" radius={[3, 3, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.isToday
                      ? 'hsl(var(--primary))'
                      : entry.hours > 0
                      ? 'hsl(var(--brand-accent) / 0.7)'
                      : 'hsl(var(--muted))'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}

      {/* Legend */}
      <div className="flex items-center gap-5 mt-4 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" />
          <span
            className="text-muted-foreground"
            style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}
          >
            TODAY
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-sm inline-block"
            style={{ background: 'hsl(var(--brand-accent) / 0.7)' }}
          />
          <span
            className="text-muted-foreground"
            style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}
          >
            LOGGED
          </span>
        </div>
      </div>
    </div>
  );
}
