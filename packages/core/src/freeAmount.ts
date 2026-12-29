/** The id of the free amount's segment in the PayPal window's amounts selector. */
export const FREE_AMOUNT = "other";

/**
 * Lays the PayPal window's free amount over its segment in the selector beside
 * it and puts the focus in its field. While that segment is not on show, as
 * when the selector is a dropdown, the field keeps its own place below.
 */
export function watchFreeAmount(over: HTMLElement | null): () => void {
  if (!over) return () => {};
  const row = over.parentElement!;
  const segment = row.querySelector<HTMLElement>(`[data-sel-id="${FREE_AMOUNT}"]`);
  const place = () => {
    const s = segment?.getBoundingClientRect();
    if (!segment || !s?.width) {
      over.removeAttribute("data-placed");
      over.removeAttribute("style");
      return;
    }
    const r = row.getBoundingClientRect();
    over.setAttribute("data-placed", "");
    over.style.translate = `${s.left - r.left}px ${s.top - r.top}px`;
    over.style.width = `${s.width}px`;
    over.style.height = `${s.height}px`;
    over.style.setProperty("--accent-contrast", getComputedStyle(segment).getPropertyValue("--accent-contrast"));
  };
  place();

  const input = over.querySelector("input")!;
  input.focus();
  // A dropdown hands the focus back to its trigger once it has closed. A key or
  // a press after that is the reader's own move and keeps what it reaches.
  const taken = new AbortController();
  const { signal } = taken;
  row.addEventListener("focusin", (e) => {
    if (e.target !== input) input.focus();
  }, { signal });
  for (const type of ["keydown", "pointerdown"]) row.ownerDocument.addEventListener(type, () => taken.abort(), { capture: true, signal });

  const resize = new ResizeObserver(place);
  resize.observe(row);
  if (segment) resize.observe(segment);
  return () => {
    taken.abort();
    resize.disconnect();
  };
}
