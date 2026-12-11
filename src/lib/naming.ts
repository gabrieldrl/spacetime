/** The smallest whole number from 1 that isn't `taken`, so a deleted name is the next one used. */
export function nextFree(taken: number[]) {
  let n = 1;
  while (taken.includes(n)) n++;
  return n;
}

const SUBSCRIPT = "₀₁₂₃₄₅₆₇₈₉";

export const subscript = (n: number) => [...String(n)].map((digit) => SUBSCRIPT[Number(digit)]).join("");

/** A, B, … Z, then Z₁, Z₂ and on. */
export const letter = (n: number) => (n <= 26 ? String.fromCharCode(64 + n) : `Z${subscript(n - 26)}`);
