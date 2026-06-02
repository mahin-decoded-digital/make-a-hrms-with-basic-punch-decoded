import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  message: string;
  cta?: string;
  onCta?: () => void;
  className?: string;
}

export function EmptyState({ message, cta, onCta, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-4 py-16 text-center',
        className
      )}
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

      {/* Decorative dash */}
      <span
        className="text-primary/40 select-none"
        style={{ letterSpacing: '0.3em', fontSize: '0.85rem' }}
        aria-hidden="true"
      >
        — — —
      </span>

      {/* Message in Lora italic — typeset like a pull-quote */}
      <p
        className="font-[family-name:var(--font-display)] italic text-muted-foreground leading-relaxed"
        style={{ fontSize: '1.05rem', maxWidth: '24rem' }}
      >
        {message}
      </p>

      {cta && onCta && (
        <Button
          onClick={onCta}
          variant="outline"
          className="mt-2 rounded-full border-primary/40 text-primary hover:bg-primary/10 hover:border-primary transition-all duration-150"
        >
          {cta}
        </Button>
      )}
    </div>
  );
}
