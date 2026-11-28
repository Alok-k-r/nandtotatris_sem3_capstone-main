'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLab } from '@/context/LabContext';
import { RotateCcw, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export default function KCalculatorCard() {
  const { rollNumber, defaultRollNumber, params, applyKToBoxProgram, resetRollNumber } = useLab();
  const [inputVal, setInputVal] = useState(rollNumber);
  const [syncedFlash, setSyncedFlash] = useState(false);

  useEffect(() => {
    setInputVal(rollNumber);
  }, [rollNumber]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputVal(val);
    if (val.trim().length >= 2) {
      applyKToBoxProgram(val.trim());
    }
  };

  const handleReset = () => {
    resetRollNumber();
    setInputVal(defaultRollNumber);
  };

  const handleSyncToEmulator = () => {
    if (inputVal.trim().length >= 2) {
      applyKToBoxProgram(inputVal.trim());
      setSyncedFlash(true);
      setTimeout(() => setSyncedFlash(false), 1800);
    }
  };

  const hasValidRoll = inputVal.trim().length >= 2;

  return (
    <section
      aria-label="Personal Parameter K Engine"
      className="bg-bench-panel border border-line rounded-md shadow-instrument overflow-hidden"
    >
      {/* Instrument Header */}
      <div className="px-5 py-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-bench-raised">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] font-bold px-2 py-1 rounded-sm bg-console text-white tabular-nums">
            PARAM // K
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-ink tracking-tight">
              Roll-Locked Hardware Parameter Synthesizer
            </h2>
            <p className="text-xs text-ink-secondary font-sans">
              Changes propagate live to Assembler presets and Part C Screen Memory Inspector.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="k-roll-input" className="sr-only">
            Student Roll Number
          </label>
          <input
            id="k-roll-input"
            type="text"
            value={inputVal}
            onChange={handleInputChange}
            placeholder="Roll No. (min 2 digits)"
            className="w-44 px-3 py-1.5 rounded-sm border border-line-strong bg-white font-mono text-xs font-semibold text-ink tabular-nums focus:outline-none focus:ring-2 focus:ring-signal-orange"
          />
          <button
            type="button"
            onClick={handleSyncToEmulator}
            disabled={!hasValidRoll}
            className="px-3 py-1.5 rounded-sm bg-console hover:bg-signal-orange text-white font-mono text-[11px] font-medium transition-colors disabled:opacity-40"
          >
            {syncedFlash ? 'Synced!' : 'Sync ROM'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            title={`Reset to ${defaultRollNumber}`}
            className="p-1.5 rounded-sm border border-line bg-bench hover:bg-bench-well text-ink-secondary hover:text-ink transition-colors"
            aria-label="Reset roll number to default"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!hasValidRoll ? (
        <div className="p-8 text-center font-mono text-xs text-ink-muted">
          Enter at least 2 digits of a university roll number to compute K parameters.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-line">
          {/* Left 4 Cols: Console Readout */}
          <div className="lg:col-span-4 p-5 bg-console text-zinc-100 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400 block">
                  Derived Constant
                </span>
                <div className="font-mono text-4xl font-bold text-white tracking-tight tabular-nums mt-1">
                  K = {params.K}
                </div>
                <span className="font-mono text-[11px] text-zinc-400 mt-1 block tabular-nums">
                  Last 2 digits of {params.rollNumber}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 text-right font-mono text-xs tabular-nums">
                <span className="px-2 py-0.5 rounded-sm bg-console-elevated border border-console-border text-amber-400 font-semibold">
                  K mod 3 = {params.kMod3}
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-console-elevated border border-console-border text-sky-400 font-semibold">
                  K mod 4 = {params.kMod4}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-console-border flex items-center justify-between text-[11px] font-mono">
              <span className="text-emerald-400 inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Live Geometry Active
              </span>
              <Link
                href="/part-c"
                className="text-signal-orange hover:underline inline-flex items-center gap-1"
              >
                Test in CRT <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Right 8 Cols: Hardware Coordinate Matrix + Rule */}
          <div className="lg:col-span-8 p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
              <div className="p-3 rounded-sm bg-bench border border-line">
                <span className="text-[10px] text-ink-muted uppercase block">Start Row</span>
                <span className="text-sm font-bold text-ink mt-1 block">Row {params.boxStartingRow}</span>
                <span className="text-[10px] text-ink-secondary">to Row {params.endingScreenRow}</span>
              </div>

              <div className="p-3 rounded-sm bg-bench border border-line">
                <span className="text-[10px] text-ink-muted uppercase block">Dimensions</span>
                <span className="text-sm font-bold text-ink mt-1 block">
                  {params.boxWidthPixels} × {params.boxHeight} px
                </span>
                <span className="text-[10px] text-ink-secondary">{params.wordsPerRow} word(s)/row</span>
              </div>

              <div className="p-3 rounded-sm bg-bench border border-line">
                <span className="text-[10px] text-ink-muted uppercase block">Screen Start</span>
                <span className="text-sm font-bold text-signal-cobalt mt-1 block">
                  RAM[{params.startingScreenAddress}]
                </span>
                <span className="text-[10px] text-ink-secondary">16384 + 32×{params.K}</span>
              </div>

              <div className="p-3 rounded-sm bg-bench border border-line">
                <span className="text-[10px] text-ink-muted uppercase block">Screen End</span>
                <span className="text-sm font-bold text-signal-orange mt-1 block">
                  RAM[{params.endingScreenAddress}]
                </span>
                <span className="text-[10px] text-ink-secondary">Word {params.wordsPerRow - 1}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-sm bg-bench-well/70 border border-line flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-signal-amber block">
                  Part B Assembler Rule (K mod 3 = {params.kMod3})
                </span>
                <span className="text-ink font-medium">{params.featureDescription}</span>
              </div>
              <Link
                href="/part-b"
                className="shrink-0 font-mono text-[11px] font-semibold text-signal-cobalt hover:underline inline-flex items-center gap-1"
              >
                Verify in Studio <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
