'use client';

import React from 'react';
import Link from 'next/link';
import SidebarRail from './SidebarRail';
import TopTelemetryBar from './TopTelemetryBar';
import { PROJECT_CONFIG } from '@/config/project';
import { useLab } from '@/context/LabContext';
import { useIntro } from '@/components/intro/IntroScreen';
import { RotateCcw } from 'lucide-react';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { params } = useLab();
  const { replayIntro } = useIntro();

  return (
    <div id="site-shell" className="min-h-[100dvh] flex flex-col lg:flex-row bg-bench text-ink">
      <SidebarRail />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopTelemetryBar />

        <main className="flex-1 min-w-0 drafting-grid">
          {children}
        </main>

        {/* Compact Technical Status Footer */}
        <footer className="bg-bench-panel border-t border-line px-4 sm:px-6 py-4 text-[11px] font-mono text-ink-muted">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-semibold text-ink">
                {PROJECT_CONFIG.universityName} &middot; {PROJECT_CONFIG.courseCode}
              </span>
              <span>Student: {PROJECT_CONFIG.studentName}</span>
              <span className="tabular-nums">
                Roll {params.rollNumber} &middot; K={params.K} (mod 3={params.kMod3})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={replayIntro}
                className="lg:hidden inline-flex items-center gap-1 text-ink-secondary hover:text-signal-orange"
              >
                <RotateCcw className="w-3 h-3" />
                Boot Sequence
              </button>
              <Link href="/part-a" className="hover:text-ink transition-colors">HDL</Link>
              <Link href="/part-b" className="hover:text-ink transition-colors">Assembler</Link>
              <Link href="/part-c" className="hover:text-ink transition-colors">Emulator</Link>
              <Link href="/submission" className="hover:text-ink transition-colors">Deliverables</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
