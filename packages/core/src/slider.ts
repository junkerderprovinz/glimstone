/**
 * The words a slider's value keeps room for, so its track keeps one length
 * while the thumb moves. The two longest are measured by the browser, since a
 * count of letters only comes close to a width. A range of more steps than
 * anyone reads through keeps room for its two ends.
 */
export function sliderWidest(min: number, max: number, step: number, format: (value: number) => string): string[] {
  const steps = Math.floor((max - min) / step);
  // Rounded to the step's own decimals, so 0.1 steps do not read 0.30000000000000004.
  const decimals = (String(step).split(".")[1] ?? "").length;
  const at = (k: number) => Number((min + k * step).toFixed(decimals));
  const values = steps <= 1000 ? [max, ...Array.from({ length: steps + 1 }, (_, i) => at(steps - i))] : [max, min];
  const words = [...new Set(values.map(format))];
  return words.sort((a, b) => b.length - a.length).slice(0, 2);
}
