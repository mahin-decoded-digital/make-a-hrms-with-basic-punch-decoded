import React, { useState } from 'react';
import { PtoBalanceStrip } from '@/components/LeaveRequestList';
import { LeaveRequestList } from '@/components/LeaveRequestList';
import { LeaveRequestForm } from '@/components/LeaveRequestForm';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Leaves() {
  const [showForm, setShowForm] = useState(false);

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
          Leaves
        </span>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-foreground">
            Leave Requests
          </h1>
          <Button
            onClick={() => setShowForm((v) => !v)}
            variant={showForm ? 'outline' : 'default'}
            className="rounded-full gap-2"
          >
            {showForm ? (
              <>
                <X size={15} />
                Cancel
              </>
            ) : (
              <>
                <Plus size={15} />
                Request Leave
              </>
            )}
          </Button>
        </div>
        <div className="mt-4 h-px bg-primary/30" />
      </div>

      {/* Main content */}
      <div className="px-6 md:px-10 py-7 flex flex-col gap-8 flex-1">

        {/* PTO balance */}
        <section>
          <span
            className="uppercase text-muted-foreground block mb-4"
            style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
          >
            Your Balance
          </span>
          <PtoBalanceStrip />
        </section>

        {/* Request form — collapsible */}
        {showForm && (
          <section
            className="rounded-lg border border-border bg-card p-6"
            style={{
              boxShadow: '0 1px 4px hsl(var(--foreground) / 0.06)',
              animation: 'fadeRise 180ms cubic-bezier(0.2,0,0,1) both',
            }}
          >
            <span
              className="uppercase text-muted-foreground block mb-5"
              style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
            >
              New Request
            </span>
            <div className="mb-4 h-px bg-primary/20" />
            <LeaveRequestForm onSuccess={() => setShowForm(false)} />
          </section>
        )}

        {/* Leave history */}
        <section className="flex-1">
          <span
            className="uppercase text-muted-foreground block mb-4"
            style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
          >
            Leave Requests
          </span>
          <LeaveRequestList />
        </section>

      </div>
    </div>
  );
}
