export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Random nonzero int in [min,max] (skips 0).
export function randNonZero(min: number, max: number): number {
  let n = 0;
  while (n === 0) n = randInt(min, max);
  return n;
}

export function pick<T>(arr: T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

// Formats a coefficient*variable term with a leading sign, e.g. " + 3x", " - x", " + 5".
export function term(coeff: number, variable = ""): string {
  if (coeff === 0) return "";
  const sign = coeff < 0 ? " - " : " + ";
  const abs = Math.abs(coeff);
  const magnitude = variable && abs === 1 ? "" : String(abs);
  return `${sign}${magnitude}${variable}`;
}

// Joins terms and strips a leading " + "/" - " into a bare sign at the start.
export function joinTerms(parts: string[]): string {
  const joined = parts.filter(Boolean).join("");
  const trimmed = joined.replace(/^ \+ /, "").replace(/^ - /, "-");
  return trimmed || "0";
}

// Formats a polynomial from coefficients ordered [c0, c1, c2, ...] (c_i is the
// coefficient of x^i), highest power first, e.g. [1,-2,3] -> "3x^2 - 2x + 1".
export function formatPolynomial(coeffs: number[]): string {
  const parts: string[] = [];
  for (let power = coeffs.length - 1; power >= 0; power--) {
    const c = coeffs[power];
    if (c === 0) continue;
    const variable = power === 0 ? "" : power === 1 ? "x" : `x^${power}`;
    parts.push(term(c, variable));
  }
  return joinTerms(parts);
}

export function formatFraction(numerator: number, denominator: number): string {
  if (denominator === 1) return String(numerator);
  if (numerator === 0) return "0";
  return `${numerator}/${denominator}`;
}
