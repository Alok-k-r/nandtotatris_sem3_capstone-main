import { COMP_TABLE, DEST_TABLE, JUMP_TABLE } from '@/lib/assembler';

const COMP_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(COMP_TABLE).map(([mnemonic, bits]) => [bits, mnemonic])
);

const DEST_REVERSE: Record<string, string> = {
  '000': '',
  '001': 'M',
  '010': 'D',
  '011': 'MD',
  '100': 'A',
  '101': 'AM',
  '110': 'AD',
  '111': 'AMD',
};

const JUMP_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(JUMP_TABLE)
    .filter(([mnemonic]) => mnemonic !== 'null')
    .map(([mnemonic, bits]) => [bits, mnemonic])
);

// Keep imports used for consistency check in TS
void DEST_REVERSE;
void DEST_TABLE;

export interface DecodedInstruction {
  type: 'A' | 'C' | 'INVALID';
  mnemonic: string;
}

export function decodeHackInstruction(binary16: string): DecodedInstruction {
  const bits = binary16.trim();
  if (bits.length !== 16 || /[^01]/.test(bits)) {
    return { type: 'INVALID', mnemonic: '???' };
  }

  if (bits[0] === '0') {
    const value = parseInt(bits.slice(1), 2);
    if (value === 16384) return { type: 'A', mnemonic: '@SCREEN (16384)' };
    if (value === 24576) return { type: 'A', mnemonic: '@KBD (24576)' };
    return { type: 'A', mnemonic: `@${value}` };
  }

  const compBits = bits.slice(3, 10);
  const destBits = bits.slice(10, 13);
  const jumpBits = bits.slice(13, 16);

  const comp = COMP_REVERSE[compBits] ?? '?';
  const dest = DEST_REVERSE[destBits] ?? '';
  const jump = JUMP_REVERSE[jumpBits] ?? '';

  let mnemonic = '';
  if (dest) mnemonic += `${dest}=`;
  mnemonic += comp;
  if (jump) mnemonic += `;${jump}`;

  return { type: 'C', mnemonic };
}
