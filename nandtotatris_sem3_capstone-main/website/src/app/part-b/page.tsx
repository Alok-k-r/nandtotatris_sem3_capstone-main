'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { assembleHack, AssemblyResult } from '@/lib/assembler';
import { boxAsm, addAsm, maxAsm, rectAsm, assemblerPy } from '@/lib/projectData';
import { generateBoxAsm } from '@/lib/kCalculator';
import { useLab } from '@/context/LabContext';
import {
  Download,
  Copy,
  Check,
  FileCode,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Play,
  RotateCcw,
} from 'lucide-react';

const DUPLICATE_LABEL_SAMPLE = `// Duplicate Label Detection Test Program (K mod 3 = 2)
// Feature: Emits warning when a label is declared more than once.

(START)
    @10
    D=A
(LOOP)
    @counter
    M=D
    D=D-1
(LOOP)              // Line 11: Intentional Duplicate Label
    @LOOP
    D;JGT
(END)
    @END
    0;JMP
`;

export default function PartBPage() {
  const router = useRouter();
  const { params, loadProgramIntoEmulator } = useLab();

  const [selectedPreset, setSelectedPreset] = useState<string>('box');
  const [sourceCode, setSourceCode] = useState<string>(() =>
    params.K === 41 ? boxAsm : generateBoxAsm(params)
  );
  const [result, setResult] = useState<AssemblyResult | null>(null);
  const [activeTab, setActiveTab] = useState<'machine' | 'symbols' | 'python'>('machine');
  const [selectedRomIdx, setSelectedRomIdx] = useState<number>(0);
  const [copiedHack, setCopiedHack] = useState(false);

  useEffect(() => {
    const res = assembleHack(sourceCode);
    setResult(res);
    setSelectedRomIdx((prev) =>
      res.binaryInstructions.length > 0 ? Math.min(prev, res.binaryInstructions.length - 1) : 0
    );
  }, [sourceCode]);

  const handleLoadPreset = (name: string, code: string) => {
    setSelectedPreset(name);
    setSourceCode(code);
  };

  const handleLoadBoxForCurrentK = () => {
    setSelectedPreset('box');
    setSourceCode(params.K === 41 ? boxAsm : generateBoxAsm(params));
  };

  const handleRunInEmulator = () => {
    if (!result || !result.success || result.binaryInstructions.length === 0) return;
    loadProgramIntoEmulator({
      id: `assembled-${selectedPreset}-${Date.now()}`,
      label: `${selectedPreset}.hack (Assembled)`,
      asmSource: sourceCode,
      hackLines: result.binaryInstructions,
      isCustomFromAssembler: true,
    });
    router.push('/part-c');
  };

  const handleDownloadHack = () => {
    if (!result || !result.success) return;
    const blob = new Blob([result.machineCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedPreset === 'box' ? 'Box' : selectedPreset}.hack`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPython = () => {
    const blob = new Blob([assemblerPy], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'assembler.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyHack = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.machineCode);
    setCopiedHack(true);
    setTimeout(() => setCopiedHack(false), 1800);
  };

  const inspectedBinary = result?.binaryInstructions[selectedRomIdx] || null;
  const sourceLines = useMemo(() => sourceCode.split('\n'), [sourceCode]);
  const pythonLines = useMemo(() => assemblerPy.split('\n'), []);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header & Compile Toolbar */}
      <section className="bg-bench-panel border border-line rounded-md shadow-instrument overflow-hidden">
        <div className="px-5 py-4 border-b border-line bg-bench-raised flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px]">
              <span className="px-2 py-0.5 rounded-sm bg-signal-orange text-white font-bold">
                PART B &middot; 3.0 MARKS
              </span>
              <span className="text-ink-muted uppercase tracking-wider">
                Two-Pass Assembler &amp; Machine Code Studio
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">
              Hack Two-Pass Assembler IDE
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPython}
              className="px-3 py-2 rounded-sm border border-line bg-bench hover:bg-bench-well font-mono text-xs font-medium text-ink inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              assembler.py
            </button>

            <button
              type="button"
              onClick={handleRunInEmulator}
              disabled={!result?.success || result.binaryInstructions.length === 0}
              className="px-4 py-2 rounded-sm bg-signal-orange hover:bg-signal-orange-hover disabled:opacity-40 text-white border border-line-strong shadow-keycap-sm font-mono text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Assemble &amp; Load in Emulator
            </button>
          </div>
        </div>

        {/* Preset Bar & Live Stats */}
        <div className="px-5 py-3 bg-bench-well/40 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted mr-1">
              Presets:
            </span>
            <button
              type="button"
              onClick={handleLoadBoxForCurrentK}
              className={`px-2.5 py-1 rounded-sm font-mono text-xs font-semibold border transition-colors ${
                selectedPreset === 'box'
                  ? 'bg-console text-white border-line-strong'
                  : 'bg-bench-panel text-ink border-line hover:border-line-strong'
              }`}
            >
              Box.asm (K={params.K})
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('add', addAsm)}
              className={`px-2.5 py-1 rounded-sm font-mono text-xs font-semibold border transition-colors ${
                selectedPreset === 'add'
                  ? 'bg-console text-white border-line-strong'
                  : 'bg-bench-panel text-ink border-line hover:border-line-strong'
              }`}
            >
              Add.asm
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('max', maxAsm)}
              className={`px-2.5 py-1 rounded-sm font-mono text-xs font-semibold border transition-colors ${
                selectedPreset === 'max'
                  ? 'bg-console text-white border-line-strong'
                  : 'bg-bench-panel text-ink border-line hover:border-line-strong'
              }`}
            >
              Max.asm
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('rect', rectAsm)}
              className={`px-2.5 py-1 rounded-sm font-mono text-xs font-semibold border transition-colors ${
                selectedPreset === 'rect'
                  ? 'bg-console text-white border-line-strong'
                  : 'bg-bench-panel text-ink border-line hover:border-line-strong'
              }`}
            >
              Rect.asm
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset('duplicate', DUPLICATE_LABEL_SAMPLE)}
              className={`px-2.5 py-1 rounded-sm font-mono text-xs font-semibold border transition-colors ${
                selectedPreset === 'duplicate'
                  ? 'bg-signal-amber text-white border-line-strong'
                  : 'bg-bench-panel text-ink border-line hover:border-line-strong'
              }`}
            >
              Duplicate Label (K mod 3 = 2)
            </button>
          </div>

          {result && (
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums">
              <span className="text-ink-secondary">
                ROM: <strong className="text-ink">{result.stats.instructionCount}</strong>
              </span>
              <span className="text-ink-secondary">
                Labels: <strong className="text-ink">{result.stats.labelCount}</strong>
              </span>
              <span className="text-ink-secondary">
                Vars: <strong className="text-ink">{result.stats.variableCount}</strong>
              </span>
              {result.success ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-emerald-50 border border-emerald-300 text-signal-emerald font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  PASS
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-rose-50 border border-rose-300 text-signal-rose font-bold">
                  <AlertTriangle className="w-3 h-3" />
                  {result.errors.length} ERROR(S)
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Diagnostics Banner (Warnings & Errors) */}
      {result && (result.warnings.length > 0 || result.errors.length > 0) && (
        <section className="space-y-2">
          {result.warnings.map((warn, i) => (
            <div
              key={i}
              className="px-4 py-3 rounded-sm bg-amber-50 border border-amber-400 text-amber-950 text-xs flex items-start gap-3"
            >
              <ShieldAlert className="w-4 h-4 text-signal-amber shrink-0 mt-0.5" />
              <div className="font-mono">
                <strong className="block font-sans text-xs font-bold uppercase tracking-wider text-signal-amber">
                  K mod 3 = 2 Diagnostic Warning
                </strong>
                <span>{warn}</span>
              </div>
            </div>
          ))}
          {result.errors.map((err, i) => (
            <div
              key={i}
              className="px-4 py-3 rounded-sm bg-rose-50 border border-rose-400 text-rose-950 text-xs flex items-start gap-3"
            >
              <AlertTriangle className="w-4 h-4 text-signal-rose shrink-0 mt-0.5" />
              <div className="font-mono">
                <strong className="block font-sans text-xs font-bold uppercase tracking-wider text-signal-rose">
                  Syntax / Mnemonic Error
                </strong>
                <span>{err}</span>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Split-Pane IDE Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left 6 Cols: Source Code Editor */}
        <div className="lg:col-span-6 min-w-0 bg-bench-panel border border-line rounded-md shadow-instrument flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 bg-bench-raised border-b border-line flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-ink">
              <FileCode className="w-4 h-4 text-signal-orange" />
              <span>SOURCE EDITOR (.asm)</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px] text-ink-muted tabular-nums">
              <span>{sourceLines.length} lines</span>
              <button
                type="button"
                onClick={handleLoadBoxForCurrentK}
                className="inline-flex items-center gap-1 text-ink-secondary hover:text-signal-orange"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>
          </div>

          <div className="flex-1 bg-console text-zinc-100 flex min-h-[480px] max-h-[600px] overflow-hidden">
            {/* Line Number Gutter */}
            <div
              aria-hidden="true"
              className="py-4 px-2.5 bg-console-elevated border-r border-console-border font-mono text-[11px] leading-[1.6] text-zinc-500 select-none text-right tabular-nums overflow-hidden"
            >
              {sourceLines.map((_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>

            <label htmlFor="asm-source-textarea" className="sr-only">
              Hack Assembly Source Code
            </label>
            <textarea
              id="asm-source-textarea"
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              spellCheck={false}
              className="flex-1 w-full p-4 bg-transparent text-zinc-100 font-mono text-xs leading-[1.6] resize-none focus:outline-none console-scroll"
              placeholder="// Write Hack assembly instructions..."
            />
          </div>
        </div>

        {/* Right 6 Cols: Inspector Tabs (.hack / Symbols / assembler.py) */}
        <div className="lg:col-span-6 min-w-0 bg-bench-panel border border-line rounded-md shadow-instrument flex flex-col overflow-hidden">
          <div className="px-4 bg-bench-raised border-b border-line flex items-center justify-between gap-2">
            <div role="tablist" aria-label="Assembler Output Views" className="lab-tablist gap-1">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'machine'}
                onClick={() => setActiveTab('machine')}
                className={`lab-tab px-3 py-3 font-mono text-xs font-semibold ${
                  activeTab === 'machine' ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Machine (.hack)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'symbols'}
                onClick={() => setActiveTab('symbols')}
                className={`lab-tab px-3 py-3 font-mono text-xs font-semibold ${
                  activeTab === 'symbols' ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                Symbol Table
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'python'}
                onClick={() => setActiveTab('python')}
                className={`lab-tab px-3 py-3 font-mono text-xs font-semibold ${
                  activeTab === 'python' ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                assembler.py
              </button>
            </div>

            {activeTab === 'machine' && result?.success && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyHack}
                  className="px-2.5 py-1 rounded-sm border border-line bg-bench hover:bg-bench-well font-mono text-[11px] font-medium text-ink inline-flex items-center gap-1"
                >
                  {copiedHack ? <Check className="w-3 h-3 text-signal-emerald" /> : <Copy className="w-3 h-3" />}
                  {copiedHack ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadHack}
                  className="px-2.5 py-1 rounded-sm bg-console text-white hover:bg-signal-orange font-mono text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  .hack
                </button>
              </div>
            )}
          </div>

          {/* Tab Panel: Machine Code + 16-bit Decoder */}
          {activeTab === 'machine' && (
            <div className="flex-1 flex flex-col">
              {/* Interactive 16-bit Field Breakdown Bar */}
              <div className="px-4 py-3 bg-bench border-b border-line">
                {inspectedBinary ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[10px] text-ink-muted">
                      <span>ROM[{selectedRomIdx}] BIT-FIELD INSPECTOR (Click row below)</span>
                      <span className="font-bold text-ink">
                        {inspectedBinary.startsWith('0') ? 'A-INSTRUCTION (0 + 15-bit value)' : 'C-INSTRUCTION (111 + a + c1..6 + d1..3 + j1..3)'}
                      </span>
                    </div>
                    {inspectedBinary.startsWith('0') ? (
                      <div className="grid grid-cols-12 gap-1 font-mono text-xs text-center tabular-nums">
                        <div className="col-span-2 p-1.5 rounded-sm bg-signal-cobalt text-white font-bold">
                          <span className="block text-[9px] opacity-80">OP</span>
                          {inspectedBinary[0]}
                        </div>
                        <div className="col-span-7 p-1.5 rounded-sm bg-console text-sky-300 font-bold tracking-widest">
                          <span className="block text-[9px] text-zinc-400 tracking-normal">15-BIT ADDRESS</span>
                          {inspectedBinary.slice(1)}
                        </div>
                        <div className="col-span-3 p-1.5 rounded-sm bg-bench-well border border-line text-ink font-bold">
                          <span className="block text-[9px] text-ink-muted">DEC</span>
                          @{parseInt(inspectedBinary.slice(1), 2)}
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-5 gap-1 font-mono text-xs text-center tabular-nums">
                        <div className="p-1.5 rounded-sm bg-console text-zinc-300 font-bold">
                          <span className="block text-[9px] text-zinc-500">HDR</span>
                          {inspectedBinary.slice(0, 3)}
                        </div>
                        <div className="p-1.5 rounded-sm bg-console text-amber-400 font-bold">
                          <span className="block text-[9px] text-zinc-400">a-bit</span>
                          {inspectedBinary[3]}
                        </div>
                        <div className="p-1.5 rounded-sm bg-console text-white font-bold">
                          <span className="block text-[9px] text-zinc-400">c1..c6</span>
                          {inspectedBinary.slice(4, 10)}
                        </div>
                        <div className="p-1.5 rounded-sm bg-signal-orange text-white font-bold">
                          <span className="block text-[9px] opacity-80">d1..d3</span>
                          {inspectedBinary.slice(10, 13)}
                        </div>
                        <div className="p-1.5 rounded-sm bg-signal-cobalt text-white font-bold">
                          <span className="block text-[9px] opacity-80">j1..j3</span>
                          {inspectedBinary.slice(13, 16)}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="font-mono text-xs text-ink-muted">No valid binary generated.</div>
                )}
              </div>

              <div className="flex-1 bg-console text-zinc-100 p-4 max-h-[500px] overflow-auto console-scroll font-mono text-xs tabular-nums">
                {result && result.binaryInstructions.length > 0 ? (
                  <table className="w-full border-collapse">
                    <tbody>
                      {result.binaryInstructions.map((bin, idx) => {
                        const isA = bin.startsWith('0');
                        const isSelected = idx === selectedRomIdx;
                        return (
                          <tr
                            key={idx}
                            onClick={() => setSelectedRomIdx(idx)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-signal-orange/20' : 'hover:bg-white/[0.04]'
                            }`}
                          >
                            <td className="w-12 select-none text-right pr-4 text-zinc-500 text-[11px] py-0.5">
                              {idx}
                            </td>
                            <td className={`tracking-widest py-0.5 ${isA ? 'text-sky-300' : 'text-zinc-100'}`}>
                              {bin}
                            </td>
                            <td className="pl-4 text-[10px] text-zinc-400 text-right pr-2">
                              {isA ? `@${parseInt(bin.slice(1), 2)}` : 'C-inst'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <div className="py-12 text-center text-zinc-400">
                    Fix assembly syntax errors to inspect 16-bit binary instructions.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Panel: Symbol Table */}
          {activeTab === 'symbols' && result && (
            <div className="flex-1 p-5 max-h-[560px] overflow-auto bench-scroll space-y-5">
              <div>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Pass 1 · ROM Labels ({Object.keys(result.labels).length})
                </h3>
                {Object.keys(result.labels).length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                    {Object.entries(result.labels).map(([lbl, info]) => (
                      <div
                        key={lbl}
                        className="px-3 py-2 rounded-sm bg-bench border border-line flex items-center justify-between"
                      >
                        <span className="font-bold text-signal-cobalt">({lbl})</span>
                        <span className="text-ink-secondary">
                          ROM[{info.address}] &middot; L{info.line}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-sm bg-bench border border-line font-mono text-xs text-ink-muted">
                    No label declarations in current source.
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Pass 2 · Allocated RAM Variables ({Object.keys(result.variables).length})
                </h3>
                {Object.keys(result.variables).length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                    {Object.entries(result.variables).map(([v, addr]) => (
                      <div
                        key={v}
                        className="px-3 py-2 rounded-sm bg-bench border border-line flex items-center justify-between"
                      >
                        <span className="font-bold text-signal-orange">@{v}</span>
                        <span className="text-ink-secondary">RAM[{addr}]</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-sm bg-bench border border-line font-mono text-xs text-ink-muted">
                    No user variables allocated above RAM[15].
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Panel: Python Script */}
          {activeTab === 'python' && (
            <div className="flex-1 bg-console text-zinc-200 p-4 max-h-[560px] overflow-auto console-scroll font-mono text-xs leading-relaxed">
              <table className="w-full border-collapse">
                <tbody>
                  {pythonLines.map((line, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.04]">
                      <td className="w-10 select-none text-right pr-4 text-zinc-500 text-[11px] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="whitespace-pre">{line}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
