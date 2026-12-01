import { expect, test, type Locator, type Page } from "@playwright/test";

// Opening a page, finding a demo and measuring a contrast, for the spec files
// beside contracts.spec.ts.

export async function open(page: Page, path: string, look?: Record<string, unknown>) {
  if (look) await page.addInitScript((l) => localStorage.setItem("gs-docs-look", JSON.stringify(l)), look);
  await page.goto(`/#${path}?fw=${test.info().project.metadata.fw}`);
  await page.locator("main h1").first().waitFor();
  if (look?.motion) expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBe(look.motion);
  await page.evaluate(() => document.fonts.ready);
}

export const stage = (page: Page, demo: string) => page.locator(`[data-demo="${demo}"]`);

// A second look within one test: an init script from open() would put the first
// one back on the reload, so a test that changes the look opens without one. A
// page the test opens itself takes its look here too, since Firefox can skip an
// init script on such a page's first load.
export async function relook(page: Page, look: Record<string, unknown>) {
  await page.evaluate((l) => localStorage.setItem("gs-docs-look", JSON.stringify(l)), look);
  await page.reload();
  await page.locator("main h1").first().waitFor();
  if (look.motion) expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBe(look.motion);
  await page.evaluate(() => document.fonts.ready);
}

/** The contrast between an element's ink and the ground it is drawn on, with
 *  every translucent fill above the page laid over the next. With `fill` it is
 *  the element's own fill against the ground under it instead. */
export function contrast(el: Locator, fill = false) {
  return el.evaluate((target, fill) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const chain: Element[] = [];
    for (let e: Element | null = target; e; e = e.parentElement) chain.unshift(e);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 1, 1);
    for (const e of fill ? chain.slice(0, -1) : chain) {
      ctx.fillStyle = getComputedStyle(e).backgroundColor;
      ctx.fillRect(0, 0, 1, 1);
    }
    const ground = [...ctx.getImageData(0, 0, 1, 1).data];
    ctx.fillStyle = fill ? getComputedStyle(target).backgroundColor : getComputedStyle(target).color;
    ctx.fillRect(0, 0, 1, 1);
    const ink = [...ctx.getImageData(0, 0, 1, 1).data];
    const lum = ([r, g, b]: number[]) =>
      [r!, g!, b!].map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0);
    const [a, b] = [lum(ground), lum(ink)].sort((x, y) => y - x);
    return (a! + 0.05) / (b! + 0.05);
  }, fill);
}

/** The contrast between two opaque colours, such as a fill at rest and the
 *  same fill under the pointer. */
export function apart(page: Page, first: string, second: string) {
  return page.evaluate(([first, second]) => {
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const lum = (colour: string) => {
      ctx.fillStyle = colour;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return [r!, g!, b!].map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i]!, 0);
    };
    const [a, b] = [lum(first), lum(second)].sort((x, y) => y - x);
    return (a! + 0.05) / (b! + 0.05);
  }, [first, second] as const);
}

/** The ground of a quiet button standing on the page itself, where no surface
 *  around it changes its fill, with the given state. */
export function quietGround(page: Page, state: "disabled" | "aria-disabled") {
  return page.evaluate((state) => {
    const probe = document.querySelector("main")!.appendChild(document.createElement("button"));
    probe.className = "glim-btn glim-btn-subtle glim-btn--subtle";
    probe.setAttribute(state, "true");
    const ground = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return ground;
  }, state);
}
