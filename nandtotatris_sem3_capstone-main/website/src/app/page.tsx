'use client';

import React from 'react';
import Link from 'next/link';
import {
  Cpu,
  Binary,
  MonitorPlay,
  ArrowUpRight,
  FolderArchive,
  Play,
  CheckCircle2,
} from 'lucide-react';
import KCalculatorCard from '@/components/KCalculatorCard';
import { PROJECT_CONFIG } from '@/config/project';
import { useLab } from '@/context/LabContext';

const RUBRIC_SEGMENTS = [
  { id: 'part-a', label: 'Part A: HDL Computer', marks: 2.5, pct: '25%', color: 'bg-signal-cobalt', href: '/part-a' },
  { id: 'part-b', label: 'Part B: Python Assembler', marks: 3.0, pct: '30%', color: 'bg-signal-orange', href: '/part-b' },
  { id: 'part-c', label: 'Part C: Box.asm & Emulator', marks: 2.5, pct: '25%', color: 'bg-signal-emerald', href: '/part-c' },
  { id: 'viva', label: 'Viva Voce Defense', marks: 2.0, pct: '20%', color: 'bg-ink', href: '/submission' },
];

export default function HomePage() {
  const { params } = useLab();

  const pipelineNodes = [
    { step: '01', name: 'Box.asm', spec: '@KBD · D=M · (ROW_LOOP)', href: '/part-b' },
    { step: '02', name: 'assembler.py', spec: `2-Pass + K mod 3=${params.kMod3} Check`, href: '/part-b' },
    { step: '03', name: 'Box.hack', spec: '16-bit Machine Code', href: '/part-b' },
    { step: '04', name: 'CPU + Memory', spec: 'ALU · A/D/PC · DMux', href: '/part-a' },
    {
      step: '05',
      name: '512×256 CRT',
      spec: `RAM[${params.startingScreenAddress}..${params.endingScreenAddress}]`,
      href: '/part-c',
    },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* =====================================================================
          BAND 1: ASYMMETRIC INSTRUMENT HERO + LIVE HARDWARE SPEC MATRIX
         ===================================================================== */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left 7 Cols: Title & Primary Actions */}
        <div className="xl:col-span-7 bg-bench-panel border border-line rounded-md p-6 sm:p-8 shadow-instrument flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="px-2 py-0.5 rounded-sm bg-console text-white font-semibold">
                {PROJECT_CONFIG.courseCode}
              </span>
              <span className="px-2 py-0.5 rounded-sm bg-bench-well border border-line text-ink-secondary">
                {PROJECT_CONFIG.universityName}
              </span>
              <span className="px-2 py-0.5 rounded-sm bg-emerald-50 border border-emerald-300 text-signal-emerald font-semibold inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Verified Build
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-ink leading-[1.03]">
              MAKE THE COMPUTER <br />
              <span className="text-signal-orange">DRAW A BOX.</span>
            </h1>

            <p className="text-sm sm:text-base text-ink-secondary max-w-2xl leading-relaxed">
              Full 16-bit Hack hardware-to-software stack: HDL chips (<code>CPU.hdl</code>,{' '}
              <code>Memory.hdl</code>, <code>Computer.hdl</code>), a two-pass Python assembler with
              duplicate-label diagnostics, and a cycle-accurate 512×256 CPU emulator.
            </p>
          </div>

          <div className="pt-4 border-t border-line flex flex-wrap items-center gap-3">
            <Link
              href="/part-c"
              className="px-5 py-2.5 rounded-md bg-signal-orange hover:bg-signal-orange-hover text-white border border-line-strong shadow-keycap active:translate-y-[1px] active:shadow-none transition-all text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Launch CPU Console
            </Link>

            <Link
              href="/part-b"
              className="px-5 py-2.5 rounded-md bg-bench hover:bg-bench-well text-ink border border-line-strong shadow-keycap-sm active:translate-y-[1px] transition-all text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <Binary className="w-3.5 h-3.5 text-signal-cobalt" />
              Open Assembler IDE
            </Link>

            <Link
              href="/part-a"
              className="px-4 py-2.5 rounded-md text-ink-secondary hover:text-ink text-xs font-mono font-semibold inline-flex items-center gap-1.5"
            >
              Inspect HDL Chips <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right 5 Cols: Matte Carbon Rubric & Live Screen Coordinate Gauge */}
        <div className="xl:col-span-5 bg-console text-zinc-100 border border-console-border rounded-md p-6 shadow-instrument flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-console-border">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400 block">
                Evaluation Matrix
              </span>
              <h2 className="font-display text-lg font-bold text-white">
                10.0 Marks Rubric Breakdown
              </h2>
            </div>
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-sm bg-console-elevated border border-console-border text-signal-orange tabular-nums">
              K = {params.K}
            </span>
          </div>

          {/* Stacked Segmented Allocation Bar */}
          <div className="space-y-3">
            <div className="h-3 w-full rounded-sm overflow-hidden flex bg-console-elevated border border-console-border">
              {RUBRIC_SEGMENTS.map((seg) => (
                <div
                  key={seg.id}
                  style={{ width: seg.pct }}
                  className={`${seg.color} h-full border-r border-console last:border-r-0`}
                  title={`${seg.label}: ${seg.marks} Marks`}
                />
              ))}
            </div>

            <div className="space-y-1.5 font-mono text-xs tabular-nums">
              {RUBRIC_SEGMENTS.map((seg) => (
                <Link
                  key={seg.id}
                  href={seg.href}
                  className="flex items-center justify-between px-2.5 py-2 rounded-sm bg-console-elevated/70 hover:bg-console-elevated border border-console-border/70 transition-colors"
                >
                  <span className="flex items-center gap-2 text-zinc-200">
                    <span className={`w-2 h-2 rounded-xs ${seg.color}`} />
                    {seg.label}
                  </span>
                  <span className="text-zinc-300 font-semibold">{seg.marks.toFixed(1)} M</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-console-border flex items-center justify-between text-[11px] font-mono text-zinc-400 tabular-nums">
            <span>TARGET BOX: {params.boxWidthPixels}×{params.boxHeight}px</span>
            <span className="text-zinc-200">
              ADDR {params.startingScreenAddress}..{params.endingScreenAddress}
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          BAND 2: INTERACTIVE ROLL -> K PARAMETER SYNTHESIZER
         ===================================================================== */}
      <KCalculatorCard />

      {/* =====================================================================
          BAND 3: SIGNAL FLOW PIPELINE STRIP
         ===================================================================== */}
      <section className="bg-bench-panel border border-line rounded-md p-5 shadow-instrument">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-line">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm bg-bench-well border border-line text-ink-secondary">
              DATAFLOW
            </span>
            <h2 className="font-display text-base font-bold text-ink">
              Symbolic Assembly to Memory-Mapped Pixels
            </h2>
          </div>
          <span className="font-mono text-[11px] text-ink-muted">
            Click any stage to open its module
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4">
          {pipelineNodes.map((node) => (
            <Link
              key={node.step}
              href={node.href}
              className="group p-3.5 rounded-sm bg-bench border border-line hover:border-line-strong hover:bg-white transition-all flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-ink-muted">
                <span className="font-bold text-signal-orange">STAGE {node.step}</span>
                <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-ink" />
              </div>
              <div>
                <div className="font-display font-bold text-sm text-ink">{node.name}</div>
                <div className="font-mono text-[11px] text-ink-secondary mt-0.5">{node.spec}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          BAND 4: MODULE WORKBENCH LAUNCHERS + SUBMISSION VAULT
         ===================================================================== */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          href="/part-a"
          className="group bg-bench-panel border border-line hover:border-line-strong rounded-md p-6 shadow-instrument transition-all flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-sm bg-bench-well border border-line flex items-center justify-center text-signal-cobalt">
                <Cpu className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-bench border border-line text-ink">
                PART A · 2.5M
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-ink group-hover:text-signal-cobalt transition-colors">
              Hack Computer HDL
            </h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Interactive SVG datapath explorer paired with <code>CPU.hdl</code>,{' '}
              <code>Memory.hdl</code>, <code>Computer.hdl</code>, and <code>ALU.hdl</code> sources
              and pinout tables.
            </p>
          </div>
          <div className="pt-3 border-t border-line flex items-center justify-between font-mono text-xs font-semibold text-ink">
            <span>Explore Datapath &amp; HDL</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          href="/part-b"
          className="group bg-bench-panel border border-line hover:border-line-strong rounded-md p-6 shadow-instrument transition-all flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-sm bg-bench-well border border-line flex items-center justify-center text-signal-orange">
                <Binary className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-bench border border-line text-ink">
                PART B · 3.0M
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-ink group-hover:text-signal-orange transition-colors">
              Two-Pass Assembler IDE
            </h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Live <code>.asm</code> to 16-bit binary compiler with A/C bit-field decoding, symbol
              table tracking, duplicate-label warnings, and direct Emulator handoff.
            </p>
          </div>
          <div className="pt-3 border-t border-line flex items-center justify-between font-mono text-xs font-semibold text-ink">
            <span>Open Assembler Studio</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          href="/part-c"
          className="group bg-bench-panel border border-line hover:border-line-strong rounded-md p-6 shadow-instrument transition-all flex flex-col justify-between gap-5"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-sm bg-bench-well border border-line flex items-center justify-center text-signal-emerald">
                <MonitorPlay className="w-5 h-5" />
              </div>
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm bg-bench border border-line text-ink">
                PART C · 2.5M
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-ink group-hover:text-signal-emerald transition-colors">
              CPU &amp; 512×256 CRT Console
            </h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Execute <code>Box.hack</code> or custom assembled code cycle-by-cycle. Monitor{' '}
              <code>PC</code>, <code>A</code>, <code>D</code>, <code>KBD</code>, and screen RAM
              words live.
            </p>
          </div>
          <div className="pt-3 border-t border-line flex items-center justify-between font-mono text-xs font-semibold text-ink">
            <span>Boot Hardware Console</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </Link>
      </section>

      {/* Submission Quick Strip */}
      <section className="bg-console text-zinc-100 border border-console-border rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-9 h-9 rounded-sm bg-console-elevated border border-console-border flex items-center justify-center text-signal-orange shrink-0">
            <FolderArchive className="w-4 h-4" />
          </div>
          <div>
            <div className="font-display font-bold text-sm text-white">
              Submission Archive &amp; Viva Voce Defense Vault
            </div>
            <div className="font-mono text-xs text-zinc-400">
              11 verified files &middot; HDL sources, Python assembler, BoxTest evidence, and ZOSIMA report
            </div>
          </div>
        </div>
        <Link
          href="/submission"
          className="px-4 py-2 rounded-sm bg-signal-orange hover:bg-signal-orange-hover text-white font-mono text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto transition-colors"
        >
          Open Deliverables Vault <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </section>
    </div>
  );
}
