'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { PROJECT_CONFIG, getConfiguredRollNumber } from '@/config/project';
import { calculateK } from '@/lib/kCalculator';

interface IntroAnimationProps {
  reducedMotion: boolean;
  isExiting: boolean;
  onSkip: () => void;
}

const DEFAULT_PARAMS = calculateK(PROJECT_CONFIG.rollNumber || '2501730028');

const BOOT_SEQUENCE_LINES = [
  { addr: '0x0000', label: 'ROM32K', status: 'MOUNTED [PROGRAM READY]', color: 'text-sky-400' },
  { addr: '0x4000', label: 'SCREEN', status: '512x256px BUFFER READY', color: 'text-emerald-400' },
  { addr: '0x6000', label: 'KBD_IO', status: 'POLLING IRQ LINE', color: 'text-amber-400' },
  {
    addr: `K=${DEFAULT_PARAMS.K}  `,
    label: 'TARGET',
    status: `ROW ${DEFAULT_PARAMS.boxStartingRow} · ${DEFAULT_PARAMS.boxWidthPixels}x${DEFAULT_PARAMS.boxHeight}px · ${DEFAULT_PARAMS.startingScreenAddress}..${DEFAULT_PARAMS.endingScreenAddress}`,
    color: 'text-signal-orange',
  },
];

const MATRIX_CELLS = Array.from({ length: 24 }, (_, idx) => {
  const row = Math.floor(idx / 6);
  const col = idx % 6;
  return (row === 1 || row === 2) && col >= 1 && col <= 4;
});

export default function IntroAnimation({
  reducedMotion,
  isExiting,
  onSkip,
}: IntroAnimationProps) {
  const rollInfo = getConfiguredRollNumber();

  return (
    <div className="relative w-full h-full min-h-[100dvh] flex flex-col items-center justify-center px-6 py-10 overflow-hidden select-none bg-console text-zinc-100 console-grid">
      {/* Top & Bottom Precision Hairlines */}
      <div className="absolute inset-x-0 top-0 h-1 bg-signal-orange" />

      <div className="relative z-10 w-full max-w-2xl border border-console-border bg-console-elevated/95 rounded-md shadow-2xl overflow-hidden">
        {/* Console Title Bar */}
        <div className="px-4 py-2.5 border-b border-console-border flex items-center justify-between text-[11px] font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-signal-orange" />
            <span className="text-zinc-200 font-semibold">HACK-16 HARDWARE BOOTLOADER</span>
          </div>
          <span className="tabular-nums">{PROJECT_CONFIG.courseCode}</span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* University & Title */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-zinc-400">
              {PROJECT_CONFIG.universityName} &middot; {PROJECT_CONFIG.schoolName}
            </div>
            <motion.h1
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
            >
              {PROJECT_CONFIG.projectTitleLines[0]}{' '}
              <span className="text-signal-orange">{PROJECT_CONFIG.projectTitleLines[1]}</span>
            </motion.h1>
          </div>

          {/* Hardware Init Readout + Pixel Matrix Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            <div className="sm:col-span-8 p-4 rounded-sm bg-console border border-console-border font-mono text-xs space-y-2">
              {BOOT_SEQUENCE_LINES.map((line, i) => (
                <motion.div
                  key={line.addr}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: -8 }}
                  animate={{ opacity: isExiting ? 0.4 : 1, x: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: reducedMotion ? 0 : 0.18 + i * 0.22,
                  }}
                  className="flex items-center justify-between gap-2 tabular-nums"
                >
                  <span className="text-zinc-500">
                    [{line.addr}] <span className="text-zinc-200 font-semibold">{line.label}</span>
                  </span>
                  <span className={`${line.color} text-[11px] truncate`}>{line.status}</span>
                </motion.div>
              ))}
            </div>

            <div className="sm:col-span-4 p-4 rounded-sm bg-console border border-console-border flex flex-col items-center justify-center gap-2">
              <div className="grid grid-cols-6 gap-1">
                {MATRIX_CELLS.map((active, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0.15 }}
                    animate={{ opacity: active ? 1 : 0.15 }}
                    transition={{
                      duration: 0.2,
                      delay: reducedMotion ? 0 : active ? 0.95 + (idx % 6) * 0.06 : 0.2,
                    }}
                    className={`w-2.5 h-2.5 rounded-[1px] ${
                      active ? 'bg-signal-orange' : 'bg-zinc-700'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono text-[10px] text-zinc-400 tracking-wider">
                BOX {DEFAULT_PARAMS.boxWidthPixels}×{DEFAULT_PARAMS.boxHeight}px
              </span>
            </div>
          </div>

          {/* Student Plaque */}
          <div className="pt-4 border-t border-console-border flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div>
              <span className="text-zinc-500 block text-[10px]">CANDIDATE</span>
              <span className="text-white font-semibold">{PROJECT_CONFIG.studentName}</span>
            </div>
            <div>
              <span className="text-zinc-500 block text-[10px]">ROLL NUMBER</span>
              <span className="text-signal-orange font-bold tabular-nums">{rollInfo.value}</span>
            </div>
            <button
              type="button"
              onClick={onSkip}
              className="px-3.5 py-1.5 rounded-sm border border-zinc-600 hover:border-signal-orange bg-console text-zinc-200 hover:text-white text-[11px] uppercase tracking-wider transition-colors"
            >
              Enter Workbench &rarr;
            </button>
          </div>
        </div>

        {/* Bottom Boot Progress Bar */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: reducedMotion ? 1.4 : 2.8, ease: 'linear' }}
          className="h-0.5 bg-signal-orange origin-left"
        />
      </div>
    </div>
  );
}
