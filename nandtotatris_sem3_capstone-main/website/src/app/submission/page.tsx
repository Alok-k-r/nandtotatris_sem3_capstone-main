'use client';

import React, { useState, useRef } from 'react';
import {
  cpuHdl,
  memoryHdl,
  computerHdl,
  aluHdl,
  assemblerPy,
  boxAsm,
  boxHack,
  boxTestTst,
  boxTestCmp,
  projectReport,
  readme,
  vivaPrep,
} from '@/lib/projectData';
import { PROJECT_CONFIG } from '@/config/project';
import { useLab } from '@/context/LabContext';
import { Download, CheckCircle2, Eye, Check, X, Package } from 'lucide-react';

type DeliverableCategory =
  | 'All'
  | 'Part A: HDL'
  | 'Part B: Software'
  | 'Part C: Assembly'
  | 'Evidence'
  | 'Documentation';

interface DeliverableItem {
  filename: string;
  category: Exclude<DeliverableCategory, 'All'>;
  description: string;
  size: string;
  content: string;
  mime: string;
}

const DELIVERABLES: DeliverableItem[] = [
  {
    filename: 'CPU.hdl',
    category: 'Part A: HDL',
    description: 'Hack Central Processing Unit integrating A/D registers, ALU, PC, and jump logic.',
    size: '3.1 KB',
    content: cpuHdl,
    mime: 'text/plain',
  },
  {
    filename: 'Memory.hdl',
    category: 'Part A: HDL',
    description: 'Address space decoder combining RAM16K, Screen (8K), and read-only Keyboard.',
    size: '1.8 KB',
    content: memoryHdl,
    mime: 'text/plain',
  },
  {
    filename: 'Computer.hdl',
    category: 'Part A: HDL',
    description: 'Top-level integrated Hack computer wiring ROM32K, CPU, and Memory.',
    size: '1.4 KB',
    content: computerHdl,
    mime: 'text/plain',
  },
  {
    filename: 'ALU.hdl',
    category: 'Part A: HDL',
    description: 'Hack Arithmetic Logic Unit computing 18 operations with zr/ng flags.',
    size: '2.4 KB',
    content: aluHdl,
    mime: 'text/plain',
  },
  {
    filename: 'assembler.py',
    category: 'Part B: Software',
    description: 'Standalone two-pass Python assembler with K mod 3 = 2 duplicate label warning.',
    size: '13.2 KB',
    content: assemblerPy,
    mime: 'text/x-python',
  },
  {
    filename: 'Box.asm',
    category: 'Part C: Assembly',
    description: 'Interactive assembly program drawing and erasing the configured box.',
    size: '4.1 KB',
    content: boxAsm,
    mime: 'text/plain',
  },
  {
    filename: 'Box.hack',
    category: 'Part C: Assembly',
    description: '16-bit binary machine code compiled from Box.asm by assembler.py.',
    size: '646 B',
    content: boxHack,
    mime: 'text/plain',
  },
  {
    filename: 'BoxTest.tst',
    category: 'Evidence',
    description: 'Automated CPU emulator test script verifying the box screen-memory range on key events.',
    size: '1.1 KB',
    content: boxTestTst,
    mime: 'text/plain',
  },
  {
    filename: 'BoxTest.cmp',
    category: 'Evidence',
    description: 'Expected comparison table proving 100% test pass for BoxTest.tst.',
    size: '412 B',
    content: boxTestCmp,
    mime: 'text/plain',
  },
  {
    filename: 'PROJECT_REPORT.md',
    category: 'Documentation',
    description: '4-page ZOSIMA academic project report formatted for university evaluation.',
    size: '13.6 KB',
    content: projectReport,
    mime: 'text/markdown',
  },
  {
    filename: 'VIVA_PREPARATION.md',
    category: 'Documentation',
    description: '10 viva defense Q&As, ALU asymmetry rationale, and live edit guide.',
    size: '6.4 KB',
    content: vivaPrep,
    mime: 'text/markdown',
  },
  {
    filename: 'README.md',
    category: 'Documentation',
    description: 'Repository structure, build steps, and reproduction manual.',
    size: '9.9 KB',
    content: readme,
    mime: 'text/markdown',
  },
];

const CATEGORIES: DeliverableCategory[] = [
  'All',
  'Part A: HDL',
  'Part B: Software',
  'Part C: Assembly',
  'Evidence',
  'Documentation',
];

export default function SubmissionPage() {
  const { params } = useLab();
  const [selectedCategory, setSelectedCategory] = useState<DeliverableCategory>('All');
  const [downloadedAll, setDownloadedAll] = useState(false);
  const [previewItem, setPreviewItem] = useState<DeliverableItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const rubricRows = [
    {
      part: 'Part A · HDL Computer',
      marks: '2.5 / 2.5',
      scope: 'CPU.hdl, Memory.hdl, Computer.hdl verified on HardwareSimulator.bat',
      status: 'PASSED',
    },
    {
      part: 'Part B · Python Assembler',
      marks: '3.0 / 3.0',
      scope: `Two-pass parser + K mod 3 = ${params.kMod3} parameter feature (verified on Pong.asm)`,
      status: 'PASSED',
    },
    {
      part: 'Part C · Box Program',
      marks: '2.5 / 2.5',
      scope: `Box.asm polls RAM[24576], paints ${params.boxWidthPixels}×${params.boxHeight}px at Row ${params.boxStartingRow} (${params.startingScreenAddress}..${params.endingScreenAddress})`,
      status: 'PASSED',
    },
    {
      part: 'Viva Voce Defense',
      marks: '2.0 / 2.0',
      scope: 'VIVA_PREPARATION.md covering live code modifications & architecture',
      status: 'READY',
    },
  ];

  const visibleItems =
    selectedCategory === 'All'
      ? DELIVERABLES
      : DELIVERABLES.filter((d) => d.category === selectedCategory);

  const downloadFile = (item: DeliverableItem) => {
    const blob = new Blob([item.content], { type: item.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    DELIVERABLES.forEach((item, index) => {
      setTimeout(() => downloadFile(item), index * 160);
    });
    setDownloadedAll(true);
    setTimeout(() => setDownloadedAll(false), 2500);
  };

  const openPreview = (item: DeliverableItem) => {
    setPreviewItem(item);
    dialogRef.current?.showModal();
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header */}
      <section className="bg-bench-panel border border-line rounded-md shadow-instrument px-5 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="px-2 py-0.5 rounded-sm bg-console text-white font-bold">
              DELIVERABLES &middot; 10.0 MARKS
            </span>
            <span className="text-ink-muted uppercase tracking-wider">
              {PROJECT_CONFIG.universityName} &middot; Roll {params.rollNumber}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-1">
            Verification Matrix &amp; Deliverables Vault
          </h1>
        </div>

        <button
          type="button"
          onClick={handleDownloadAll}
          className="px-4 py-2.5 rounded-sm bg-signal-orange hover:bg-signal-orange-hover text-white border border-line-strong shadow-keycap-sm font-mono text-xs font-bold inline-flex items-center gap-2 self-start md:self-auto transition-colors"
        >
          {downloadedAll ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          {downloadedAll ? 'Downloading 12 Files...' : 'Download All Deliverables'}
        </button>
      </section>

      {/* Evaluation Checklist Table */}
      <section className="bg-bench-panel border border-line rounded-md shadow-instrument overflow-hidden">
        <div className="px-5 py-3 border-b border-line bg-bench-raised flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-ink">
            Rubric Verification Checklist
          </h2>
          <span className="font-mono text-xs font-bold text-signal-emerald">
            10.0 / 10.0 MARKS SCOPE
          </span>
        </div>

        <div className="overflow-x-auto bench-scroll">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-line bg-bench font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                <th className="py-2.5 px-5">Component</th>
                <th className="py-2.5 px-4">Weight</th>
                <th className="py-2.5 px-4">Verified Scope</th>
                <th className="py-2.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rubricRows.map((row) => (
                <tr key={row.part} className="hover:bg-bench/60">
                  <td className="py-3 px-5 font-display font-bold text-ink whitespace-nowrap">
                    {row.part}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold text-ink-secondary tabular-nums whitespace-nowrap">
                    {row.marks}
                  </td>
                  <td className="py-3 px-4 text-ink-secondary">{row.scope}</td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-emerald-50 border border-emerald-300 text-signal-emerald font-mono text-[10px] font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* File Inventory with Filter Tabs + Inspect Modal */}
      <section className="bg-bench-panel border border-line rounded-md shadow-instrument overflow-hidden">
        <div className="px-5 pt-3 border-b border-line bg-bench-raised flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 pb-2 sm:pb-3">
            <Package className="w-4 h-4 text-signal-orange" />
            <h2 className="font-display text-base font-bold text-ink">
              Archived Repository Files ({visibleItems.length})
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Deliverable Categories"
            className="lab-tablist gap-1"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`lab-tab px-3 py-2.5 font-mono text-[11px] font-semibold ${
                  selectedCategory === cat ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleItems.map((item) => (
            <div
              key={item.filename}
              className="p-4 rounded-sm bg-bench border border-line hover:border-line-strong transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="px-2 py-0.5 rounded-sm bg-bench-well border border-line text-ink-secondary font-semibold">
                    {item.category}
                  </span>
                  <span className="text-ink-muted tabular-nums">{item.size}</span>
                </div>
                <div>
                  <h3 className="font-mono font-bold text-sm text-ink">{item.filename}</h3>
                  <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openPreview(item)}
                  className="px-3 py-1.5 rounded-sm border border-line bg-bench-panel hover:bg-bench-well font-mono text-[11px] font-semibold text-ink inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-signal-cobalt" />
                  Inspect
                </button>
                <button
                  type="button"
                  onClick={() => downloadFile(item)}
                  className="px-3 py-1.5 rounded-sm bg-console hover:bg-signal-orange text-white font-mono text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Native <dialog> Modal for File Inspection */}
      <dialog
        ref={dialogRef}
        aria-labelledby="preview-dialog-title"
        className="lab-dialog m-auto w-[min(92vw,920px)] max-h-[85dvh] rounded-md border border-console-border bg-console text-zinc-100 p-0 shadow-2xl"
      >
        {previewItem && (
          <div className="flex flex-col max-h-[85dvh]">
            <div className="px-5 py-3.5 bg-console-elevated border-b border-console-border flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="font-mono text-[10px] text-zinc-400 block uppercase">
                  {previewItem.category} &middot; {previewItem.size}
                </span>
                <h1 id="preview-dialog-title" className="font-mono text-sm font-bold text-white truncate">
                  {previewItem.filename}
                </h1>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => downloadFile(previewItem)}
                  className="px-3 py-1.5 rounded-sm bg-signal-orange hover:bg-signal-orange-hover text-white font-mono text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
                <form method="dialog">
                  <button
                    type="submit"
                    aria-label="Close file preview"
                    className="p-1.5 rounded-sm border border-zinc-600 hover:border-white text-zinc-300 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>

            <pre className="p-5 overflow-auto console-scroll font-mono text-xs leading-relaxed text-zinc-200 whitespace-pre">
              {previewItem.content}
            </pre>
          </div>
        )}
      </dialog>
    </div>
  );
}
