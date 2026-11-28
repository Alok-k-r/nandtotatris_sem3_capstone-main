'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Cpu,
  Binary,
  MonitorPlay,
  FolderArchive,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { PROJECT_CONFIG } from '@/config/project';
import { useLab } from '@/context/LabContext';

export const NAV_ITEMS = [
  {
    code: '00',
    label: 'Workbench',
    sub: 'System Overview',
    href: '/',
    icon: LayoutGrid,
  },
  {
    code: '01',
    label: 'Part A · HDL',
    sub: '2.5 Marks · Chips',
    href: '/part-a',
    icon: Cpu,
  },
  {
    code: '02',
    label: 'Part B · Assembler',
    sub: '3.0 Marks · Two-Pass',
    href: '/part-b',
    icon: Binary,
  },
  {
    code: '03',
    label: 'Part C · Emulator',
    sub: '2.5 Marks · 512×256',
    href: '/part-c',
    icon: MonitorPlay,
  },
  {
    code: '04',
    label: 'Deliverables',
    sub: 'Viva & Exports',
    href: '/submission',
    icon: FolderArchive,
  },
];

export default function SidebarRail() {
  const pathname = usePathname();
  const { params, emulatorProgram } = useLab();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  return (
    <>
      {/* Desktop Command Rail */}
      <aside
        aria-label="Primary module navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-bench-panel border-r border-line select-none"
      >
        {/* Instrument Brand Plate */}
        <div className="p-5 border-b border-line">
          <Link href="/" className="group block">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.16em] text-ink-muted">
                <span className="w-2 h-2 rounded-full bg-signal-orange inline-block" />
                N2T-16 / REV 4.1
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-bench-well text-ink-secondary border border-line">
                {PROJECT_CONFIG.courseCode}
              </span>
            </div>
            <div className="mt-2.5 font-display text-lg font-bold tracking-tight text-ink leading-tight group-hover:text-signal-orange transition-colors">
              HACK LOGIC LAB
            </div>
            <div className="text-[11px] font-sans text-ink-secondary mt-0.5 truncate">
              {PROJECT_CONFIG.universityShortName} &middot; {PROJECT_CONFIG.studentName}
            </div>
          </Link>
        </div>

        {/* Navigation Modules */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto bench-scroll">
          <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-ink-muted">
            Architecture Stack
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-md border transition-all ${
                  isActive
                    ? 'bg-console text-white border-line-strong shadow-keycap-sm'
                    : 'bg-transparent border-transparent text-ink-secondary hover:bg-bench-well/70 hover:text-ink hover:border-line'
                }`}
              >
                <span
                  className={`font-mono text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-sm ${
                    isActive
                      ? 'bg-signal-orange text-white'
                      : 'bg-bench-well text-ink-muted group-hover:text-ink'
                  }`}
                >
                  {item.code}
                </span>
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-ink-muted group-hover:text-ink'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-display font-semibold tracking-tight truncate">
                    {item.label}
                  </div>
                  <div
                    className={`text-[10px] font-mono truncate ${
                      isActive ? 'text-zinc-400' : 'text-ink-muted'
                    }`}
                  >
                    {item.sub}
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Active Hardware Readout Bay */}
        <div className="p-3 border-t border-line space-y-2.5 bg-bench-well/40">
          <div className="p-3 rounded-md bg-console text-zinc-100 border border-console-border space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
              <span>ACTIVE TARGET</span>
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                READY
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xl font-bold text-white tabular-nums">
                K={params.K}
              </span>
              <span className="font-mono text-[11px] text-amber-400 tabular-nums">
                K%3={params.kMod3} &middot; K%4={params.kMod4}
              </span>
            </div>
            <div className="pt-2 border-t border-console-border text-[10px] font-mono text-zinc-400 space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span>ROW / BOX</span>
                <span className="text-zinc-200">
                  R{params.boxStartingRow} &middot; {params.boxWidthPixels}×{params.boxHeight}
                </span>
              </div>
              <div className="flex justify-between">
                <span>SCREEN MAP</span>
                <span className="text-zinc-200">
                  {params.startingScreenAddress}..{params.endingScreenAddress}
                </span>
              </div>
              <div className="flex justify-between">
                <span>ROM IMAGE</span>
                <span className="text-signal-orange truncate max-w-[110px]" title={emulatorProgram.label}>
                  {emulatorProgram.label}
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/part-c"
            className="w-full py-2 px-3 rounded-md bg-signal-orange hover:bg-signal-orange-hover text-white border border-line-strong shadow-keycap active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-between text-xs font-display font-semibold"
          >
            <span>Open CPU Console</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* Mobile Top Bar & Slide Drawer */}
      <div className="lg:hidden sticky top-0 z-40 bg-bench-panel border-b border-line px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-signal-orange shrink-0" />
          <span className="font-display font-bold text-sm tracking-tight text-ink truncate">
            HACK LOGIC LAB
          </span>
          <span className="font-mono text-[10px] px-1.5 py-0.5 bg-console text-white rounded-sm tabular-nums">
            K={params.K}
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
          aria-expanded={mobileDrawerOpen}
          aria-label="Toggle module menu"
          className="p-2 rounded-md border border-line bg-bench hover:bg-bench-well text-ink"
        >
          {mobileDrawerOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-x-0 top-14 z-40 bg-bench-panel border-b border-line-strong shadow-instrument p-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileDrawerOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-md border text-xs font-display font-semibold ${
                  isActive
                    ? 'bg-console text-white border-line-strong'
                    : 'bg-bench/60 text-ink border-line'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] opacity-75">{item.code}</span>
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                <span className="font-mono text-[10px] opacity-75">{item.sub}</span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
