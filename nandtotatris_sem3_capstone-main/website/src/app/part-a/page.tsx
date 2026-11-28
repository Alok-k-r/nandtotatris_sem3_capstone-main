'use client';

import React, { useState } from 'react';
import { cpuHdl, memoryHdl, computerHdl, aluHdl } from '@/lib/projectData';
import HackDatapathDiagram from '@/components/workbench/HackDatapathDiagram';
import { Copy, Check, Download, FileCode, Terminal, CheckCircle2 } from 'lucide-react';

interface ChipSpec {
  id: string;
  name: string;
  title: string;
  category: string;
  testScript: string;
  cmpFile: string;
  code: string;
  description: string;
  inputs: { pin: string; desc: string }[];
  outputs: { pin: string; desc: string }[];
  keyHighlights: string[];
}

const CHIPS: ChipSpec[] = [
  {
    id: 'cpu',
    name: 'CPU.hdl',
    title: 'Hack Central Processing Unit',
    category: 'Core CPU',
    testScript: 'HDL/CPU.tst',
    cmpFile: 'HDL/CPU.cmp',
    code: cpuHdl,
    description:
      '16-bit Von Neumann CPU integrating A and D registers, ALU, Program Counter, instruction decode, and 7 conditional jump branches.',
    inputs: [
      { pin: 'inM[16]', desc: '16-bit data read from RAM[addressM]' },
      { pin: 'instruction[16]', desc: '16-bit instruction fetched from ROM32K[pc]' },
      { pin: 'reset', desc: '1 restarts program from ROM[0]; 0 continues execution' },
    ],
    outputs: [
      { pin: 'outM[16]', desc: '16-bit ALU output value to memory' },
      { pin: 'writeM', desc: 'Memory write enable (C-instruction with d3=1)' },
      { pin: 'addressM[15]', desc: '15-bit target memory address' },
      { pin: 'pc[15]', desc: '15-bit address of next instruction' },
    ],
    keyHighlights: [
      'Bit 15 selects A-instruction (0) vs C-instruction (1).',
      'A-Register Mux selects instruction literal or ALU out when d1=1.',
      'ALU Y-Mux switches between A-register (a=0) and inM (a=1) via bit 12.',
      'Jump gate evaluates (j1 & ng) | (j2 & zr) | (j3 & !zr & !ng) only on C-instructions.',
    ],
  },
  {
    id: 'memory',
    name: 'Memory.hdl',
    title: 'Memory Subsystem & Address Decoder',
    category: 'Memory Map',
    testScript: 'HDL/MemoryRAM.tst',
    cmpFile: 'HDL/MemoryRAM.cmp',
    code: memoryHdl,
    description:
      'Combines RAM16K (0..16383), Screen 8K (16384..24575), and Keyboard register (24576) using DMux write gating and Mux4Way16 read routing.',
    inputs: [
      { pin: 'in[16]', desc: '16-bit data written to addressed chip' },
      { pin: 'load', desc: 'Write enable from CPU writeM' },
      { pin: 'address[15]', desc: '15-bit address (0..24576)' },
    ],
    outputs: [{ pin: 'out[16]', desc: 'Data read from RAM, Screen, or Keyboard' }],
    keyHighlights: [
      'address[14] == 0 selects RAM16K (0..16383).',
      'address[14..13] == 10 selects Screen memory map (16384..24575).',
      'address[14..13] == 11 selects read-only Keyboard (24576).',
      'DMux gates load so writes to Keyboard address 24576 are safely ignored.',
    ],
  },
  {
    id: 'computer',
    name: 'Computer.hdl',
    title: 'Top-Level System Integration',
    category: 'Top-Level',
    testScript: 'HDL/ComputerAdd.tst',
    cmpFile: 'HDL/ComputerAdd.cmp',
    code: computerHdl,
    description:
      'Top-level Hack platform wiring ROM32K, CPU, and Memory into a single synchronous fetch-decode-execute cycle.',
    inputs: [{ pin: 'reset', desc: 'External reset signal routed directly to CPU' }],
    outputs: [],
    keyHighlights: [
      'ROM32K addressed by CPU pc[0..14] outputs 16-bit instruction.',
      'CPU outM, writeM, addressM feed directly into Memory.',
      'Memory out feeds back into CPU inM for read-modify-write ops.',
      'Verified against ComputerAdd, ComputerMax, and ComputerRect test scripts.',
    ],
  },
  {
    id: 'alu',
    name: 'ALU.hdl',
    title: 'Arithmetic Logic Unit',
    category: 'Combinational',
    testScript: 'official_nand2tetris/projects/02/ALU.tst',
    cmpFile: 'official_nand2tetris/projects/02/ALU.cmp',
    code: aluHdl,
    description:
      'Computes 18 arithmetic and bitwise logic functions on x[16] and y[16] using control bits zx, nx, zy, ny, f, no with zr and ng status flags.',
    inputs: [
      { pin: 'x[16], y[16]', desc: '16-bit operands (x = D-reg, y = A-reg or inM)' },
      { pin: 'zx..no', desc: '6 control bits from instruction[11..6]' },
    ],
    outputs: [
      { pin: 'out[16]', desc: '16-bit two’s complement result' },
      { pin: 'zr, ng', desc: 'Zero (out==0) and Negative (out<0) flags' },
    ],
    keyHighlights: [
      'Asymmetric input design: x is always D; y is A or M (never M+D).',
      'Pure combinational logic settling within a single clock cycle.',
      'Flags zr and ng drive conditional jump decisions in CPU.hdl.',
    ],
  },
];

export default function PartAPage() {
  const [selectedChipId, setSelectedChipId] = useState('cpu');
  const [copied, setCopied] = useState(false);

  const activeChip = CHIPS.find((c) => c.id === selectedChipId) || CHIPS[0];
  const codeLines = activeChip.code.split('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(activeChip.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([activeChip.code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeChip.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header & Chip Switcher */}
      <section className="bg-bench-panel border border-line rounded-md shadow-instrument overflow-hidden">
        <div className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line bg-bench-raised">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px]">
              <span className="px-2 py-0.5 rounded-sm bg-signal-cobalt text-white font-bold">
                PART A &middot; 2.5 MARKS
              </span>
              <span className="text-ink-muted uppercase tracking-wider">
                Hardware Description Language
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">
              Hack Computer HDL Architecture
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-sm border border-line bg-bench hover:bg-bench-well font-mono text-xs font-medium text-ink inline-flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-signal-emerald" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy HDL'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="px-3 py-1.5 rounded-sm bg-console hover:bg-signal-orange text-white font-mono text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              {activeChip.name}
            </button>
          </div>
        </div>

        {/* Single-Row Accessible Tablist */}
        <div
          role="tablist"
          aria-label="HDL Chip Modules"
          className="lab-tablist px-5 bg-bench-well/40 border-b border-line gap-1"
        >
          {CHIPS.map((chip) => {
            const selected = chip.id === selectedChipId;
            return (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setSelectedChipId(chip.id)}
                className={`lab-tab px-4 py-3 font-mono text-xs font-semibold inline-flex items-center gap-2 transition-colors ${
                  selected ? 'text-ink bg-bench-panel' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-signal-cobalt" />
                <span>{chip.name}</span>
                <span className="text-[10px] text-ink-muted hidden sm:inline">
                  ({chip.category})
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Datapath Explorer */}
        <div className="p-4 sm:p-5">
          <HackDatapathDiagram
            selectedChipId={selectedChipId}
            onSelectChip={setSelectedChipId}
          />
        </div>
      </section>

      {/* Split-Pane Source + Datasheet */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 Cols: Matte Console HDL Viewer */}
        <div className="lg:col-span-7 min-w-0 bg-console border border-console-border rounded-md shadow-instrument overflow-hidden">
          <div className="px-4 py-2.5 bg-console-elevated border-b border-console-border flex items-center justify-between text-xs font-mono">
            <span className="text-white font-semibold flex items-center gap-2">
              <FileCode className="w-3.5 h-3.5 text-signal-orange" />
              {activeChip.name}
            </span>
            <span className="text-zinc-400 tabular-nums">{codeLines.length} lines</span>
          </div>

          <div className="p-4 max-h-[580px] overflow-auto console-scroll font-mono text-xs leading-relaxed text-zinc-200 select-text">
            <table className="w-full border-collapse">
              <tbody>
                {codeLines.map((line, idx) => {
                  const isComment = line.trim().startsWith('//') || line.trim().startsWith('*') || line.trim().startsWith('/*');
                  return (
                    <tr key={idx} className="hover:bg-white/[0.04]">
                      <td className="w-10 select-none text-right pr-4 text-zinc-500 text-[11px] tabular-nums">
                        {idx + 1}
                      </td>
                      <td className={`whitespace-pre ${isComment ? 'text-zinc-400' : 'text-zinc-100'}`}>
                        {line}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 5 Cols: Datasheet Pinout & Verification */}
        <div className="lg:col-span-5 min-w-0 space-y-4">
          <div className="bg-bench-panel border border-line rounded-md p-5 shadow-instrument space-y-4">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-line">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  {activeChip.title}
                </h2>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                  {activeChip.description}
                </p>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-emerald-50 border border-emerald-300 text-signal-emerald font-mono text-[10px] font-bold">
                <CheckCircle2 className="w-3 h-3" />
                VERIFIED
              </span>
            </div>

            {/* Pinout Spec Grid */}
            <div className="space-y-3">
              <div>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                  Input Pins
                </h3>
                <div className="divide-y divide-line border border-line rounded-sm bg-bench">
                  {activeChip.inputs.map((pin, idx) => (
                    <div key={idx} className="px-3 py-2 text-xs flex flex-col sm:flex-row sm:justify-between gap-1">
                      <code className="font-mono font-bold text-signal-cobalt shrink-0">{pin.pin}</code>
                      <span className="text-ink-secondary sm:text-right">{pin.desc}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted mb-1.5">
                  Output Pins
                </h3>
                {activeChip.outputs.length > 0 ? (
                  <div className="divide-y divide-line border border-line rounded-sm bg-bench">
                    {activeChip.outputs.map((pin, idx) => (
                      <div key={idx} className="px-3 py-2 text-xs flex flex-col sm:flex-row sm:justify-between gap-1">
                        <code className="font-mono font-bold text-signal-orange shrink-0">{pin.pin}</code>
                        <span className="text-ink-secondary sm:text-right">{pin.desc}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-sm bg-bench border border-line text-xs text-ink-muted font-mono">
                    Top-level chip: internal buses interconnect ROM32K, CPU, and Memory.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Architectural Highlights */}
          <div className="bg-bench-panel border border-line rounded-md p-5 shadow-instrument space-y-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
              Key Logic Highlights
            </h3>
            <ul className="space-y-2 text-xs text-ink-secondary">
              {activeChip.keyHighlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-bench-well border border-line text-ink shrink-0 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Java Hardware Simulator Command */}
          <div className="bg-console border border-console-border rounded-md p-4 text-zinc-100 space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-white">
              <Terminal className="w-3.5 h-3.5 text-signal-orange" />
              Official Java Simulator Verification
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Verified offline using the official Nand2Tetris <code>HardwareSimulator.bat</code> against <code>{activeChip.cmpFile}</code>.
            </p>
            <div className="p-2.5 rounded-sm bg-console-elevated border border-console-border font-mono text-[11px]">
              <div className="text-sky-400">$ HardwareSimulator.bat {activeChip.testScript}</div>
              <div className="text-emerald-400 mt-0.5">&gt; End of script - Comparison ended successfully</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
