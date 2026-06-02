import '@/styles/theme.css';
import '@/styles/brand.css';
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppShell } from '@/components/AppShell';
import Dashboard from '@/pages/Dashboard';
import PunchLog from '@/pages/PunchLog';
import Leaves from '@/pages/Leaves';
import Directory from '@/pages/Directory';
import Analytics from '@/pages/Analytics';

function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-5 px-6 py-20 text-center">
      <span
        className="font-[family-name:var(--font-display)] font-semibold text-primary"
        style={{ fontSize: '5rem', lineHeight: 1 }}
      >
        404
      </span>
      <p className="font-[family-name:var(--font-display)] italic text-muted-foreground text-lg">
        — This page does not exist. Perhaps it never did. —
      </p>
      <a
        href="/"
        className="px-6 py-2.5 rounded-full text-sm font-medium bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Return to Dashboard
      </a>
    </div>
  );
}

export default function App() {
  return (
    <>
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/log" element={<PunchLog />} />
          <Route path="/leaves" element={<Leaves />} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
      <Toaster richColors position="top-right" />
    </>
  );
}
