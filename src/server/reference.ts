import { randomInt } from "node:crypto";

// No 0/O or 1/I/L, so a reference read out loud or copied by hand can't be misread.
export const REFERENCE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const GROUP_LENGTH = 4;
const REFERENCE_LENGTH = GROUP_LENGTH * 2;

type RandomIndex = (max: number) => number;

export function generateReference(
  randomIndex: RandomIndex = randomInt,
): string {
  let code = "";
  for (let i = 0; i < REFERENCE_LENGTH; i++) {
    code += REFERENCE_ALPHABET[randomIndex(REFERENCE_ALPHABET.length)];
  }
  return formatReference(code);
}

export function normalizeReference(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s-]/g, "");
  if (code.length !== REFERENCE_LENGTH) return null;
  for (const char of code) {
    if (!REFERENCE_ALPHABET.includes(char)) return null;
  }
  return formatReference(code);
}

function formatReference(code: string): string {
  return `${code.slice(0, GROUP_LENGTH)}-${code.slice(GROUP_LENGTH)}`;
}
