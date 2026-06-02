import React, { useMemo } from 'react';
import { toast } from 'sonner';
import { X } from 'lucide-react';
import { useLeaveStore } from '@/stores/leaveStore';
import type { LeaveRequest, LeaveStatus, LeaveType } from '@/types/leave';
import { cn } from '@/lib/utils';

/* ── helpers ───────────────────────────────────────────────────────────── */

const TYPE_LABELS: Record<LeaveType, string> = {
  vacation: 'Vacation',
  sick: 'Sick Leave',
  personal: 'Personal',
};

const STATUS_STYLES: Record<LeaveStatus, string> = {
  pending: 'bg-[hsl(var(--brand-accent)/0.18)] text-[hsl(var(--brand-accent))] border border-[hsl(var(--brand-accent)/0.35)]',
  approved: 'bg-primary/10 text-primary border border-primary/25',
  rejected: 'bg-destructive/10 text-destructive border border-destructive/25',
};

const STATUS_LABELS: Record<LeaveStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

function fmtDate(d: string): string {
  return new Date(d + 'T00:00:00').toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/* ── PTO balance strip ────────────────────────────────────────────────── */

export function PtoBalanceStrip() {
  const balance = useLeaveStore((s) => s.balance);
  const getRemainingDays = useLeaveStore((s) => s.getRemainingDays);
  const remaining = getRemainingDays();

  const stats = [
    { label: 'TOTAL ALLOWED', value: balance.totalDays },
    { label: 'DAYS USED', value: balance.usedDays },
    { label: 'DAYS REMAINING', value: remaining, accent: true },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className={cn(
            'rounded-lg border border-border border-l-[3px] p-5 bg-card flex flex-col gap-1',
            stat.accent ? 'border-l-primary' : 'border-l-[hsl(var(--brand-accent))]'
          )}
          style={{
            boxShadow: 'var(--card-shadow)',
            animation: `fadeRise 180ms ${i * 30}ms cubic-bezier(0.2,0,0,1) both`,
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
              className={cn(
                'font-[family-name:var(--font-display)] font-semibold leading-none',
                stat.accent
                  ? 'text-primary'
                  : 'text-[hsl(var(--brand-accent))]'
              )}
              style={{ fontSize: '2.2rem' }}
            >
              {stat.value}
            </span>
            <span
              className="uppercase text-muted-foreground mb-0.5"
              style={{ letterSpacing: '0.08em', fontSize: '0.68rem' }}
            >
              DAYS
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── empty state ───────────────────────────────────────────────────────── */

function EmptyLeaves() {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <span className="text-muted-foreground" style={{ fontSize: '0.85rem', letterSpacing: '0.05em' }}>
        —
      </span>
      <p
        className="font-[family-name:var(--font-display)] italic text-muted-foreground"
        style={{ fontSize: '1rem', maxWidth: '22rem' }}
      >
        No leave requests on record. When you need time away, this is where your requests will rest.
      </p>
    </div>
  );
}

/* ── leave card ────────────────────────────────────────────────────────── */

function LeaveCard({ req, delay }: { req: LeaveRequest; delay: number }) {
  const cancelRequest = useLeaveStore((s) => s.cancelRequest);

  const handleCancel = () => {
    cancelRequest(req.id);
    toast.success('Leave request withdrawn.');
  };

  return (
    <div
      className="rounded-lg border border-border bg-card p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 hover:-translate-y-px transition-all duration-150 motion-reduce:!transform-none"
      style={{
        boxShadow: 'var(--card-shadow)',
        animation: `fadeRise 180ms ${delay}ms cubic-bezier(0.2,0,0,1) both`,
      }}
    >
      {/* Left */}
      <div className="flex flex-col gap-2 flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-[family-name:var(--font-display)] font-semibold text-foreground">
            {TYPE_LABELS[req.type]}
          </span>
          <span
            className={cn(
              'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
              STATUS_STYLES[req.status]
            )}
            style={{ letterSpacing: '0.04em', fontSize: '0.7rem' }}
          >
            {STATUS_LABELS[req.status].toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <span className="tabular-nums">{fmtDate(req.startDate)}</span>
          <span className="mx-1 text-primary/40">—</span>
          <span className="tabular-nums">{fmtDate(req.endDate)}</span>
          <span
            className="ml-2 text-[hsl(var(--brand-accent))] font-medium"
            style={{ fontSize: '0.8rem' }}
          >
            {req.daysCount} {req.daysCount === 1 ? 'day' : 'days'}
          </span>
        </div>

        {req.reason && (
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {req.reason}
          </p>
        )}
      </div>

      {/* Cancel action — only on pending */}
      {req.status === 'pending' && (
        <button
          onClick={handleCancel}
          aria-label="Withdraw leave request"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded px-2 py-1 shrink-0"
        >
          <X size={13} />
          Withdraw
        </button>
      )}
    </div>
  );
}

/* ── main component ────────────────────────────────────────────────────── */

export function LeaveRequestList() {
  const requests = useLeaveStore((s) => s.requests);

  const sorted = useMemo(
    () => [...(requests ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [requests]
  );

  if (!sorted.length) return <EmptyLeaves />;

  return (
    <div className="flex flex-col gap-3">
      <style>{`
        @keyframes fadeRise {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      {sorted.map((req, i) => (
        <LeaveCard key={req.id} req={req} delay={i * 30} />
      ))}
    </div>
  );
}
