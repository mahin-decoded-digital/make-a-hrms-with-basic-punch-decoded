import React, { useState } from 'react';
import { toast } from 'sonner';
import { useLeaveStore } from '@/stores/leaveStore';
import type { LeaveType } from '@/types/leave';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const LEAVE_TYPES: { value: LeaveType; label: string }[] = [
  { value: 'vacation', label: 'Vacation' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'personal', label: 'Personal' },
];

function calcBusinessDays(start: string, end: string): number {
  if (!start || !end) return 0;
  const s = new Date(start + 'T00:00:00');
  const e = new Date(end + 'T00:00:00');
  if (e < s) return 0;
  let count = 0;
  const cur = new Date(s);
  while (cur <= e) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

interface LeaveRequestFormProps {
  onSuccess?: () => void;
}

export function LeaveRequestForm({ onSuccess }: LeaveRequestFormProps) {
  const addRequest = useLeaveStore((s) => s.addRequest);
  const getRemainingDays = useLeaveStore((s) => s.getRemainingDays);

  const [type, setType] = useState<LeaveType>('vacation');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const daysCount = calcBusinessDays(startDate, endDate);
  const remaining = getRemainingDays();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!startDate) {
      toast.error('Please choose a start date.');
      return;
    }
    if (!endDate) {
      toast.error('Please choose an end date.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      toast.error('The end date must fall on or after the start date.');
      return;
    }
    if (daysCount < 1) {
      toast.error('The selected dates include no working days.');
      return;
    }
    if (daysCount > remaining) {
      toast.error(`You only have ${remaining} days remaining. This request spans ${daysCount} days.`);
      return;
    }
    if (!reason.trim()) {
      toast.error('A brief reason helps your manager respond quickly.');
      return;
    }

    setSubmitting(true);

    try {
      addRequest({ type, startDate, endDate, reason: reason.trim(), daysCount });
      toast.success('Leave request submitted. Pending review.');
      setStartDate('');
      setEndDate('');
      setReason('');
      setType('vacation');
      onSuccess?.();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
      style={{ animation: 'fadeRise 180ms cubic-bezier(0.2,0,0,1) both' }}
    >
      <style>{`
        @keyframes fadeRise {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Leave type */}
      <div className="flex flex-col gap-1.5">
        <Label
          className="uppercase text-muted-foreground"
          style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
        >
          Leave Type
        </Label>
        <div className="flex gap-2 flex-wrap">
          {LEAVE_TYPES.map((lt) => (
            <button
              key={lt.value}
              type="button"
              onClick={() => setType(lt.value)}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium border transition-all duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                type === lt.value
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
              )}
            >
              {lt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Date range */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="leave-start"
            className="uppercase text-muted-foreground"
            style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
          >
            From
          </Label>
          <Input
            id="leave-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-card border-border focus:ring-ring"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="leave-end"
            className="uppercase text-muted-foreground"
            style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
          >
            To
          </Label>
          <Input
            id="leave-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min={startDate || undefined}
            className="bg-card border-border focus:ring-ring"
          />
        </div>
      </div>

      {/* Days preview */}
      {daysCount > 0 && (
        <div
          className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary/10 border border-primary/20"
          style={{ animation: 'fadeRise 150ms cubic-bezier(0.2,0,0,1) both' }}
        >
          <span
            className="font-[family-name:var(--font-display)] font-semibold text-primary"
            style={{ fontSize: '1.1rem' }}
          >
            {daysCount}
          </span>
          <span className="text-sm text-muted-foreground">
            working {daysCount === 1 ? 'day' : 'days'} · {remaining - daysCount >= 0 ? remaining - daysCount : 0} days remaining after
          </span>
        </div>
      )}

      {/* Reason */}
      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor="leave-reason"
          className="uppercase text-muted-foreground"
          style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
        >
          Reason
        </Label>
        <Textarea
          id="leave-reason"
          placeholder="A brief note for your manager..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          className="bg-card border-border focus:ring-ring resize-none"
        />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto rounded-full px-8"
      >
        {submitting ? 'Submitting...' : 'Submit Request'}
      </Button>
    </form>
  );
}
