'use client';

import React from 'react';

interface HackDatapathDiagramProps {
  selectedChipId: string;
  onSelectChip: (id: string) => void;
}

export default function HackDatapathDiagram({
  selectedChipId,
  onSelectChip,
}: HackDatapathDiagramProps) {
  const isCpu = selectedChipId === 'cpu';
  const isAlu = selectedChipId === 'alu';
  const isMem = selectedChipId === 'memory';
  const isComp = selectedChipId === 'computer';

  return (
    <div className="bg-console border border-console-border rounded-md p-4 sm:p-5 text-zinc-100">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-console-border">
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span className="w-2 h-2 rounded-full bg-signal-orange" />
          <span className="font-semibold text-white">INTERACTIVE HACK DATAPATH SCHEMATIC</span>
          <span className="text-zinc-400 hidden sm:inline">
            &mdash; Click a hardware block to inspect its HDL
          </span>
        </div>
        <span className="font-mono text-[10px] text-zinc-400">
          16-BIT VON NEUMANN ARCHITECTURE
        </span>
      </div>

      <div className="w-full overflow-x-auto console-scroll">
        <svg
          viewBox="0 0 920 270"
          className="w-full min-w-[680px] h-auto select-none"
          role="img"
          aria-label="Interactive Hack Computer Datapath Diagram"
        >
          {/* Outer Computer.hdl Boundary */}
          <rect
            x="12"
            y="12"
            width="896"
            height="246"
            rx="6"
            fill={isComp ? 'rgba(223, 74, 34, 0.08)' : 'rgba(255,255,255,0.015)'}
            stroke={isComp ? '#DF4A22' : '#2B2E37'}
            strokeWidth={isComp ? '2' : '1'}
            strokeDasharray={isComp ? undefined : '5 4'}
            className="cursor-pointer transition-colors"
            onClick={() => onSelectChip('computer')}
          />
          <g className="cursor-pointer" onClick={() => onSelectChip('computer')}>
            <rect x="24" y="20" width="142" height="22" rx="3" fill={isComp ? '#DF4A22' : '#1B1D23'} />
            <text x="34" y="35" fill="#FFFFFF" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              CHIP Computer.hdl
            </text>
          </g>

          {/* ROM32K Block */}
          <g>
            <rect
              x="36"
              y="78"
              width="148"
              height="112"
              rx="4"
              fill="#1B1D23"
              stroke="#3F4451"
              strokeWidth="1.5"
            />
            <text x="50" y="102" fill="#9CA3AF" fontSize="10" fontFamily="IBM Plex Mono, monospace">
              INSTRUCTION ROM
            </text>
            <text x="50" y="124" fill="#FFFFFF" fontSize="14" fontFamily="Space Grotesk, sans-serif" fontWeight="700">
              ROM32K
            </text>
            <text x="50" y="146" fill="#60A5FA" fontSize="10" fontFamily="IBM Plex Mono, monospace">
              32K × 16-bit
            </text>
            <text x="50" y="168" fill="#9CA3AF" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              Box.hack [0..37]
            </text>
          </g>

          {/* CPU.hdl Block */}
          <g className="cursor-pointer" onClick={() => onSelectChip('cpu')}>
            <rect
              x="252"
              y="52"
              width="328"
              height="170"
              rx="5"
              fill={isCpu ? '#1E2433' : '#181A20'}
              stroke={isCpu ? '#DF4A22' : '#4B505E'}
              strokeWidth={isCpu ? '2.2' : '1.5'}
            />
            <text
              x="268"
              y="74"
              fill={isCpu ? '#DF4A22' : '#FFFFFF'}
              fontSize="12"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              CPU.hdl
            </text>
            <text x="336" y="74" fill="#9CA3AF" fontSize="10" fontFamily="IBM Plex Mono, monospace">
              Decode · Registers · Jump
            </text>

            {/* A Register */}
            <rect x="268" y="92" width="84" height="44" rx="3" fill="#121317" stroke="#3B82F6" strokeWidth="1.2" />
            <text x="278" y="111" fill="#93C5FD" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              ARegister
            </text>
            <text x="278" y="126" fill="#9CA3AF" fontSize="9" fontFamily="IBM Plex Mono, monospace">
              16-bit Addr
            </text>

            {/* D Register */}
            <rect x="268" y="154" width="84" height="44" rx="3" fill="#121317" stroke="#6B7280" strokeWidth="1.2" />
            <text x="278" y="173" fill="#E5E7EB" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              DRegister
            </text>
            <text x="278" y="188" fill="#9CA3AF" fontSize="9" fontFamily="IBM Plex Mono, monospace">
              x-input
            </text>

            {/* ALU.hdl nested clickable */}
            <g
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onSelectChip('alu');
              }}
            >
              <rect
                x="382"
                y="110"
                width="106"
                height="72"
                rx="4"
                fill={isAlu ? '#2A1D19' : '#121317'}
                stroke={isAlu ? '#DF4A22' : '#F59E0B'}
                strokeWidth={isAlu ? '2.2' : '1.4'}
              />
              <text
                x="394"
                y="132"
                fill={isAlu ? '#DF4A22' : '#FBBF24'}
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                ALU.hdl
              </text>
              <text x="394" y="149" fill="#D1D5DB" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                zx nx zy ny f no
              </text>
              <text x="394" y="166" fill="#9CA3AF" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                flags: zr, ng
              </text>
            </g>

            {/* PC Block */}
            <rect x="504" y="116" width="62" height="58" rx="3" fill="#121317" stroke="#10B981" strokeWidth="1.2" />
            <text x="524" y="140" fill="#6EE7B7" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
              PC
            </text>
            <text x="512" y="158" fill="#9CA3AF" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              15-bit
            </text>
          </g>

          {/* Memory.hdl Block */}
          <g className="cursor-pointer" onClick={() => onSelectChip('memory')}>
            <rect
              x="664"
              y="52"
              width="224"
              height="170"
              rx="5"
              fill={isMem ? '#182420' : '#181A20'}
              stroke={isMem ? '#15803D' : '#4B505E'}
              strokeWidth={isMem ? '2.2' : '1.5'}
            />
            <text
              x="680"
              y="74"
              fill={isMem ? '#4ADE80' : '#FFFFFF'}
              fontSize="12"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="700"
            >
              Memory.hdl
            </text>
            <text x="772" y="74" fill="#9CA3AF" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              addr[13..14]
            </text>

            {/* RAM16K */}
            <rect x="680" y="88" width="192" height="36" rx="3" fill="#121317" stroke="#3F4451" />
            <text x="690" y="105" fill="#E5E7EB" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              RAM16K
            </text>
            <text x="760" y="105" fill="#9CA3AF" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              0 .. 16383
            </text>

            {/* Screen */}
            <rect x="680" y="132" width="192" height="36" rx="3" fill="#121317" stroke="#DF4A22" />
            <text x="690" y="149" fill="#FB923C" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              SCREEN 8K
            </text>
            <text x="760" y="149" fill="#D1D5DB" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              16384 .. 24575
            </text>

            {/* Keyboard */}
            <rect x="680" y="176" width="192" height="34" rx="3" fill="#121317" stroke="#3B82F6" />
            <text x="690" y="196" fill="#93C5FD" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              KBD (RO)
            </text>
            <text x="760" y="196" fill="#D1D5DB" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
              24576 (0x6000)
            </text>
          </g>

          {/* Bus Arrows */}
          {/* ROM -> CPU instruction */}
          <path d="M 184 126 L 250 126" stroke="#60A5FA" strokeWidth="2" />
          <polygon points="250,126 242,122 242,130" fill="#60A5FA" />
          <text x="188" y="118" fill="#93C5FD" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            inst[16]
          </text>

          {/* CPU pc -> ROM address */}
          <path d="M 535 174 L 535 236 L 110 236 L 110 192" fill="none" stroke="#10B981" strokeWidth="1.6" />
          <polygon points="110,192 106,200 114,200" fill="#10B981" />
          <text x="290" y="249" fill="#6EE7B7" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            pc[15] &rarr; ROM32K address
          </text>

          {/* CPU -> Memory: outM, writeM, addressM */}
          <path d="M 580 106 L 662 106" stroke="#DF4A22" strokeWidth="2" />
          <polygon points="662,106 654,102 654,110" fill="#DF4A22" />
          <text x="588" y="99" fill="#FB923C" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            outM[16]
          </text>

          <path d="M 580 134 L 662 134" stroke="#F59E0B" strokeWidth="1.6" />
          <polygon points="662,134 654,130 654,138" fill="#F59E0B" />
          <text x="588" y="128" fill="#FCD34D" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            addressM
          </text>

          <path d="M 580 160 L 662 160" stroke="#9CA3AF" strokeWidth="1.4" strokeDasharray="3 3" />
          <polygon points="662,160 654,156 654,164" fill="#9CA3AF" />
          <text x="590" y="154" fill="#D1D5DB" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            writeM
          </text>

          {/* Memory -> CPU: inM feedback */}
          <path d="M 664 196 L 582 196" stroke="#A78BFA" strokeWidth="1.8" />
          <polygon points="582,196 590,192 590,200" fill="#A78BFA" />
          <text x="594" y="210" fill="#C4B5FD" fontSize="9" fontFamily="IBM Plex Mono, monospace">
            inM[16]
          </text>
        </svg>
      </div>
    </div>
  );
}
