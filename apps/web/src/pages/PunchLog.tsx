import React from 'react';
import { PunchLogTable } from '@/components/PunchLogTable';

export default function PunchLog() {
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
          Punch Log
        </span>
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-foreground">
          Your Shifts
        </h1>
        <div className="mt-4 h-px bg-primary/30" />
      </div>

      {/* Content */}
      <div className="px-6 md:px-10 py-7 flex-1">
        <PunchLogTable />
      </div>
    </div>
  );
}
