import React, { useMemo, useState } from 'react';
import type { DirectoryPerson } from '@/types/directory';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/* ── static mock data ─────────────────────────────────────────────────── */

const TEAM: DirectoryPerson[] = [
  { id: '1', name: 'Clara Mendez', role: 'Chief Executive Officer', department: 'Leadership', reportsTo: null, initials: 'CM', accentIndex: 0 },
  { id: '2', name: 'James Okafor', role: 'VP of Engineering', department: 'Engineering', reportsTo: '1', initials: 'JO', accentIndex: 1 },
  { id: '3', name: 'Priya Shankar', role: 'Head of Product', department: 'Product', reportsTo: '1', initials: 'PS', accentIndex: 2 },
  { id: '4', name: 'Lena Fischer', role: 'Chief of Staff', department: 'Leadership', reportsTo: '1', initials: 'LF', accentIndex: 3 },
  { id: '5', name: 'Noah Takahashi', role: 'Senior Engineer', department: 'Engineering', reportsTo: '2', initials: 'NT', accentIndex: 4 },
  { id: '6', name: 'Amara Diallo', role: 'Frontend Engineer', department: 'Engineering', reportsTo: '2', initials: 'AD', accentIndex: 0 },
  { id: '7', name: 'Sam Torres', role: 'Backend Engineer', department: 'Engineering', reportsTo: '2', initials: 'ST', accentIndex: 1 },
  { id: '8', name: 'Mei-Lin Chen', role: 'Product Designer', department: 'Product', reportsTo: '3', initials: 'MC', accentIndex: 2 },
  { id: '9', name: 'Eli Bauer', role: 'Product Manager', department: 'Product', reportsTo: '3', initials: 'EB', accentIndex: 3 },
  { id: '10', name: 'Sofia Russo', role: 'Operations Manager', department: 'Operations', reportsTo: '4', initials: 'SR', accentIndex: 4 },
  { id: '11', name: 'Kwame Asante', role: 'HR Specialist', department: 'People & Culture', reportsTo: '4', initials: 'KA', accentIndex: 0 },
  { id: '12', name: 'Ines Beaumont', role: 'QA Engineer', department: 'Engineering', reportsTo: '2', initials: 'IB', accentIndex: 1 },
];

/* Avatar accent palettes — rotates through brand-safe tints */
const AVATAR_BG = [
  'bg-primary/15 text-primary',
  'bg-[hsl(var(--brand-accent)/0.18)] text-[hsl(var(--brand-accent))]',
  'bg-secondary text-secondary-foreground',
  'bg-primary/10 text-primary',
  'bg-[hsl(var(--brand-accent)/0.12)] text-[hsl(var(--brand-accent))]',
];

/* ── person card ───────────────────────────────────────────────────────── */

function PersonCard({ person, delay, managerName }: { person: DirectoryPerson; delay: number; managerName: string | null }) {
  return (
    <div
      className="rounded-lg border border-border bg-card p-5 flex flex-col gap-3 hover:-translate-y-0.5 transition-all duration-150 motion-reduce:!transform-none cursor-default"
      style={{
        boxShadow: 'var(--card-shadow)',
        animation: `fadeRise 180ms ${delay}ms cubic-bezier(0.2,0,0,1) both`,
      }}
    >
      {/* Avatar + name */}
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-[family-name:var(--font-display)] font-semibold text-sm',
            AVATAR_BG[person.accentIndex % AVATAR_BG.length]
          )}
        >
          {person.initials}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-[family-name:var(--font-display)] font-semibold text-foreground leading-tight truncate">
            {person.name}
          </span>
          <span className="text-sm text-muted-foreground leading-snug">
            {person.role}
          </span>
        </div>
      </div>

      {/* Department badge */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-border text-muted-foreground bg-muted/40"
          style={{ letterSpacing: '0.05em', fontSize: '0.68rem' }}
        >
          {person.department.toUpperCase()}
        </span>
      </div>

      {/* Reports to */}
      {managerName && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className="uppercase"
            style={{ letterSpacing: '0.07em', fontSize: '0.65rem' }}
          >
            Reports to
          </span>
          <span className="text-foreground font-medium">{managerName}</span>
        </div>
      )}
    </div>
  );
}

/* ── main page ─────────────────────────────────────────────────────────── */

export default function Directory() {
  const [query, setQuery] = useState('');

  const managerMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of TEAM) {
      map.set(p.id, p.name);
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TEAM;
    return TEAM.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
    );
  }, [query]);

  const departments = useMemo(() => {
    const q = query.trim().toLowerCase();
    const set = new Set<string>();
    const base = q ? filtered : TEAM;
    for (const p of base) set.add(p.department);
    return Array.from(set).sort();
  }, [filtered, query]);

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
          Directory
        </span>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-foreground">
            Your Team
          </h1>
          <span
            className="font-[family-name:var(--font-display)] italic text-muted-foreground text-sm"
          >
            {TEAM.length} colleagues
          </span>
        </div>
        <div className="mt-4 h-px bg-primary/30" />
      </div>

      {/* Search */}
      <div className="px-6 md:px-10 pt-6 pb-2">
        <div className="relative max-w-sm">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
          />
          <Input
            placeholder="Search by name, role, or department..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 bg-card border-border"
            aria-label="Search team directory"
          />
        </div>
      </div>

      {/* No results */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-center px-6">
          <span className="text-muted-foreground" style={{ fontSize: '0.85rem', letterSpacing: '0.05em' }}>
            —
          </span>
          <p
            className="font-[family-name:var(--font-display)] italic text-muted-foreground"
            style={{ fontSize: '1rem', maxWidth: '22rem' }}
          >
            No one matches that search. Perhaps they work quietly in the background.
          </p>
        </div>
      )}

      {/* Directory grouped by dept */}
      <div className="px-6 md:px-10 pb-10 pt-4 flex flex-col gap-8">
        {departments.map((dept, di) => {
          const people = filtered.filter((p) => p.department === dept);
          return (
            <section key={dept}>
              <div
                className="flex items-center gap-3 mb-4"
                style={{ animation: `fadeRise 180ms ${di * 30}ms cubic-bezier(0.2,0,0,1) both` }}
              >
                <span
                  className="uppercase text-muted-foreground"
                  style={{ letterSpacing: '0.08em', fontSize: '0.7rem' }}
                >
                  {dept}
                </span>
                <div className="flex-1 h-px bg-primary/15" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {people.map((person, pi) => (
                  <PersonCard
                    key={person.id}
                    person={person}
                    delay={(di * 3 + pi) * 30}
                    managerName={person.reportsTo ? (managerMap.get(person.reportsTo) ?? null) : null}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
