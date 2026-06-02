import React, { useMemo } from 'react';
import { PunchClock } from '@/components/PunchClock';
import { DailySummaryCard } from '@/components/DailySummaryCard';
import { usePunchStore } from '@/stores/punchStore';
import type { PunchEntry } from '@/types/punch';

import { useEffect } from 'react'
function WeekSummary() {
  const entries = usePunchStore((s) => s.entries);

  const { totalHours, totalMinutes, shiftsCount } = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);

    const weekEntries = (entries ?? []).filter((e: PunchEntry) => {
      return new Date(e.date + 'T00:00:00') >= monday;
    });

    const totalMs = weekEntries.reduce((acc: number, e: PunchEntry) => acc + e.durationMs, 0);
    return {
      totalHours: Math.floor(totalMs / 3600000),
      totalMinutes: Math.floor((totalMs % 3600000) / 60000),
      shiftsCount: weekEntries.length,
    };
  }, [entries]);

  if (shiftsCount === 0) {
    return (
      <p className="font-[family-name:var(--font-display)] italic text-muted-foreground text-sm">
        — No shifts this week yet. —
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-end gap-2">
        <span
          className="font-[family-name:var(--font-display)] font-semibold leading-none text-[hsl(var(--brand-accent))]"
          style={{ fontSize: '1.9rem' }}
        >
          {String(totalHours).padStart(2, '0')}h {String(totalMinutes).padStart(2, '0')}m
        </span>
      </div>
      <span className="text-xs text-muted-foreground">
        across {shiftsCount} {shiftsCount === 1 ? 'shift' : 'shifts'} this week
      </span>
    </div>
  );
}

/* ── Live session indicator ──────────────────────────────────────────── */

function LiveSessionBadge() {
  const isPunchedIn = usePunchStore((s) => s.isPunchedIn);

  if (!isPunchedIn) return null;

  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10"
      style={{ animation: 'fadeRise 180ms cubic-bezier(0.2,0,0,1) both' }}
    >
      {/* Pulsing dot */}
      <span className="relative flex h-2 w-2 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-70 motion-reduce:animate-none" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
      </span>
      <span
        className="uppercase text-primary font-medium"
        style={{ letterSpacing: '0.08em', fontSize: '0.68rem' }}
      >
        Session Active
      </span>
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────────────── */

export default function Dashboard() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchPunches = usePunchStore((s) => s.fetchPunches);
  useEffect(() => {
    fetchPunches();
  }, [fetchPunches]);
  // === end auto fetch-on-mount ===

  return (
    <div
      className="flex flex-col gap-0 flex-1"
      style={{
        animation: 'fadeRise 180ms cubic-bezier(0.2,0,0,1) both',
      }}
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
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <span
              className="uppercase text-muted-foreground block mb-1"
              style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
            >
              Dashboard
            </span>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-foreground">
              Good day
            </h1>
          </div>
          <LiveSessionBadge />
        </div>
        <div className="mt-4 h-px bg-primary/30" />
      </div>

      {/* Content grid */}
      <div className="px-6 md:px-10 py-6 grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1">

        {/* Punch clock card — primary hero */}
        <div
          className="lg:col-span-3 rounded-lg border border-border p-6 md:p-10 flex flex-col items-center justify-center bg-card"
          style={{
            boxShadow: 'var(--card-shadow)',
            animation: 'fadeRise 180ms 30ms cubic-bezier(0.2,0,0,1) both',
          }}
        >
          <div className="w-full mb-4">
            <span
              className="uppercase text-muted-foreground"
              style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
            >
              Punch Clock
            </span>
            <div className="mt-2 h-px bg-primary/20" />
          </div>
          <PunchClock />
        </div>

        {/* Right column */}
        <div
          className="lg:col-span-2 flex flex-col gap-4"
          style={{
            animation: 'fadeRise 180ms 60ms cubic-bezier(0.2,0,0,1) both',
          }}
        >
          <DailySummaryCard />

          {/* This week card */}
          <div
            className="rounded-lg border border-border border-l-[3px] border-l-[hsl(var(--brand-accent))] p-5 bg-card"
            style={{
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <span
              className="uppercase text-muted-foreground block mb-3"
              style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
            >
              This Week
            </span>
            <WeekSummary />
          </div>
        </div>
      </div>
    </div>
  );
}