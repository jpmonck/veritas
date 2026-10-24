/**
 * Precision/recall reporting with Wilson score intervals.
 *
 * A point estimate over ~20 claims is not evidence: 19/20 and 19/20 can hide
 * very different floors. The design doc (§4.4) asks for intervals, so every
 * headline number here is `estimate [low, high]` at 95% confidence. When a
 * denominator is zero the estimate is `null`, never 1.0 — a vacuous run must
 * fail, not look perfect.
 */

export interface Interval {
  estimate: number | null
  low: number | null
  high: number | null
  numerator: number
  denominator: number
}

export interface ConfusionMatrix {
  /** Verifier contradicted AND the hand label contradicts. */
  truePositive: number
  /** Verifier contradicted, hand label supports. */
  falsePositive: number
  /** Verifier did not contradict, hand label contradicts. */
  falseNegative: number
  /** Verifier did not contradict, hand label supports. */
  trueNegative: number
}

const Z_95 = 1.959963984540054

export function wilson(successes: number, n: number, z = Z_95): Interval {
  if (n <= 0) return { estimate: null, low: null, high: null, numerator: successes, denominator: n }
  const p = successes / n
  const z2 = z * z
  const denominator = 1 + z2 / n
  const centre = (p + z2 / (2 * n)) / denominator
  const margin = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / denominator
  return {
    estimate: p,
    low: Math.max(0, centre - margin),
    high: Math.min(1, centre + margin),
    numerator: successes,
    denominator: n,
  }
}

export function precision(matrix: ConfusionMatrix): Interval {
  return wilson(matrix.truePositive, matrix.truePositive + matrix.falsePositive)
}

export function recall(matrix: ConfusionMatrix): Interval {
  return wilson(matrix.truePositive, matrix.truePositive + matrix.falseNegative)
}

export function emptyMatrix(): ConfusionMatrix {
  return { truePositive: 0, falsePositive: 0, falseNegative: 0, trueNegative: 0 }
}

export function addToMatrix(
  matrix: ConfusionMatrix,
  verifierContradicted: boolean,
  handContradicted: boolean,
): void {
  if (verifierContradicted && handContradicted) matrix.truePositive += 1
  else if (verifierContradicted && !handContradicted) matrix.falsePositive += 1
  else if (!verifierContradicted && handContradicted) matrix.falseNegative += 1
  else matrix.trueNegative += 1
}

export function formatInterval(interval: Interval, digits = 3): string {
  if (interval.estimate === null) return `n/a (0/${interval.denominator})`
  return `${interval.estimate.toFixed(digits)} [${interval.low!.toFixed(digits)}, ${interval.high!.toFixed(digits)}]`
}
