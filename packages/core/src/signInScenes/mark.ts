// An app's logo as the sign-in screens use it: drawn around the middle of its
// body, whole or sheet by sheet.

/** The app's logo and colours for the sign-in screens. */
export interface SignInMark {
  /**
   * The logo as SVG markup with a `viewBox`. Parts that carry `data-sheet="1"`,
   * `"2"` and so on are the paper sheets above the bottom one, which is
   * everything without the attribute.
   */
  svg: string;
  /** The middle of the logo's round or shield-shaped body, in the viewBox's units. A sword that sticks out does not move it. Without it the viewBox's own middle counts. */
  middle?: readonly [x: number, y: number];
  /** Five colours of the app as `#rrggbb`, from the darkest to its brightest metal. */
  colours: readonly [string, string, string, string, string];
}

export interface FramedMark {
  /** How much larger the box around the middled logo is than the logo's own. */
  grow: number;
  /** The whole logo as an image address. */
  src: string;
  /** Each paper sheet as an image address, the bottom one first. */
  sheets: string[];
}

/** The pixels a logo is rasterised at. Firefox draws an SVG without a size at the wrong scale. */
export const MARK_SIZE = 760;

const address = (svg: Element) => `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;

export function frameMark(mark: SignInMark): FramedMark {
  const root = new DOMParser().parseFromString(mark.svg, "image/svg+xml").documentElement;
  const [x = 0, y = 0, w = 1, h = 1] = (root.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
  const [cx, cy] = mark.middle ?? [x + w / 2, y + h / 2];
  const halfW = Math.max(cx - x, x + w - cx);
  const halfH = Math.max(cy - y, y + h - cy);
  root.setAttribute("viewBox", `${cx - halfW} ${cy - halfH} ${halfW * 2} ${halfH * 2}`);
  root.setAttribute("width", `${MARK_SIZE}`);
  root.setAttribute("height", `${MARK_SIZE}`);

  const sheetOf = (el: Element) => Number(el.getAttribute("data-sheet"));
  const numbers = [...new Set([...root.querySelectorAll("[data-sheet]")].map(sheetOf))].filter((n) => n > 0).sort((a, b) => a - b);
  const sheet = (n: number) => {
    const copy = root.cloneNode(true) as Element;
    // An upper sheet keeps only its own parts, with the groups and the styles around them.
    for (const el of copy.querySelectorAll("*")) {
      const own = el.closest("[data-sheet]");
      const on = own ? sheetOf(own) : 0;
      const holds = !!el.querySelector(`[data-sheet="${n}"]`);
      if (on !== n && !holds && !el.closest("defs, style")) el.remove();
    }
    return address(copy);
  };
  return { grow: (Math.max(halfW, halfH) * 2) / Math.max(w, h), src: address(root), sheets: [0, ...numbers].map(sheet) };
}

export function loadPicture(src: string): Promise<HTMLImageElement> {
  const picture = new Image();
  return new Promise((done, failed) => {
    picture.onload = () => done(picture);
    picture.onerror = failed;
    picture.src = src;
  });
}
