const STEPS = [1, 2, 4, 5, 8, 10] as const;

/** The top of a chart axis: the next round number at or above `value`, never 0. */
export function niceCeiling(value: number): number {
  if (value <= 0) {
    return 1;
  }
  const power = 10 ** Math.floor(Math.log10(value));
  return STEPS.find((step) => step * power >= value)! * power;
}
