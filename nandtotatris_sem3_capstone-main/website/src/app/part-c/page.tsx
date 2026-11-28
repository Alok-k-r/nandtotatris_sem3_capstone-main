'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { HackCpuEmulator, CpuState } from '@/lib/hackCpuEmulator';
import { useLab } from '@/context/LabContext';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Monitor,
  Keyboard,
  Activity,
  ArrowUpRight,
} from 'lucide-react';

type ScreenPaletteId = 'paper' | 'phosphor' | 'amber';

const SCREEN_PALETTES: Record<
  ScreenPaletteId,
  { label: string; on: [number, number, number]; off: [number, number, number]; bgClass: string }
> = {
  paper: {
    label: 'Paper Ink',
    on: [18, 19, 22],
    off: [248, 247, 243],
    bgClass: 'bg-[#F8F7F3]',
  },
  phosphor: {
    label: 'Phosphor CRT',
    on: [52, 211, 153],
    off: [13, 20, 16],
    bgClass: 'bg-[#0D1410]',
  },
  amber: {
    label: 'Amber Term',
    on: [245, 158, 11],
    off: [20, 16, 11],
    bgClass: 'bg-[#14100B]',
  },
};

interface WatchedWord {
  address: number;
  label: string;
  value: number;
  isBoxTarget: boolean;
}

export default function PartCPage() {
  const { params, emulatorProgram, resetEmulatorProgramToBox } = useLab();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const emulatorRef = useRef<HackCpuEmulator>(new HackCpuEmulator());
  const animationFrameRef = useRef<number | null>(null);

  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(3000);
  const [isKeyDown, setIsKeyDown] = useState<boolean>(false);
  const [paletteId, setPaletteId] = useState<ScreenPaletteId>('paper');
  const [watchedWords, setWatchedWords] = useState<WatchedWord[]>([]);
  const [cpuState, setCpuState] = useState<CpuState>({
    pc: 0,
    a: 0,
    d: 0,
    kbd: 0,
    currentInstruction: '0000000000000000',
    cycles: 0,
    lastWrittenAddress: null,
    lastWrittenValue: null,
    modifiedScreenAddresses: [],
  });

  const activePalette = SCREEN_PALETTES[paletteId];

  const computeWatchedWords = useCallback(
    (emu: HackCpuEmulator): WatchedWord[] => {
      const start = params.startingScreenAddress;
      const end = params.endingScreenAddress;
      const rows: WatchedWord[] = [
        {
          address: start - 1,
          label: `Row ${params.boxStartingRow - 1} Guard`,
          value: emu.memory[start - 1] || 0,
          isBoxTarget: false,
        },
        {
          address: start,
          label: `Row ${params.boxStartingRow} · W0 (Start)`,
          value: emu.memory[start] || 0,
          isBoxTarget: true,
        },
      ];
      if (params.wordsPerRow > 1) {
        rows.push({
          address: start + 1,
          label: `Row ${params.boxStartingRow} · W1`,
          value: emu.memory[start + 1] || 0,
          isBoxTarget: true,
        });
      }
      rows.push({
        address: end,
        label: `Row ${params.endingScreenRow} · End`,
        value: emu.memory[end] || 0,
        isBoxTarget: true,
      });
      rows.push({
        address: end + 1,
        label: `Row ${params.endingScreenRow} Guard`,
        value: emu.memory[end + 1] || 0,
        isBoxTarget: false,
      });
      return rows;
    },
    [params.boxStartingRow, params.endingScreenAddress, params.endingScreenRow, params.startingScreenAddress, params.wordsPerRow]
  );

  const syncVisuals = useCallback(() => {
    const emu = emulatorRef.current;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        emu.renderScreen(ctx, activePalette.on, activePalette.off);
      }
    }
    setCpuState(emu.getState());
    setWatchedWords(computeWatchedWords(emu));
  }, [activePalette.off, activePalette.on, computeWatchedWords]);

  // Load active ROM whenever emulatorProgram changes
  useEffect(() => {
    const emu = emulatorRef.current;
    emu.loadProgram(emulatorProgram.hackLines);
    syncVisuals();
  }, [emulatorProgram, syncVisuals]);

  // Physical Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      emulatorRef.current.setKeyboard(e.keyCode || 65);
      setIsKeyDown(true);
    };

    const handleKeyUp = () => {
      emulatorRef.current.setKeyboard(0);
      setIsKeyDown(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Continuous CPU Execution Loop
  useEffect(() => {
    let lastUiUpdate = 0;

    const tick = (timestamp: number) => {
      const emu = emulatorRef.current;
      if (isRunning) {
        emu.stepCycles(speed);

        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            emu.renderScreen(ctx, activePalette.on, activePalette.off);
          }
        }

        if (timestamp - lastUiUpdate > 50) {
          setCpuState(emu.getState());
          setWatchedWords(computeWatchedWords(emu));
          lastUiUpdate = timestamp;
        }
      }
      animationFrameRef.current = requestAnimationFrame(tick);
    };

    animationFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRunning, speed, activePalette.on, activePalette.off, computeWatchedWords]);

  const handleStep = () => {
    emulatorRef.current.step();
    syncVisuals();
  };

  const handleReset = () => {
    emulatorRef.current.reset();
    syncVisuals();
  };

  const handleSimPress = () => {
    emulatorRef.current.setKeyboard(75);
    setIsKeyDown(true);
  };

  const handleSimRelease = () => {
    emulatorRef.current.setKeyboard(0);
    setIsKeyDown(false);
  };

  const sliderVars = {
    '--control-value': speed,
    '--attr-min': 500,
    '--attr-max': 10000,
  } as React.CSSProperties;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header Bar */}
      <section className="bg-bench-panel border border-line rounded-md shadow-instrument px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
            <span className="px-2 py-0.5 rounded-sm bg-signal-emerald text-white font-bold">
              PART C &middot; 2.5 MARKS
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-bench-well border border-line text-ink-secondary">
              ROM: {emulatorProgram.label} ({emulatorProgram.hackLines.length} words)
            </span>
            {emulatorProgram.isCustomFromAssembler && (
              <button
                type="button"
                onClick={resetEmulatorProgramToBox}
                className="px-2 py-0.5 rounded-sm border border-line text-signal-cobalt hover:bg-bench-well"
              >
                Restore Default Box.hack
              </button>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">
            Hack CPU &amp; 512×256 CRT Console
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Palette Switcher */}
          <div className="inline-flex rounded-sm border border-line bg-bench p-0.5 font-mono text-[11px]">
            {(Object.keys(SCREEN_PALETTES) as ScreenPaletteId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setPaletteId(id)}
                className={`px-2.5 py-1 rounded-sm transition-colors ${
                  paletteId === id
                    ? 'bg-console text-white font-semibold'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {SCREEN_PALETTES[id].label}
              </button>
            ))}
          </div>

          <span
            className={`px-3 py-1.5 rounded-sm border font-mono text-xs font-semibold inline-flex items-center gap-2 ${
              isKeyDown
                ? 'bg-signal-orange text-white border-line-strong'
                : 'bg-bench text-ink-secondary border-line'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            {isKeyDown ? 'KBD ACTIVE (!= 0)' : 'KBD IDLE (0)'}
          </span>
        </div>
      </section>

      {/* Main Emulator Cockpit Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 Cols: Hardware CRT Bezel + Physical Transport Deck */}
        <div className="xl:col-span-8 min-w-0 bg-bench-panel border border-line rounded-md shadow-instrument overflow-hidden">
          <div className="px-5 py-3 border-b border-line bg-bench-raised flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="flex items-center gap-2 font-semibold text-ink">
              <Monitor className="w-4 h-4 text-signal-orange" />
              MEMORY-MAPPED DISPLAY (512 × 256 PX)
            </span>
            <span className="text-ink-muted tabular-nums">
              SCREEN[16384..24575] &middot; TARGET R{params.boxStartingRow}..R{params.endingScreenRow}
            </span>
          </div>

          {/* Matte Obsidian Bezel */}
          <div className="p-4 sm:p-6 bg-console border-b border-console-border flex flex-col items-center">
            <canvas
              ref={canvasRef}
              width={512}
              height={256}
              className={`block w-full max-w-[704px] aspect-[2/1] rounded-sm border border-zinc-700 pixelated ${activePalette.bgClass}`}
            />
            <div className="w-full max-w-[704px] flex flex-wrap justify-between items-center gap-2 pt-2.5 font-mono text-[10px] text-zinc-400 tabular-nums">
              <span>X: 0..511 (32 words/row)</span>
              <span>
                BOX: {params.boxWidthPixels}×{params.boxHeight}px @ ROW {params.boxStartingRow}
              </span>
              <span>Y: 0..255</span>
            </div>
          </div>

          {/* Tactile Control Deck */}
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Transport Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsRunning((r) => !r)}
                  className={`px-4 py-2 rounded-sm font-mono text-xs font-bold border border-line-strong shadow-keycap-sm active:translate-y-[1px] transition-all inline-flex items-center gap-2 ${
                    isRunning
                      ? 'bg-bench text-ink hover:bg-bench-well'
                      : 'bg-signal-emerald text-white'
                  }`}
                >
                  {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  {isRunning ? 'Pause' : 'Run'}
                </button>

                <button
                  type="button"
                  onClick={handleStep}
                  disabled={isRunning}
                  className="px-3 py-2 rounded-sm border border-line bg-bench hover:bg-bench-well disabled:opacity-40 font-mono text-xs font-semibold text-ink inline-flex items-center gap-1.5"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Step
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-2 rounded-sm border border-line bg-bench hover:bg-bench-well font-mono text-xs font-semibold text-ink inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              {/* Tactile Hold Keycap */}
              <button
                type="button"
                onPointerDown={handleSimPress}
                onPointerUp={handleSimRelease}
                onPointerLeave={handleSimRelease}
                onPointerCancel={handleSimRelease}
                className={`px-5 py-2.5 rounded-sm font-mono text-xs font-bold uppercase tracking-wider border border-line-strong select-none transition-all ${
                  isKeyDown
                    ? 'bg-signal-orange text-white translate-y-[1px] shadow-none'
                    : 'bg-console text-white hover:bg-zinc-800 shadow-keycap'
                }`}
              >
                Hold Key [KBD = 75]
              </button>

              {/* Speed Slider */}
              <div className="flex items-center gap-3 min-w-[200px]">
                <label
                  htmlFor="cpu-speed-slider"
                  className="font-mono text-[11px] font-semibold text-ink-secondary shrink-0"
                >
                  Clock
                </label>
                <input
                  id="cpu-speed-slider"
                  type="range"
                  min={500}
                  max={10000}
                  step={500}
                  value={speed}
                  aria-valuetext={`${speed} cycles per frame`}
                  onChange={(e) => setSpeed(parseInt(e.target.value, 10))}
                  style={sliderVars}
                  className="lab-slider"
                />
                <span className="font-mono text-[11px] font-bold text-ink tabular-nums w-14 text-right">
                  {speed}c
                </span>
              </div>
            </div>

            <div className="p-3 rounded-sm bg-bench border border-line text-xs text-ink-secondary flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                Hold <strong>any physical keyboard key</strong> or press{' '}
                <code>Hold Key [KBD = 75]</code> to set <code>RAM[24576] != 0</code> and paint the{' '}
                {params.boxWidthPixels}×{params.boxHeight}px box.
              </span>
              <Link
                href="/part-b"
                className="font-mono text-[11px] font-semibold text-signal-cobalt hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Edit ASM in Studio <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Registers & Dynamic K Screen Memory Inspector */}
        <div className="xl:col-span-4 min-w-0 space-y-5">
          {/* CPU Register Telemetry */}
          <div className="bg-console text-zinc-100 border border-console-border rounded-md p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-console-border">
              <span className="font-mono text-xs font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-signal-orange" />
                CPU TELEMETRY
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-sm bg-console-elevated border border-console-border text-zinc-300 tabular-nums">
                {cpuState.cycles.toLocaleString()} cyc
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 font-mono tabular-nums">
              <div className="p-3 rounded-sm bg-console-elevated border border-console-border">
                <span className="text-[10px] text-zinc-400 block">PC</span>
                <span className="text-lg font-bold text-white">{cpuState.pc}</span>
              </div>
              <div className="p-3 rounded-sm bg-console-elevated border border-console-border">
                <span className="text-[10px] text-zinc-400 block">A-REG</span>
                <span className="text-lg font-bold text-sky-400">{cpuState.a}</span>
              </div>
              <div className="p-3 rounded-sm bg-console-elevated border border-console-border">
                <span className="text-[10px] text-zinc-400 block">D-REG</span>
                <span className="text-lg font-bold text-amber-400">{cpuState.d}</span>
              </div>
              <div className="p-3 rounded-sm bg-console-elevated border border-console-border">
                <span className="text-[10px] text-zinc-400 block">KBD [24576]</span>
                <span
                  className={`text-lg font-bold ${
                    cpuState.kbd !== 0 ? 'text-signal-orange' : 'text-zinc-400'
                  }`}
                >
                  {cpuState.kbd}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-sm bg-console-elevated border border-console-border font-mono">
              <span className="text-[10px] text-zinc-400 block mb-1">FETCHED ROM WORD</span>
              <span className="text-xs font-bold tracking-widest text-white">
                {cpuState.currentInstruction}
              </span>
            </div>
          </div>

          {/* Dynamic Screen Memory Address Inspector */}
          <div className="bg-bench-panel border border-line rounded-md p-5 shadow-instrument space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-line">
              <h2 className="font-display text-sm font-bold text-ink">
                Screen RAM Inspector (K={params.K})
              </h2>
              <span className="font-mono text-[10px] text-ink-muted">LIVE WORDS</span>
            </div>

            <div className="space-y-1.5 font-mono text-xs tabular-nums">
              {watchedWords.map((w) => {
                const isDrawn = w.value === -1;
                return (
                  <div
                    key={w.address}
                    className={`px-3 py-2 rounded-sm border flex items-center justify-between gap-2 ${
                      w.isBoxTarget
                        ? isDrawn
                          ? 'bg-console text-white border-line-strong'
                          : 'bg-bench border-line-strong/40 text-ink'
                        : 'bg-bench-well/50 border-line text-ink-muted'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-bold block">RAM[{w.address}]</span>
                      <span className="text-[10px] opacity-80">{w.label}</span>
                    </div>
                    <span
                      className={`font-bold shrink-0 ${
                        isDrawn
                          ? 'text-signal-orange'
                          : w.isBoxTarget
                            ? 'text-ink-secondary'
                            : ''
                      }`}
                    >
                      {isDrawn ? '-1 (0xFFFF)' : `${w.value} (0x0000)`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
