import React, { useEffect, useState, useCallback } from 'react';
import { usePunchStore } from '@/stores/punchStore';
import { cn } from '@/lib/utils';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export function PunchClock() {
  const isPunchedIn = usePunchStore((s) => s.isPunchedIn);
  const currentSessionStart = usePunchStore((s) => s.currentSessionStart);
  const punchIn = usePunchStore((s) => s.punchIn);
  const punchOut = usePunchStore((s) => s.punchOut);

  const [elapsedMs, setElapsedMs] = useState(0);
  const [displayTime, setDisplayTime] = useState('00:00:00');
  const [prevTime, setPrevTime] = useState('00:00:00');
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!isPunchedIn || !currentSessionStart) {
      setElapsedMs(0);
      setDisplayTime('00:00:00');
      return;
    }

    const tick = () => {
      const ms = Date.now() - new Date(currentSessionStart).getTime();
      setElapsedMs(ms);
      const next = formatElapsed(ms);
      setDisplayTime((prev) => {
        if (prev !== next) {
          setPrevTime(prev);
          setFading(true);
          setTimeout(() => setFading(false), 80);
        }
        return next;
      });
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isPunchedIn, currentSessionStart]);

  const handleToggle = useCallback(() => {
    if (isPunchedIn) {
      punchOut();
    } else {
      punchIn();
    }
  }, [isPunchedIn, punchIn, punchOut]);

  const startLabel = currentSessionStart
    ? new Date(currentSessionStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  /* suppress unused variable warning */
  void elapsedMs;
  void prevTime;

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      {/* Live timer display */}
      <div className="flex flex-col items-center gap-1">
        <span
          className="uppercase tracking-[0.08em] text-[0.7rem] text-muted-foreground"
          style={{ letterSpacing: '0.08em' }}
        >
          {isPunchedIn ? 'Shift in progress' : 'Not clocked in'}
        </span>
        <div
          className={cn(
            'font-[family-name:var(--font-display)] italic text-5xl md:text-6xl font-medium transition-opacity duration-75',
            'text-[hsl(var(--brand-accent))]',
            fading ? 'opacity-60' : 'opacity-100'
          )}
          aria-live="polite"
          aria-label={`Elapsed time: ${displayTime}`}
        >
          {displayTime}
        </div>
        {isPunchedIn && startLabel && (
          <span className="text-sm text-muted-foreground">
            Started at {startLabel}
          </span>
        )}
      </div>

      {/* Punch toggle button */}
      <button
        onClick={handleToggle}
        aria-label={isPunchedIn ? 'Punch out' : 'Punch in'}
        className={cn(
          'relative px-10 py-4 rounded-full text-base font-semibold tracking-wide transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'active:scale-[0.97] motion-reduce:transition-none',
          isPunchedIn
            ? 'bg-muted text-foreground hover:bg-muted/80'
            : 'bg-primary text-primary-foreground hover:opacity-90'
        )}
        style={{
          boxShadow: isPunchedIn
            ? '0 0 0 4px hsl(var(--muted) / 0.5), inset 0 1px 0 hsl(var(--border) / 0.5)'
            : '0 0 0 3px hsl(var(--primary) / 0.15), inset 0 1px 0 hsl(var(--primary-foreground) / 0.10)',
          transform: 'scale(1)',
          minWidth: '200px',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.03)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
        }}
        onMouseDown={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.97)';
        }}
        onMouseUp={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.03)';
        }}
      >
        {isPunchedIn ? 'Punch Out' : 'Punch In'}
      </button>

      {isPunchedIn && (
        <p className="text-xs text-muted-foreground italic">
          Your time is being recorded.
        </p>
      )}
    </div>
  );
}
