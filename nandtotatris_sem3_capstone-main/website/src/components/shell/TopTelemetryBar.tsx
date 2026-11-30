'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { RotateCcw, SlidersHorizontal, Check } from 'lucide-react';
import { useLab } from '@/context/LabContext';
import { useIntro } from '@/components/intro/IntroScreen';
import { NAV_ITEMS } from './SidebarRail';

export default function TopTelemetryBar() {
  const pathname = usePathname();
  const { rollNumber, defaultRollNumber, params, applyKToBoxProgram, resetRollNumber } = useLab();
  const { replayIntro } = useIntro();
  const [editingRoll, setEditingRoll] = useState(false);
  const [draftRoll, setDraftRoll] = useState(rollNumber);

  const currentNav = NAV_ITEMS.find((n) => n.href === pathname) || NAV_ITEMS[0];

  const handleSaveRoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftRoll.trim().length >= 2) {
      applyKToBoxProgram(draftRoll.trim());
    }
    setEditingRoll(false);
  };

  return (
    <header className="sticky top-0 z-30 hidden lg:flex h-13 min-h-[52px] bg-bench-panel/95 backdrop-blur-sm border-b border-line px-6 items-center justify-between gap-4">
      {/* Left: Active Module Path */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-bench-well border border-line text-ink-secondary tabular-nums">
          MOD/{currentNav.code}
        </span>
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-display font-semibold text-sm text-ink truncate">
            {currentNav.label}
          </span>
          <span className="text-ink-muted text-xs">/</span>
          <span className="font-mono text-xs text-ink-muted truncate">
            {currentNav.sub}
          </span>
        </div>
      </div>

      {/* Right: Live Hardware Parameter Strip & Quick Roll Switch */}
      <div className="flex items-center gap-3 shrink-0">
        {editingRoll ? (
          <form onSubmit={handleSaveRoll} className="flex items-center gap-1.5">
            <label htmlFor="telemetry-roll-input" className="sr-only">
              University Roll Number
            </label>
            <input
              id="telemetry-roll-input"
              type="text"
              value={draftRoll}
              onChange={(e) => setDraftRoll(e.target.value)}
              className="w-32 px-2.5 py-1 rounded-sm border border-line-strong bg-white font-mono text-xs text-ink focus:outline-none focus:ring-2 focus:ring-signal-orange"
              autoFocus
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-sm bg-console text-white text-xs font-mono font-medium flex items-center gap-1 hover:bg-signal-orange transition-colors"
            >
              <Check className="w-3 h-3" />
              Apply
            </button>
            <button
              type="button"
              onClick={() => {
                resetRollNumber();
                setDraftRoll(defaultRollNumber);
                setEditingRoll(false);
              }}
              className="px-2 py-1 rounded-sm border border-line text-xs font-mono text-ink-secondary hover:bg-bench-well"
            >
              Reset
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraftRoll(rollNumber);
              setEditingRoll(true);
            }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-sm border border-line bg-bench hover:border-line-strong transition-colors text-xs font-mono tabular-nums"
            title="Click to test another student roll number"
          >
            <SlidersHorizontal className="w-3 h-3 text-signal-orange" />
            <span className="text-ink-muted">ROLL:</span>
            <span className="font-semibold text-ink">{params.rollNumber}</span>
            <span className="text-line-strong">|</span>
            <span className="font-bold text-signal-cobalt">K={params.K}</span>
            <span className="text-ink-muted">
              ({params.boxWidthPixels}×{params.boxHeight} @ R{params.boxStartingRow})
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={replayIntro}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-line bg-bench-panel hover:bg-bench-well text-[11px] font-mono text-ink-secondary hover:text-ink transition-colors"
          title="Replay Hardware Boot Sequence"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Boot Sequence</span>
        </button>
      </div>
    </header>
  );
}
