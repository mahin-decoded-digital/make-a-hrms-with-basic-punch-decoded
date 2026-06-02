import React, { useMemo } from 'react';
import { AnalyticsSummaryCards } from '@/components/AnalyticsSummaryCards';
import { WeeklyHoursChart } from '@/components/WeeklyHoursChart';
import { usePunchStore } from '@/stores/punchStore';
import type { PunchEntry } from '@/types/punch';

import { useEffect } from 'react'
/* ── All-time stats ───────────────────────────────────────────────────── */

function AllTimeStats() {
  const entries = usePunchStore((s) => s.entries);

  const { totalMs, uniqueDays, longestDayMs } = useMemo(() => {
    const all = entries ?? [];
    const total = all.reduce((acc: number, e: PunchEntry) => acc + e.durationMs, 0);
    const days = new Set(all.map((e: PunchEntry) => e.date));

    const byDay = new Map<string, number>();
    for (const e of all) {
      byDay.set(e.date, (byDay.get(e.date) ?? 0) + e.durationMs);
    }
    const longest = byDay.size > 0 ? Math.max(...Array.from(byDay.values())) : 0;

    return { totalMs: total, uniqueDays: days.size, longestDayMs: longest };
  }, [entries]);

  const totalH = Math.floor(totalMs / 3600000);
  const totalM = Math.floor((totalMs % 3600000) / 60000);
  const longestH = Math.floor(longestDayMs / 3600000);
  const longestM = Math.floor((longestDayMs % 3600000) / 60000);

  const fmtH = (h: number, m: number) =>
    h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;

  const stats = [
    {
      label: 'Total Hours Logged',
      value: totalMs === 0 ? '—' : fmtH(totalH, totalM),
      sub: `across all recorded shifts`,
    },
    {
      label: 'Days on Record',
      value: uniqueDays === 0 ? '—' : String(uniqueDays),
      unit: uniqueDays === 1 ? 'DAY' : 'DAYS',
      sub: 'unique working days recorded',
    },
    {
      label: 'Longest Day',
      value: longestDayMs === 0 ? '—' : fmtH(longestH, longestM),
      sub: 'your personal best shift',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className="rounded-lg border border-border border-l-[3px] border-l-[hsl(var(--brand-accent))] p-5 bg-card flex flex-col gap-2"
          style={{
            boxShadow: 'var(--card-shadow)',
            animation: `fadeRise 180ms ${120 + i * 30}ms cubic-bezier(0.2,0,0,1) both`,
          }}
        >
          <span
            className="uppercase text-muted-foreground"
            style={{ letterSpacing: '0.08em', fontSize: '0.68rem' }}
          >
            {stat.label}
          </span>
          <div className="flex items-end gap-2 mt-1">
            <span
              className="font-[family-name:var(--font-display)] font-semibold leading-none text-[hsl(var(--brand-accent))]"
              style={{ fontSize: '2.2rem' }}
            >
              {stat.value}
            </span>
            {stat.unit && (
              <span
                className="uppercase text-muted-foreground mb-1"
                style={{ letterSpacing: '0.08em', fontSize: '0.68rem' }}
              >
                {stat.unit}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{stat.sub}</p>
        </div>
      ))}
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────── */

export default function Analytics() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchPunches = usePunchStore((s) => s.fetchPunches);
  useEffect(() => {
    fetchPunches();
  }, [fetchPunches]);
  // === end auto fetch-on-mount ===

  return (
    <div
      className="flex flex-col flex-1"
      style={{ animation: 'fadeRise 180ms cubic-bezier(0.2,0,0,1) both' }}
    >
      <style>{`
        @keyframes fadeRise {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0ms !important; transition-duration: 0ms !important; }
        }
      `}</style>

      {/* Page header */}
      <div className="px-6 md:px-10 pt-8 pb-5 bg-muted/40">
        <span
          className="uppercase text-muted-foreground block mb-1"
          style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
        >
          Analytics
        </span>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-foreground">
          Insights
        </h1>
        <div className="mt-4 h-px bg-primary/30" />
      </div>

      {/* Content */}
      <div className="px-6 md:px-10 py-7 flex flex-col gap-8 flex-1">

        {/* This week */}
        <section>
          <span
            className="uppercase text-muted-foreground block mb-4"
            style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
          >
            This Week
          </span>
          <AnalyticsSummaryCards />
        </section>

        {/* Weekly chart */}
        <section>
          <span
            className="uppercase text-muted-foreground block mb-4"
            style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
          >
            Hours by Day
          </span>
          <WeeklyHoursChart />
        </section>

        {/* All-time */}
        <section>
          <span
            className="uppercase text-muted-foreground block mb-4"
            style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
          >
            All Time
          </span>
          <AllTimeStats />
        </section>

      </div>
    </div>
  );
}