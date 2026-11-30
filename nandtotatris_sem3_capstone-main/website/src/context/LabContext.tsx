'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import { calculateK, generateBoxAsm, KParameters } from '@/lib/kCalculator';
import { PROJECT_CONFIG } from '@/config/project';
import { boxAsm, boxHack } from '@/lib/projectData';
import { assembleHack } from '@/lib/assembler';

export interface LoadedEmulatorProgram {
  id: string;
  label: string;
  asmSource: string;
  hackLines: string[];
  isCustomFromAssembler?: boolean;
}

interface LabContextValue {
  rollNumber: string;
  setRollNumber: (roll: string) => void;
  resetRollNumber: () => void;
  params: KParameters;
  defaultRollNumber: string;
  emulatorProgram: LoadedEmulatorProgram;
  loadProgramIntoEmulator: (program: LoadedEmulatorProgram) => void;
  resetEmulatorProgramToBox: () => void;
  applyKToBoxProgram: (roll: string) => void;
}

const DEFAULT_ROLL = PROJECT_CONFIG.rollNumber || '2501730028';

function buildDefaultProgram(): LoadedEmulatorProgram {
  const defaultParams = calculateK(DEFAULT_ROLL);
  if (defaultParams.K === 41) {
    return {
      id: 'box-default',
      label: 'Box.hack (K=41)',
      asmSource: boxAsm,
      hackLines: boxHack.trim().split('\n'),
      isCustomFromAssembler: false,
    };
  }
  const generatedAsm = generateBoxAsm(defaultParams);
  const compiled = assembleHack(generatedAsm);
  return {
    id: `box-default-k-${defaultParams.K}`,
    label: `Box.hack (K=${defaultParams.K})`,
    asmSource: generatedAsm,
    hackLines:
      compiled.success && compiled.binaryInstructions.length > 0
        ? compiled.binaryInstructions
        : boxHack.trim().split('\n'),
    isCustomFromAssembler: false,
  };
}

const DEFAULT_PROGRAM: LoadedEmulatorProgram = buildDefaultProgram();

const LabContext = createContext<LabContextValue | null>(null);

export function LabProvider({ children }: { children: React.ReactNode }) {
  const [rollNumber, setRollNumberState] = useState<string>(DEFAULT_ROLL);
  const [emulatorProgram, setEmulatorProgram] = useState<LoadedEmulatorProgram>(DEFAULT_PROGRAM);

  const params = useMemo(() => calculateK(rollNumber || DEFAULT_ROLL), [rollNumber]);

  const setRollNumber = (roll: string) => {
    setRollNumberState(roll);
  };

  const resetRollNumber = () => {
    setRollNumberState(DEFAULT_ROLL);
    setEmulatorProgram(DEFAULT_PROGRAM);
  };

  const loadProgramIntoEmulator = (program: LoadedEmulatorProgram) => {
    setEmulatorProgram(program);
  };

  const resetEmulatorProgramToBox = () => {
    setEmulatorProgram(DEFAULT_PROGRAM);
  };

  const applyKToBoxProgram = (roll: string) => {
    const nextParams = calculateK(roll || DEFAULT_ROLL);
    setRollNumberState(roll);
    if (nextParams.K === 41) {
      setEmulatorProgram(DEFAULT_PROGRAM);
      return;
    }
    const generatedAsm = generateBoxAsm(nextParams);
    const compiled = assembleHack(generatedAsm);
    if (compiled.success && compiled.binaryInstructions.length > 0) {
      setEmulatorProgram({
        id: `box-k-${nextParams.K}`,
        label: `Box.hack (K=${nextParams.K})`,
        asmSource: generatedAsm,
        hackLines: compiled.binaryInstructions,
        isCustomFromAssembler: true,
      });
    }
  };

  const value: LabContextValue = {
    rollNumber,
    setRollNumber,
    resetRollNumber,
    params,
    defaultRollNumber: DEFAULT_ROLL,
    emulatorProgram,
    loadProgramIntoEmulator,
    resetEmulatorProgramToBox,
    applyKToBoxProgram,
  };

  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}

export function useLab() {
  const ctx = useContext(LabContext);
  if (!ctx) {
    throw new Error('useLab must be used inside LabProvider');
  }
  return ctx;
}
