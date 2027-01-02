import { expect, test, type Locator, type Page } from "@playwright/test";
import GLYPHS from "../../packages/core/glyphs.json" with { type: "json" };
import jsQR from "jsqr";
import { MARKS } from "../../packages/core/src/marks.ts";
import { statusSummaryView } from "../../packages/core/src/statusSummary.ts";
import { COMPONENT_LANGUAGES, componentText } from "../../packages/core/src/componentTexts.ts";
import { MBIT_RATE } from "../../packages/core/src/speedUnit.ts";
import { VPN_MARKS } from "../../packages/core/src/vpnMarks.ts";
import { ACCENTS } from "../../packages/core/src/appearance.ts";
import { contrast, relook } from "./page";
import { bandDays } from "../src/runsData";

// Each test is named after its contract row, "[id] ...", which is how the site
// finds its result.

const SITE = "/";

// Each Playwright project runs every row against one framework's demos alone.
async function open(page: Page, path: string, look?: Record<string, unknown>) {
  if (look) await page.addInitScript((l) => localStorage.setItem("gs-docs-look", JSON.stringify(l)), look);
  await page.goto(`${SITE}#${path}?fw=${test.info().project.metadata.fw}`);
  await page.locator("main h1").first().waitFor();
  const motion = look?.motion;
  if (motion) expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBe(motion);
  // A width measured before the font arrives is the fallback's.
  await page.evaluate(() => document.fonts.ready);
}

const stage = (page: Page, demo: string) => page.locator(`[data-demo="${demo}"]`);

// Whether a menu row or an option stands lit: filled with the accent, its words
// and its marks in the accent's ink. Compared through a probe inside the row,
// so a row under a hue compares with that hue's accent.
function lit(row: Locator) {
  return row.evaluate((el) => {
    const probe = document.createElement("span");
    probe.style.cssText = "position: absolute; background-color: var(--accent-raised); color: var(--accent-contrast)";
    el.append(probe);
    const want = getComputedStyle(probe);
    const [fill, ink] = [want.backgroundColor, want.color];
    probe.remove();
    const marks = [...el.querySelectorAll(".glim-menu-glyph, .glim-select-glyph, .glim-select-check, .glim-menu-tick, .glim-menu-count, .glim-menu-caret")];
    return {
      fill: getComputedStyle(el).backgroundColor === fill,
      ink: getComputedStyle(el).color === ink,
      marks: marks.every((m) => getComputedStyle(m).color === ink),
    };
  });
}
// The widths of a row's buttons, line by line, each as a share of the row less its gaps.
function shares(row: Locator) {
  return row.evaluate((el) => {
    const { columnGap, paddingLeft, paddingRight } = getComputedStyle(el);
    const room = el.getBoundingClientRect().width - parseFloat(paddingLeft) - parseFloat(paddingRight);
    const lines = new Map<number, number[]>();
    for (const b of el.querySelectorAll(".glim-btn")) {
      const { top, width } = b.getBoundingClientRect();
      lines.set(Math.round(top), [...(lines.get(Math.round(top)) ?? []), width]);
    }
    return [...lines.values()].map((line) => line.map((w) => Math.round((w / (room - (parseFloat(columnGap) || 0) * (line.length - 1))) * 100)));
  });
}

// Gives a row's buttons other words, as a translation does.
function reword(row: Locator, words: string[]) {
  return row.evaluate((el, words) => {
    el.querySelectorAll(".glim-btn-label").forEach((l, i) => ((l.firstChild as Text).data = words[i]!));
  }, words);
}

const LIT = { fill: true, ink: true, marks: true };

// A scroll puts a bubble away, and the scroll event of scrollIntoView arrives a
// frame later, so whatever opens a bubble waits for it.
async function centre(el: Locator) {
  await el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await el.page().evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

// Chromium runs the script before <html> exists and Firefox after, so it sets
// the direction at once where it can and waits for <html> otherwise.
function rightToLeft(page: Page) {
  return page.addInitScript(() => {
    const rtl = () => {
      if (!document.documentElement) return false;
      document.documentElement.dir = "rtl";
      return true;
    };
    if (!rtl()) new MutationObserver((_, watch) => rtl() && watch.disconnect()).observe(document, { childList: true });
  });
}

// For a demo built without a framework, which the React runs cover for all four.
function noFramework() {
  test.beforeEach(({}, info) => test.skip(info.project.metadata.fw !== "react", "Built without a framework"));
}

/** A service's colour fills the head of its window from edge to edge. */
async function expectLogoBand(dialog: Locator) {
  const box = (sel: string) => dialog.locator(sel).evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return [x, y, width, height].map(Math.round);
  });
  expect(await box(".glim-window-logo")).toEqual(await box(".glim-window-picture"));
  await expect(dialog.locator(".glim-window-logo")).toHaveCSS("border-radius", "0px");
}

const hexToRgb = (hex: string) => {
  const [r, g, b] = hex.slice(1).match(/../g)!.map((h) => parseInt(h, 16));
  return `rgb(${r}, ${g}, ${b})`;
};

// An open list grows out of its trigger, so it is measured once it stands still.
const settled = (el: Locator) =>
  el.evaluate(async (e) => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    while (e.hasAttribute("data-aligning")) await frame();
    await frame();
    await Promise.all(e.getAnimations().map((a) => a.finished));
  });

// Every preset accent in both themes where a glyph lit under the pointer
// stands under 3:1 on the ground lit with it. The accent goes onto the root
// alone, since the hover and the glyph are both worked out from it there.
async function litGlyphMisses(target: Locator, glyph: Locator) {
  const misses: string[] = [];
  await centre(target);
  for (const theme of ["light", "dark"]) {
    for (const { name, hex } of ACCENTS) {
      await target.page().evaluate(([theme, hex]) => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.setProperty("--accent", hex);
      }, [theme, hex]);
      await target.hover();
      await target.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished)));
      const ratio = await contrast(glyph);
      if (ratio < 3) misses.push(`${name} on ${theme}: ${ratio.toFixed(2)}:1`);
    }
  }
  return misses;
}

// Zag moves focus into an open list on the next frame; nobody types faster than that.
const listHasFocus = (page: Page) => page.evaluate(() => !!document.activeElement?.closest('[role="listbox"], [role="menu"]'));

const focusedText = (page: Page) => page.evaluate(() => document.activeElement?.textContent?.trim());

test.describe("Badge", () => {
  const corner = (page: Page, text: string) =>
    stage(page, "BadgeSizes")
      .locator(".glim-badge", { hasText: text })
      .first()
      .evaluate((b) => ({ r: parseFloat(getComputedStyle(b).borderTopLeftRadius), w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height }));

  const shaped = async (page: Page, shape: string) => {
    await page.evaluate((s) => localStorage.setItem("gs-docs-look", JSON.stringify({ shape: s })), shape);
    await page.reload();
    await page.locator("main h1").first().waitFor();
  };

  test("[badge-form] each form keeps its corners under every shape setting", async ({ page }) => {
    await open(page, "/components/badge");
    for (const shape of ["soft", "square", "round"]) {
      await shaped(page, shape);
      const rounded = await corner(page, "rounded");
      expect(rounded.r).toBeCloseTo(5, 0);
      expect((await corner(page, "square")).r).toBe(0);
      const pill = await corner(page, "pill");
      expect(pill.r).toBeCloseTo(pill.h / 2, 0);
      const circle = await stage(page, "BadgeSizes").getByLabel("Done").evaluate((b) => {
        const r = b.getBoundingClientRect();
        return { w: r.width, h: r.height, round: getComputedStyle(b).borderTopLeftRadius };
      });
      expect(circle.w).toBeCloseTo(circle.h, 0);
      expect(circle.round).toBe("50%");
    }
  });

  test("[badge-shape-engine] without a form the corners follow the shape setting", async ({ page }) => {
    await open(page, "/components/badge");
    await shaped(page, "square");
    expect((await corner(page, "shape setting")).r).toBe(0);
    await shaped(page, "round");
    const round = await corner(page, "shape setting");
    expect(round.r).toBeGreaterThan(5);
  });
});

test.describe("Button", () => {
  const rowDemo = (page: Page) => stage(page, "ButtonRow");
  const sizes = (page: Page) => stage(page, "ButtonCompact");
  const square = (el: Locator) => el.evaluate((b) => {
    const r = b.getBoundingClientRect();
    return Math.abs(r.width - r.height) < 1;
  });

  test("[button-compact] a square in every mode, with its name", async ({ page }) => {
    await open(page, "/components/button");
    for (const labels of ["text", "textGlyph", "glyph", "reactive"]) {
      await page.evaluate((l) => localStorage.setItem("gs-docs-look", JSON.stringify({ labels: l })), labels);
      await page.reload();
      await page.locator("main h1").waitFor();
      const jobs = sizes(page).getByRole("button", { name: "All jobs" });
      expect(await square(jobs)).toBe(true);
      await expect(jobs.locator("svg")).toBeVisible();
    }
    const jobs = sizes(page).getByRole("button", { name: "All jobs" });
    await centre(jobs);
    await jobs.hover();
    await expect(page.locator(".glim-bubble", { hasText: "All jobs" })).toBeVisible();
  });

  test("[button-compact-below] it follows the window", async ({ page }) => {
    await open(page, "/components/button");
    const find = sizes(page).getByRole("button", { name: "Find" });
    expect(await square(find)).toBe(false);
    await page.setViewportSize({ width: 800, height: 800 });
    await expect.poll(() => square(find)).toBe(true);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(() => square(find)).toBe(false);
  });

  test("[button-compact-after] a compact button holds its count", async ({ page }) => {
    await open(page, "/components/button");
    const inside = await sizes(page).locator("button:has([data-count])").evaluate((b) => {
      const box = b.getBoundingClientRect();
      const count = b.querySelector("[data-count]")!.getBoundingClientRect();
      return count.left >= box.left && count.right <= box.right;
    });
    expect(inside).toBe(true);
  });

  test.describe("in a row on a phone", () => {
    const pair = (page: Page) => stage(page, "ListCardBasic").locator(".glim-empty-foot").last();
    const three = (page: Page) => stage(page, "SignInTileOpen").locator(".glim-empty-foot").first();

    test("[button-phone-pair] two that fit side by side share the line in equal halves", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, "/components/list-card");
      await expect.poll(() => shares(pair(page))).toEqual([[50, 50]]);
    });

    test("[button-phone-last] of three the last takes the whole line", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, "/components/sign-in-tile");
      await reword(three(page), ["Paste", "Scan", "Pair"]);
      await expect.poll(() => shares(three(page))).toEqual([[50, 50], [100]]);
      await reword(three(page), ["Zwei-Faktor einrichten", "Passkey hinzufügen", "Pair"]);
      await expect.poll(() => shares(three(page))).toEqual([[100], [100], [100]]);
    });

    test("[button-phone-long] words longer than the line run onto a second one", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, "/components/list-card");
      await reword(pair(page), ["Die Einstellungen aus einer Datei übernehmen", "Add"]);
      await expect.poll(() => shares(pair(page))).toEqual([[100], [100]]);
      const long = pair(page).getByRole("button").first();
      expect(await long.locator(".glim-btn-label").evaluate((l) => l.scrollWidth <= l.clientWidth)).toBe(true);
      expect((await long.boundingBox())!.height).toBeGreaterThan(40);
    });

    test("[button-phone-glyph] buttons that show their glyph alone keep their size", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, "/components/list-card", { labels: "glyph" });
      for (const button of await pair(page).getByRole("button").all()) expect((await button.boundingBox())!.width).toBeLessThan(60);
    });

    for (const [where, slug, demo, above, first] of [
      ["an empty state", "empty-state", "EmptyStateBasic", ".glim-empty-hint", ".glim-empty > .glim-btn"],
      ["a signature", "signature-pad", "SignaturePadHandover", ".glim-signature-pad", ".glim-signature-foot"],
    ] as const) {
      test(`[button-phone-gap] the buttons of ${where} stand 16px clear of what is over them`, async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await open(page, `/components/${slug}`);
        const over = (await stage(page, demo).locator(above).first().boundingBox())!;
        const row = (await stage(page, demo).locator(first).first().boundingBox())!;
        expect(row.y - over.y - over.height).toBeGreaterThanOrEqual(15.5);
      });
    }

    test("[button-phone-wide] on a wider window they keep their own width at the row's end", async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 844 });
      await open(page, "/components/list-card");
      const [line] = await shares(pair(page));
      expect(line).toHaveLength(2);
      expect(line![0]! + line![1]!).toBeLessThan(60);
    });
  });

  test("[button-key] the key height", async ({ page }) => {
    await open(page, "/components/button");
    const look = await sizes(page).getByRole("button", { name: "Sign in" }).evaluate((b) => ({ h: b.getBoundingClientRect().height, g: b.querySelector("svg")!.getBoundingClientRect().width }));
    expect(look).toEqual({ h: 40, g: 16 });
  });

  test("[button-flex] the words stay whole in a tight flex row", async ({ page }) => {
    await open(page, "/components/button");
    const look = await rowDemo(page).locator("[data-tight]").evaluate((r) => {
      const label = r.querySelector(".glim-btn-label")!;
      return { whole: label.scrollWidth <= label.clientWidth, inside: r.querySelector(".glim-btn")!.getBoundingClientRect().right <= r.getBoundingClientRect().right + 0.5 };
    });
    expect(look).toEqual({ whole: true, inside: true });
  });

  test("[button-arabic-descenders] Arabic words keep their tails and dots inside the label", async ({ page }) => {
    await open(page, "/components/button");
    const button = rowDemo(page).locator(".glim-btn:has(.glim-btn-label)").first();
    const label = button.locator(".glim-btn-label");
    await button.evaluate((b) => b.setAttribute("dir", "rtl"));
    for (const word of ["التالي", "الموقع"]) {
      await label.evaluate(async (l, w) => {
        (l as HTMLElement).style.paddingBlock = (l as HTMLElement).style.marginBlock = "";
        l.textContent = w;
        await document.fonts.load(`500 14px "Noto Sans Arabic Variable"`, w);
      }, word);
      // Noto Sans Arabic hangs its tails below the line box, and the label clips what hangs past
      // its box, so a cut tail shows only beside the same label with room to spare.
      const clipped = await button.screenshot({ animations: "disabled" });
      await label.evaluate((l) => {
        (l as HTMLElement).style.paddingBlock = "1em";
        (l as HTMLElement).style.marginBlock = "-1em";
      });
      const whole = await button.screenshot({ animations: "disabled" });
      expect(clipped.equals(whole), word).toBe(true);
    }
  });

  test("[button-href] an href makes it a link", async ({ page }) => {
    await open(page, "/components/button");
    const link = rowDemo(page).getByRole("link", { name: "Release page" });
    await expect(link).toHaveAttribute("href", "#/guide/palette");
    await expect(link).toHaveClass(/glim-btn/);
    await expect(rowDemo(page).getByRole("button", { name: "Closed page" })).toBeDisabled();
    await expect(rowDemo(page).getByRole("link", { name: "Closed page" })).toHaveCount(0);
  });

  test("[button-disabled-shake] a press on a disabled button shakes it", async ({ page }) => {
    await open(page, "/components/button");
    const closed = rowDemo(page).getByRole("button", { name: "Closed page" });
    await closed.evaluate((e) => {
      new MutationObserver(() => e.classList.contains("glim-shake") && (e.dataset.shook = "")).observe(e, { attributes: true, attributeFilter: ["class"] });
    });
    await closed.click({ force: true });
    await expect(closed).toHaveAttribute("data-shook", "");
  });

  test("[button-slots] before and after stand around the words", async ({ page }) => {
    await open(page, "/components/button");
    const button = rowDemo(page).locator("button", { hasText: "Changes" });
    const order = await button.evaluate((b) => [...b.children].map((c) => c.getAttribute("data-slot") ?? (c.classList.contains("glim-btn-label") ? "label" : "other")));
    expect(order.filter((o) => o !== "other")).toEqual(["before", "label", "after"]);
  });

  test("[button-keys] Enter and Space act", async ({ page }) => {
    await open(page, "/components/confirm-dialog");
    const trigger = stage(page, "ConfirmDelete").getByRole("button", { name: "Delete snapshot" });
    for (const key of ["Enter", "Space"]) {
      await trigger.focus();
      await page.keyboard.press(key);
      await expect(page.getByRole("dialog")).toHaveCount(1);
      await page.getByRole("button", { name: "Cancel" }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  });

  test("[button-name] the label stays the name in glyph mode", async ({ page }) => {
    await open(page, "/components/button", { labels: "glyph" });
    const save = stage(page, "ButtonTones").getByRole("button", { name: "Save" });
    await expect(save).toHaveCount(1);
    // The words stay in the tree as screen-reader text, clipped to nothing on screen.
    const shown = await save.evaluate((b) =>
      [...b.querySelectorAll("*")].some((e) => e.textContent === "Save" && e.getBoundingClientRect().width > 1),
    );
    expect(shown).toBe(false);
  });

  test("[button-width] the width does not move between text and text with glyph", async ({ page }) => {
    const buttons = () => stage(page, "ButtonTones").getByRole("button");
    const widths = () => buttons().evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width * 10) / 10));
    // The look is set on the page and reloaded rather than through an init
    // script, which would put the first mode back on every reload.
    const switchTo = async (labels: string) => {
      await page.evaluate((l) => localStorage.setItem("gs-docs-look", JSON.stringify({ labels: l })), labels);
      await page.reload();
      await page.locator("main h1").waitFor();
      await page.evaluate(() => document.fonts.ready);
    };
    await open(page, "/components/button");
    await switchTo("text");
    const text = await widths();
    await switchTo("textGlyph");
    expect(await widths()).toEqual(text);
    // The hiding modes hug the glyph instead.
    await switchTo("glyph");
    const glyph = await widths();
    glyph.forEach((w, i) => expect(w).toBeLessThan(text[i]));
  });

  test("[button-busy] busy keeps the width and says so", async ({ page }) => {
    await open(page, "/components/button");
    const button = stage(page, "ButtonStates").getByRole("button", { name: /Back up now/ });
    const width = async () => (await button.boundingBox())!.width;
    const before = await width();
    await button.click();
    // The press sinks the button for a moment.
    await expect.poll(width).toBeCloseTo(before, 0);
    await expect(button).toHaveAttribute("aria-busy", "true");
  });

  test("[button-tint] a surface button takes the accent under the pointer", async ({ page }) => {
    await open(page, "/components/button", { labels: "textGlyph" });
    for (const name of ["Refresh", "Copy"]) {
      const button = stage(page, "ButtonTones").getByRole("button", { name });
      const ground = () => button.evaluate((b) => getComputedStyle(b).backgroundColor);
      const ink = () => button.locator(".glim-btn-glyph").evaluate((g) => getComputedStyle(g).color);
      // A probe inside the button resolves --btn-tint where the button reads it.
      const tint = await button.evaluate((b) => {
        const probe = b.appendChild(document.createElement("span"));
        probe.style.color = "var(--btn-tint)";
        const c = getComputedStyle(probe).color;
        probe.remove();
        return c;
      });
      const rest = await ground();
      expect(await ink()).not.toBe(tint);
      await button.hover();
      await expect.poll(ground).not.toBe(rest);
      await expect.poll(ink).toBe(tint);
    }
  });

  test("[button-tint-contrast] the glyph under the pointer keeps 3:1 on the lit ground for every preset accent in both themes", async ({ page }) => {
    await open(page, "/components/button", { labels: "textGlyph" });
    for (const name of ["Refresh", "Copy"]) {
      const button = stage(page, "ButtonTones").getByRole("button", { name });
      expect(await litGlyphMisses(button, button.locator(".glim-btn-glyph")), name).toEqual([]);
    }
  });
});

test.describe("Toggle", () => {
  const quiet = (page: Page) => stage(page, "ToggleBasic").getByRole("switch", { name: "Quiet notifications" });

  test("[toggle-off-contrast] the off track holds 3:1 in the light theme", async ({ page }) => {
    await open(page, "/components/toggle", { theme: "light" });
    const ratio = await stage(page, "ToggleBasic").getByRole("switch", { name: "Play a sound" }).evaluate((t) => {
      const lum = (c: string) => {
        const [r, g, b] = c.match(/[\d.]+/g)!.map(Number).map((v) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a: string, b: string) => {
        const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
      };
      const track = getComputedStyle(t).backgroundColor;
      return {
        card: contrast(track, "rgb(255, 255, 255)"),
        knob: contrast(track, getComputedStyle(t.querySelector(".glim-toggle-thumb")!).backgroundColor),
      };
    });
    expect(ratio.card).toBeGreaterThanOrEqual(3);
    expect(ratio.knob).toBeGreaterThanOrEqual(3);
  });

  test("[toggle-knob-inset] the knob keeps 3px of track around it, off, on and pressed, in both directions", async ({ page }) => {
    await open(page, "/components/toggle");
    const gaps = (name: string) =>
      stage(page, "ToggleBasic")
        .getByRole("switch", { name })
        .evaluate((t) => {
          const track = t.getBoundingClientRect();
          const knob = t.querySelector(".glim-toggle-thumb")!.getBoundingClientRect();
          const near = getComputedStyle(t).direction === "rtl" ? track.right - knob.right : knob.left - track.left;
          const far = getComputedStyle(t).direction === "rtl" ? knob.left - track.left : track.right - knob.right;
          const end = t.getAttribute("aria-checked") === "true" ? far : near;
          return [knob.top - track.top, track.bottom - knob.bottom, end].map((v) => Math.round(v * 2) / 2);
        });
    for (const dir of ["ltr", "rtl"]) {
      // The site's build turns :dir() into a list of right-to-left languages, so
      // the demo takes a language along with its direction, as a page in Arabic would.
      await page.evaluate((d) => {
        const demo = document.querySelector('[data-demo="ToggleBasic"]')!;
        demo.setAttribute("dir", d);
        demo.setAttribute("lang", d === "rtl" ? "ar" : "en");
      }, dir);
      for (const name of ["Quiet notifications", "Play a sound"]) {
        await expect.poll(() => gaps(name), `${name}, ${dir}`).toEqual([3, 3, 3]);
        const box = (await stage(page, "ToggleBasic").getByRole("switch", { name }).boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await expect.poll(() => gaps(name), `${name} pressed, ${dir}`).toEqual([3, 3, 3]);
        // Let go away from the switch, so the press flips nothing.
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
    }
  });

  test("[toggle-attrs] an id and a data hook reach the switch, a class stays on the frame", async ({ page }) => {
    await open(page, "/components/toggle");
    await expect(stage(page, "ToggleBasic").locator("#quiet-notifications")).toHaveAttribute("role", "switch");
    await expect(stage(page, "ToggleBasic").locator('[data-hook="quiet"]')).toHaveAttribute("role", "switch");
    await expect(stage(page, "ToggleBasic").locator(".glim-toggle.demo-toggle").getByRole("switch")).toHaveCount(1);
  });

  test("[toggle-role] switch with aria-checked", async ({ page }) => {
    await open(page, "/components/toggle");
    await expect(quiet(page)).toHaveAttribute("aria-checked", "true");
  });

  test("[toggle-space] Space flips", async ({ page }) => {
    await open(page, "/components/toggle");
    await quiet(page).focus();
    await page.keyboard.press("Space");
    await expect(quiet(page)).toHaveAttribute("aria-checked", "false");
  });

  test("[toggle-enter] Enter flips", async ({ page }) => {
    await open(page, "/components/toggle");
    await quiet(page).focus();
    await page.keyboard.press("Enter");
    await expect(quiet(page)).toHaveAttribute("aria-checked", "false");
  });

  test("[toggle-name] the label is the name", async ({ page }) => {
    await open(page, "/components/toggle");
    await expect(quiet(page)).toHaveCount(1);
  });

  test("[toggle-disabled] a disabled switch ignores clicks and shakes, also from its words", async ({ page }) => {
    await open(page, "/components/toggle");
    await quiet(page).click();
    const sound = stage(page, "ToggleBasic").getByRole("switch", { name: "Play a sound" });
    await expect(sound).toBeDisabled();
    await countShakes(sound);
    await sound.click({ force: true });
    await expect(sound).toHaveAttribute("aria-checked", "false");
    await shook(sound).toBe(1);
    await sound.locator("xpath=ancestor::*[contains(@class,'glim-toggle')][1]").locator(".glim-toggle-label").click();
    await shook(sound).toBe(2);
    await expect(sound).toHaveAttribute("aria-checked", "false");
  });

  const oled = (page: Page) => stage(page, "ToggleRefused").getByRole("switch", { name: "OLED" });
  const REASON = "Only with Dark or System. Light is chosen above.";
  // aria-disabled counts as disabled for Playwright's own checks, so a press goes in with force.
  const shakes = (sw: Locator) => expect.poll(() => sw.evaluate((e) => !!e.closest(".glim-toggle")?.classList.contains("glim-shake")));
  // A shake lasts a few hundred milliseconds, which a poll under load can miss
  // between two looks, so an observer set up first counts every time the frame
  // takes the class, also when it drops and takes it again in one go.
  const countShakes = (sw: Locator) =>
    sw.evaluate((e) => {
      const frame = e.closest<HTMLElement>(".glim-toggle")!;
      frame.dataset.shook = "0";
      new MutationObserver((records) => {
        records.forEach((r, i) => {
          const after = records[i + 1]?.oldValue ?? frame.className;
          if (!(r.oldValue ?? "").includes("glim-shake") && after.includes("glim-shake")) frame.dataset.shook = String(Number(frame.dataset.shook) + 1);
        });
      }).observe(frame, { attributes: true, attributeFilter: ["class"], attributeOldValue: true });
    });
  const shook = (sw: Locator) => expect.poll(() => sw.evaluate((e) => Number(e.closest<HTMLElement>(".glim-toggle")!.dataset.shook)));

  test("[toggle-refused] a refused switch keeps its state and its focus, dims its track and shakes", async ({ page }) => {
    await open(page, "/components/toggle");
    const sw = oled(page);
    await expect(sw).toHaveAttribute("aria-disabled", "true");
    await expect(sw).not.toHaveAttribute("disabled");
    expect(await sw.evaluate((e) => getComputedStyle(e).backgroundColor)).toMatch(/\/ 0\.5\)$/);
    await countShakes(sw);
    await sw.click({ force: true });
    await expect(sw).toHaveAttribute("aria-checked", "true");
    await shook(sw).toBe(1);
    await shakes(sw).toBe(false);
    await sw.focus();
    await page.keyboard.press("Space");
    await shook(sw).toBe(2);
    await expect(sw).toHaveAttribute("aria-checked", "true");
    await expect(sw).toBeFocused();
  });

  test("[toggle-refused-tip] its bubble says why", async ({ page }) => {
    await open(page, "/components/toggle");
    const sw = oled(page);
    await centre(sw);
    await sw.hover({ force: true });
    await expect(page.locator(".glim-bubble", { hasText: REASON })).toBeVisible();
    await expect(sw).toHaveAccessibleDescription(REASON);
    await expect(stage(page, "ToggleRefused").getByText(REASON)).toBeHidden();
  });

  test("[toggle-refused-lifted] under System it flips again", async ({ page }) => {
    await open(page, "/components/toggle");
    await stage(page, "ToggleRefused").getByRole("radio", { name: "System" }).click();
    const sw = oled(page);
    await expect(sw).not.toHaveAttribute("aria-disabled");
    await sw.click();
    await expect(sw).toHaveAttribute("aria-checked", "false");
  });
});

test.describe("Toggle on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("[toggle-refused-line] the reason stands as a line under the row", async ({ page }) => {
    await open(page, "/components/toggle");
    const demo = stage(page, "ToggleRefused");
    const line = demo.getByText("Only with Dark or System. Light is chosen above.");
    await expect(line).toBeVisible();
    const row = await demo.locator(".glim-field-row-label").boundingBox();
    const sw = await demo.getByRole("switch", { name: "OLED" }).boundingBox();
    const under = await line.boundingBox();
    expect(under!.y).toBeGreaterThanOrEqual(sw!.y + sw!.height);
    expect(under!.x).toBeCloseTo(row!.x, 0);
  });
});

test.describe("ConfirmDialog", () => {
  async function openDialog(page: Page, byKeyboard = false) {
    await open(page, "/components/confirm-dialog");
    const trigger = stage(page, "ConfirmDelete").getByRole("button", { name: "Delete snapshot" });
    if (byKeyboard) {
      await trigger.focus();
      await page.keyboard.press("Enter");
    } else await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    return trigger;
  }

  test("[dialog-role] named, described, modal", async ({ page }) => {
    await openDialog(page);
    const dialog = page.getByRole("dialog", { name: "Confirm" });
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(dialog).toHaveAccessibleDescription(/Delete the snapshot/);
  });

  test("[dialog-focus] focus lands on Cancel", async ({ page }) => {
    await openDialog(page);
    await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  });

  test("[dialog-escape] Escape cancels", async ({ page }) => {
    await openDialog(page);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("[dialog-trap] Tab wraps inside the window", async ({ page }) => {
    await openDialog(page);
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')), `after ${i + 1} Tab`).toBe(true);
    }
  });

  test("[dialog-return] focus returns to the opener", async ({ page }) => {
    const trigger = await openDialog(page, true);
    await page.getByRole("button", { name: "Cancel" }).press("Enter");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("[dialog-backdrop] a click outside cancels", async ({ page }) => {
    await openDialog(page);
    await page.mouse.click(8, 400);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("[dialog-leave] the window leaves softly and the page is free at once", async ({ page }) => {
    await openDialog(page);
    const copy = page.locator(".glim-modal-backdrop[data-leaving]");
    // The copy lives for a few frames, so the page itself looks at it as it appears.
    const leaving = await page.evaluateHandle(() => ({
      seen: new Promise((resolve) => {
        new MutationObserver((_, observer) => {
          const c = document.querySelector<HTMLElement>(".glim-modal-backdrop[data-leaving]");
          if (!c) return;
          observer.disconnect();
          const drops = c.getAnimations({ subtree: true }).some((a) => (a as CSSAnimation).animationName === "glim-leave-drop");
          resolve({ hidden: c.ariaHidden, inert: c.inert, drops });
        }).observe(document.body, { childList: true, subtree: true, attributes: true });
      }),
    }));
    await page.keyboard.press("Escape");
    expect(await leaving.evaluate((l) => l.seen)).toEqual({ hidden: "true", inert: true, drops: true });
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(copy).toHaveCount(0);
    await relook(page, { motion: "off" });
    await stage(page, "ConfirmDelete").getByRole("button", { name: "Delete snapshot" }).click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".glim-modal-backdrop")).toHaveCount(0, { timeout: 200 });
  });

  test("[dialog-question] the question leads and the rest stands quieter under it", async ({ page }) => {
    await openDialog(page);
    const dialog = page.getByRole("dialog", { name: "Confirm" });
    const question = dialog.locator(".glim-modal-question");
    const detail = dialog.locator(".glim-modal-question + .glim-modal-text");
    await expect(question).toHaveText("Delete the snapshot from 14 October?");
    await expect(detail).toHaveText("The archive on the target stays.");
    const look = (l: Locator) => l.evaluate((e) => ({ size: getComputedStyle(e).fontSize, weight: getComputedStyle(e).fontWeight, color: getComputedStyle(e).color }));
    const [q, d] = [await look(question), await look(detail)];
    expect(q.size).toBe("16px");
    expect(q.weight).toBe("600");
    expect(d.size).toBe("14px");
    expect(q.color).toBe(await dialog.evaluate(() => getComputedStyle(document.body).color));
    expect(d.color).not.toBe(q.color);
    expect(await dialog.evaluate((e) => e.getBoundingClientRect().width)).toBeCloseTo(400, 0);
  });

  test("[dialog-picture] the question leads under its picture and names the window", async ({ page }) => {
    await open(page, "/components/confirm-dialog");
    await stage(page, "ConfirmPicture").getByRole("button", { name: "Delete with a picture" }).click();
    const dialog = page.getByRole("dialog", { name: "Delete the snapshot from 14 October?" });
    await expect(dialog).toHaveAccessibleDescription("The archive on the target stays.");
    await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
    await expect(dialog.locator(".glim-window-sub")).toHaveText("The archive on the target stays.");
    await expect(dialog.locator(".glim-badge--heading")).toHaveCount(0);
    const card = (await dialog.boundingBox())!;
    const band = (await dialog.locator(".glim-window-picture").boundingBox())!;
    expect(band.width).toBeCloseTo(card.width, 0);
    expect(card.width).toBeCloseTo(592, 0);
    await expect(dialog.getByRole("heading")).toHaveCSS("font-size", "22px");
  });

  test("[dialog-large] a question with a list under it is wider, and still fits a phone", async ({ page }) => {
    await open(page, "/components/confirm-dialog");
    await stage(page, "ConfirmList").getByRole("button", { name: "Replace files" }).click();
    const dialog = page.getByRole("dialog", { name: "Confirm" });
    await expect(dialog.locator('[data-glim="ListRow"]')).toHaveCount(3);
    await expect.poll(async () => (await dialog.boundingBox())!.width).toBeCloseTo(720, 0);
    await page.setViewportSize({ width: 390, height: 800 });
    const card = (await dialog.boundingBox())!;
    expect(card.x).toBeGreaterThanOrEqual(0);
    expect(card.x + card.width).toBeLessThanOrEqual(390);
  });

  test("[dialog-ask] Confirm asks once more before it answers", async ({ page }) => {
    await openDialog(page);
    const dialog = page.getByRole("dialog", { name: "Confirm" });
    const yes = dialog.locator('[data-glim="ConfirmButton"] button');
    await expect(yes).toHaveClass(/glim-btn--accent/);
    await yes.click();
    await expect(yes).toHaveClass(/glim-confirm-button--armed/);
    await expect(yes).toHaveText(/Really delete\?/);
    await expect(dialog).toBeVisible();
    await yes.click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("[dialog-ask-still] on a phone the question lies over the row, and the same spot answers it", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await openDialog(page);
    const dialog = page.getByRole("dialog", { name: "Confirm" });
    await dialog.evaluate((d) => {
      (d.querySelector(".glim-modal-foot") as HTMLElement).style.width = "240px";
      return Promise.all(d.getAnimations({ subtree: true }).map((a) => a.finished));
    });
    const height = () => dialog.evaluate((d) => d.querySelector(".glim-modal-foot")!.getBoundingClientRect().height);
    const rest = await height();
    const yes = dialog.locator('[data-glim="ConfirmButton"] button');
    const spot = (await yes.boundingBox())!;
    const press = () => page.mouse.click(spot.x + spot.width / 2, spot.y + spot.height / 2);
    await press();
    await expect(yes).toHaveClass(/glim-confirm-button--armed/);
    expect(await height()).toBe(rest);
    await press();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("[dialog-ask-escape] Escape on the asking Confirm keeps the window open", async ({ page }) => {
    await openDialog(page);
    const dialog = page.getByRole("dialog", { name: "Confirm" });
    const yes = dialog.locator('[data-glim="ConfirmButton"] button');
    await yes.click();
    await expect(yes).toHaveClass(/glim-confirm-button--armed/);
    await page.keyboard.press("Escape");
    await expect(yes).not.toHaveClass(/glim-confirm-button--armed/);
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

test.describe("Select", () => {
  const trigger = (page: Page) => stage(page, "SelectZag").locator(".glim-select-trigger");
  const list = (page: Page) => page.getByRole("listbox", { name: "Time zone", exact: true });
  const highlighted = (page: Page) => list(page).locator('[role="option"][data-highlighted]').innerText();

  async function openSelect(page: Page) {
    await open(page, "/components/select");
    await trigger(page).focus();
    await page.keyboard.press("Enter");
    await expect(list(page)).toBeVisible();
    // Zag moves focus into the list on the next frame; nobody types faster than that.
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="listbox"]'))).toBe(true);
  }

  test("[select-lit] the highlighted option fills with the accent", async ({ page }) => {
    await openSelect(page);
    const option = (name: string) => list(page).getByRole("option", { name, exact: true });
    // The fill eases in, so each check waits for it to settle rather than reading it mid-way.
    await expect.poll(() => lit(option("Europe/Vienna"))).toEqual(LIT);
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => lit(option("Europe/Berlin"))).toEqual(LIT);
    await expect.poll(async () => (await lit(option("Europe/Vienna"))).fill).toBe(false);
    await option("UTC").hover();
    await expect.poll(() => lit(option("UTC"))).toEqual(LIT);
    await page.keyboard.press("Escape");

    await stage(page, "SelectMenuRows").locator(".glim-select-trigger").first().click();
    const sort = page.getByRole("listbox", { name: "Sort by", exact: true });
    // The list moves the highlight to the chosen option once it has settled after opening, which can come after the
    // pointer arrived. A hand on the mouse keeps moving, so the pointer moves within the row until the highlight holds.
    const kind = sort.getByRole("option", { name: "Kind" });
    let step = 0;
    await expect(async () => {
      await kind.hover({ position: { x: 12 + (step++ % 6) * 4, y: 8 } });
      expect(await lit(kind)).toEqual(LIT);
    }).toPass({ timeout: 10_000 });
  });

  test("[select-open-focus] opens on the selected option", async ({ page }) => {
    await openSelect(page);
    expect(await highlighted(page)).toBe("Europe/Vienna");
  });

  test("[select-arrows] arrows move the highlight", async ({ page }) => {
    await openSelect(page);
    await page.keyboard.press("ArrowDown");
    expect(await highlighted(page)).toBe("Europe/Berlin");
    await page.keyboard.press("ArrowUp");
    expect(await highlighted(page)).toBe("Europe/Vienna");
  });

  test("[select-home-end] Home and End", async ({ page }) => {
    await openSelect(page);
    await page.keyboard.press("End");
    expect(await highlighted(page)).toBe("UTC");
    await page.keyboard.press("Home");
    expect(await highlighted(page)).toBe("Europe/Vienna");
  });

  test("[select-closed-keys] on the closed trigger the arrows, Home and End open the list", async ({ page }) => {
    await open(page, "/components/select");
    for (const [key, option] of [["ArrowDown", "Europe/Vienna"], ["ArrowUp", "Europe/Vienna"], ["Home", "Europe/Vienna"], ["End", "UTC"]]) {
      await trigger(page).focus();
      await page.keyboard.press(key!);
      await expect(list(page)).toBeVisible();
      await expect.poll(() => highlighted(page), key).toBe(option);
      await page.keyboard.press("Escape");
      await expect(list(page)).toBeHidden();
    }
  });

  test("[select-typeahead] a letter jumps", async ({ page }) => {
    await openSelect(page);
    await page.keyboard.press("a");
    expect(await highlighted(page)).toBe("America/New_York");
  });

  test("[select-enter] Enter chooses and closes", async ({ page }) => {
    await openSelect(page);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(list(page)).toBeHidden();
    await expect(trigger(page)).toHaveText(/Europe\/Berlin/);
  });

  test("[select-escape] Escape closes, focus stays on the trigger", async ({ page }) => {
    await openSelect(page);
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
  });

  test("[select-outside] a click outside closes", async ({ page }) => {
    await openSelect(page);
    await page.locator("main h1").click();
    await expect(list(page)).toBeHidden();
  });

  test("[select-scroll-away] a scroll outside closes", async ({ page }) => {
    await openSelect(page);
    // The wheel inside the list scrolls the list.
    await list(page).hover();
    await page.mouse.wheel(0, 40);
    await expect(list(page)).toBeVisible();
    const vp = page.viewportSize()!;
    await page.mouse.move(vp.width - 20, vp.height - 20);
    await page.mouse.wheel(0, 40);
    await expect(list(page)).toBeHidden();
  });

  test("[select-wheel] the wheel steps the focused trigger", async ({ page }) => {
    await open(page, "/components/select");
    await trigger(page).focus();
    await trigger(page).hover();
    await page.mouse.wheel(0, 100);
    await expect(trigger(page)).toHaveText(/Europe\/Berlin/);
    await page.mouse.wheel(0, -100);
    await page.mouse.wheel(0, -100);
    await expect(trigger(page)).toHaveText(/Europe\/Vienna/);
    await expect(list(page)).toBeHidden();

    // "Network share" at the end is disabled, so the wheel stops on the one before it.
    const target = stage(page, "SelectGroups").locator(".glim-select-trigger").nth(1);
    await target.focus();
    await target.hover();
    await page.mouse.wheel(0, 100);
    await expect(target).toHaveText(/Cloud storage/);
    await page.mouse.wheel(0, 100);
    await expect(target).toHaveText(/Cloud storage/);
  });

  test("[select-wheel-hover] the wheel leaves a trigger without focus alone", async ({ page }) => {
    await open(page, "/components/select");
    await page.locator("main h1").click();
    await trigger(page).hover();
    await page.mouse.wheel(0, 100);
    await expect(trigger(page)).toHaveText(/Europe\/Vienna/);
  });

  test("[select-groups] named groups, arrows run through all", async ({ page }) => {
    await open(page, "/components/select");
    const format = stage(page, "SelectGroups").locator(".glim-select-trigger").first();
    await format.focus();
    await page.keyboard.press("Enter");
    const box = page.getByRole("listbox", { name: "Audio format" });
    await expect(box).toBeVisible();
    await expect(box.getByRole("group", { name: "Convert to" }).getByRole("option")).toHaveText(["FLAC", "WAV"]);
    const lit = () => box.locator(".glim-select-item[data-highlighted]").innerText();
    await expect.poll(lit).toBe("Opus");
    await expect.poll(() => listHasFocus(page)).toBe(true);
    await page.keyboard.press("End");
    expect(await lit()).toBe("WAV");
    await page.keyboard.press("Home");
    expect(await lit()).toBe("Auto");
    await page.keyboard.press("ArrowDown");
    expect(await lit()).toBe("Opus");
  });

  test("[select-placeholder] null shows the placeholder", async ({ page }) => {
    await open(page, "/components/select");
    const backend = stage(page, "SelectStates").locator(".glim-select-trigger").first();
    await expect(backend).toHaveText("Mixed");
    await backend.click();
    const box = page.getByRole("listbox", { name: "Backend" });
    await expect(box).toBeVisible();
    await expect(box.locator('[aria-selected="true"]')).toHaveCount(0);
  });

  test("[select-busy] busy keeps focus and takes nothing", async ({ page }) => {
    await open(page, "/components/select");
    const backend = stage(page, "SelectStates").locator(".glim-select-trigger").first();
    await backend.click();
    await page.getByRole("option", { name: "Real-Debrid" }).click();
    await expect(backend).toHaveAttribute("aria-busy", "true");
    await expect(backend).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("listbox", { name: "Backend" })).toBeHidden();
    await backend.hover();
    await page.mouse.wheel(0, 100);
    await expect(backend).toHaveText(/Real-Debrid/);
    await expect(backend).not.toHaveAttribute("aria-busy", "true");
  });

  test("[select-shake] a refused value shakes the trigger", async ({ page }) => {
    await open(page, "/components/select");
    const backend = stage(page, "SelectStates").locator(".glim-select-trigger").first();
    // The shake is over in a fifth of a second, so it is counted as it starts.
    await backend.evaluate((el) => {
      el.dataset.shakes = "0";
      el.addEventListener("animationstart", (e) => {
        if ((e as AnimationEvent).animationName.startsWith("glim-shake")) el.dataset.shakes = String(Number(el.dataset.shakes) + 1);
      });
    });
    await backend.click();
    await page.getByRole("option", { name: "AllDebrid" }).click();
    await expect(backend).toHaveAttribute("data-shakes", "1");
    await expect(backend).toHaveText("Mixed");
  });

  test("[select-tip] the tip shows in the house bubble", async ({ page }) => {
    await open(page, "/components/select");
    const backend = stage(page, "SelectStates").locator(".glim-select-trigger").first();
    await centre(backend);
    await backend.focus();
    await expect(page.getByRole("tooltip")).toHaveText("Which service fetches the selected links");
  });

  test("[select-widths] each width does what it says", async ({ page }) => {
    await open(page, "/components/select");
    const row = (w: string) => stage(page, "SelectWidths").locator(`[data-width="${w}"]`);
    const width = async (w: string) => (await row(w).locator(".glim-select-trigger").boundingBox())!.width;
    // Widths measured in the fallback font are not the ones the house font gives.
    await page.evaluate(() => document.fonts.ready);
    const before = Object.fromEntries(await Promise.all(["fill", "steady", "squeeze", "hug"].map(async (w) => [w, await width(w)])));

    // The rows are 360px, less the 64px name and a 12px gap.
    expect(before.fill).toBeCloseTo(284, 0);
    expect(before.squeeze).toBeLessThan(before.steady);
    expect(before.squeeze).toBeGreaterThanOrEqual(64);
    expect(before.hug).toBeLessThan(before.steady);

    for (const w of ["fill", "steady", "hug"]) {
      await row(w).locator(".glim-select-trigger").click();
      await page.getByRole("listbox", { name: `Keep backups, ${w}` }).getByRole("option", { name: "Until somebody removes them" }).click();
    }
    expect(await width("fill")).toBeCloseTo(before.fill, 0);
    expect(await width("steady")).toBeCloseTo(before.steady, 0);
    expect(await width("hug")).toBeGreaterThan(before.hug);
  });
});

test.describe("Select with glyphs", () => {
  test("[select-no-glyph] a choice without a glyph starts at the field's edge and the width stays", async ({ page }) => {
    await open(page, "/components/select");
    const trigger = stage(page, "SelectGroups").getByRole("combobox", { name: "Group" });
    const look = () =>
      trigger.evaluate((t) => {
        const words = t.querySelector(".glim-select-value")!.getBoundingClientRect();
        const box = t.getBoundingClientRect();
        return { gap: words.left - box.left - parseFloat(getComputedStyle(t).paddingLeft), width: box.width };
      });
    const plain = await look();
    expect(plain.gap).toBeCloseTo(0, 0);
    await trigger.click();
    await page.getByRole("option", { name: "New group" }).click();
    await expect(trigger).toContainText("New group");
    const marked = await look();
    expect(marked.gap).toBeGreaterThan(16);
    expect(marked.width).toBeCloseTo(plain.width, 0);
  });
});

test.describe("Select sizes and labels", () => {
  test("[select-sizes] row and inset", async ({ page }) => {
    await open(page, "/components/select");
    const row = stage(page, "SelectSizes").locator('[data-size="row"] .glim-select-trigger');
    const inset = stage(page, "SelectSizes").locator('[data-size="inset"] .glim-select-trigger');
    expect((await row.boundingBox())!.height).toBeCloseTo(32, 0);
    expect(await row.evaluate((el) => getComputedStyle(el).fontSize)).toBe("12px");
    expect((await inset.boundingBox())!.height).toBeCloseTo(24, 0);
    for (const t of [row, inset]) await expect(t.locator("xpath=../..")).toHaveClass(/glim-select--steady/);
  });

  test("[select-inset-list] the list of an inset trigger hangs from its field", async ({ page }) => {
    await open(page, "/components/select");
    const field = stage(page, "SelectSizes").locator('[data-size="inset"]');
    await centre(field);
    await field.locator(".glim-select-trigger").click();
    const list = page.getByRole("listbox", { name: "Search in" });
    await expect(list).toBeVisible();
    await settled(list);
    const l = (await list.boundingBox())!;
    const f = (await field.boundingBox())!;
    expect(l.y).toBeGreaterThanOrEqual(f.y + f.height);
    expect(Math.abs(l.x + l.width - (f.x + f.width))).toBeLessThanOrEqual(1);
  });

  test("[select-min-width] a small trigger opens a full list", async ({ page }) => {
    await open(page, "/components/select");
    const row = stage(page, "SelectSizes").locator('[data-size="row"] .glim-select-trigger');
    await row.click();
    const box = page.getByRole("listbox", { name: "Quality" });
    await expect(box).toBeVisible();
    await settled(box);
    expect((await row.boundingBox())!.width).toBeLessThan(208);
    expect((await box.boundingBox())!.width).toBeGreaterThanOrEqual(208);
  });

  test("[select-label-for] an outside label and a ref", async ({ page }) => {
    await open(page, "/components/select");
    const demo = stage(page, "SelectLabelled");
    const trigger = demo.locator(".glim-select-trigger");
    // Each framework's demo names its own id, since both stand on one page.
    const label = demo.locator("label[for]").first();
    await expect(trigger).toHaveAttribute("id", (await label.getAttribute("for"))!);
    await label.click();
    await expect(page.getByRole("listbox", { name: "Destination" })).toBeVisible();
    await expect.poll(() => listHasFocus(page)).toBe(true);
    await page.keyboard.press("Escape");
    await demo.getByRole("button", { name: "Choose the destination" }).click();
    await expect(trigger).toBeFocused();
  });

  test("[select-wrap] a long value wraps", async ({ page }) => {
    await open(page, "/components/select");
    await page.evaluate(() => document.fonts.ready);
    const trigger = stage(page, "SelectLabelled").locator(".glim-select-trigger");
    expect((await trigger.boundingBox())!.height).toBeGreaterThan(40);
    const cut = await trigger
      .locator(".glim-select-value > *")
      .evaluateAll((els) => els.some((e) => e.scrollWidth > e.clientWidth + 1));
    expect(cut).toBe(false);
  });
});

test.describe("Select's trigger attributes", () => {
  test("[select-list-id] the open list carries its id", async ({ page }) => {
    await open(page, "/components/select");
    await stage(page, "SelectMenuRows").locator(".glim-select-trigger").first().click();
    await expect(page.locator("#demo-sort-list")).toHaveAttribute("role", "listbox");
    await page.keyboard.press("Escape");
    await stage(page, "SelectMenuRows").locator(".glim-select-trigger").last().click();
    await expect(page.locator("#demo-open-with")).toHaveAttribute("role", "menu");
  });

  test("[select-trigger-attrs] the trigger carries them and they follow", async ({ page }) => {
    await open(page, "/components/select");
    const trigger = stage(page, "SelectMenuRows").locator(".glim-select-trigger").first();
    await expect(trigger).toHaveAttribute("data-val", "name");
    await trigger.click();
    await page.getByRole("option", { name: "Kind" }).click();
    await expect(trigger).toHaveAttribute("data-val", "kind");
    await expect(stage(page, "SelectMenuRows").locator(".glim-select-trigger").last()).toHaveAttribute("data-val", "text");
  });
});

test.describe("Select in a well", () => {
  const ground = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);
  // The hover is worked out from the accent in place, so it is read off a
  // probe standing where the trigger stands.
  const tint = (el: Locator, token: string) =>
    el.evaluate((e, t) => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = `var(${t})`;
      e.append(probe);
      const colour = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return colour;
    }, token);

  test("[select-well] the trigger takes a field's ground and its hover step", async ({ page }) => {
    await open(page, "/components/select");
    for (const place of ["[data-well]", ".glim-subcard"]) {
      const box = stage(page, "SelectWell").locator(place);
      const trigger = box.locator(".glim-select-trigger");
      expect(await ground(trigger)).toBe(await ground(box.locator(".glim-input")));
      await trigger.hover();
      await expect.poll(() => ground(trigger)).toBe(await tint(trigger, "--field-hover"));
      await page.mouse.move(0, 0);
    }
  });

  test("[select-closed] a closed list leaves nothing on the page", async ({ page }) => {
    await open(page, "/components/select");
    const shown = await page.locator(".glim-select-positioner").evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== "none").length);
    expect(shown).toBe(0);
  });
});

test.describe("Select with menu rows", () => {
  const sort = (page: Page) => stage(page, "SelectMenuRows").locator(".glim-select-trigger").first();
  const list = (page: Page) => page.getByRole("listbox", { name: "Sort by", exact: true });

  async function openSort(page: Page) {
    await open(page, "/components/select");
    await sort(page).focus();
    await page.keyboard.press("Enter");
    await expect(list(page)).toBeVisible();
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[role="listbox"]'))).toBe(true);
  }

  test("[select-menu-rows] the list draws the rows of a context menu", async ({ page }) => {
    await openSort(page);
    const name = list(page).getByRole("option", { name: "Name" });
    await expect(name).toHaveClass(/glim-menu-item/);
    await expect(name.locator(".glim-menu-glyph svg")).toBeVisible();
    await expect(name.locator(".glim-menu-label")).toHaveText("Name");
    await expect(name.locator(".glim-menu-tick")).toBeVisible();
    await expect(list(page).getByRole("option", { name: "Kind" }).locator(".glim-menu-tick")).toBeHidden();
    const ground = (row: string) => list(page).getByRole("option", { name: row }).evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(await ground("Name")).not.toBe(await ground("Kind"));
  });

  test("[select-menu-keys] the keys and the choosing stay those of the select", async ({ page }) => {
    await openSort(page);
    await page.keyboard.press("k");
    await expect(list(page).locator('[role="option"][data-highlighted]')).toHaveText("Kind");
    await page.keyboard.press("Enter");
    await expect(sort(page)).toContainText("Kind");
    await expect(list(page)).toBeHidden();
    await expect(sort(page)).toBeFocused();
  });

  test("[select-menu-sub] a list with submenus draws them alike", async ({ page }) => {
    await open(page, "/components/select");
    await stage(page, "SelectMenuRows").locator(".glim-select-trigger").last().click();
    const menu = page.getByRole("menu", { name: "Open with", exact: true });
    await expect(menu).toBeVisible();
    await expect(menu.locator(".glim-menu-head")).toHaveText("Viewers");
    await expect(menu.getByRole("menuitemradio", { name: "Text" })).toHaveClass(/glim-menu-item/);
    await expect(menu.getByRole("menuitem", { name: "Other" }).locator(".glim-menu-caret")).toBeVisible();
  });
});

test.describe("Select with submenus", () => {
  const trigger = (page: Page) => stage(page, "SelectSubmenu").locator(".glim-select-trigger");
  const root = (page: Page) => page.getByRole("menu", { name: "Server time zone" });
  const europe = (page: Page) => page.getByRole("menu", { name: "Europe" });
  // A submenu is a list of its own on the body, so a menu holds only its own rows.
  const lit = (menu: ReturnType<typeof root>) => menu.locator(".glim-select-item[data-highlighted]").innerText();

  // The submenu takes the keys once it holds the focus.
  async function enterEurope(page: Page) {
    await page.keyboard.press("ArrowRight");
    await expect(europe(page)).toBeVisible();
    await expect.poll(() => lit(europe(page))).toBe("Berlin");
    await expect.poll(() => page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toBe("Europe");
  }

  async function openMenu(page: Page) {
    await open(page, "/components/select");
    await trigger(page).focus();
    await page.keyboard.press("Enter");
    await expect(root(page)).toBeVisible();
    await expect.poll(() => lit(root(page))).toBe("Europe");
    await expect.poll(() => listHasFocus(page)).toBe(true);
  }

  test("[select-submenu-home] opens on the row that holds the value", async ({ page }) => {
    await openMenu(page);
    await expect(trigger(page)).toHaveAccessibleName("Server time zone: Vienna");
  });

  test("[select-submenu-open] ArrowRight opens the submenu", async ({ page }) => {
    await openMenu(page);
    await enterEurope(page);
    const parent = (await root(page).boundingBox())!;
    await expect.poll(async () => (await europe(page).boundingBox())!.x - (parent.x + parent.width)).toBeGreaterThanOrEqual(-8);
    await expect(europe(page).getByRole("menuitemradio", { name: "Vienna" })).toHaveAttribute("aria-checked", "true");
  });

  test("[select-submenu-back] ArrowLeft closes it", async ({ page }) => {
    await openMenu(page);
    await enterEurope(page);
    await page.keyboard.press("ArrowLeft");
    await expect(europe(page)).toBeHidden();
    await expect(root(page)).toBeVisible();
    expect(await lit(root(page))).toBe("Europe");
  });

  test("[select-submenu-pick] Enter chooses and closes everything", async ({ page }) => {
    await openMenu(page);
    await enterEurope(page);
    await page.keyboard.press("ArrowDown");
    await expect.poll(() => lit(europe(page))).toBe("Lisbon");
    await page.keyboard.press("Enter");
    await expect(root(page)).toBeHidden();
    await expect(europe(page)).toBeHidden();
    await expect(trigger(page)).toHaveAccessibleName("Server time zone: Lisbon");
    await expect(trigger(page)).toBeFocused();
  });
});

test.describe("Select right to left", () => {
  test.beforeEach(({ page }) => rightToLeft(page));

  test("[select-rtl] lines up on the right and opens submenus to the left", async ({ page }) => {
    await open(page, "/components/select");
    // The hug trigger is narrower than its list, so the side it lines up on shows.
    const unit = stage(page, "SelectWidths").locator('[data-width="hug"] .glim-select-trigger');
    await unit.click();
    const box = page.getByRole("listbox", { name: "Keep backups, hug" });
    await expect(box).toBeVisible();
    // The list opens over the trigger with the words of the chosen row on the
    // value's, which stand at the right edge here.
    const words = await unit.locator(".glim-select-value").boundingBox();
    await expect.poll(async () => {
      const chosen = (await box.locator('[data-state="checked"] [data-part="item-text"]').boundingBox())!;
      return Math.abs(chosen.x + chosen.width - (words!.x + words!.width));
    }).toBeLessThanOrEqual(2);
    const t = (await unit.boundingBox())!;
    expect((await box.boundingBox())!.width).toBeGreaterThan(t.width + 20);
    await expect.poll(() => listHasFocus(page)).toBe(true);
    await page.keyboard.press("Escape");

    const sub = stage(page, "SelectSubmenu").locator(".glim-select-trigger");
    await centre(sub);
    await sub.focus();
    await page.keyboard.press("Enter");
    const root = page.getByRole("menu", { name: "Server time zone" });
    await expect.poll(() => root.locator(".glim-select-item[data-highlighted]").innerText()).toBe("Europe");
    await expect.poll(() => listHasFocus(page)).toBe(true);
    await page.keyboard.press("ArrowLeft");
    const europe = page.getByRole("menu", { name: "Europe" });
    await expect(europe).toBeVisible();
    const p = (await root.boundingBox())!;
    await expect.poll(async () => {
      const c = (await europe.boundingBox())!;
      return c.x + c.width - p.x;
    }).toBeLessThanOrEqual(8);
  });
});

test.describe("Select under reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("[select-reduced-motion] the list appears without a fade", async ({ page }) => {
    await open(page, "/components/select");
    await stage(page, "SelectZag").locator(".glim-select-trigger").click();
    const box = page.getByRole("listbox", { name: "Time zone", exact: true });
    await expect(box).toBeVisible();
    expect(await box.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  });
});

test.describe("Select on a touch screen", () => {
  test.use({ hasTouch: true });

  test("[select-touch] a tap opens it and rows fit a finger", async ({ page }) => {
    await open(page, "/components/select");
    await stage(page, "SelectZag").locator(".glim-select-trigger").tap();
    const box = page.getByRole("listbox", { name: "Time zone", exact: true });
    await expect(box).toBeVisible();
    await settled(box);
    const heights = await box.evaluate((b) => [...b.querySelectorAll('[role="option"]')].map((e) => e.getBoundingClientRect().height));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);

    await box.getByRole("option", { name: "UTC" }).tap();
    await expect(box).toBeHidden();
    const sub = stage(page, "SelectSubmenu").locator(".glim-select-trigger");
    await sub.tap();
    await page.getByRole("menuitem", { name: "America" }).tap();
    await expect(page.getByRole("menu", { name: "America" })).toBeVisible();
  });
});

test.describe("Select without a framework", () => {
  noFramework();
  test("[select-vanilla] groups and the wheel", async ({ page }) => {
    await open(page, "/components/select");
    const zone = stage(page, "SelectVanilla").locator(".glim-select-trigger");
    await zone.click();
    const box = page.getByRole("listbox", { name: "Time zone, no framework" });
    await expect(box.getByRole("group", { name: "Europe" }).getByRole("option")).toHaveText(["Europe/Berlin", "Europe/Vienna"]);
    await page.keyboard.press("Escape");
    await expect(box).toBeHidden();
    await zone.focus();
    await zone.hover();
    await page.mouse.wheel(0, 100);
    await expect(zone).toHaveText(/Europe\/Berlin/);
  });
});

test.describe("SidebarRow with slots", () => {
  const demo = (page: Page) => stage(page, "SidebarSlots");

  test("[nav-button] without an href it is a button", async ({ page }) => {
    await open(page, "/components/sidebar-row");
    const row = demo(page).getByRole("button", { name: "Trash", exact: true });
    await row.focus();
    await page.keyboard.press("Enter");
    await expect(demo(page).locator("output")).toHaveText("Opened Trash");
  });

  test("[nav-slots] before and after stand in the row, and the row answers", async ({ page }) => {
    await open(page, "/components/sidebar-row");
    const row = demo(page).locator(".glim-nav-row", { hasText: "Media" });
    const order = await row.evaluate((r) => [...r.children].map((c) => (c.classList.contains("glim-nav-row-main") ? "main" : c.querySelector("[data-slot]")?.getAttribute("data-slot"))));
    expect(order).toEqual(["before", "main", "after"]);
    await row.click({ position: { x: 100, y: 8 } });
    await expect(demo(page).locator("output")).toHaveText("Opened Media");
  });

  test("[nav-slots-gap] the slot keeps a gap to the glyph in reactive mode", async ({ page }) => {
    await open(page, "/components/sidebar-row", { labels: "reactive" });
    const gap = await demo(page).locator(".glim-nav-row", { hasText: "Media" }).evaluate((r) => {
      const slot = r.querySelector("[data-slot=before]")!.getBoundingClientRect();
      const glyph = r.querySelector(".glim-nav-row-main > svg")!.getBoundingClientRect();
      return Math.round(glyph.left - slot.right);
    });
    expect(gap).toBeGreaterThan(0);
  });

  test("[nav-slots-centred] the slots stay where the words hide", async ({ page }) => {
    await open(page, "/components/sidebar-row", { labels: "glyph" });
    const row = demo(page).locator(".glim-nav-row", { hasText: "Media" });
    await expect(row).not.toHaveClass(/glim-nav-row--centred/);
    await row.getByRole("button", { name: "Unpin" }).click();
    await expect(demo(page).locator("output")).toHaveText("Unpinned 1");
  });

  for (const labels of ["textGlyph", "glyph"]) {
    test(`[nav-depth] a deep row steps in, ${labels}`, async ({ page }) => {
      await open(page, "/components/sidebar-row", { labels });
      const look = await demo(page).locator("[data-depth]").evaluateAll((rows) =>
        // The data hook lands on the row's link, inside the row.
        rows.map((link) => {
          const g = link.querySelector("svg")!.getBoundingClientRect();
          return { left: Math.round(g.left - link.closest(".glim-nav-row")!.getBoundingClientRect().left), size: Math.round(g.width * 10) / 10 };
        }),
      );
      expect(look[1].left - look[0].left).toBeGreaterThan(10);
      expect(look[2].left - look[1].left).toBeGreaterThan(10);
      expect(look[0].size).toBeLessThan(20);
    });
  }

  test("[nav-slots-press] a control in a slot does not press the row", async ({ page }) => {
    await open(page, "/components/sidebar-row");
    await demo(page).locator(".glim-nav-row", { hasText: "Media" }).getByRole("button", { name: "Unpin" }).click();
    await expect(demo(page).locator("output")).toHaveText("Unpinned 1");
  });
});

test.describe("GlyphField", () => {
  const demo = (page: Page) => stage(page, "GlyphFieldBasic");
  const box = (page: Page) => demo(page).getByRole("textbox", { name: "Filter" });

  test("[glyph-field-name] the label names it", async ({ page }) => {
    await open(page, "/components/glyph-field");
    await expect(box(page)).toHaveCount(1);
    await expect(demo(page).locator(".glim-glyph-field-glyph").first()).toHaveAttribute("aria-hidden", "true");
    await expect(demo(page).getByRole("textbox", { name: "From the row", exact: true })).toHaveCount(1);
  });

  test("[glyph-field-focus] the box steps up, without a ring", async ({ page }) => {
    await open(page, "/components/glyph-field");
    const frame = demo(page).locator(".glim-glyph-field").first();
    const ground = () => frame.evaluate((e) => getComputedStyle(e).backgroundColor);
    const rest = await ground();
    await box(page).focus();
    expect(await ground()).not.toBe(rest);
    expect(await box(page).evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("none");
    expect(await frame.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("none");
  });

  test("[glyph-field-press] a click on the glyph focuses the field", async ({ page }) => {
    await open(page, "/components/glyph-field");
    await demo(page).locator(".glim-glyph-field-glyph").first().click();
    await expect(box(page)).toBeFocused();
  });

  test("[glyph-field-after] a control after the field acts alone", async ({ page }) => {
    await open(page, "/components/glyph-field");
    await box(page).fill("report");
    await demo(page).getByRole("button", { name: "Clear" }).click();
    await expect(box(page)).toHaveValue("");
    await expect(demo(page).locator("output")).toHaveText("Cleared 1");
  });

  test("[glyph-field-attrs] attributes land on the field, a class on the box", async ({ page }) => {
    await open(page, "/components/glyph-field");
    await expect(box(page)).toHaveAttribute("data-hook", "filter");
    await expect(demo(page).locator(".glim-glyph-field.demo-filter")).toHaveCount(1);
  });
});

test.describe("GlyphTile", () => {
  const tile = (page: Page, name: string) => stage(page, "GlyphTileBasic").locator(`[data-tile="${name}"] .glim-tile`);
  const look = (el: Locator) => el.evaluate((e) => ({ ground: getComputedStyle(e).backgroundColor, ink: getComputedStyle(e).color }));

  test("[tile-look] ground and quiet", async ({ page }) => {
    await open(page, "/components/glyph-tile");
    const plain = await look(tile(page, "plain"));
    expect(plain.ground).toBe("rgba(0, 0, 0, 0)");
    const quiet = await look(tile(page, "quiet"));
    expect(quiet.ink).not.toBe(plain.ink);
    expect((await look(tile(page, "ground"))).ground).not.toBe(plain.ground);
  });

  test("[tile-active] active and reached fill with the accent", async ({ page }) => {
    await open(page, "/components/glyph-tile");
    const active = await look(tile(page, "active"));
    expect(active.ground).not.toBe("rgba(0, 0, 0, 0)");
    const reached = stage(page, "GlyphTileBasic").locator('[data-tile="reached"]');
    await reached.hover();
    await expect.poll(async () => (await look(tile(page, "reached"))).ground).toBe(active.ground);
  });

  test("[tile-hidden] hidden from screen readers", async ({ page }) => {
    await open(page, "/components/glyph-tile");
    await expect(tile(page, "plain")).toHaveAttribute("aria-hidden", "true");
  });
});

test.describe("Table", () => {
  const demo = (page: Page) => stage(page, "TableBasic");
  const table = (page: Page) => demo(page).getByRole("table", { name: "Largest files" });

  test("[table-role] a real table with headers", async ({ page }) => {
    await open(page, "/components/table");
    await expect(table(page).getByRole("columnheader", { name: "Size" })).toHaveCount(1);
    await expect(table(page).getByRole("cell", { name: "holiday.mkv" })).toHaveCount(1);
  });

  test("[table-no-head] no words, no header row", async ({ page }) => {
    await open(page, "/components/table");
    await expect(demo(page).getByRole("table", { name: "Pairs" }).locator("thead")).toHaveCount(0);
  });

  test("[table-end] an end column stands at the end", async ({ page }) => {
    await open(page, "/components/table");
    const look = await table(page).getByRole("cell", { name: "2.4 GB" }).evaluate((c) => ({ align: getComputedStyle(c).textAlign, num: c.classList.contains("glim-num") }));
    expect(look).toEqual({ align: "end", num: true });
    expect(await table(page).getByRole("columnheader", { name: "Size" }).evaluate((c) => getComputedStyle(c).textAlign)).toBe("end");
  });

  test("[table-cell] the caller draws a cell", async ({ page }) => {
    await open(page, "/components/table");
    await expect(table(page).getByRole("cell", { name: "holiday.mkv" }).locator(".glim-tile")).toHaveCount(1);
  });

  test("[table-more] the more line spans the columns", async ({ page }) => {
    await open(page, "/components/table");
    await expect(table(page).getByRole("cell", { name: "And 3 more" })).toHaveAttribute("colspan", "2");
  });
});

test.describe("Combobox", () => {
  const input = (page: Page) => stage(page, "ComboboxZag").getByRole("combobox");
  const list = (page: Page) => page.getByRole("listbox");

  test("[combo-filter] typing filters", async ({ page }) => {
    await open(page, "/components/combobox");
    await input(page).fill("arr");
    await expect(list(page)).toBeVisible();
    const items = await list(page).getByRole("option").allInnerTexts();
    expect(items.sort()).toEqual(["bazarr", "lidarr", "prowlarr", "radarr", "sonarr"]);
  });

  test("[combo-lit] the highlighted entry fills with the accent", async ({ page }) => {
    await open(page, "/components/combobox");
    await input(page).fill("arr");
    await page.keyboard.press("ArrowDown");
    const row = list(page).locator('[role="option"][data-highlighted]');
    await expect(row).toHaveCount(1);
    expect(await lit(row)).toEqual(LIT);
  });

  test("[combo-pick] arrow and Enter fill the field", async ({ page }) => {
    await open(page, "/components/combobox");
    await input(page).fill("plex");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(input(page)).toHaveValue("plex");
  });

  test("[combo-alt-down] Alt+ArrowDown opens the list and leaves the field's text alone", async ({ page }) => {
    await open(page, "/components/combobox");
    await input(page).fill("so");
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await page.keyboard.press("Alt+ArrowDown");
    await expect(list(page)).toBeVisible();
    await expect(input(page)).toHaveValue("so");
    await expect(input(page)).toBeFocused();
  });

  test("[combo-active] focus stays in the field", async ({ page }) => {
    await open(page, "/components/combobox");
    await input(page).fill("arr");
    await page.keyboard.press("ArrowDown");
    await expect(input(page)).toBeFocused();
    const id = await input(page).getAttribute("aria-activedescendant");
    expect(id).toBeTruthy();
    await expect(page.locator(`[id="${id}"]`)).toHaveAttribute("data-highlighted", "");
  });

  test("[combo-escape] Escape closes", async ({ page }) => {
    await open(page, "/components/combobox");
    await input(page).fill("arr");
    await expect(list(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
  });

  test("[combo-empty] no match is said", async ({ page }) => {
    await open(page, "/components/combobox");
    await input(page).fill("zzz");
    await expect(page.getByText("No container matches.")).toBeVisible();
  });
});

test.describe("MultiSelect", () => {
  const field = (page: Page, demo = "MultiSelectZag") => stage(page, demo).getByRole("combobox");
  const list = (page: Page) => page.getByRole("listbox");
  const tags = (page: Page, demo = "MultiSelectZag") => stage(page, demo).locator(".glim-tag-text").allInnerTexts();

  test("[ms-tags] every pick stands in the field as a tag", async ({ page }) => {
    await open(page, "/components/multi-select");
    expect(await tags(page)).toEqual(["Photos"]);
    await field(page).click();
    await list(page).getByRole("option", { name: "Videos" }).click();
    expect(await tags(page)).toEqual(["Photos", "Videos"]);
  });

  test("[ms-stays-open] Enter picks the highlighted choice and the list stays open", async ({ page }) => {
    await open(page, "/components/multi-select");
    await field(page).fill("vid");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    expect(await tags(page)).toEqual(["Photos", "Videos"]);
    await expect(list(page)).toBeVisible();
    await expect(field(page)).toBeFocused();
  });

  test("[ms-toggle] picking a chosen choice again puts it back", async ({ page }) => {
    await open(page, "/components/multi-select");
    await field(page).click();
    await list(page).getByRole("option", { name: "Photos" }).click();
    expect(await tags(page)).toEqual([]);
  });

  test("[ms-remove] a tag's remove button takes it away and leaves focus in the field", async ({ page }) => {
    await open(page, "/components/multi-select");
    await stage(page, "MultiSelectZag").getByRole("button", { name: "Remove Photos" }).click();
    expect(await tags(page)).toEqual([]);
    await expect(field(page)).toBeFocused();
  });

  test("[ms-backspace] Backspace in an empty field takes the last tag", async ({ page }) => {
    await open(page, "/components/multi-select");
    await field(page).focus();
    await page.keyboard.press("Backspace");
    expect(await tags(page)).toEqual([]);
  });

  test("[ms-search] typing filters a long list, and a search that finds nothing says so", async ({ page }) => {
    await open(page, "/components/multi-select");
    await field(page).fill("ph");
    expect(await list(page).getByRole("option").allInnerTexts()).toEqual(["Photos"]);
    await field(page).fill("zzz");
    await expect(list(page).getByText("Nothing matches.")).toBeVisible();
  });

  test("[ms-short] a short list takes no typing and opens like a select", async ({ page }) => {
    await open(page, "/components/multi-select");
    await field(page, "MultiSelectShort").focus();
    await page.keyboard.press("ArrowDown");
    await expect(list(page)).toBeVisible();
    await page.keyboard.type("x");
    await expect(field(page, "MultiSelectShort")).toHaveValue("");
    await expect(list(page).getByRole("option")).toHaveCount(5);
  });

  test("[ms-space] Space picks the highlighted choice of a short list and keeps it open", async ({ page }) => {
    await open(page, "/components/multi-select");
    await field(page, "MultiSelectShort").focus();
    await page.keyboard.press("ArrowDown");
    await expect(field(page, "MultiSelectShort")).toHaveAttribute("aria-activedescendant", /.+/);
    await page.keyboard.press(" ");
    expect(await tags(page, "MultiSelectShort")).toHaveLength(1);
    await expect(list(page)).toBeVisible();
  });

  test("[ms-escape] Escape closes the list and keeps focus in the field", async ({ page }) => {
    await open(page, "/components/multi-select");
    await field(page).click();
    await expect(list(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(field(page)).toBeFocused();
  });

  test("[ms-multiselectable] the list says it takes several choices and which are picked", async ({ page }) => {
    await open(page, "/components/multi-select");
    await field(page).click();
    await expect(list(page)).toHaveAttribute("aria-multiselectable", "true");
    await expect(list(page).getByRole("option", { name: "Photos" })).toHaveAttribute("aria-selected", "true");
    await expect(list(page).getByRole("option", { name: "Videos" })).toHaveAttribute("aria-selected", "false");
  });
});

test.describe("Slider", () => {
  const thumb = (page: Page) => stage(page, "SliderZag").getByRole("slider");

  test("[slider-role] values and text", async ({ page }) => {
    await open(page, "/components/slider");
    await expect(thumb(page)).toHaveAttribute("aria-valuenow", "30");
    await expect(thumb(page)).toHaveAttribute("aria-valuemin", "1");
    await expect(thumb(page)).toHaveAttribute("aria-valuemax", "365");
    await expect(thumb(page)).toHaveAttribute("aria-valuetext", "30 days");
  });

  test("[slider-arrows] one step", async ({ page }) => {
    await open(page, "/components/slider");
    await thumb(page).focus();
    await page.keyboard.press("ArrowRight");
    await expect(thumb(page)).toHaveAttribute("aria-valuenow", "31");
    await page.keyboard.press("ArrowLeft");
    await expect(thumb(page)).toHaveAttribute("aria-valuenow", "30");
  });

  test("[slider-page] a large step", async ({ page }) => {
    await open(page, "/components/slider");
    await thumb(page).focus();
    // Zag lands a large step on the grid of tens counted from the minimum.
    const now = async () => Number(await thumb(page).getAttribute("aria-valuenow"));
    await page.keyboard.press("PageUp");
    expect(await now()).toBeGreaterThanOrEqual(39);
    expect(await now()).toBeLessThanOrEqual(41);
    await page.keyboard.press("PageDown");
    expect(await now()).toBeGreaterThanOrEqual(29);
    expect(await now()).toBeLessThanOrEqual(31);
  });

  test("[slider-home-end] minimum and maximum", async ({ page }) => {
    await open(page, "/components/slider");
    await thumb(page).focus();
    await page.keyboard.press("End");
    await expect(thumb(page)).toHaveAttribute("aria-valuenow", "365");
    await page.keyboard.press("Home");
    await expect(thumb(page)).toHaveAttribute("aria-valuenow", "1");
  });
});

test.describe("Slider in a row", () => {
  test("[slider-row-value] the value stands on one line clear of the track, and the track keeps its length from end to end", async ({ page }) => {
    await open(page, "/components/field-row");
    const row = stage(page, "FieldRowBasic").locator(".glim-field-row", { hasText: /^Volume/ });
    const thumb = row.getByRole("slider", { name: "Volume" });
    const measure = () =>
      row.evaluate((r) => {
        const track = r.querySelector(".glim-slider-track")!.getBoundingClientRect();
        const value = r.querySelector(".glim-slider-value")!;
        const box = value.getBoundingClientRect();
        const ltr = getComputedStyle(r).direction === "ltr";
        return {
          track: Math.round(track.width),
          clear: Math.round(ltr ? box.left - track.right : track.left - box.right),
          oneLine: box.height < parseFloat(getComputedStyle(value).fontSize) * 1.9,
        };
      });
    const start = await measure();
    await thumb.focus();
    await page.keyboard.press("End");
    await expect(row.locator(".glim-slider-value")).toHaveText("Full volume");
    const end = await measure();
    await page.keyboard.press("Home");
    const first = await measure();
    for (const at of [start, end, first]) {
      expect(at.oneLine).toBe(true);
      expect(at.clear).toBeGreaterThanOrEqual(12);
      expect(at.track).toBe(start.track);
    }
  });
});

test.describe("InfoBubble", () => {
  const info = (page: Page) => stage(page, "InfoBubbleBasic").locator('span[tabindex="0"][aria-label]');

  async function focusByKeyboard(page: Page) {
    await open(page, "/components/info-bubble");
    await stage(page, "InfoBubbleBasic").getByRole("switch").focus();
    await page.keyboard.press("Tab");
    await expect(info(page)).toBeFocused();
  }

  test("[bubble-focus] keyboard focus opens it", async ({ page }) => {
    await focusByKeyboard(page);
    await expect(page.getByRole("tooltip")).toBeVisible();
  });

  test("[bubble-hover] hover opens it", async ({ page }) => {
    await open(page, "/components/info-bubble");
    await info(page).hover();
    await expect(page.getByRole("tooltip")).toBeVisible();
  });

  test("[bubble-escape] Escape closes, focus stays", async ({ page }) => {
    await focusByKeyboard(page);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await expect(info(page)).toBeFocused();
  });

  test("[bubble-described] tooltip role and aria-describedby", async ({ page }) => {
    await focusByKeyboard(page);
    const id = await page.getByRole("tooltip").getAttribute("id");
    await expect(info(page)).toHaveAttribute("aria-describedby", id!);
  });

  test("[bubble-lines] a line break starts a new line", async ({ page }) => {
    await open(page, "/components/info-bubble");
    const bubble = page.getByRole("tooltip");
    await info(page).hover();
    await expect(bubble).toBeVisible();
    const rows = await bubble.evaluate((el) => {
      el.textContent = "Two changes\nHistory\nFilters";
      const range = document.createRange();
      range.selectNodeContents(el);
      return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
    });
    expect(rows).toBe(3);
  });

  test("[bubble-viewport] stays inside the window at the edge", async ({ page }) => {
    await open(page, "/components/info-bubble");
    await info(page).evaluate((el) => {
      Object.assign(el.style, { position: "fixed", right: "2px", bottom: "2px" });
    });
    await info(page).hover();
    const box = (await page.getByRole("tooltip").boundingBox())!;
    const vp = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
    expect(box.y + box.height).toBeLessThanOrEqual(vp.height);
  });
});

test.describe("TextButton", () => {
  const demo = (page: Page) => stage(page, "TextButtonBasic");

  test("[text-button-look] bare words whose colour alone moves, in every label mode", async ({ page }) => {
    await open(page, "/components/text-button", { labels: "glyph" });
    const log = demo(page).getByRole("button", { name: "Show the log" });
    await expect(log).toHaveText("Show the log");
    const look = () => log.evaluate((e) => ({ line: getComputedStyle(e).textDecorationLine, ground: getComputedStyle(e).backgroundColor, colour: getComputedStyle(e).color }));
    const rest = await look();
    expect(rest).toMatchObject({ line: "none", ground: "rgba(0, 0, 0, 0)" });
    await log.hover();
    await expect.poll(look).toEqual({ ...rest, colour: await token(demo(page), "--accent-ink") });
    await log.click();
    await expect(demo(page).locator('[data-hook="shown"]')).toHaveText("Shown 1 times");
  });

  test("[text-button-link] with an address it is a link", async ({ page }) => {
    await open(page, "/components/text-button");
    const link = demo(page).getByRole("link", { name: "Read the manual" });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toHaveCSS("text-decoration-line", "none");
  });

  test("[text-button-busy] while its work runs it takes no press", async ({ page }) => {
    await open(page, "/components/text-button");
    const busy = demo(page).getByRole("button", { name: "Fetching the log" });
    await expect(busy).toBeDisabled();
    await expect(busy).toHaveAttribute("aria-busy", "true");
  });
});

test.describe("IconTipButton", () => {
  test("[icontip-name] the tip is the name", async ({ page }) => {
    await open(page, "/components/icon-tip-button");
    await expect(stage(page, "IconTipBasic").getByRole("button", { name: "Move up" })).toHaveCount(1);
  });

  test("[icontip-focus] the house bubble, not the browser's", async ({ page }) => {
    await open(page, "/components/icon-tip-button");
    const button = stage(page, "IconTipBasic").getByRole("button", { name: "Move up" });
    await button.focus();
    await expect(page.getByRole("tooltip")).toHaveText(/^Move up/);
    await expect(button).not.toHaveAttribute("title", /.*/);
  });

  test("[icontip-rest] the tooltip waits for the pointer to rest, then the next comes at once", async ({ page }) => {
    await open(page, "/components/icon-tip-button");
    const up = stage(page, "IconTipBasic").getByRole("button", { name: "Move up" });
    const down = stage(page, "IconTipBasic").getByRole("button", { name: "Move down" });
    // Timed in the page, since a busy machine stretches the time between two steps of the test.
    await up.evaluate((b) => {
      const w = window as unknown as { entered?: number; shownAt?: number };
      b.addEventListener("mouseenter", () => (w.entered ??= performance.now()));
      new MutationObserver(() => {
        if (document.querySelector("[role=tooltip]")) w.shownAt ??= performance.now();
      }).observe(document.body, { childList: true, subtree: true });
    });
    await up.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Move upAlt ↑");
    const waited = await page.evaluate(() => {
      const w = window as unknown as { entered: number; shownAt: number };
      return w.shownAt - w.entered;
    });
    expect(waited).toBeGreaterThanOrEqual(450);
    await expect(page.getByRole("tooltip").locator(".glim-bubble-key")).toHaveText("Alt ↑");
    const look = await page.getByRole("tooltip").evaluate((b) => ({ ground: getComputedStyle(b).backgroundColor, ink: getComputedStyle(b).color, text: getComputedStyle(document.body).color }));
    expect(look.ground).toBe(look.text);
    await down.hover();
    await expect(page.getByRole("tooltip")).toHaveText(/^Move down/, { timeout: 200 });
    await expect(up).toHaveAttribute("aria-keyshortcuts", "Alt+↑");
  });
});

test.describe("Toast", () => {
  const press = (page: Page, name: string) => stage(page, "ToastDemo").getByRole("button", { name }).click();
  const card = (page: Page, text: string) => page.locator(".glim-toast-card").filter({ hasText: text });
  const region = (page: Page, politeness: string) => page.locator(`[data-glim-announce="${politeness}"]`);


  test("[toast-action] the action keeps its words, runs and dismisses", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "With an action");
    const toast = card(page, "1,204 files moved to the trash");
    const action = toast.getByRole("button", { name: "Put them back" });
    const whole = await action.locator(".glim-btn-label").evaluate((l) => l.scrollWidth <= l.clientWidth);
    expect(whole).toBe(true);
    await action.click();
    await expect(stage(page, "ToastDemo").locator("output")).toHaveText("Put back 1");
    await expect(toast).toHaveCount(0);
  });

  test("[toast-room] the action stands under the message", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "With an action");
    const toast = card(page, "1,204 files moved to the trash");
    const look = await toast.evaluate(async (t) => {
      // Mid-slide the card's edges sit at fractions, and their difference picks up rounding.
      await Promise.all(t.getAnimations().map((a) => a.finished));
      const message = t.querySelector(".glim-toast-message")!.getBoundingClientRect();
      const action = t.querySelector(".glim-toast-action")!.getBoundingClientRect();
      return { card: t.getBoundingClientRect().width, under: action.top >= message.bottom, room: message.width };
    });
    expect(look.card).toBe(384);
    expect(look.under).toBe(true);
    expect(look.room).toBeGreaterThan(280);
  });

  test("[toast-path] a path breaks after a slash", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "A long path");
    const message = page.locator(".glim-toast-message", { hasText: "/mnt/user" });
    await expect(message).toHaveText("2 files restored to /mnt/user/documents/projects/twenty-twenty-six/reports");
    const lines = await message.evaluate((m) => {
      const line = parseFloat(getComputedStyle(m).lineHeight);
      const cut = [...m.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).some((n) => {
        const r = document.createRange();
        r.selectNodeContents(n);
        return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size > 1 && !/\s/.test(n.textContent!);
      });
      return { count: Math.round(m.getBoundingClientRect().height / line), cut };
    });
    expect(lines.cut).toBe(false);
    expect(lines.count).toBeLessThanOrEqual(3);
  });

  test("[toast-phone] the page stays in view on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await open(page, "/components/toast");
    for (let i = 0; i < 4; i++) await press(page, "A long path");
    const stack = page.locator(".glim-toast-stack");
    const look = await stack.evaluate((s) => {
      const shown = [...s.children].filter((c) => getComputedStyle(c).display !== "none");
      // A card behind the newest is drawn smaller on purpose, so the width is the front card's.
      const front = shown.find((c) => !c.hasAttribute("data-behind"))!;
      return { shown: shown.length, height: s.getBoundingClientRect().height, width: front.getBoundingClientRect().width };
    });
    expect(look.shown).toBe(2);
    expect(look.height).toBeLessThanOrEqual(700 * 0.45);
    expect(look.width).toBeGreaterThan(360);
  });

  test("[toast-announce] a failure interrupts, every other toast is read out politely", async ({ page }) => {
    await open(page, "/components/toast");
    await expect(region(page, "polite")).toHaveAttribute("role", "status");
    await expect(region(page, "assertive")).toHaveAttribute("role", "alert");
    await press(page, "Failure");
    await expect(region(page, "assertive")).toHaveText("Could not reach the target. The next try starts in five minutes.");
    await press(page, "Warning");
    await expect(region(page, "polite")).toHaveText("The target is almost full. 38 GB are left, about two more nights.");
    await expect(card(page, "The target is almost full")).not.toHaveAttribute("role");
  });

  test("[toast-sticky] a toast with an action stays until it is dismissed", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "With an action");
    await page.mouse.move(10, 10);
    await page.waitForTimeout(5000);
    const toast = card(page, "1,204 files moved to the trash");
    await expect(toast).toBeVisible();
    await toast.getByRole("button", { name: "Dismiss" }).click();
    await expect(toast).toHaveCount(0);
  });

  test("[toast-expire] leaves after four seconds", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "Success");
    const toast = card(page, "Settings saved");
    await expect(toast).toBeVisible();
    await page.waitForTimeout(3000);
    await expect(toast).toBeVisible();
    await expect(toast).toHaveCount(0, { timeout: 2500 });
  });

  test("[toast-pause] hover keeps it", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "Warning");
    const toast = card(page, "The target is almost full");
    await toast.hover();
    await page.waitForTimeout(5500);
    await expect(toast).toBeVisible();
    await page.mouse.move(10, 10);
    await expect(toast).toHaveCount(0, { timeout: 5000 });
  });

  test("[toast-dismiss] only that toast leaves", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "Success");
    await press(page, "Warning");
    const success = card(page, "Settings saved");
    // The older toast lies behind the newer one until the pointer fans the stack out.
    await card(page, "The target is almost full").hover();
    await expect(success).not.toHaveAttribute("data-buried");
    await expect.poll(() => success.evaluate((c) => getComputedStyle(c).translate)).not.toBe("0px -8px");
    await success.evaluate((c) => Promise.all(c.getAnimations().map((a) => a.finished)));
    await success.getByRole("button", { name: "Dismiss" }).click();
    await expect(success).toHaveCount(0);
    await expect(card(page, "The target is almost full")).toBeVisible();
  });

  // A toast on a half pixel rounds its edges a pixel up or down from one paint
  // to the next. The cards behind it are drawn smaller on purpose and only
  // show an edge.
  test("[toast-pixels] every toast stands on whole pixels", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, "/components/toast");
    for (const width of [1280, 390]) {
      for (const dir of ["ltr", "rtl"]) {
        for (const labels of ["text", "textGlyph", "glyph", "reactive"]) {
          await page.setViewportSize({ width, height: 860 });
          await relook(page, { labels });
          await page.evaluate((d) => (document.documentElement.dir = d), dir);
          for (const name of ["Success", "Warning", "Failure", "With an action", "A long path"]) await press(page, name);
          const halves = await page.locator(".glim-toast-stack").evaluate(async (s) => {
            await Promise.all(s.getAnimations({ subtree: true }).map((a) => a.finished));
            return [...s.querySelectorAll<HTMLElement>(".glim-toast-card:not([data-behind])")]
              .filter((c) => getComputedStyle(c).display !== "none")
              .flatMap((c) => {
                const r = c.getBoundingClientRect();
                return [r.top, r.height].filter((v) => v % 1 !== 0).map((v) => `${c.textContent}: ${v}`);
              });
          });
          expect(halves, `${width}px, ${dir}, ${labels}`).toEqual([]);
        }
      }
    }
  });

  test("[toast-settled] a toast that has come in holds no transform", async ({ page }) => {
    await open(page, "/components/toast");
    const levels: [string, boolean][] = [["off", false], ["subtle", false], ["wild", false], ["storm", false], ["subtle", true], ["storm", true]];
    for (const [motion, reduce] of levels) {
      await page.emulateMedia({ reducedMotion: reduce ? "reduce" : "no-preference" });
      await relook(page, { motion });
      await press(page, "Success");
      const settled = await page.locator(".glim-toast-card").first().evaluate(async (card) => {
        await Promise.all(card.getAnimations().map((a) => a.finished));
        const pin = document.createElement("div");
        pin.style.cssText = "position: fixed; inset: 0";
        card.append(pin);
        const r = pin.getBoundingClientRect();
        pin.remove();
        const view = document.documentElement;
        return { transform: getComputedStyle(card).transform, pinnedToWindow: r.width === view.clientWidth && r.height === view.clientHeight };
      });
      expect(settled, `${motion}${reduce ? ", reduced" : ""}`).toEqual({ transform: "none", pinnedToWindow: true });
    }
  });

  test("[toast-leave] a dismissed toast slides out and the ones behind close up", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "Success");
    await press(page, "Warning");
    const front = card(page, "The target is almost full");
    await front.getByRole("button", { name: "Dismiss" }).click();
    const copy = page.locator(".glim-toast-card[data-leaving]");
    await expect(copy).toHaveCount(1);
    await expect(card(page, "Settings saved").and(page.locator(":not([data-leaving])"))).not.toHaveAttribute("data-behind");
    await expect(copy).toHaveCount(0);
  });

  test("[toast-title] a title leads and the message under it reads quieter", async ({ page }) => {
    await open(page, "/components/toast");
    await press(page, "Success");
    const toast = card(page, "Settings saved");
    await expect(toast.locator(".glim-toast-title")).toHaveText("Settings saved");
    await expect(toast.locator(".glim-toast-message")).toHaveText("The new schedule runs tonight at 02:00.");
    const look = await toast.evaluate((t) => {
      const css = (sel: string) => getComputedStyle(t.querySelector(sel)!);
      return { title: css(".glim-toast-title").fontWeight, size: css(".glim-toast-message").fontSize, ink: css(".glim-toast-message").color, text: css(".glim-toast-title").color };
    });
    expect(look.title).toBe("600");
    expect(look.size).toBe("13px");
    expect(look.ink).not.toBe(look.text);
  });

  test("[toast-stack] older toasts show their edge behind the newest and fan out under the pointer", async ({ page }) => {
    await open(page, "/components/toast");
    for (const name of ["Success", "Warning", "Failure"]) await press(page, name);
    await page.mouse.move(10, 10);
    const cards = page.locator(".glim-toast-card");
    await expect(cards).toHaveCount(3);
    const boxes = () =>
      cards.evaluateAll(async (all) => {
        await Promise.all(all.flatMap((c) => c.getAnimations({ subtree: true }).map((a) => a.finished)));
        return all.map((c) => ({ top: c.getBoundingClientRect().top, bottom: c.getBoundingClientRect().bottom, behind: c.hasAttribute("data-behind") }));
      });
    const stacked = await boxes();
    expect(stacked.map((b) => b.behind)).toEqual([true, true, false]);
    const front = stacked[2]!;
    expect(front.top - stacked[1]!.top).toBeCloseTo(8, 0);
    expect(front.top - stacked[0]!.top).toBeCloseTo(16, 0);
    await cards.nth(2).hover();
    await expect.poll(async () => (await boxes())[1]!.bottom).toBeLessThanOrEqual(front.top);
    const fanned = await boxes();
    expect(fanned[0]!.bottom).toBeLessThanOrEqual(fanned[1]!.top);
  });
});

test.describe("WindowBar", () => {
  const bar = (page: Page) => stage(page, "WindowBarDemo").locator(".glim-window-bar");
  const button = (page: Page, name: string) => bar(page).getByRole("button", { name, exact: true });
  const log = (page: Page) => stage(page, "WindowBarDemo").getByRole("status");

  // A spot on the bar away from its buttons.
  const EMPTY = { x: 24, y: 20 };

  // Rests the pointer on the bar, where it stands once the page has settled.
  async function restOn(page: Page) {
    await bar(page).hover({ position: EMPTY });
    const box = (await bar(page).boundingBox())!;
    return { x: box.x + EMPTY.x, y: box.y + EMPTY.y };
  }

  test("[window-name] named after the app, no text, three buttons", async ({ page }) => {
    await open(page, "/components/window-bar");
    await expect(bar(page)).toHaveAttribute("aria-label", "Example");
    await expect(bar(page)).toHaveText("");
    await expect(bar(page).getByRole("button")).toHaveCount(3);
    for (const name of ["Minimise", "Maximise", "Close"]) await expect(button(page, name)).toHaveCount(1);
  });

  test("[window-line] the rail and the first card start on one line, a gutter under the bar", async ({ page }) => {
    await open(page, "/components/window-bar");
    const demo = stage(page, "WindowBarDemo");
    const top = async (selector: string) => (await demo.locator(selector).boundingBox())!.y;
    const bottom = await bar(page).evaluate((el) => el.getBoundingClientRect().bottom);
    expect(await top(".demo-shell-rail")).toBeCloseTo(bottom + 16, 0);
    expect(await top(".demo-shell-page .glim-panel")).toBeCloseTo(await top(".demo-shell-rail"), 0);
  });

  test("[window-order] Tab goes from minimise to maximise to close", async ({ page }) => {
    await open(page, "/components/window-bar");
    await button(page, "Minimise").focus();
    await page.keyboard.press("Tab");
    await expect(button(page, "Maximise")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(button(page, "Close")).toBeFocused();
  });

  test("[window-keys] Enter and Space act", async ({ page }) => {
    await open(page, "/components/window-bar");
    await button(page, "Minimise").focus();
    await page.keyboard.press("Enter");
    await expect(log(page)).toHaveText("Minimised");
    await button(page, "Close").focus();
    await page.keyboard.press("Space");
    await expect(log(page)).toHaveText("Closed");
  });

  test("[window-restore] a maximised window offers to restore", async ({ page }) => {
    await open(page, "/components/window-bar");
    await button(page, "Maximise").click();
    await expect(button(page, "Restore")).toHaveCount(1);
    await expect(button(page, "Maximise")).toHaveCount(0);
  });

  test("[window-tip] the name shows in the house bubble", async ({ page }) => {
    await open(page, "/components/window-bar");
    await button(page, "Close").focus();
    await expect(page.getByRole("tooltip")).toHaveText("Close");
    await expect(button(page, "Close")).not.toHaveAttribute("title", /.*/);
  });

  test("[window-drag] a press that moves drags, one that does not stays a click", async ({ page }) => {
    await open(page, "/components/window-bar");
    const { x, y } = await restOn(page);
    await page.mouse.down();
    await page.mouse.up();
    await expect(log(page)).toHaveText("Nothing yet");
    await page.mouse.down();
    await page.mouse.move(x + 30, y);
    await page.mouse.up();
    await expect(log(page)).toHaveText("Moving the window");
  });

  test("[window-drag-button] a press on a button never drags", async ({ page }) => {
    await open(page, "/components/window-bar");
    await button(page, "Minimise").hover();
    const box = (await button(page, "Minimise").boundingBox())!;
    await page.mouse.down();
    await page.mouse.move(box.x - 30, box.y + box.height / 2);
    await page.mouse.up();
    await expect(log(page)).not.toHaveText("Moving the window");
  });

  test("[window-dblclick] the bar maximises and restores, a button does not", async ({ page }) => {
    await open(page, "/components/window-bar");
    await bar(page).dblclick({ position: EMPTY });
    await expect(button(page, "Restore")).toHaveCount(1);
    await button(page, "Minimise").dblclick();
    await expect(button(page, "Restore")).toHaveCount(1);
    await bar(page).dblclick({ position: EMPTY });
    await expect(button(page, "Maximise")).toHaveCount(1);
  });
});

test.describe("Selector", () => {
  const tabs = (page: Page) => stage(page, "SelectorTabs").getByRole("tablist", { name: "Settings pages" });
  const tab = (page: Page, name: string) => tabs(page).getByRole("tab", { name });
  const theme = (page: Page) => stage(page, "SelectorPickers").getByRole("radiogroup", { name: "Theme" });
  const shown = (page: Page) => stage(page, "SelectorPickers").getByRole("group", { name: "Show" });
  const column = (page: Page) => stage(page, "SelectorTiles").getByRole("tablist", { name: "Settings pages" });
  const tile = (page: Page, name: string) => column(page).getByRole("tab", { name });
  const steps = (page: Page) => stage(page, "SelectorSteps");

  const row = (page: Page, demo: string) => stage(page, "SelectorOneRow").locator(`[data-row="${demo}"] .glim-sel`);

  // The docs page keeps its stage wide on a phone, so the demo's own box is
  // narrowed to a phone's card.
  async function narrow(page: Page) {
    await open(page, "/components/selector");
    await stage(page, "SelectorOneRow").locator("[data-row]").first().evaluate((r) => (r.parentElement!.style.width = "320px"));
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  }

  // How a strip sits: how many rows its segments take, whether it stays inside
  // its box, and for each label on screen whether it keeps to one line and
  // whether it is cut short.
  const lay = (strip: Locator) =>
    strip.evaluate((s) => {
      const segs = [...s.querySelectorAll<HTMLElement>("[data-sel-id]")];
      const labels = segs
        .map((e) => e.querySelector<HTMLElement>("[data-sel-label]"))
        .filter((l): l is HTMLElement => !!l && !l.classList.contains("glim-sr-only"));
      const box = s.parentElement!.getBoundingClientRect();
      return {
        rows: new Set(segs.map((e) => Math.round(e.getBoundingClientRect().top))).size,
        wrap: getComputedStyle(s).flexWrap,
        inside: s.getBoundingClientRect().right <= box.right + 0.5 && s.scrollWidth <= s.clientWidth,
        // Firefox counts the house font's descent past the 16px line as a pixel of overflow.
        oneLine: labels.map((l) => l.getClientRects().length === 1 && l.scrollHeight <= l.clientHeight + 1),
        cut: labels.map((l) => l.scrollWidth > l.clientWidth),
        shown: labels.length,
      };
    });

  for (const demo of ["labels", "glyphs", "cut"]) {
    test(`[sel-one-row] a narrow window keeps the strip on one row, ${demo}`, async ({ page }) => {
      await narrow(page);
      const strip = row(page, demo);
      // A strip that changes its form takes a frame or two to settle.
      await expect.poll(async () => (await lay(strip)).inside).toBe(true);
      const look = await lay(strip);
      expect(look.rows).toBe(1);
      expect(look.wrap).toBe("nowrap");
      expect(look.oneLine).toEqual(look.oneLine.map(() => true));
    });
  }

  test("[sel-one-row] labels that fit together share the row whole", async ({ page }) => {
    await narrow(page);
    const look = await lay(row(page, "labels"));
    expect(look.shown).toBe(2);
    expect(look.cut).toEqual([false, false]);
  });

  test("[sel-one-row] a strip with a glyph on every segment shows the glyphs alone", async ({ page }) => {
    await narrow(page);
    const strip = row(page, "glyphs");
    await expect.poll(async () => (await lay(strip)).shown).toBe(0);
    const dark = strip.getByRole("radio", { name: "Always the dark theme" });
    await centre(dark);
    await dark.focus();
    await expect(page.getByRole("tooltip")).toHaveText("Always the dark theme");
  });

  test("[sel-one-row] a strip with a glyph on every segment drops the glyphs before the words", async ({ page }) => {
    await narrow(page);
    const strip = row(page, "glyphs");
    const narrowing = Array.from({ length: 30 }, (_, i) => 900 - i * 20);
    const seen: string[] = [];
    for (const width of [...narrowing, ...[...narrowing].reverse()]) {
      await strip.evaluate(async (s, w) => {
        Object.assign(s.closest<HTMLElement>("[data-row]")!.parentElement!.style, { width: `${w}px`, maxWidth: "none" });
        for (let i = 0; i < 3; i++) await new Promise((done) => requestAnimationFrame(done));
      }, width);
      // A busy machine can take more than three frames to draw the new layout.
      await expect(async () => {
        const look = await lay(strip);
        expect({ rows: look.rows, inside: look.inside, cut: look.cut.includes(true) }).toEqual({ rows: 1, inside: true, cut: false });
      }, `${width}px`).toPass({ timeout: 5000 });
      const form = await strip.evaluate((s) => {
        const shows = (sel: string) => [...s.querySelectorAll(`[data-sel-id] > ${sel}`)].every((e) => e.getBoundingClientRect().width > 1);
        return [shows(":not([data-sel-label])") && "glyphs", shows("[data-sel-label]") && "words"].filter(Boolean).join(" and ");
      });
      if (seen.at(-1) !== form) seen.push(form);
    }
    expect(seen).toEqual(["glyphs and words", "words", "glyphs", "words", "glyphs and words"]);
  });

  test("[sel-hug] a strip never holds a grid wider than its box", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await open(page, "/components/selector");
    const rows = stage(page, "SelectorOneRow").locator("[data-row]");
    const widest = () => rows.evaluateAll((all) => Math.max(...all.map((r) => r.getBoundingClientRect().width)));
    expect(await widest()).toBeGreaterThan(400);
    // Reads the first layout after the change, before a second reading could shrink the strips.
    const first = await rows.first().evaluate((r) => {
      r.parentElement!.style.width = "320px";
      return Math.max(...[...r.parentElement!.children].map((c) => c.getBoundingClientRect().width));
    });
    expect(first).toBeLessThanOrEqual(320.5);
  });

  test("[sel-hug] a strip of glyphs alone is as wide as its glyphs need", async ({ page }) => {
    await narrow(page);
    const strip = row(page, "glyphs");
    await expect.poll(async () => (await lay(strip)).shown).toBe(0);
    const look = await strip.evaluate((s) => {
      const segs = [...s.querySelectorAll("[data-sel-id]")].map((b) => b.getBoundingClientRect());
      return { air: s.getBoundingClientRect().right - parseFloat(getComputedStyle(s).paddingRight) - segs.at(-1)!.right, segs: segs.map((r) => [r.width, r.height]) };
    });
    expect(look.air).toBeLessThanOrEqual(2);
    for (const [w, h] of look.segs) expect(w! - h!).toBeLessThanOrEqual(10);
  });

  test("[sel-one-row] a label of a many strip cut short keeps its whole text in the bubble", async ({ page }) => {
    await narrow(page);
    const strip = row(page, "cut");
    await expect.poll(async () => (await lay(strip)).cut).toContain(true);
    expect((await lay(strip)).shown).toBe(3);
    const long = strip.getByRole("button", { name: "Finished in the last 30 days" });
    await centre(long);
    await long.focus();
    await expect(page.getByRole("tooltip")).toHaveText("Finished in the last 30 days");
  });

  test("[sel-hug] a strip with room to spare ends where its segments do", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    for (const [path, name] of [["selector", "SelectorPickers"], ["selector", "SelectorTabs"], ["selector", "SelectorSteps"]] as const) {
      await open(page, `/components/${path}`);
      const strip = stage(page, name).locator('[data-glim="Selector"]').first();
      const { width, ends } = await strip.evaluate((s) => {
        const last = [...s.querySelectorAll("[data-sel-id]")].at(-1)!.getBoundingClientRect();
        const box = s.getBoundingClientRect();
        return { width: box.width, ends: box.right - parseFloat(getComputedStyle(s).paddingRight) - last.right };
      });
      expect(Math.abs(ends), name).toBeLessThan(2);
      const room = await stage(page, name).evaluate((s) => s.getBoundingClientRect().width);
      expect(width, name).toBeLessThan(room * 0.8);
    }
  });

  test("[sel-hug] a strip in a box sized by its content shows every label whole", async ({ page }) => {
    await open(page, "/components/selector");
    const strip = row(page, "wrapped");
    await expect.poll(() => strip.evaluate((s) => s.getBoundingClientRect().width)).toBeGreaterThan(100);
    const look = await lay(strip);
    expect(look.rows).toBe(1);
    expect(look.inside).toBe(true);
    expect(look.shown).toBe(3);
    expect(look.cut).toEqual([false, false, false]);
  });

  const box = (page: Page, demo: string) => stage(page, "SelectorOneRow").locator(`[data-row="${demo}"]`);

  // The class of the track over a run of frames, so a strip that flips
  // between its segments and its dropdown shows more than one.
  const classesOver = (strip: Locator) =>
    strip.evaluate(async (s) => {
      const seen = new Set<string>();
      for (let i = 0; i < 12; i++) {
        seen.add(s.className);
        await new Promise((done) => requestAnimationFrame(done));
      }
      return [...seen];
    });

  test("[sel-list] a strip of one whose labels do not fit becomes a dropdown of whole labels", async ({ page }) => {
    await narrow(page);
    const demo = box(page, "list");
    await expect(demo.getByRole("radiogroup")).toHaveCount(0);
    const list = demo.getByRole("combobox", { name: "Theme" });
    await expect(list).toBeVisible();
    await expect(list).toHaveText("Follow the system");
    expect(await classesOver(row(page, "list"))).toHaveLength(1);
    const edge = await demo.evaluate((d) => d.getBoundingClientRect().right);
    expect((await list.boundingBox())!.x + (await list.boundingBox())!.width).toBeLessThanOrEqual(edge + 0.5);
    await list.click();
    const options = page.getByRole("option");
    await expect(options).toHaveText(["Follow the system", "Always the light theme", "Always the dark theme"]);
    await page.getByRole("option", { name: "Always the dark theme" }).click();
    await expect(list).toHaveText("Always the dark theme");
  });

  test("[sel-list] the segments behind the dropdown take no focus and no name", async ({ page }) => {
    await narrow(page);
    const strip = row(page, "list");
    await expect(box(page, "list").getByRole("combobox")).toBeVisible();
    await expect(box(page, "list").getByRole("radio")).toHaveCount(0);
    const segs = await strip.evaluate((s) =>
      [...s.querySelectorAll<HTMLElement>("[data-sel-id]")].map((e) => ({
        hidden: e.getAttribute("aria-hidden"),
        tab: e.tabIndex,
        boxes: e.getClientRects().length,
      })),
    );
    expect(segs).toHaveLength(3);
    expect(segs).toEqual(segs.map(() => ({ hidden: "true", tab: -1, boxes: 0 })));
  });

  test("[sel-list] a strip of one comes back as segments once its labels fit", async ({ page }) => {
    await narrow(page);
    const demo = box(page, "list");
    await demo.getByRole("combobox", { name: "Theme" }).click();
    await page.getByRole("option", { name: "Always the light theme" }).click();
    await demo.evaluate((d) => (d.parentElement!.style.width = "560px"));
    const group = demo.getByRole("radiogroup", { name: "Theme" });
    await expect(group).toBeVisible();
    await expect(group.getByRole("radio", { name: "Always the light theme" })).toHaveAttribute("aria-checked", "true");
    await expect(demo.getByRole("combobox")).toHaveCount(0);
    expect(await classesOver(row(page, "list"))).toHaveLength(1);
  });

  test("[sel-list] a hugging strip of one turns into a dropdown that spans its box", async ({ page }) => {
    await narrow(page);
    const demo = box(page, "list-inline");
    const list = demo.getByRole("combobox", { name: "Theme, inline" });
    await expect(list).toBeVisible();
    const room = await demo.evaluate((d) => d.getBoundingClientRect().width);
    expect((await list.boundingBox())!.width).toBeGreaterThan(room - 2);
  });

  test("[sel-one-row] a wide window keeps the pinned widths", async ({ page }) => {
    await open(page, "/components/selector");
    const widths = await row(page, "labels")
      .getByRole("radio")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
    expect(widths[0]).toBeCloseTo(widths[1], 0);
  });

  test("[sel-numeric] a numeric id comes back as a number", async ({ page }) => {
    await open(page, "/components/selector");
    await expect(steps(page).getByRole("radio", { name: "Even" })).toHaveAttribute("aria-checked", "true");
    await steps(page).getByRole("radio", { name: "Small" }).click();
    await expect(steps(page).getByRole("radio", { name: "Small" })).toHaveAttribute("aria-checked", "true");
    await expect(steps(page).locator("output")).toHaveText("Value 9, pressed 1");
  });

  test("[sel-press] a press on the chosen segment is reported and changes nothing", async ({ page }) => {
    await open(page, "/components/selector");
    await steps(page).getByRole("radio", { name: "Even" }).click();
    await expect(steps(page).locator("output")).toHaveText("Value 5, pressed 1");
    await steps(page).getByRole("radio", { name: "Even" }).focus();
    await page.keyboard.press("Space");
    await expect(steps(page).locator("output")).toHaveText("Value 5, pressed 2");
  });

  const hinted = (page: Page) => stage(page, "SelectorHints");
  const segment = (page: Page, name: string) => hinted(page).getByRole("radio", { name });
  const mark = (page: Page, name: string) => segment(page, name).locator(".glim-info-icon");

  test("[sel-hint] an (i) after the label opens the hint and does not choose", async ({ page }) => {
    await open(page, "/components/selector");
    await centre(hinted(page));
    await mark(page, "Both").hover();
    await expect(page.locator(".glim-bubble", { hasText: "Keeps both files" })).toBeVisible();
    await mark(page, "Both").click();
    await expect(segment(page, "Both")).toHaveAttribute("aria-checked", "false");
    await segment(page, "Both").click({ position: { x: 6, y: 10 } });
    await expect(segment(page, "Both")).toHaveAttribute("aria-checked", "true");
  });

  test("[sel-hint-ink] on the chosen segment the (i) has the ink of the label", async ({ page }) => {
    await open(page, "/components/selector");
    for (const look of [{ theme: "light" }, { theme: "dark" }, { theme: "dark", rainbow: "on" }, { theme: "light", rainbow: "on" }]) {
      await relook(page, look);
      const at = JSON.stringify(look);
      const inks = await segment(page, "Newest").evaluate(async (b) => {
        await Promise.all(b.getAnimations({ subtree: true }).map((a) => a.finished));
        const probe = document.createElement("span");
        probe.style.color = "var(--accent-contrast)";
        b.append(probe);
        const fillInk = getComputedStyle(probe).color;
        probe.remove();
        return [fillInk, getComputedStyle(b).color, getComputedStyle(b.querySelector(".glim-info-icon")!).color];
      });
      expect(new Set(inks).size, `${at} ${inks}`).toBe(1);
    }
  });

  test("[sel-hint-rest] on a segment that is not chosen the (i) reads on the strip", async ({ page }) => {
    await open(page, "/components/selector");
    for (const look of [{ theme: "light" }, { theme: "dark" }, { theme: "dark", oled: true }]) {
      await relook(page, look);
      const both = mark(page, "Both");
      await both.evaluate((el) => Promise.all(el.closest("button")!.getAnimations({ subtree: true }).map((a) => a.finished)));
      await expect(both).toHaveCSS("opacity", "1");
      expect(await contrast(both.locator("svg")), JSON.stringify(look)).toBeGreaterThanOrEqual(3);
    }
  });

  test("[sel-hint-keys] with the keyboard the segment opens the hint and has it as its description", async ({ page }) => {
    await open(page, "/components/selector");
    await centre(hinted(page));
    await expect(segment(page, "Newest")).toHaveAccessibleDescription(/moves the other one to the trash/);
    await expect(hinted(page).locator("[tabindex='0'], button:not([tabindex])")).toHaveCount(1);
    await segment(page, "Newest").focus();
    await page.keyboard.press("ArrowRight");
    await expect(segment(page, "Both")).toBeFocused();
    await expect(page.locator(".glim-bubble", { hasText: "Keeps both files" })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(".glim-bubble", { hasText: "changed last" })).toBeVisible();
  });

  test("[sel-hint-off] a disabled segment says the hint in its own bubble", async ({ page }) => {
    await open(page, "/components/selector");
    await centre(hinted(page));
    await segment(page, "Ask me").hover();
    await expect(page.locator(".glim-bubble", { hasText: "Waits until you pick" })).toBeVisible();
  });

  test("[sel-attrs] a segment carries the attributes its item names", async ({ page }) => {
    await open(page, "/components/selector");
    await expect(steps(page).locator('[data-level="9"]')).toHaveAttribute("role", "radio");
    await expect(steps(page).locator('[data-level="9"]')).toHaveAccessibleName("Small");
  });

  test("[sel-tabs-role] a tab list whose chosen tab names the panel", async ({ page }) => {
    await open(page, "/components/selector");
    await expect(tabs(page).getByRole("tab")).toHaveCount(4);
    await expect(tab(page, "General")).toHaveAttribute("aria-selected", "true");
    await expect(tab(page, "Look")).toHaveAttribute("aria-selected", "false");
    await tab(page, "Look").click();
    const panel = stage(page, "SelectorTabs").getByRole("tabpanel", { name: "Look" });
    await expect(panel).toHaveText("The Look page.");
    await expect(tab(page, "Look")).toHaveAttribute("aria-controls", (await panel.getAttribute("id"))!);
  });

  test("[sel-one-stop] the strip is one tab stop", async ({ page }) => {
    await open(page, "/components/selector");
    await tab(page, "Storage").click();
    await expect(tabs(page).locator('[tabindex="0"]')).toHaveCount(1);
    await expect(tabs(page).locator('[tabindex="0"]')).toHaveAccessibleName("Storage");
  });

  test("[sel-arrows] the arrows move and choose, and wrap", async ({ page }) => {
    await open(page, "/components/selector");
    await tab(page, "General").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "Look")).toBeFocused();
    await expect(tab(page, "Look")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(tab(page, "Notifications")).toBeFocused();
    await expect(tab(page, "Notifications")).toHaveAttribute("aria-selected", "true");
  });

  test("[sel-home-end] Home and End jump to the ends", async ({ page }) => {
    await open(page, "/components/selector");
    await tab(page, "General").focus();
    await page.keyboard.press("End");
    await expect(tab(page, "Notifications")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(tab(page, "General")).toBeFocused();
    await expect(tab(page, "General")).toHaveAttribute("aria-selected", "true");
  });

  test("[sel-rtl] ArrowLeft goes forward right to left", async ({ page }) => {
    await open(page, "/components/selector");
    await stage(page, "SelectorTabs").evaluate((el) => el.setAttribute("dir", "rtl"));
    await tab(page, "General").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(tab(page, "Look")).toBeFocused();
  });

  test("[sel-manual] a manual strip moves the focus and chooses on Space", async ({ page }) => {
    await open(page, "/components/selector");
    const dark = theme(page).getByRole("radio", { name: "Dark" });
    const system = theme(page).getByRole("radio", { name: "System" });
    await dark.focus();
    await page.keyboard.press("ArrowRight");
    await expect(system).toBeFocused();
    await expect(dark).toHaveAttribute("aria-checked", "true");
    await expect(system).toHaveAttribute("aria-checked", "false");
    await page.keyboard.press("Space");
    await expect(system).toHaveAttribute("aria-checked", "true");
    await expect(dark).toHaveAttribute("aria-checked", "false");
  });

  test("[sel-many] each segment toggles on its own", async ({ page }) => {
    await open(page, "/components/selector");
    const running = shown(page).getByRole("button", { name: "Running" });
    const stopped = shown(page).getByRole("button", { name: "Stopped" });
    const paused = shown(page).getByRole("button", { name: "Paused" });
    await expect(running).toHaveAttribute("aria-pressed", "true");
    await stopped.focus();
    await page.keyboard.press("Space");
    await expect(stopped).toHaveAttribute("aria-pressed", "true");
    await running.click();
    await expect(running).toHaveAttribute("aria-pressed", "false");
    await expect(paused).toHaveAttribute("aria-pressed", "true");
  });

  test("[sel-disabled] a disabled segment is skipped and says why", async ({ page }) => {
    await open(page, "/components/selector");
    const failed = shown(page).getByRole("button", { name: "Failed" });
    await expect(failed).toBeDisabled();
    await expect(failed).toHaveAccessibleDescription("Nothing has failed");
    await shown(page).getByRole("button", { name: "Paused" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(shown(page).getByRole("button", { name: "Running" })).toBeFocused();
  });

  test("[sel-name] a hidden label stays the name and shows in the bubble", async ({ page }) => {
    await open(page, "/components/selector", { labels: "glyph" });
    const look = tab(page, "Look");
    await expect(look).toHaveCount(1);
    const shownText = await look.evaluate((b) => [...b.querySelectorAll("*")].some((e) => e.textContent === "Look"));
    expect(shownText).toBe(false);
    await centre(look);
    await look.focus();
    await expect(page.getByRole("tooltip")).toHaveText("Look");
  });

  test("[sel-equal] pinned segments are as wide as the longest label and fill the groove", async ({ page }) => {
    await open(page, "/components/selector");
    const boxes = await theme(page)
      .getByRole("radio")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ left: r.left, right: r.right, width: r.width })));
    for (const b of boxes) expect(b.width).toBeCloseTo(boxes[0].width, 0);
    const needs = await theme(page)
      .getByRole("radio")
      .evaluateAll((els) =>
        els.map((e) => {
          const s = getComputedStyle(e);
          const parts = [...e.children].map((c) => c.getBoundingClientRect());
          return Math.max(...parts.map((p) => p.right)) - Math.min(...parts.map((p) => p.left)) + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight);
        }),
      );
    expect(Math.abs(boxes[0].width - Math.max(...needs))).toBeLessThan(3);
    const track = (await theme(page).evaluate((t) => {
      const r = t.getBoundingClientRect();
      const s = getComputedStyle(t);
      return { left: r.left + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.paddingRight) };
    }))!;
    expect(boxes[0].left).toBeCloseTo(track.left, 0);
    expect(boxes.at(-1)!.right).toBeCloseTo(track.right, 0);
  });

  test("[sel-colour] tabs and selectors take colours of their own", async ({ page }) => {
    await open(page, "/components/selector", { rainbow: "on" });
    const glyph = (name: string) => tab(page, name).locator("svg").evaluate((s) => getComputedStyle(s).color);
    expect(await glyph("Look")).toBe(await glyph("Storage"));
    const reached = async (name: string) => {
      await tab(page, name).hover();
      return glyph(name);
    };
    expect(await reached("Look")).not.toBe(await reached("Storage"));
    const fill = (el: Locator) => el.evaluate((b) => getComputedStyle(b).backgroundColor);
    expect(await fill(theme(page).locator(".glim-sel-thumb"))).not.toBe(await fill(shown(page).getByRole("button", { name: "Running" })));
  });

  test("[tiles-role] a vertical tab list of links", async ({ page }) => {
    await open(page, "/components/selector");
    await expect(column(page)).toHaveAttribute("aria-orientation", "vertical");
    await expect(tile(page, "General")).toHaveAttribute("aria-selected", "true");
    await expect(tile(page, "General")).toHaveAttribute("aria-current", "page");
    await expect(tile(page, "Look")).not.toHaveAttribute("aria-current", /.*/);
  });

  test("[tiles-arrows] the arrows move the focus, not the page", async ({ page }) => {
    await open(page, "/components/selector");
    await tile(page, "General").focus();
    await page.keyboard.press("ArrowDown");
    await expect(tile(page, "Look")).toBeFocused();
    await page.keyboard.press("End");
    await expect(tile(page, "App")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(tile(page, "General")).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(tile(page, "App")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(tile(page, "General")).toBeFocused();
    await expect(tile(page, "General")).toHaveAttribute("aria-selected", "true");
  });

  test("[tiles-open] Enter and Space open the page", async ({ page }) => {
    await open(page, "/components/selector");
    const before = page.url();
    await tile(page, "General").focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(tile(page, "Look")).toHaveAttribute("aria-current", "page");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Space");
    await expect(tile(page, "Storage locations")).toHaveAttribute("aria-current", "page");
    await expect(stage(page, "SelectorTiles")).toContainText("The Storage locations page.");
    expect(page.url()).toBe(before);
  });

  test("[tiles-link] every tile links to its page", async ({ page }) => {
    await open(page, "/components/selector");
    await expect(tile(page, "Security")).toHaveAttribute("href", "#/settings/security");
    expect(await column(page).locator("a[href]").count()).toBe(6);
  });

  test("[tiles-glyph] glyph mode narrows the column and keeps the names", async ({ page }) => {
    await open(page, "/components/selector", { labels: "glyph" });
    // 3.25rem against 12.75rem with words.
    expect(await column(page).evaluate((c) => c.getBoundingClientRect().width)).toBeLessThan(60);
    await centre(tile(page, "Look"));
    await tile(page, "Look").focus();
    await expect(page.getByRole("tooltip")).toHaveText("Look");
  });

  test("[sel-glide] the fill glides under the new choice and the panel comes in from its side", async ({ page }) => {
    await open(page, "/components/selector");
    const thumb = tabs(page).locator(".glim-sel-thumb");
    const under = async (name: string) => {
      await expect(thumb).toHaveAttribute("data-placed", "");
      // The web font may land mid-glide and start it again, so this waits for the place and not for the animation.
      await expect
        .poll(async () => {
          const [a, b] = await Promise.all([thumb.boundingBox(), tab(page, name).boundingBox()]);
          return Math.max(Math.abs(a!.x - b!.x), Math.abs(a!.width - b!.width));
        })
        .toBeLessThan(0.5);
    };
    await under("General");
    await expect.poll(() => tab(page, "General").evaluate((t) => getComputedStyle(t).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    await tab(page, "Storage").click();
    await under("Storage");
    const panel = stage(page, "SelectorTabs").getByRole("tabpanel");
    await tab(page, "General").click();
    await expect(panel).toHaveCSS("--tab-dir", "-1");
  });

  test("[sel-direction] the fill follows its segment when the page turns right to left", async ({ page }) => {
    await open(page, "/components/selector");
    const thumb = tabs(page).locator(".glim-sel-thumb");
    await expect(thumb).toHaveAttribute("data-placed", "");
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    await expect.poll(async () => {
      const [a, b] = await Promise.all([thumb.boundingBox(), tab(page, "General").boundingBox()]);
      return Math.abs(Math.round(a!.x - b!.x));
    }).toBe(0);
  });

  test("[sel-labels] a strip with its own label mode keeps it under any setting", async ({ page }) => {
    await open(page, "/components/selector", { labels: "glyph" });
    const light = theme(page).getByRole("radio", { name: "Light" });
    await expect(light.locator(".glim-sel-label")).toHaveText("Light");
    await expect(light.locator("svg")).toHaveCount(1);
    await expect(tab(page, "General").locator(".glim-sel-label")).toHaveCount(0);
  });

  test("[tiles-height] the tiles share the column's height", async ({ page }) => {
    await open(page, "/components/selector");
    const heights = await column(page)
      .getByRole("tab")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    for (const h of heights) {
      expect(h).toBeGreaterThanOrEqual(40);
      expect(h).toBeCloseTo(heights[0], 0);
    }
    const sum = heights.reduce((a, b) => a + b, 0) + 4 * (heights.length - 1);
    expect(sum).toBeCloseTo(await column(page).evaluate((c) => c.clientHeight), 0);
  });
});

test.describe("UnitField", () => {
  const demo = (page: Page) => stage(page, "UnitFieldBasic");
  const box = (page: Page) => demo(page).locator(".glim-unit-field").first();
  const amount = (page: Page) => demo(page).getByRole("spinbutton", { name: "Time limit" });
  const unit = (page: Page) => box(page).getByRole("combobox");
  const shown = (page: Page) => box(page).locator(".glim-select-value > *").first();
  const said = (page: Page) => demo(page).locator(".rate-field-said");

  async function pick(page: Page, name: string) {
    await unit(page).click();
    await page.getByRole("option", { name }).click();
  }

  for (const dir of ["ltr", "rtl"] as const) {
    test(`[unit-inside] the unit stands at the field's end, as far from it as from the edges above and below, and describes the number, ${dir}`, async ({ page }) => {
      if (dir === "rtl") await rightToLeft(page);
      await open(page, "/components/unit-field");
      await expect(amount(page)).toHaveValue("5");
      await expect(shown(page)).toHaveText("minutes");
      await expect(amount(page)).toHaveAccessibleDescription("minutes");
      const whole = (await box(page).boundingBox())!;
      const n = (await amount(page).boundingBox())!;
      const u = (await unit(page).boundingBox())!;
      const end = dir === "ltr" ? whole.x + whole.width - (u.x + u.width) : u.x - whole.x;
      expect(Math.abs(end - (u.y - whole.y))).toBeLessThanOrEqual(1);
      expect(Math.abs(end - (whole.y + whole.height - (u.y + u.height)))).toBeLessThanOrEqual(1);
      if (dir === "ltr") expect(n.x + n.width).toBeLessThanOrEqual(u.x + 1);
      else expect(n.x).toBeGreaterThanOrEqual(u.x + u.width - 1);
    });
  }

  test("[unit-no-arrows] a field whose unit can be picked has no arrows, and one with a fixed unit keeps them", async ({ page }) => {
    await open(page, "/components/unit-field");
    const group = stage(page, "UnitFieldGroup");
    await expect(group.locator(".glim-unit-field").first()).toBeVisible();
    await expect(group.locator(".glim-unit-field .glim-num-step")).toHaveCount(0);
    await expect(group.locator(".glim-num-wrap:not(.glim-unit-field)").first().locator(".glim-num-step")).toHaveCount(2);
  });

  test("[unit-steps] the arrow keys and the wheel step the number, the wheel only with the focus", async ({ page }) => {
    await open(page, "/components/unit-field");
    await amount(page).hover();
    await page.mouse.wheel(0, -100);
    await expect(amount(page)).toHaveValue("5");
    await amount(page).focus();
    await amount(page).hover();
    const scrolled = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, -100);
    await expect(said(page)).toHaveText("6 minute");
    await page.mouse.wheel(0, 100);
    await expect(said(page)).toHaveText("5 minute");
    expect(await page.evaluate(() => scrollY)).toBe(scrolled);
    await page.keyboard.press("ArrowUp");
    await expect(said(page)).toHaveText("6 minute");
    await page.keyboard.press("ArrowDown");
    await expect(said(page)).toHaveText("5 minute");
  });

  test("[unit-pick] another unit keeps the number and the width", async ({ page }) => {
    await open(page, "/components/unit-field");
    const width = (await box(page).boundingBox())!.width;
    await unit(page).focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => listHasFocus(page)).toBe(true);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(said(page)).toHaveText("5 hour");
    await expect(amount(page)).toHaveValue("5");
    expect((await box(page).boundingBox())!.width).toBeCloseTo(width, 0);
    await pick(page, "days");
    expect((await box(page).boundingBox())!.width).toBeCloseTo(width, 0);
  });

  for (const dir of ["ltr", "rtl"] as const) {
    test(`[unit-list] the units hang below the field and end where it ends, ${dir}`, async ({ page }) => {
      if (dir === "rtl") await rightToLeft(page);
      await open(page, "/components/unit-field");
      const group = stage(page, "UnitFieldGroup");
      for (const width of [1620, 800, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const field = group.locator(".glim-unit-field").first();
        await centre(field);
        await field.getByRole("combobox").click();
        const list = page.getByRole("listbox");
        await expect(list).toBeVisible();
        await settled(list);
        const l = (await list.boundingBox())!;
        const f = (await field.boundingBox())!;
        const around = (await group.boundingBox())!;
        expect(Math.abs(dir === "ltr" ? l.x + l.width - (f.x + f.width) : l.x - f.x), `${width}`).toBeLessThanOrEqual(1);
        expect(l.y).toBeGreaterThanOrEqual(f.y + f.height);
        expect(l.x).toBeGreaterThanOrEqual(around.x);
        expect(l.x + l.width).toBeLessThanOrEqual(around.x + around.width);
        await page.keyboard.press("Escape");
        await expect(list).toBeHidden();
      }
    });
  }

  test("[unit-group] the number fields of a group share one width and break together", async ({ page }) => {
    await open(page, "/components/unit-field");
    const rows = stage(page, "UnitFieldGroup").locator(".glim-field-row");
    const look = () =>
      rows.evaluateAll((all) =>
        all.map((r) => {
          const name = r.querySelector(".glim-field-row-name")!.getBoundingClientRect();
          const field = r.querySelector(".glim-num-wrap")!.getBoundingClientRect();
          return { under: field.top >= name.bottom, width: Math.round(field.width) };
        }),
      );
    const under = async () => [...new Set((await look()).map((r) => r.under))];
    await page.setViewportSize({ width: 1620, height: 900 });
    await expect.poll(under).toEqual([false]);
    for (const width of [480, 430, 410, 390, 360, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(async () => new Set((await look()).map((r) => JSON.stringify(r))).size, `${width}`).toBe(1);
    }
    await expect.poll(under).toEqual([true]);
  });

  test("[unit-tab] Tab goes from the number to the unit", async ({ page }) => {
    await open(page, "/components/unit-field");
    await amount(page).focus();
    await page.keyboard.press("Tab");
    await expect(unit(page)).toBeFocused();
    await expect(unit(page)).toHaveAccessibleName(/Unit/);
  });

  test("[unit-typed] the app hears whole numbers, and an emptied field comes back", async ({ page }) => {
    await open(page, "/components/unit-field");
    await amount(page).fill("45");
    await expect(said(page)).toHaveText("45 minute");
    await amount(page).fill("");
    await expect(amount(page)).toHaveValue("");
    await expect(said(page)).toHaveText("0 minute");
    await amount(page).blur();
    await expect(amount(page)).toHaveValue("0");
    await amount(page).focus();
    await page.keyboard.press("ArrowUp");
    await expect(said(page)).toHaveText("1 minute");
    await expect(shown(page)).toHaveText("minute");
  });

  test("[unit-error] the app's reason stands under the field", async ({ page }) => {
    await open(page, "/components/unit-field");
    await amount(page).fill("8");
    await expect(amount(page)).not.toHaveAttribute("aria-invalid", "true");
    await pick(page, "days");
    const error = demo(page).locator(".glim-field-error");
    await expect(error).toHaveText("A run ends after seven days at the latest.");
    await expect(amount(page)).toHaveAttribute("aria-invalid", "true");
    expect(await amount(page).getAttribute("aria-describedby")).toContain((await error.getAttribute("id"))!);
    expect((await error.boundingBox())!.y).toBeGreaterThanOrEqual((await box(page).boundingBox())!.y + (await box(page).boundingBox())!.height);
  });

  test("[unit-disabled] a disabled field refuses both", async ({ page }) => {
    await open(page, "/components/unit-field");
    const field = demo(page).locator(".glim-unit-field").nth(1);
    await expect(field.getByRole("spinbutton")).toBeDisabled();
    await expect(field.getByRole("combobox")).toBeDisabled();
    await expect(field.locator(".glim-select-value > *").first()).toHaveText("seconds");
  });

  test("[unit-touch] under a finger the unit is as tall as a button and reaches the field's end", async ({ browser, browserName }) => {
    test.skip(browserName === "firefox", "Firefox has no touch emulation");
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await open(page, "/components/unit-field");
    const u = (await unit(page).boundingBox())!;
    const whole = (await box(page).boundingBox())!;
    expect(u.height).toBe((await amount(page).boundingBox())!.height);
    expect(Math.abs(whole.x + whole.width - (u.x + u.width))).toBeLessThanOrEqual(1);
    expect(await unit(page).evaluate((e) => [...e.children].every((c) => c.scrollWidth <= c.clientWidth + 1))).toBe(true);
    await context.close();
  });
});

test.describe("RateField", () => {
  const demo = (page: Page) => stage(page, "RateFieldBasic");
  const field = (page: Page) => demo(page).getByRole("spinbutton", { name: "Bandwidth limit" });
  const unit = (page: Page) => demo(page).locator(".glim-num-unit").first();
  const said = (page: Page) => demo(page).locator(".rate-field-said");
  const steps = (page: Page) => demo(page).locator(".glim-rate").first().locator(".glim-num-step");

  test("[rate-unit] the unit stands inside the field in front of the arrows and describes it", async ({ page }) => {
    await open(page, "/components/rate-field");
    await expect(field(page)).toHaveValue("750");
    await expect(unit(page)).toHaveText("KB/s");
    const id = await unit(page).getAttribute("id");
    await expect(field(page)).toHaveAttribute("aria-describedby", new RegExp(`(^| )${id}( |$)`));
    const f = (await field(page).boundingBox())!;
    const u = (await unit(page).boundingBox())!;
    const arrows = (await demo(page).locator(".glim-num-steppers").first().boundingBox())!;
    expect(u.x).toBeGreaterThan(f.x);
    expect(u.x + u.width).toBeLessThanOrEqual(arrows.x + 1);
  });

  test("[rate-unit-room] every language's units fit between the amount and the arrows", async ({ page }) => {
    await open(page, "/components/rate-field");
    const units = COMPONENT_LANGUAGES.map((lang) => {
      const { kb, mb } = componentText(lang).rateField;
      return [lang, kb, mb, MBIT_RATE].join("\t");
    });
    const overlaps = await demo(page)
      .locator(".glim-num-wrap")
      .first()
      .evaluate((wrap, rows) => {
        const input = wrap.querySelector<HTMLInputElement>(".glim-num-field")!;
        const unit = wrap.querySelector<HTMLElement>(".glim-num-unit")!;
        const bad: string[] = [];
        for (const row of rows) {
          const [lang, ...texts] = row.split("\t");
          wrap.setAttribute("lang", lang);
          for (const text of texts) {
            unit.textContent = text;
            const room = parseFloat(getComputedStyle(input).paddingInlineEnd);
            const free = input.getBoundingClientRect().right - room;
            if (unit.getBoundingClientRect().left < free - 0.5) bad.push(`${lang} ${text}`);
          }
        }
        return bad;
      }, units);
    expect(overlaps).toEqual([]);
  });

  test("[rate-climb] past 950 KB/s the field turns into MB/s", async ({ page }) => {
    await open(page, "/components/rate-field");
    await field(page).focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowUp");
    await expect(field(page)).toHaveValue("950");
    await page.keyboard.press("ArrowUp");
    await expect(field(page)).toHaveValue("1");
    await expect(unit(page)).toHaveText("MB/s");
    await expect(said(page)).toHaveText("rclone: 1M");
    await steps(page).first().click();
    await expect(field(page)).toHaveValue("1.5");
    await expect(said(page)).toHaveText("rclone: 1536k");
  });

  test("[rate-down] down from 1 MB/s goes back to KB/s", async ({ page }) => {
    await open(page, "/components/rate-field");
    await field(page).focus();
    for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowUp");
    await expect(unit(page)).toHaveText("MB/s");
    await page.keyboard.press("ArrowDown");
    await expect(field(page)).toHaveValue("950");
    await expect(unit(page)).toHaveText("KB/s");
  });

  test("[rate-none] no limit is an empty field, and nothing lies below it", async ({ page }) => {
    await open(page, "/components/rate-field");
    await field(page).fill("");
    await expect(said(page)).toHaveText("rclone: off");
    await field(page).blur();
    await expect(field(page)).toHaveValue("");
    await expect(field(page)).toHaveAttribute("placeholder", "No limit");
    await expect(unit(page)).toBeHidden();
    await expect(steps(page).last()).toBeDisabled();
    await expect(steps(page).first()).toBeEnabled();
  });

  test("[rate-typed] a typed amount counts in the unit shown and reads in the one that fits once left", async ({ page }) => {
    await open(page, "/components/rate-field");
    await field(page).fill("2048");
    await expect(field(page)).toHaveValue("2048");
    await expect(unit(page)).toHaveText("KB/s");
    await expect(said(page)).toHaveText("rclone: 2M");
    await field(page).blur();
    await expect(field(page)).toHaveValue("2");
    await expect(unit(page)).toHaveText("MB/s");
    await field(page).fill("0.5");
    await field(page).blur();
    await expect(field(page)).toHaveValue("512");
    await expect(unit(page)).toHaveText("KB/s");
  });

  test("[rate-wheel] the wheel climbs the same steps, and the page stays", async ({ page }) => {
    await open(page, "/components/rate-field");
    await field(page).focus();
    await field(page).hover();
    const top = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, -100);
    await expect(field(page)).toHaveValue("800");
    await page.mouse.wheel(0, 100);
    await page.mouse.wheel(0, 100);
    await expect(field(page)).toHaveValue("700");
    expect(await page.evaluate(() => scrollY)).toBe(top);
  });

  test("[rate-bits] in an app that shows bits the field steps by round Mbit/s and hands on KB/s", async ({ page }) => {
    await open(page, "/components/speed-unit-choice");
    const demo = stage(page, "SpeedUnitChoiceBasic");
    const field = demo.getByRole("spinbutton", { name: "Bandwidth limit" });
    const unit = demo.locator(".glim-num-unit");
    await demo.getByRole("radio", { name: "Mbit/s" }).click();
    await expect(field).toHaveValue("100");
    await expect(unit).toHaveText("Mbit/s");
    await field.focus();
    await page.keyboard.press("ArrowUp");
    await expect(field).toHaveValue("110");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(field).toHaveValue("99");
    await field.fill("0.1");
    await field.blur();
    await expect(field).toHaveValue("0.1");
    await demo.getByRole("radio", { name: "MB/s" }).click();
    await expect(field).toHaveValue("12");
    await expect(unit).toHaveText("KB/s");
  });

  test("[rate-timetable] a timetable stands as written until one limit takes its place", async ({ page }) => {
    await open(page, "/components/rate-field");
    const night = demo(page).locator('[data-glim="FieldRow"]').filter({ hasText: "Night limit" });
    await expect(night.locator("code")).toHaveText("08:00,8M 23:00,off");
    await expect(night.locator("input")).toHaveCount(0);
    await night.getByRole("button", { name: "Set one limit" }).click();
    await expect(night.getByRole("spinbutton", { name: "Night limit" })).toHaveValue("");
    await expect(night.locator("code")).toHaveCount(0);
  });
});

test.describe("NumberField", () => {
  test("[num-focus] focus shows in the fill, without a ring", async ({ page }) => {
    await open(page, "/components/number-field");
    const box = page.locator("[data-demo] input[type=number]").first();
    const ground = () => box.evaluate((e) => getComputedStyle(e.parentElement!).backgroundColor);
    const rest = await ground();
    await box.focus();
    expect(await box.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("none");
    await expect.poll(ground).not.toBe(rest);
  });

  const field = (page: Page) => stage(page, "NumberFieldBasic").getByRole("spinbutton", { name: "Snapshots to keep" });
  const said = (page: Page) => stage(page, "NumberFieldBasic").locator("p");
  const arrows = (page: Page) => stage(page, "NumberFieldBasic").locator(".glim-num-wrap").first().locator(".glim-num-step");
  const overdue = (page: Page) => stage(page, "NumberFieldBasic").getByRole("spinbutton", { name: "Overdue after" });

  test("[num-role] a spinbutton with its range", async ({ page }) => {
    await open(page, "/components/number-field");
    await expect(field(page)).toHaveValue("7");
    await expect(field(page)).toHaveAttribute("min", "1");
    await expect(field(page)).toHaveAttribute("max", "30");
  });

  test("[num-arrows] the arrow keys step", async ({ page }) => {
    await open(page, "/components/number-field");
    await field(page).focus();
    await page.keyboard.press("ArrowUp");
    await expect(said(page)).toHaveText("Keeps 8 snapshots.");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(said(page)).toHaveText("Keeps 6 snapshots.");
  });

  test("[num-steppers] the arrows step and keep the focus", async ({ page }) => {
    await open(page, "/components/number-field");
    await field(page).focus();
    await arrows(page).first().click();
    await expect(said(page)).toHaveText("Keeps 8 snapshots.");
    await arrows(page).last().click();
    await arrows(page).last().click();
    await expect(said(page)).toHaveText("Keeps 6 snapshots.");
    await expect(field(page)).toBeFocused();
  });

  test("[num-ends] the up arrow greys out at the maximum", async ({ page }) => {
    await open(page, "/components/number-field");
    await field(page).fill("30");
    await expect(arrows(page).first()).toBeDisabled();
    await expect(arrows(page).last()).toBeEnabled();
    await arrows(page).first().click({ force: true });
    await expect(field(page)).toHaveValue("30");
  });

  test("[num-wheel] the wheel steps a focused field", async ({ page }) => {
    await open(page, "/components/number-field");
    await field(page).focus();
    await field(page).hover();
    const top = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, -100);
    await expect(said(page)).toHaveText("Keeps 8 snapshots.");
    await page.mouse.wheel(0, 100);
    await page.mouse.wheel(0, 100);
    await expect(said(page)).toHaveText("Keeps 6 snapshots.");
    expect(await page.evaluate(() => scrollY)).toBe(top);
  });

  test("[num-wheel-hover] the wheel leaves a field without focus alone", async ({ page }) => {
    await open(page, "/components/number-field");
    await page.locator("main h1").click();
    await field(page).hover();
    await page.mouse.wheel(0, -100);
    await expect(field(page)).toHaveValue("7");
  });

  test("[num-hidden] the arrows are out of the tab order and the tree", async ({ page }) => {
    await open(page, "/components/number-field");
    await expect(stage(page, "NumberFieldBasic").locator(".glim-num-steppers").first()).toHaveAttribute("aria-hidden", "true");
    await field(page).focus();
    await page.keyboard.press("Tab");
    const landed = await page.evaluate(() => document.activeElement?.className ?? "");
    expect(landed).not.toContain("glim-num-step");
  });

  test("[num-unit] a unit stands inside the field in front of the arrows and describes it", async ({ page }) => {
    await open(page, "/components/number-field");
    const wrap = stage(page, "NumberFieldBasic").locator(".glim-num-wrap").nth(1);
    const unit = wrap.locator(".glim-num-unit");
    await expect(unit).toHaveText("days");
    await expect(overdue(page)).toHaveAccessibleDescription("days");
    const f = (await overdue(page).boundingBox())!;
    const u = (await unit.boundingBox())!;
    const steps = (await wrap.locator(".glim-num-steppers").boundingBox())!;
    expect(u.x).toBeGreaterThan(f.x);
    expect(u.x + u.width).toBeLessThanOrEqual(steps.x + 1);
    expect(f.width).toBeCloseTo(9 * 16, 0);
    const ink = await unit.evaluate((e) => getComputedStyle(e).color);
    expect(ink).not.toBe(await overdue(page).evaluate((e) => getComputedStyle(e).color));
  });

  test("[num-unit-empty] an emptied field shows its placeholder where the unit was", async ({ page }) => {
    await open(page, "/components/rate-field");
    const demo = stage(page, "RateFieldBasic");
    const field = demo.getByRole("spinbutton", { name: "Bandwidth limit" });
    const unit = demo.locator(".glim-num-unit").first();
    await field.fill("");
    await expect(unit).toBeHidden();
    await expect(field).toHaveAttribute("placeholder", "No limit");
    await field.pressSequentially("5");
    await expect(unit).toBeVisible();
  });
});

test.describe("SidebarRow", () => {
  const rail = (page: Page) => stage(page, "SidebarRail").getByRole("navigation", { name: "Main" });
  const row = (page: Page, name: string | RegExp) => rail(page).getByRole("link", { name });

  test("[nav-current] the showing destination is the current page", async ({ page }) => {
    await open(page, "/components/sidebar-row");
    await expect(row(page, "Overview")).toHaveAttribute("aria-current", "page");
    await expect(rail(page).locator('[aria-current="page"]')).toHaveCount(1);
  });

  test("[nav-enter] Enter follows the link", async ({ page }) => {
    await open(page, "/components/sidebar-row");
    await row(page, "Restore").focus();
    await page.keyboard.press("Enter");
    await expect(row(page, "Restore")).toHaveAttribute("aria-current", "page");
    await expect(row(page, "Overview")).not.toHaveAttribute("aria-current", /.*/);
  });

  test("[nav-name] a hidden name stays the link's name", async ({ page }) => {
    await open(page, "/components/sidebar-row", { labels: "glyph" });
    await expect(row(page, "Settings")).toHaveCount(1);
    const box = await row(page, "Settings").locator(".glim-sr-only").evaluate((s) => s.getBoundingClientRect().width);
    expect(box).toBeLessThanOrEqual(1);
  });

  test("[nav-tip] the name shows in the bubble on keyboard focus", async ({ page }) => {
    await open(page, "/components/sidebar-row", { labels: "glyph" });
    await centre(row(page, "Restore"));
    await row(page, "Restore").focus();
    await expect(page.getByRole("tooltip")).toHaveText("Restore");
  });

  test("[nav-count] the count is read in words", async ({ page }) => {
    await open(page, "/components/sidebar-row");
    await expect(row(page, "Backups 3 need attention")).toHaveCount(1);
    await expect(row(page, /Backups/).locator(".glim-nav-count")).toHaveAttribute("aria-hidden", "true");
  });
});

test.describe("SettingsNav", () => {
  const FLAT = { layout: "flat" };
  const nav = (page: Page) => stage(page, "SettingsNavBasic").getByRole("navigation", { name: "Settings" });
  const row = (page: Page, name: string) => nav(page).getByRole("link", { name, exact: true });
  const phone = (page: Page) => stage(page, "SettingsNavPhone");
  const texts = (links: Locator) => links.evaluateAll((els) => els.map((e) => e.textContent!.trim()));
  const names = (page: Page) => texts(nav(page).getByRole("link"));
  const DEFAULT_ORDER = ["General", "Look", "Notifications", "Sync", "Safety net", "Targets", "Security", "Apps", "Info"];

  for (const look of [undefined, FLAT]) {
    const named = look ? "without cards" : "with cards";
    test(`[settings-current] the showing page is the current page, and no other, ${named}`, async ({ page }) => {
      await open(page, "/components/settings-nav", look);
      await expect(row(page, "General")).toHaveAttribute("aria-current", "page");
      await expect(nav(page).locator('[aria-current="page"]')).toHaveCount(1);
    });

    test(`[settings-glyph] a resting glyph is muted and takes its colour under the pointer, ${named}`, async ({ page }) => {
      await open(page, "/components/settings-nav", look);
      const glyph = row(page, "Look").locator("svg").first();
      const muted = await row(page, "Look").evaluate((el) => {
        const probe = document.createElement("span");
        probe.style.color = "var(--stone-text-muted)";
        el.append(probe);
        const colour = getComputedStyle(probe).color;
        probe.remove();
        return colour;
      });
      expect(await glyph.evaluate((g) => getComputedStyle(g).color)).toBe(muted);
      await row(page, "Look").hover();
      await expect.poll(() => glyph.evaluate((g) => getComputedStyle(g).color)).not.toBe(muted);
    });

    test(`[settings-open] a click opens the page, and the row keeps its address, ${named}`, async ({ page }) => {
      await open(page, "/components/settings-nav", look);
      await expect(row(page, "Targets")).toHaveAttribute("href", "#/settings/targets");
      await row(page, "Targets").click();
      await expect(row(page, "Targets")).toHaveAttribute("aria-current", "page");
      await expect(row(page, "General")).not.toHaveAttribute("aria-current", /.*/);
      await expect(page).toHaveURL(/#\/components\/settings-nav/);
    });

    test(`[settings-top] the first page starts on the column's top line and stays there while the page scrolls, ${named}`, async ({ page }) => {
      await open(page, "/components/settings-nav", look);
      // The stage turns into an app's settings column: a box that scrolls, with
      // the gutter above the list and a page longer than the list.
      const tops = await stage(page, "SettingsNavBasic").evaluate(async (column) => {
        column.style.cssText = "display: block; height: 24rem; overflow-y: auto; padding: var(--page-gutter) 0 0";
        column.querySelector<HTMLElement>(".glim-settings-page")!.style.minHeight = "200rem";
        const nav = column.querySelector(".glim-settings-nav")!;
        const line = () => column.getBoundingClientRect().top + parseFloat(getComputedStyle(column).paddingTop);
        const below = () => nav.firstElementChild!.getBoundingClientRect().top - line();
        const rest = below();
        column.scrollTop = 400;
        await new Promise(requestAnimationFrame);
        return { rest, scrolled: below(), position: getComputedStyle(nav).position };
      });
      expect(Math.abs(tops.rest)).toBeLessThanOrEqual(1);
      expect(Math.abs(tops.scrolled)).toBeLessThanOrEqual(1);
      expect(tops.position).toBe("sticky");
    });

    // Under a head in a window 560px high the list has less room than the
    // window is high.
    for (const scroller of ["window", "box"] as const) {
      test(`[settings-room] in a low window under a head the list ends at the foot of the ${scroller} and scrolls to its last page alone, ${named}`, async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 560 });
        await open(page, "/components/settings-nav", look);
        const column = stage(page, "SettingsNavBasic");
        const nav = column.locator(".glim-settings-nav");
        await column.evaluate((column, scroller) => {
          document.body.append(column);
          column.style.cssText =
            scroller === "window"
              ? "display: block; position: absolute; inset: 0 0 auto; padding: 12rem 1rem 0"
              : "display: block; position: fixed; inset: 0; overflow-y: auto; padding: 12rem 1rem 0";
          column.querySelector<HTMLElement>(".glim-settings-page")!.style.minHeight = "200rem";
        }, scroller);
        const foot = await column.evaluate((column, scroller) => (scroller === "window" ? document.documentElement.clientHeight : column.getBoundingClientRect().bottom), scroller);
        // The room is measured on the frame after the layout moves.
        await expect.poll(() => nav.evaluate((n) => n.getBoundingClientRect().bottom)).toBeLessThanOrEqual(foot + 0.5);
        const seen = await nav.evaluate(async (n) => {
          n.scrollTop = n.scrollHeight;
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
          const last = [...n.querySelectorAll("a")].at(-1)!;
          return { scrolled: document.scrollingElement!.scrollTop, overflows: n.scrollHeight > n.clientHeight, last: last.textContent!.trim(), lastBottom: last.getBoundingClientRect().bottom };
        });
        expect(seen.scrolled).toBe(0);
        expect(seen.overflows).toBe(true);
        expect(seen.last).toBe("Info");
        expect(seen.lastBottom).toBeLessThanOrEqual(foot + 0.5);
      });
    }

    test(`[settings-glyph-contrast] the glyph under the pointer keeps 3:1 on the lit row for every preset accent in both themes, ${named}`, async ({ page }) => {
      await open(page, "/components/settings-nav", look);
      const target = row(page, "Look");
      expect(await litGlyphMisses(target, target.locator("svg").first())).toEqual([]);
    });
  }

  test("[settings-chosen] the chosen page looks like the chosen rail row", async ({ page }) => {
    await open(page, "/components/settings-nav", FLAT);
    const [chosen, rail] = await row(page, "General").evaluate((el) => {
      const probe = document.createElement("a");
      probe.className = "glim-nav-row glim-active";
      el.after(probe);
      const look = (e: Element) => {
        const s = getComputedStyle(e);
        return [s.backgroundColor, s.color, s.fontWeight];
      };
      const seen = [look(el), look(probe)];
      probe.remove();
      return seen;
    });
    expect(chosen).toEqual(rail);
  });

  test("[settings-group] each group is named by its title inside the named list", async ({ page }) => {
    await open(page, "/components/settings-nav", FLAT);
    const sync = nav(page).getByRole("group", { name: "Sync" });
    await expect(sync.getByRole("link")).toHaveText(["Sync", "Safety net", "Targets"]);
  });

  test("[settings-tiles] with cards the pages are one column of card tiles, and the chosen one wears a chosen tile's tint", async ({ page }) => {
    await open(page, "/components/settings-nav");
    await expect(nav(page).getByRole("group")).toHaveCount(0);
    await expect(nav(page).locator(".glim-settings-group-title")).toHaveCount(0);
    expect(await names(page)).toEqual(DEFAULT_ORDER);
    const look = await row(page, "General").evaluate((el) => {
      const probe = document.createElement("a");
      probe.className = "glim-sel-tile glim-active";
      el.parentElement!.append(probe);
      const of = (e: Element) => {
        const s = getComputedStyle(e);
        return [s.backgroundColor, s.backgroundImage, s.color, s.fontWeight];
      };
      const seen = { tile: of(el), probe: of(probe), rest: getComputedStyle(el.nextElementSibling!).backgroundColor };
      probe.remove();
      return seen;
    });
    expect(look.tile.slice(1)).toEqual(look.probe.slice(1));
    const surface = await row(page, "Look").evaluate((el) => {
      const card = document.createElement("div");
      card.className = "glim-card";
      el.parentElement!.append(card);
      const want = [getComputedStyle(card).backgroundColor, getComputedStyle(card).boxShadow];
      card.remove();
      return { want, got: [getComputedStyle(el).backgroundColor, getComputedStyle(el).boxShadow] };
    });
    expect(surface.got).toEqual(surface.want);
    const [first, second] = await nav(page).evaluate((n) => [...n.children].slice(0, 2).map((c) => c.getBoundingClientRect()).map((r) => ({ top: r.top, bottom: r.bottom, h: r.height })));
    expect(second!.top - first!.bottom).toBe(8);
    expect(first!.h).toBe(48);
  });

  test("[settings-drag] with cards a dragged tile lands where it is dropped and opens nothing", async ({ page }) => {
    await open(page, "/components/settings-nav");
    await centre(nav(page));
    const from = (await row(page, "Targets").boundingBox())!;
    const to = (await row(page, "General").boundingBox())!;
    await page.mouse.move(from.x + 40, from.y + from.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(from.x + 40, from.y + from.height / 2 + ((to.y - from.y - 8) * i) / 10);
    await expect(nav(page)).toHaveClass(/glim-drag-armed/);
    await page.mouse.up();
    await expect.poll(() => names(page)).toEqual(["Targets", ...DEFAULT_ORDER.filter((n) => n !== "Targets")]);
    await expect(row(page, "General")).toHaveAttribute("aria-current", "page");
    await expect(nav(page)).not.toHaveClass(/glim-drag-armed/);
    await stage(page, "SettingsNavBasic").getByRole("button", { name: "Reset tile order" }).click();
    await expect.poll(() => names(page)).toEqual(DEFAULT_ORDER);
  });

  // The site's own column is narrower than an app's page, so the demo gets the window to itself.
  async function wideOpen(page: Page, width: number) {
    await page.setViewportSize({ width, height: 1200 });
    await open(page, "/components/settings-nav");
    return stage(page, "SettingsNavBasic").evaluate((column) => {
      document.body.append(column);
      column.style.cssText = "display: block; position: absolute; inset: 0 0 auto; padding: 0";
      const page = column.querySelector(".glim-settings-page")!;
      const bar = document.createElement("div");
      bar.style.cssText = "position: sticky; bottom: 0; height: 2rem";
      page.append(bar);
      const other = document.createElement("div");
      other.className = "glim-settings-column";
      other.style.height = "2rem";
      column.append(other);
      const box = (e: Element) => (({ left, right, width }) => ({ left, right, width }))(e.getBoundingClientRect());
      return { all: box(column), nav: box(column.querySelector(".glim-settings-nav > *")!), page: box(page), card: box(page.querySelector(".glim-panel")!), bar: box(bar), other: box(other) };
    });
  }

  test("[settings-width] the page stops at 1100px beside the list, and what stands in it ends with its cards", async ({ page }) => {
    const wide = await wideOpen(page, 2544);
    expect(wide.page.width).toBe(1100);
    expect(wide.page.left - wide.nav.right).toBe(32);
    expect(wide.nav.left).toBe(wide.all.left);
    expect([wide.card.right, wide.bar.right]).toEqual([wide.page.right, wide.page.right]);
    expect(wide.other).toEqual({ left: wide.all.left, right: wide.all.left + 1100, width: 1100 });
    const narrow = await wideOpen(page, 1280);
    expect(narrow.page.right).toBe(narrow.all.right);
    expect(narrow.page.left - narrow.nav.right).toBe(32);
  });

  test("[settings-width] from right to left the page stays beside the list on the right", async ({ page }) => {
    await rightToLeft(page);
    const wide = await wideOpen(page, 2544);
    expect(wide.nav.right).toBe(wide.all.right);
    expect(wide.nav.left - wide.page.right).toBe(32);
    expect(wide.page.width).toBe(1100);
    expect(wide.other.right).toBe(wide.all.right);
  });

  test("[settings-move-keys] with cards Alt and an arrow move the focused tile one place", async ({ page }) => {
    await open(page, "/components/settings-nav");
    await row(page, "Look").focus();
    await page.keyboard.press("Alt+ArrowUp");
    await expect.poll(() => names(page)).toEqual(["Look", "General", ...DEFAULT_ORDER.slice(2)]);
    await expect(row(page, "Look")).toBeFocused();
    await expect(page.locator('[data-glim-announce="polite"]', { hasText: "Look, place 1 of 9" })).toHaveCount(1);
    await page.keyboard.press("Alt+ArrowUp");
    expect(await names(page)).toEqual(["Look", "General", ...DEFAULT_ORDER.slice(2)]);
    await page.keyboard.press("Alt+ArrowDown");
    await page.keyboard.press("Alt+ArrowDown");
    await expect.poll(() => names(page)).toEqual(["General", "Notifications", "Look", ...DEFAULT_ORDER.slice(3)]);
    await expect(row(page, "Look")).toBeFocused();
    await expect(row(page, "Look")).toHaveAttribute("aria-keyshortcuts", "Alt+ArrowUp Alt+ArrowDown");
  });

  test("[settings-fixed] without cards neither a drag nor the keys move a page", async ({ page }) => {
    await open(page, "/components/settings-nav", FLAT);
    await centre(nav(page));
    await row(page, "Look").focus();
    await page.keyboard.press("Alt+ArrowUp");
    const from = (await row(page, "Targets").boundingBox())!;
    await page.mouse.move(from.x + 40, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + 40, from.y - 120, { steps: 8 });
    await expect(nav(page)).not.toHaveClass(/glim-drag-armed/);
    await page.mouse.up();
    expect(await names(page)).toEqual(DEFAULT_ORDER);
    await expect(row(page, "Look")).not.toHaveAttribute("aria-keyshortcuts", /.*/);
  });

  test("[settings-fixed] with cards but no onReorder the tiles keep their order", async ({ page }) => {
    await open(page, "/components/settings-nav");
    const tiles = phone(page).getByRole("navigation", { name: "Settings" });
    await tiles.getByRole("link", { name: "Look", exact: true }).focus();
    await page.keyboard.press("Alt+ArrowUp");
    expect(await texts(tiles.getByRole("link"))).toEqual(DEFAULT_ORDER);
    await expect(tiles).not.toHaveClass(/glim-settings-tiles--reorder/);
  });

  test("[settings-phone-list] narrow and without cards, the groups stand under their titles with no card, and every row ends in a chevron", async ({ page }) => {
    await open(page, "/components/settings-nav", FLAT);
    await expect(phone(page).locator(".glim-settings-page")).toBeHidden();
    const groups = phone(page).locator(".glim-settings-group");
    await expect(groups).toHaveCount(4);
    expect(await groups.first().evaluate((g) => [getComputedStyle(g).boxShadow, getComputedStyle(g).backgroundColor])).toEqual(["none", "rgba(0, 0, 0, 0)"]);
    await expect(groups.first().locator(".glim-settings-group-title")).toBeVisible();
    for (const chevron of await phone(page).locator(".glim-settings-chevron").all()) await expect(chevron).toBeVisible();
  });

  test("[settings-phone-list] narrow and with cards, the tiles stand across the width with chevrons", async ({ page }) => {
    await open(page, "/components/settings-nav");
    await expect(phone(page).locator(".glim-settings-page")).toBeHidden();
    await expect(phone(page).locator(".glim-settings-group")).toHaveCount(0);
    const [list, tile] = await phone(page).locator(".glim-settings-nav").evaluate((n) => [n.getBoundingClientRect(), n.firstElementChild!.getBoundingClientRect()].map((r) => ({ w: r.width, h: r.height })));
    expect(Math.abs(tile!.w - list!.w)).toBeLessThanOrEqual(1);
    expect(tile!.h).toBe(48);
    for (const chevron of await phone(page).locator(".glim-settings-chevron").all()) await expect(chevron).toBeVisible();
  });

  test("[settings-phone-page] narrow, a row opens its page under a back link that keeps clear of the first card's badge", async ({ page }) => {
    await open(page, "/components/settings-nav");
    await phone(page).getByRole("link", { name: "Safety net", exact: true }).click();
    await expect(phone(page).locator(".glim-settings-nav")).toBeHidden();
    await expect(phone(page).getByText("The Safety net page.")).toBeVisible();
    const link = phone(page).getByRole("link", { name: "Settings", exact: true });
    await expect(link).toBeVisible();
    const back = (await link.boundingBox())!;
    const badge = (await phone(page).locator(".glim-settings-page .glim-panel .glim-badge").first().boundingBox())!;
    expect(badge.y - (back.y + back.height)).toBeGreaterThanOrEqual(4);
  });

  test("[settings-back] the back link leads to the list again", async ({ page }) => {
    await open(page, "/components/settings-nav");
    await phone(page).getByRole("link", { name: "Look", exact: true }).click();
    await phone(page).getByRole("link", { name: "Settings", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(phone(page).locator(".glim-settings-nav")).toBeVisible();
    await expect(phone(page).locator(".glim-settings-page")).toBeHidden();
  });
});

test.describe("EmptyState", () => {
  test("[empty-phone] its button spans the room on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/empty-state");
    const button = stage(page, "EmptyStateBasic").getByRole("button", { name: "Add a backup" });
    const room = await stage(page, "EmptyStateBasic").locator(".glim-empty").first().evaluate((e) => e.clientWidth - 2 * parseFloat(getComputedStyle(e).paddingLeft));
    expect((await button.boundingBox())!.width).toBeCloseTo(room, 0);
  });

  test("[empty-text] the picture is hidden, the words are read", async ({ page }) => {
    await open(page, "/components/empty-state");
    const first = stage(page, "EmptyStateBasic").locator(".glim-empty").first();
    await expect(first.locator(".glim-empty-art")).toHaveAttribute("aria-hidden", "true");
    await expect(first.locator("p")).toHaveText(["No backups yet", "Choose what to back up, and the first run starts tonight."]);
  });

  test("[empty-action] the action is a filled button", async ({ page }) => {
    await open(page, "/components/empty-state");
    const add = stage(page, "EmptyStateBasic").getByRole("button", { name: "Add a backup" });
    const ground = await add.evaluate((b) => getComputedStyle(b).backgroundColor);
    expect(ground).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("[empty-art] the picture is 160px tall and moves, and stands still under reduced motion", async ({ page }) => {
    const moving = () =>
      stage(page, "EmptyStateBasic").locator(".glim-empty-art").evaluateAll((all) =>
        all.map((art) => art.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.effect!.getTiming().iterations! > 1).length),
      );
    await open(page, "/components/empty-state");
    const heights = await stage(page, "EmptyStateBasic").locator(".glim-empty-art > svg").evaluateAll((all) => all.map((svg) => Math.round(parseFloat(getComputedStyle(svg).height))));
    expect(heights).toEqual([160, 160]);
    for (const n of await moving()) expect(n).toBeGreaterThan(0);
    await stage(page, "EmptyStateBasic").locator(".glim-empty-art").evaluateAll((all) => all.forEach((art) => art.getAnimations({ subtree: true }).forEach((a) => a.finish())));
    expect(await moving()).toEqual([0, 0]);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/components/empty-state");
    expect(await moving()).toEqual([0, 0]);
  });

  test("[empty-nested] inside a card every empty state is as low and as tall as the next", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const open_ = stage(page, "SignInTileOpen");
    const heights = await open_.locator('[data-signin-card]:not([data-signin-card="signIn"]) .glim-empty').evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().height)));
    expect(heights.length).toBeGreaterThan(1);
    expect(new Set(heights)).toEqual(new Set([120]));
    // The sign-in card's buttons take a line of their own, so its empty state is as low as in a narrow card.
    expect(await open_.locator('[data-signin-card="signIn"] .glim-empty').evaluate((e) => Math.round(e.getBoundingClientRect().height))).toBe(110);
    const cards = await open_.locator('[data-signin-card]:not([data-signin-card="signIn"]):has(.glim-empty)').evaluateAll((all) => all.map((c) => Math.round(c.getBoundingClientRect().height)));
    expect(new Set(cards)).toEqual(new Set([160]));
  });

  test("[empty-quiet] the title takes the hint's muted ink", async ({ page }) => {
    await open(page, "/components/empty-state");
    const first = stage(page, "EmptyStateBasic").locator(".glim-empty").first();
    const ink = (selector: string) => first.locator(selector).evaluate((e) => getComputedStyle(e).color);
    expect(await ink(".glim-empty-title")).toBe(await ink(".glim-empty-hint"));
  });
});

test.describe("Notice", () => {
  const notices = (page: Page) => stage(page, "NoticeTones").locator(".glim-notice:not([data-leaving])");
  const notice = (page: Page, tone: string) => stage(page, "NoticeTones").locator(`.glim-notice--${tone}:not([data-leaving])`);
  const WASH: Record<string, string> = { warn: "--status-warn-bg-soft", neutral: "--status-neutral-bg", ok: "--status-ok-bg-soft", fail: "--status-fail-bg-soft" };

  test("[notice-tone] each tone lies on its quiet wash, and the words keep 4.5:1 on it", async ({ page }) => {
    await open(page, "/components/notice");
    for (const theme of ["dark", "light"]) {
      await relook(page, { theme });
      for (const [tone, token] of Object.entries(WASH)) {
        const [fill, wash] = await notice(page, tone).evaluate((n, token) => {
          const probe = document.createElement("span");
          probe.style.backgroundColor = `var(${token})`;
          n.append(probe);
          const value = getComputedStyle(probe).backgroundColor;
          probe.remove();
          return [getComputedStyle(n).backgroundColor, value];
        }, token);
        expect(fill, `${theme} ${tone}`).toBe(wash);
        expect(await contrast(notice(page, tone).locator(".glim-notice-text")), `${theme} ${tone}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("[notice-cross] the cross ends the first line, at the start right to left, and the words wrap beside it", async ({ page }) => {
    await open(page, "/components/notice");
    await page.setViewportSize({ width: 390, height: 860 });
    for (const dir of ["ltr", "rtl"]) {
      await page.evaluate((d) => (document.documentElement.dir = d), dir);
      const warn = notice(page, "warn");
      const cross = warn.getByRole("button", { name: "Dismiss notice", exact: true });
      await expect(cross).toBeVisible();
      const at = await warn.evaluate((n) => {
        const box = n.getBoundingClientRect();
        const text = n.querySelector(".glim-notice-text")!.getBoundingClientRect();
        const x = n.querySelector(".glim-notice-dismiss")!.getBoundingClientRect();
        const line = parseFloat(getComputedStyle(n.querySelector(".glim-notice-text")!).lineHeight);
        return {
          firstLine: Math.abs(x.top + x.height / 2 - (text.top + line / 2)) <= 1,
          wraps: text.height > line,
          beside: getComputedStyle(n).direction === "rtl" ? x.right <= text.left : x.left >= text.right,
          end: getComputedStyle(n).direction === "rtl" ? x.left - box.left < 20 : box.right - x.right < 20,
        };
      });
      expect(at, dir).toEqual({ firstLine: true, wraps: true, beside: true, end: true });
    }
  });

  test("[notice-no-cross] without onDismiss there is no cross and the words take the width", async ({ page }, info) => {
    test.skip(info.project.metadata.fw !== "react", "The glossary draws its notices in React");
    await open(page, "/guide/glossary");
    const plain = page.locator('.glim-notice[data-glim="UnavailableNotice"]').first();
    await expect(plain).toBeVisible();
    await expect(plain.locator(".glim-notice-dismiss")).toHaveCount(0);
    const [reason, box] = await plain.evaluate((n) => {
      const style = getComputedStyle(n);
      return [n.querySelector(".glim-notice-reason")!.getBoundingClientRect().width, n.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd)];
    });
    expect(reason).toBeCloseTo(box, 0);
  });

  test("[notice-keys] the button comes before the cross, and Enter or Space on the cross dismisses", async ({ page }) => {
    await open(page, "/components/notice");
    for (const [tone, key] of [["warn", "Enter"], ["fail", "Space"]] as const) {
      const n = notice(page, tone);
      await n.getByRole("button").first().focus();
      expect(await focusedText(page)).not.toBe("");
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toBe("Dismiss notice");
      await page.keyboard.press(key);
      await expect(n).toHaveCount(0);
    }
  });

  test("[notice-leave] a dismissed notice folds and what stood under it moves up", async ({ page }) => {
    await open(page, "/components/notice", { motion: "storm" });
    const warn = notice(page, "warn");
    const next = notice(page, "neutral");
    const before = await next.evaluate((n) => n.getBoundingClientRect().top);
    const top = await warn.evaluate((n) => n.getBoundingClientRect().top);
    await warn.getByRole("button", { name: "Dismiss notice" }).click();
    const copy = stage(page, "NoticeTones").locator(".glim-notice[data-leaving]");
    await expect(copy).toHaveCount(1);
    const midway = await copy.evaluate(async (c) => {
      const [fold] = c.getAnimations();
      fold!.pause();
      fold!.currentTime = Number(fold!.effect!.getComputedTiming().duration) / 2;
      const height = c.getBoundingClientRect().height;
      const opacity = Number(getComputedStyle(c).opacity);
      fold!.play();
      return { name: (fold as CSSAnimation).animationName, height, opacity };
    });
    expect(midway.name).toBe("glim-leave-fold");
    expect(midway.height).toBeGreaterThan(4);
    expect(midway.opacity).toBeLessThan(1);
    await expect(copy).toHaveCount(0);
    expect(await next.evaluate((n) => n.getBoundingClientRect().top)).toBeCloseTo(top, 0);
    expect(before).toBeGreaterThan(top);
  });

  test("[notice-leave-in-place] a notice that goes with its page leaves nothing behind", async ({ page }) => {
    await open(page, "/components/notice", { motion: "storm" });
    await expect(notices(page)).toHaveCount(4);
    const turnedUp = page.evaluate(
      () =>
        new Promise<number>((done) => {
          let seen = 0;
          const watch = new MutationObserver((records) => {
            for (const r of records) for (const n of r.addedNodes) if (n instanceof Element && n.matches(".glim-notice, :has(.glim-notice)")) seen++;
          });
          watch.observe(document.body, { childList: true, subtree: true });
          setTimeout(() => {
            watch.disconnect();
            done(seen);
          }, 800);
        }),
    );
    await page.evaluate((fw) => (location.hash = `#/components/empty-state?fw=${fw}`), test.info().project.metadata.fw);
    await page.locator("main h1", { hasText: "EmptyState" }).waitFor();
    expect(await turnedUp).toBe(0);
  });

  test("[notice-kept] a dismissed notice stays away after a reload until it is brought back", async ({ page }) => {
    await open(page, "/components/notice");
    const kept = stage(page, "NoticeKept");
    await kept.getByRole("button", { name: "Dismiss notice" }).click();
    await expect(kept.locator(".glim-notice")).toHaveCount(0);
    await page.reload();
    await page.locator("main h1").first().waitFor();
    await expect(kept.locator(".glim-notice")).toHaveCount(0);
    await kept.getByRole("button", { name: "Show hidden notices again" }).click();
    await expect(kept.locator(".glim-notice")).toHaveCount(1);
  });
});

test.describe("EntryCards", () => {
  const demo = (page: Page) => stage(page, "EntryCardsBasic");

  test("[entry-list] one list item per entry, each a group named by its label", async ({ page }) => {
    await open(page, "/components/entry-cards");
    await expect(demo(page).getByRole("list")).toHaveCount(1);
    await expect(demo(page).getByRole("listitem")).toHaveCount(2);
    for (const name of ["Public tracker", "Private tracker"]) await expect(demo(page).getByRole("group", { name, exact: true })).toHaveCount(1);
  });

  test("[entry-card] each entry is a card as wide as the one above, one below the other, with no badge", async ({ page }) => {
    await open(page, "/components/entry-cards");
    const owner = (await demo(page).locator('[data-glim="Card"][data-glim-title="Indexers"]').boundingBox())!;
    const cards = demo(page).locator('[data-glim="EntryCard"]');
    await expect(cards).toHaveCount(2);
    await expect(cards.locator(".glim-panel-heading")).toHaveCount(0);
    const boxes = await cards.evaluateAll((all) => all.map((c) => c.getBoundingClientRect()).map((r) => ({ x: r.x, y: r.y, width: r.width, bottom: r.bottom })));
    for (const box of boxes) {
      expect(Math.abs(box.x - owner.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.width - owner.width)).toBeLessThanOrEqual(1);
    }
    expect(boxes[0]!.y).toBeGreaterThan(owner.y + owner.height);
    expect(boxes[1]!.y).toBeGreaterThan(boxes[0]!.bottom);
    const look = await cards.first().evaluate((c) => ({ ground: getComputedStyle(c).backgroundColor, radius: getComputedStyle(c).borderTopLeftRadius }));
    const card = await demo(page).locator('[data-glim-title="Indexers"]').evaluate((c) => ({ ground: getComputedStyle(c).backgroundColor, radius: getComputedStyle(c).borderTopLeftRadius }));
    expect(look).toEqual(card);
  });

  test("[entry-head] the label is a plain line at the section size, with its buttons at the end of that line", async ({ page }) => {
    await open(page, "/components/entry-cards");
    const card = demo(page).getByRole("group", { name: "Public tracker", exact: true });
    const label = card.locator(".glim-entry-label");
    const remove = card.getByRole("button", { name: "Remove indexer" });
    const look = await label.evaluate((e) => ({ size: getComputedStyle(e).fontSize, weight: getComputedStyle(e).fontWeight, ground: getComputedStyle(e).backgroundColor, position: getComputedStyle(e).position }));
    expect(look).toEqual({ size: "15px", weight: "600", ground: "rgba(0, 0, 0, 0)", position: "static" });
    const panel = demo(page).locator('[data-glim="EntryCard"][data-glim-label="Public tracker"]');
    const [box, words, button, field] = [await panel.boundingBox(), await label.boundingBox(), await remove.boundingBox(), await card.getByRole("textbox").first().boundingBox()];
    expect(words!.y).toBeGreaterThanOrEqual(box!.y + 16);
    expect(Math.abs(button!.x + button!.width - (box!.x + box!.width - 20))).toBeLessThanOrEqual(1.5);
    expect(Math.abs(button!.y + button!.height / 2 - (words!.y + words!.height / 2))).toBeLessThanOrEqual(1.5);
    expect(field!.y).toBeGreaterThan(button!.y + button!.height);
  });
});

test.describe("SubCard", () => {
  const FLAT = { layout: "flat" };
  const retention = (page: Page) => stage(page, "SubCardBasic").getByRole("region", { name: "Retention", exact: true });
  // What a token resolves to where the element stands.
  const token = (el: Locator, property: string, value: string) =>
    el.evaluate(
      (e, [p, v]) => {
        const probe = document.createElement("span");
        probe.style.setProperty(p!, v!);
        e.append(probe);
        const got = getComputedStyle(probe).getPropertyValue(p!);
        probe.remove();
        return got;
      },
      [property, value],
    );

  test("[subcard-no-title] no title, no heading", async ({ page }) => {
    await open(page, "/components/sub-card");
    const plain = stage(page, "SubCardBasic").locator(".glim-subcard:not(:has(h3))");
    await expect(plain).toHaveCount(1);
    await expect(plain.locator(".glim-subcard-head")).toHaveCount(0);
  });

  test("[subcard-region] a region named by its title", async ({ page }) => {
    await open(page, "/components/sub-card");
    await expect(stage(page, "SubCardBasic").getByRole("region", { name: "Retention", exact: true })).toHaveCount(1);
    await expect(stage(page, "SubCardBasic").getByRole("region", { name: "Commands", exact: true })).toHaveCount(1);
    await expect(retention(page).getByRole("heading", { level: 3, name: "Retention", exact: true })).toHaveCount(1);
    await expect(retention(page).locator(".glim-subcard-head .glim-info-icon")).toHaveCount(1);
  });

  test("[subcard-head] with cards the title is a plain line inside the fill, with no badge in a notch", async ({ page }) => {
    await open(page, "/components/sub-card");
    const sub = retention(page);
    const heading = sub.getByRole("heading", { name: "Retention" });
    const look = await heading.evaluate((h) => {
      const s = getComputedStyle(h);
      return { size: s.fontSize, weight: s.fontWeight, ground: s.backgroundColor, position: s.position };
    });
    expect(look).toEqual({ size: "15px", weight: "600", ground: "rgba(0, 0, 0, 0)", position: "static" });
    const [box, title] = [await sub.boundingBox(), await heading.boundingBox()];
    expect(title!.y).toBeGreaterThanOrEqual(box!.y + 12);
  });

  test("[subcard-filled] with cards the group is filled and a quiet button in it steps up", async ({ page }) => {
    await open(page, "/components/sub-card");
    const sub = stage(page, "SubCardBasic").locator(".glim-subcard").first();
    const look = await sub.evaluate((e) => {
      const s = getComputedStyle(e);
      return { ground: s.backgroundColor, radius: s.borderTopLeftRadius };
    });
    expect(look.ground).toBe(await token(sub, "background-color", "var(--stone-surface2)"));
    expect(look.radius).toBe(await token(sub, "border-top-left-radius", "var(--radius-nested)"));
    const button = stage(page, "SubCardBasic").locator(".glim-subcard .glim-btn--subtle").first();
    expect(await button.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(await token(sub, "background-color", "var(--stone-surface3)"));
  });

  test("[subcard-title] without cards the title is plain text at the section size", async ({ page }) => {
    await open(page, "/components/sub-card", FLAT);
    const sub = retention(page);
    await expect(sub.locator(".glim-badge")).toHaveCount(0);
    const look = await sub.getByRole("heading", { name: "Retention" }).evaluate((h) => {
      const s = getComputedStyle(h);
      return { size: s.fontSize, weight: s.fontWeight, ground: s.backgroundColor };
    });
    expect(look).toEqual({ size: "15px", weight: "600", ground: "rgba(0, 0, 0, 0)" });
  });

  test("[subcard-end] without cards the end of the title's line holds the switch", async ({ page }) => {
    await open(page, "/components/sub-card", FLAT);
    const sub = retention(page);
    const [box, title, end, content] = [
      await sub.boundingBox(),
      await sub.getByRole("heading", { name: "Retention" }).boundingBox(),
      await sub.getByRole("switch", { name: "Prune" }).boundingBox(),
      await sub.locator(".glim-num-field").boundingBox(),
    ];
    expect(Math.abs(box!.x + box!.width - (end!.x + end!.width))).toBeLessThan(1.5);
    expect(Math.abs(title!.y + title!.height / 2 - (end!.y + end!.height / 2))).toBeLessThan(1.5);
    expect(end!.y + end!.height).toBeLessThanOrEqual(content!.y);
  });

  test("[subcard-end] with cards the end of the title's line holds the switch, inside the fill", async ({ page }) => {
    await open(page, "/components/sub-card");
    const sub = retention(page);
    const [box, title, end, content] = [
      await sub.boundingBox(),
      await sub.getByRole("heading", { name: "Retention" }).boundingBox(),
      await sub.getByRole("switch", { name: "Prune" }).boundingBox(),
      await sub.locator(".glim-num-field").boundingBox(),
    ];
    expect(Math.abs(box!.x + box!.width - 16 - (end!.x + end!.width))).toBeLessThan(1.5);
    expect(Math.abs(title!.y + title!.height / 2 - (end!.y + end!.height / 2))).toBeLessThan(1.5);
    expect(end!.y + end!.height).toBeLessThanOrEqual(content!.y);
  });

  test("[subcard-flat] without cards the group lies on the card, and a quiet button in it keeps the card's step", async ({ page }) => {
    await open(page, "/components/sub-card", FLAT);
    const sub = stage(page, "SubCardBasic").locator(".glim-subcard").first();
    const look = await sub.evaluate((e) => {
      const s = getComputedStyle(e);
      return { ground: s.backgroundColor, shadow: s.boxShadow, radius: s.borderRadius };
    });
    expect(look).toEqual({ ground: "rgba(0, 0, 0, 0)", shadow: "none", radius: "0px" });
    const step = await stage(page, "SubCardBasic").locator(".glim-subcard .glim-btn").first().evaluate((b) => {
      const probe = document.createElement("span");
      probe.style.backgroundColor = "var(--stone-surface2)";
      b.closest(".glim-subcard")!.append(probe);
      const want = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { want, got: getComputedStyle(b).backgroundColor };
    });
    expect(step.got).toBe(step.want);
  });

  for (const layout of ["cards", "flat"]) {
    test(`[subcard-window] in a window the groups lie flat and a line parts the entries, ${layout === "cards" ? "with" : "without"} cards`, async ({ page }) => {
      await open(page, "/components/sub-card", { layout });
      await stage(page, "SubCardWindow").getByRole("button", { name: "Set up the backup" }).click();
      const win = page.getByRole("dialog", { name: "Backup" });
      const flat = { ground: "rgba(0, 0, 0, 0)", shadow: "none", radius: "0px", side: "0px" };
      const look = (l: Locator) =>
        l.evaluate((e) => {
          const s = getComputedStyle(e);
          return { ground: s.backgroundColor, shadow: s.boxShadow, radius: s.borderTopLeftRadius, side: s.paddingInlineStart };
        });
      for (const name of ["Schedule", "Destinations"]) expect(await look(win.getByRole("region", { name, exact: true })), name).toEqual(flat);
      const entries = win.locator('[data-glim="EntryCard"]');
      await expect(entries).toHaveCount(2);
      for (const e of await entries.all()) expect(await look(e)).toEqual(flat);
      const lines = await win.locator(".glim-entry-cards > li").evaluateAll((all) => all.map((li) => getComputedStyle(li).borderTopWidth));
      expect(lines).toEqual(["0px", "1px"]);
      const button = entries.first().getByRole("button", { name: "Test" });
      expect(await button.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(await token(win.locator(".glim-window-body"), "background-color", "var(--stone-surface2)"));
    });
  }
});

test.describe("Pill", () => {
  test("[pill-status] a pill and a badge of one state share its wash and its ink and carry no dot", async ({ page }) => {
    const look = (l: Locator) => l.evaluate((e) => ({ ground: getComputedStyle(e).backgroundColor, ink: getComputedStyle(e).color }));
    const dots = (l: Locator) => l.evaluateAll((all) => all.map((e) => getComputedStyle(e, "::before").content).filter((c) => c !== "none"));
    await open(page, "/components/pill");
    const pill = await look(stage(page, "PillTones").locator(".glim-pill--ok").first());
    expect(await dots(stage(page, "PillTones").locator(".glim-pill"))).toEqual([]);
    await open(page, "/components/badge");
    const badge = await look(stage(page, "BadgeTones").locator(".glim-badge--ok").first());
    expect(await dots(stage(page, "BadgeTones").locator(".glim-badge"))).toEqual([]);
    expect(pill).toEqual(badge);
  });

  for (const layout of ["cards", "flat"]) {
    test(`[pill-well] it steps up in a well, and a state keeps its wash, ${layout === "cards" ? "with" : "without"} cards`, async ({ page }) => {
      await open(page, "/components/pill", { layout });
      const ground = (place: string, cls: string) => stage(page, "PillWell").locator(`${place} .${cls}`).first().evaluate((e) => getComputedStyle(e).backgroundColor);
      const plain = await ground("[data-plain]", "glim-pill");
      const well = await ground("[data-well]", "glim-pill");
      const sub = await ground(".glim-subcard", "glim-pill");
      expect(well).not.toBe(plain);
      expect(sub).toBe(layout === "cards" ? well : plain);
      const washed = await ground("[data-well]", "glim-pill--ok");
      expect(washed).not.toBe(well);
    });
  }
});

test.describe("Card", () => {
  for (const layout of ["cards", "flat"]) {
    test(`[card-flat] ${layout === "flat" ? "without cards a card draws no surface and keeps its notch" : "with cards a card keeps its surface"}`, async ({ page }) => {
      await open(page, "/components/card", { layout });
      const card = stage(page, "CardBasic").locator(".glim-panel").first();
      const look = await card.evaluate((c) => [getComputedStyle(c).backgroundColor, getComputedStyle(c).boxShadow, getComputedStyle(c).paddingTop]);
      if (layout === "flat") expect(look.slice(0, 2)).toEqual(["rgba(0, 0, 0, 0)", "none"]);
      else expect(look[1]).not.toBe("none");
      expect(look[2]).toBe("20px");
      await expect(card.locator(".glim-badge--notch")).toBeVisible();
    });
  }

  test("[card-title-slot] markup stands in the notch", async ({ page }) => {
    await open(page, "/components/card");
    await expect(stage(page, "CardTitleSlot").locator(".glim-panel-heading [data-dot]")).toHaveCount(1);
    await expect(stage(page, "CardTitleSlot").getByRole("heading", { name: "Schedule" })).toHaveCount(1);
  });

  test("[card-heading-name] the title alone names the heading", async ({ page }) => {
    await open(page, "/components/card");
    const notch = stage(page, "CardBasic").locator(".glim-panel-heading");
    await expect(notch.getByRole("heading", { level: 2, name: "Schedule", exact: true })).toHaveCount(1);
    await expect(notch.locator(".glim-badge .glim-info-icon")).toHaveCount(1);
  });

  test("[card-title] the heading's words end with the title", async ({ page }) => {
    await open(page, "/components/card");
    const words = await stage(page, "CardBasic").locator(".glim-panel-heading").evaluate((h) => {
      const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      // A framework's empty anchors are text nodes too.
      while (walk.nextNode()) if (walk.currentNode.textContent) return walk.currentNode.textContent;
    });
    expect(words).toBe("Schedule");
  });

  test("[card-action] the action stands centred on the top edge at the end", async ({ page }) => {
    await open(page, "/components/card");
    const card = stage(page, "CardBasic").locator(".glim-panel").first();
    const at = await card.evaluate((c) => {
      const box = c.getBoundingClientRect();
      const action = c.querySelector(".glim-panel-action")!.getBoundingClientRect();
      const notch = c.querySelector(".glim-panel-heading .glim-badge")!.getBoundingClientRect();
      return { end: box.right - action.right, middle: action.top + action.height / 2 - box.top, notch: notch.top + notch.height / 2 - box.top };
    });
    expect(at.end).toBeCloseTo(16, 0);
    expect(at.middle).toBeCloseTo(0, 0);
    expect(at.notch).toBeCloseTo(0, 0);
    await expect(card.locator(".glim-panel-action .glim-badge")).toHaveText("On");
  });

  test("[card-notch-steps] a window and a card take two notch heights", async ({ page }) => {
    const height = (l: Locator) => l.evaluate((b) => b.getBoundingClientRect().height);
    await open(page, "/components/card");
    expect(await height(stage(page, "CardBasic").locator(".glim-panel-heading .glim-badge"))).toBeCloseTo(22, 0);
    await open(page, "/components/window");
    await stage(page, "WindowColumns").getByRole("button", { name: "Choose columns" }).click();
    expect(await height(page.getByRole("dialog", { name: "Columns" }).locator(".glim-window-title .glim-badge"))).toBeCloseTo(28, 0);
  });
});

test.describe("WindowTabs", () => {
  async function openServer(page: Page) {
    await open(page, "/components/window");
    await stage(page, "WindowTabsBasic").getByRole("button", { name: "Edit server" }).click();
    const server = page.getByRole("dialog", { name: "Tower", exact: true });
    await expect(server).toBeVisible();
    return server;
  }

  test("[wtabs-panel] the open tab's fields are the panel the tab names", async ({ page }) => {
    const server = await openServer(page);
    await expect(server.getByRole("tablist", { name: "Server settings" }).getByRole("tab")).toHaveCount(3);
    await expect(server.getByRole("tabpanel", { name: "General" }).getByRole("textbox", { name: "Address" })).toBeVisible();
    const backups = server.getByRole("tab", { name: "Backups" });
    await backups.click();
    const panel = server.getByRole("tabpanel", { name: "Backups" });
    await expect(panel.getByRole("spinbutton", { name: "Keep for" })).toBeVisible();
    await expect(server.getByRole("textbox", { name: "Address" })).toHaveCount(0);
    expect(await backups.getAttribute("aria-controls")).toBe(await panel.getAttribute("id"));
  });

  test("[wtabs-hint] the (i) in the notch explains the open tab", async ({ page }) => {
    const server = await openServer(page);
    const mark = server.locator(".glim-window-title .glim-info-icon");
    await mark.hover();
    await expect(page.getByRole("tooltip")).toHaveText("The address is what the other servers use to reach this one.");
    await server.getByRole("tab", { name: "Alerts" }).click();
    await mark.hover();
    await expect(page.getByRole("tooltip")).toHaveText("An alert goes to the channels set up on the Alerts page.");
    await expect(server.getByRole("heading", { name: "Tower", exact: true })).toHaveCount(1);
  });

  test("[wtabs-height] the window keeps its height when a short tab follows", async ({ page }) => {
    const server = await openServer(page);
    const height = () => server.evaluate((e) => (e as HTMLElement).offsetHeight);
    const long = await height();
    await server.getByRole("tab", { name: "Alerts" }).click();
    await expect(server.getByRole("tabpanel", { name: "Alerts" })).toBeVisible();
    expect(await height()).toBe(long);
  });

  test("[wtabs-words] every tab shows its whole name when it is chosen", async ({ page }) => {
    const server = await openServer(page);
    const strip = server.getByRole("tablist");
    const width = (await strip.boundingBox())!.width;
    for (const tab of await strip.getByRole("tab").all()) {
      await tab.click();
      const missing = await tab.locator("[data-sel-label]").evaluate((label) => {
        const words = document.createRange();
        words.selectNodeContents(label);
        return words.getBoundingClientRect().width - label.getBoundingClientRect().width;
      });
      expect(missing).toBeLessThan(0.1);
      expect((await strip.boundingBox())!.width).toBeCloseTo(width, 0);
    }
  });
});

test.describe("Window", () => {
  const columns = (page: Page) => page.getByRole("dialog", { name: "Columns" });
  const move = (page: Page) => page.getByRole("dialog", { name: "Move files" });

  async function openMove(page: Page) {
    await open(page, "/components/window");
    await stage(page, "WindowHooks").getByRole("button", { name: "Move files" }).click();
    await expect(move(page)).toBeVisible();
  }

  test("[window-action-attrs] a foot button carries the attributes its action names", async ({ page }) => {
    await openMove(page);
    await expect(move(page).locator('.glim-modal-foot [data-action="move"]')).toHaveAccessibleName("Move all 1,204 files to the archive");
  });

  async function openLocation(page: Page) {
    await open(page, "/components/window");
    await stage(page, "WindowAskFoot").getByRole("button", { name: "Edit location" }).click();
    const dialog = page.getByRole("dialog", { name: "Edit location" });
    await expect(dialog).toBeVisible();
    return dialog;
  }

  test("[window-ask] a foot button asks on the first press and runs on the second", async ({ page }) => {
    const dialog = await openLocation(page);
    await dialog.getByRole("button", { name: "Delete", exact: true }).click();
    const button = dialog.getByRole("button", { name: "Really delete the location?" });
    await expect(button).toHaveClass(/glim-confirm-button--armed/);
    expect(await button.evaluate((b) => getComputedStyle(b).animationName)).toBe("glim-confirm-button-drain");
    await page.keyboard.press("Escape");
    await expect(button).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await dialog.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(button).toBeVisible();
    expect(await button.evaluate((b) => getComputedStyle(b).backgroundImage)).toBe("none");
    await button.click();
    await expect(dialog).toHaveCount(0);
  });

  // The foot of an open window: its buttons in order, their lines, and whether every word stands whole.
  const footRow = (dialog: Locator) =>
    dialog.evaluate((d) => {
      const row = d.querySelector<HTMLElement>(".glim-window-actions")!;
      const buttons = [...row.querySelectorAll<HTMLElement>(".glim-btn")];
      const boxes = buttons.map((b) => b.getBoundingClientRect());
      const edge = d.getBoundingClientRect();
      return {
        fit: row.dataset.rowFit ?? "",
        lines: new Set(boxes.map((b) => Math.round(b.top))).size,
        inside: boxes.every((b) => b.left >= edge.left && b.right <= edge.right),
        glyphs: buttons.filter((b) => b.querySelector(".glim-btn-glyph")?.getClientRects().length).length,
        whole: buttons.every((b) => {
          const label = b.querySelector(".glim-btn-label")!;
          return label.scrollWidth <= label.clientWidth && label.getClientRects().length > 0;
        }),
        words: buttons.map((b) => b.textContent!.trim()),
        height: Math.min(...boxes.map((b) => b.height)),
      };
    });

  const settled = (dialog: Locator) => dialog.evaluate((d) => Promise.all(d.getAnimations({ subtree: true }).map((a) => a.finished)));

  const actions = (dialog: Locator) => dialog.locator(".glim-window-actions");

  // Narrows an open window to a phone's width on a screen that is none.
  const narrow = (dialog: Locator, px = 358) =>
    dialog.evaluate((d, px) => {
      d.style.maxWidth = `${px}px`;
      return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    }, px);

  async function openThree(page: Page, words: string[], look?: Record<string, unknown>) {
    await open(page, "/components/window", look);
    await stage(page, "WindowColumns").getByRole("button", { name: "Choose columns" }).click();
    const dialog = page.getByRole("dialog", { name: "Columns" });
    await expect(dialog).toBeVisible();
    await settled(dialog);
    await reword(actions(dialog), words);
    return dialog;
  }

  test("[window-foot-phone] on a phone two buttons share a line and the main one takes the last", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    const dialog = await openThree(page, ["Cancel", "Reset", "Apply"]);
    await expect.poll(() => shares(actions(dialog))).toEqual([[50, 50], [100]]);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(() => footRow(dialog)).toMatchObject({ lines: 1 });
  });

  test("[window-foot-phone] a start text stands over them on a line of its own", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await openMove(page);
    const at = await move(page).evaluate((d) => {
      const [start, row] = [d.querySelector(".glim-window-start")!, d.querySelector(".glim-window-actions")!].map((e) => e.getBoundingClientRect());
      return { above: start!.bottom <= row!.top, width: start!.width - row!.width };
    });
    expect(at).toEqual({ above: true, width: 0 });
  });

  test("[window-foot-row] three short words stand in one row at their normal size", async ({ page }) => {
    const dialog = await openThree(page, ["Cancel", "Reset", "Apply"]);
    await narrow(dialog);
    expect(await footRow(dialog)).toMatchObject({ fit: "", lines: 1, glyphs: 3, whole: true, height: 32 });
  });

  test("[window-foot-tight] longer words move closer together before a glyph goes", async ({ page }) => {
    const dialog = await openThree(page, ["Abbrechen", "Löschen", "Speichern"]);
    await narrow(dialog);
    await expect.poll(() => footRow(dialog)).toMatchObject({ fit: "tight", lines: 1, inside: true, glyphs: 3, whole: true, height: 32 });
    await narrow(dialog, 700);
    await expect.poll(() => footRow(dialog)).toMatchObject({ fit: "", lines: 1, glyphs: 3 });
  });

  test("[window-foot-words] a row that is still too long drops its glyphs and keeps its words", async ({ page }) => {
    const dialog = await openLocation(page);
    await narrow(dialog);
    await expect.poll(() => footRow(dialog)).toMatchObject({ fit: "words", lines: 1, inside: true, glyphs: 0, whole: true, words: ["Cancel", "Delete", "Empty", "Save"], height: 32 });
  });

  test("[window-foot-words] a glyph that stands without its word stays", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await open(page, "/components/window", { labels: "glyph" });
    await stage(page, "WindowAskFoot").getByRole("button", { name: "Edit location" }).click();
    const dialog = page.getByRole("dialog", { name: "Edit location" });
    await dialog.evaluate((d) => (d.querySelector<HTMLElement>(".glim-modal-foot")!.style.width = "120px"));
    await expect.poll(() => dialog.evaluate((d) => [...d.querySelectorAll(".glim-window-actions .glim-btn-glyph")].filter((g) => g.getClientRects().length).length)).toBe(4);
  });

  test("[window-foot-wrap] words too long for one row wrap at their normal size", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    const dialog = await openThree(page, ["Nicht speichern", "Auf Standard zurücksetzen", "Speichern und schließen"]);
    await expect.poll(() => footRow(dialog)).toMatchObject({ fit: "", inside: true, glyphs: 3, whole: true });
    expect((await footRow(dialog)).lines).toBeGreaterThan(1);
  });

  for (const [width, dir] of [[358, "ltr"], [358, "rtl"], [328, "ltr"], [720, "ltr"]] as const) {
    test(`[window-ask-still] the question opens where the button stood in a window ${width} wide, ${dir}`, async ({ page }) => {
      const dialog = await openLocation(page);
      await settled(dialog);
      await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
      await narrow(dialog, width);
      const at = () =>
        dialog.evaluate((d) => {
          const foot = d.querySelector<HTMLElement>(".glim-modal-foot")!.getBoundingClientRect();
          const { top, height, width } = d.querySelector<HTMLElement>(".glim-window-actions")!.getBoundingClientRect();
          return [foot.top, foot.height, top, height, width].map(Math.round);
        });
      const rest = await at();
      const spot = (await dialog.getByRole("button", { name: "Delete", exact: true }).boundingBox())!;
      const middle = [spot.x + spot.width / 2, spot.y + spot.height / 2] as const;
      await page.mouse.click(...middle);
      const question = dialog.getByRole("button", { name: "Really delete the location?" });
      await expect(question).toBeVisible();
      const others = dialog.locator(".glim-window-actions").getByRole("button", { name: /^(Cancel|Empty|Save)$/ });
      if (width < 400) {
        expect(await at()).toEqual(rest);
        await expect(others).toHaveCount(0);
        const over = (await question.boundingBox())!;
        expect(Math.round(over.width)).toBeGreaterThanOrEqual(rest[4]!);
        expect(Math.round(over.height)).toBe(rest[3]);
      } else {
        expect((await at()).slice(0, 4)).toEqual(rest.slice(0, 4));
        await expect(others).toHaveCount(3);
      }
      await page.mouse.click(...middle);
      await expect(question).toHaveAttribute("aria-busy", "true");
      await expect(dialog).toHaveCount(0);
    });
  }

  test("[window-ask-lines] in a foot that wraps the question lies over its own line", async ({ page }) => {
    const dialog = await openLocation(page);
    await settled(dialog);
    await narrow(dialog);
    await reword(actions(dialog), ["Änderungen verwerfen", "Standort löschen", "Leeren", "Änderungen speichern"]);
    await expect.poll(async () => (await footRow(dialog)).lines).toBe(3);
    const height = () => dialog.evaluate((d) => d.querySelector(".glim-window-actions")!.getBoundingClientRect().height);
    const rest = await height();
    await dialog.getByRole("button", { name: "Standort löschen" }).click();
    const question = dialog.getByRole("button", { name: "Really delete the location?" });
    await expect(question).toBeVisible();
    expect(await height()).toBe(rest);
    expect((await question.boundingBox())!.height).toBe(32);
    await expect(dialog.getByRole("button", { name: "Leeren" })).toHaveCount(0);
    await expect(dialog.getByRole("button", { name: "Änderungen verwerfen" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Änderungen speichern" })).toBeVisible();
  });

  test("[window-ask-lines] on a phone it lies over the pair its button stands in", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    const dialog = await openLocation(page);
    await settled(dialog);
    await expect.poll(() => shares(actions(dialog))).toEqual([[50, 50], [50, 50]]);
    const rest = (await actions(dialog).boundingBox())!;
    await dialog.getByRole("button", { name: "Delete", exact: true }).click();
    const question = dialog.getByRole("button", { name: "Really delete the location?" });
    await expect(question).toBeVisible();
    expect((await question.boundingBox())!.width).toBeCloseTo(rest.width, 0);
    expect(await actions(dialog).boundingBox()).toEqual(rest);
    await expect(dialog.getByRole("button", { name: "Cancel" })).toHaveCount(0);
    await expect(dialog.getByRole("button", { name: "Empty" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Save" })).toBeVisible();
  });

  test("[window-ask-rest] once the question ends, the row stands as before", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    const dialog = await openLocation(page);
    await settled(dialog);
    const boxes = () => dialog.evaluate((d) => [...d.querySelectorAll(".glim-window-actions .glim-btn")].map((b) => JSON.stringify(b.getBoundingClientRect())));
    const rest = await boxes();
    const ask = dialog.getByRole("button", { name: "Delete", exact: true });
    const question = dialog.getByRole("button", { name: "Really delete the location?" });
    for (const end of [() => page.keyboard.press("Escape"), () => dialog.getByRole("note").click()]) {
      await ask.click();
      await expect(question).toBeVisible();
      await end();
      await expect(question).toHaveCount(0);
      expect(await boxes()).toEqual(rest);
    }
    await ask.click();
    await expect(question).toHaveCount(0, { timeout: 6000 });
    expect(await boxes()).toEqual(rest);
  });

  test("[window-ask-work] the question stays until the window closes or moves on", async ({ page }) => {
    const dialog = await openLocation(page);
    await dialog.getByRole("button", { name: "Empty" }).click();
    const empty = dialog.getByRole("button", { name: "Really delete all 3 backups?" });
    await empty.click();
    await expect(empty).toHaveAttribute("aria-busy", "true");
    await expect(dialog.getByRole("note")).toHaveText("The location is empty.");
    await expect(dialog.getByRole("button", { name: "Empty" })).toBeVisible();
    await dialog.getByRole("button", { name: "Delete", exact: true }).click();
    const gone = dialog.getByRole("button", { name: "Really delete the location?" });
    await faces(gone);
    await gone.click();
    await expect(gone).toHaveAttribute("aria-busy", "true");
    await expect(dialog).toHaveCount(0);
    expect(await seen(page)).toEqual(["Really delete the location?"]);
  });

  test("[dialog-over-window] Escape closes the question and leaves the window under it", async ({ page }) => {
    const dialog = await openLocation(page);
    await dialog.getByRole("button", { name: "Overwrite the copy" }).click();
    const question = page.getByRole("dialog", { name: "Overwrite", exact: true });
    await expect(question).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(question).toHaveCount(0);
    await expect(dialog).toBeVisible();
  });

  test("[dialog-run] a question over a window stays until the next step is there", async ({ page }) => {
    const dialog = await openLocation(page);
    await dialog.getByRole("button", { name: "Overwrite the copy" }).click();
    const question = page.getByRole("dialog", { name: "Overwrite", exact: true });
    await question.getByRole("button", { name: "Overwrite", exact: true }).click();
    await question.getByRole("button", { name: "Really overwrite?" }).click();
    await expect(question.getByRole("button", { name: "Really overwrite?" })).toHaveAttribute("aria-busy", "true");
    await expect(question.getByRole("button", { name: "Cancel" })).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(question).toBeVisible();
    await question.evaluate((q) => {
      const note = document.querySelector('[role="note"]')!;
      const look = () => {
        if (q.isConnected) requestAnimationFrame(look);
        else document.body.dataset.under = note.textContent!;
      };
      look();
    });
    await expect(question).toHaveCount(0);
    await expect(page.locator("body")).toHaveAttribute("data-under", "The copy is overwritten.");
  });

  test("[window-title-slot] markup in the notch leaves the name alone", async ({ page }) => {
    await openMove(page);
    await expect(move(page).locator(".glim-window-title [data-count]")).toHaveText("1,204");
    await expect(page.getByRole("dialog", { name: "Move files", exact: true })).toHaveCount(1);
  });

  test("[window-card] the card element is within reach", async ({ page }) => {
    await openMove(page);
    await expect(move(page).getByText(/^\d{3,} px wide$/)).toBeVisible();
  });

  test("[window-foot-steady] foot buttons keep their words beside a long start text", async ({ page }) => {
    await openMove(page);
    const whole = await move(page).locator(".glim-modal-foot .glim-btn-label").evaluateAll((els) => els.map((e) => e.scrollWidth <= e.clientWidth));
    expect(whole).toEqual([true, true]);
  });

  for (const [name, title, count] of [["Compare", "Compare two folders", 3], ["Unsaved", "Unsaved changes", 4]] as const) {
    test(`[window-foot-one-line] ${name} stands on one line`, async ({ page }) => {
      await open(page, "/components/window");
      await stage(page, "WindowBusyFoot").getByRole("button", { name }).click();
      const dialog = page.getByRole("dialog", { name: title });
      await expect(dialog.locator(".glim-modal-foot .glim-btn")).toHaveCount(count);
      const tops = await dialog.evaluate((d) => [...new Set([...d.querySelectorAll(".glim-modal-foot .glim-btn")].map((e) => Math.round(e.getBoundingClientRect().top)))]);
      expect(tops).toHaveLength(1);
    });
  }

  test("[window-foot-start] the start text gives way before a button wraps", async ({ page }) => {
    await open(page, "/components/window");
    await stage(page, "WindowBusyFoot").getByRole("button", { name: "Compare" }).click();
    const card = page.getByRole("dialog", { name: "Compare two folders" });
    const look = await card.evaluate((c) => {
      const foot = c.querySelector<HTMLElement>(".glim-modal-foot")!;
      const buttons = [...foot.querySelectorAll<HTMLElement>(".glim-btn")];
      const pad = parseFloat(getComputedStyle(foot).paddingLeft) + parseFloat(getComputedStyle(foot).paddingRight);
      const gap = parseFloat(getComputedStyle(foot).columnGap);
      const need = buttons.reduce((sum, b) => sum + b.getBoundingClientRect().width, 0) + gap * buttons.length;
      (c as HTMLElement).style.width = `${need + pad + 72}px`;
      (c as HTMLElement).style.maxWidth = "none";
      return [...new Set(buttons.map((b) => Math.round(b.getBoundingClientRect().top)))].length;
    });
    expect(look).toBe(1);
  });

  // Where the start line and the buttons of a foot sit, read from the dialog
  // itself for the reason given at footNames.
  const footLayout = (dialog: Locator, extra?: number) =>
    dialog.evaluate((card: HTMLElement, extra) => {
      const foot = card.querySelector<HTMLElement>(".glim-modal-foot")!;
      const buttons = () => [...foot.querySelectorAll<HTMLElement>(".glim-btn")];
      const style = getComputedStyle(foot);
      const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      if (extra !== null) {
        const need = buttons().reduce((sum, b) => sum + b.getBoundingClientRect().width, 0) + parseFloat(style.columnGap) * buttons().length;
        card.style.width = `${need + pad + extra}px`;
        card.style.maxWidth = "none";
      }
      const boxes = buttons().map((b) => b.getBoundingClientRect());
      const start = foot.querySelector(".glim-window-start")?.getBoundingClientRect();
      return {
        rows: new Set(boxes.map((b) => Math.round(b.top))).size,
        top: Math.min(...boxes.map((b) => b.top)),
        bottom: Math.max(...boxes.map((b) => b.bottom)),
        left: Math.min(...boxes.map((b) => b.left)),
        start: start && { top: start.top, bottom: start.bottom, right: start.right, width: start.width },
        room: foot.clientWidth - pad,
      };
    }, extra ?? null);

  test("[window-foot-start-above] a start too long to stand beside the buttons takes its own line above them", async ({ page }) => {
    await openMove(page);
    const look = await footLayout(move(page));
    expect(look.rows).toBe(1);
    expect(look.start!.bottom).toBeLessThanOrEqual(look.top);
    expect(look.start!.width).toBeCloseTo(look.room, 0);
  });

  test("[window-foot-start-narrow] in a narrow foot the start moves above the buttons before one of them wraps", async ({ page }) => {
    await open(page, "/components/window");
    await stage(page, "WindowBusyFoot").getByRole("button", { name: "Compare" }).click();
    const look = await footLayout(page.getByRole("dialog", { name: "Compare two folders" }), 40);
    expect(look.rows).toBe(1);
    expect(look.start!.bottom).toBeLessThanOrEqual(look.top);
  });

  test("[window-foot-start-beside] a start that fits stays beside the buttons, on their line", async ({ page }) => {
    await open(page, "/components/window");
    await stage(page, "WindowBusyFoot").getByRole("button", { name: "Compare" }).click();
    const look = await footLayout(page.getByRole("dialog", { name: "Compare two folders" }));
    expect(look.rows).toBe(1);
    expect(look.start!.right).toBeLessThanOrEqual(look.left);
    expect(look.start!.top).toBeLessThan(look.bottom);
    expect(look.start!.bottom).toBeGreaterThan(look.top);
  });

  test("[window-foot-floor] a short word keeps the smallest floor", async ({ page }) => {
    await open(page, "/components/window");
    await stage(page, "WindowBusyFoot").getByRole("button", { name: "Unsaved" }).click();
    const width = await page.getByRole("dialog", { name: "Unsaved changes" }).getByRole("button", { name: "Keep" }).evaluate((b) => b.getBoundingClientRect().width);
    expect(width).toBe(88);
  });

  test("[window-foot-wrap] on a phone the foot buttons stay inside the card", async ({ page }) => {
    await page.setViewportSize({ width: 340, height: 700 });
    await openMove(page);
    const room = await move(page).evaluate((card) => {
      const edge = card.getBoundingClientRect().right;
      return [...card.querySelectorAll(".glim-modal-foot .glim-btn")].map((b) => {
        const label = b.querySelector(".glim-btn-label")!;
        return b.getBoundingClientRect().right <= edge && label.scrollWidth <= label.clientWidth;
      });
    });
    expect(room).toEqual([true, true]);
  });
  const about = (page: Page) => page.getByRole("dialog", { name: "About columns" });
  // Read from the dialog itself: evaluateAll over a locator chained off a role
  // crashes Playwright's Firefox page.
  const footNames = (dialog: Locator) =>
    dialog.evaluate((d) => [...d.querySelectorAll(".glim-modal-foot button")].map((e) => e.getAttribute("aria-label") ?? e.textContent?.trim()));

  async function openColumns(page: Page) {
    await open(page, "/components/window");
    const trigger = stage(page, "WindowColumns").getByRole("button", { name: "Choose columns" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(columns(page)).toBeVisible();
    return trigger;
  }

  test("[window-role] named by its notch, modal", async ({ page }) => {
    await openColumns(page);
    await expect(columns(page)).toHaveAttribute("aria-modal", "true");
  });

  test("[window-focus] focus lands on the first field, else on the forward button", async ({ page }) => {
    await openColumns(page);
    await expect(page.getByRole("searchbox", { name: "Find a column" })).toBeFocused();
    await columns(page).getByRole("button", { name: "About columns" }).click();
    await expect(about(page).getByRole("button", { name: "Got it" })).toBeFocused();
  });

  test("[window-way-out] Cancel comes first, the forward action last", async ({ page }) => {
    await openColumns(page);
    expect(await footNames(columns(page))).toEqual(["Cancel", "Reset", "Apply"]);
  });

  test("[window-own-way-out] an action that leaves gets no Cancel beside it", async ({ page }) => {
    await openColumns(page);
    await columns(page).getByRole("button", { name: "About columns" }).click();
    expect(await footNames(about(page))).toEqual(["Got it"]);
  });

  test("[window-keep] an action that returns false keeps the window", async ({ page }) => {
    await openColumns(page);
    const kind = columns(page).getByRole("checkbox", { name: "Kind" });
    await kind.click();
    await expect(kind).toHaveAttribute("aria-checked", "true");
    await columns(page).getByRole("button", { name: "Reset" }).click();
    await expect(columns(page)).toBeVisible();
    await expect(kind).toHaveAttribute("aria-checked", "false");
  });

  test("[window-escape] Escape closes only the window in front", async ({ page }) => {
    await openColumns(page);
    await columns(page).getByRole("button", { name: "About columns" }).click();
    await expect(about(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(about(page)).toHaveCount(0);
    await expect(columns(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(columns(page)).toHaveCount(0);
  });

  test("[window-trap] Tab wraps inside the window in front", async ({ page }) => {
    await openColumns(page);
    for (const key of ["Tab", "Shift+Tab"]) {
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press(key);
        expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')), `after ${i + 1} ${key}`).toBe(true);
      }
    }
  });

  test("[window-return] focus returns to the opener", async ({ page }) => {
    const trigger = await openColumns(page);
    await page.keyboard.press("Escape");
    await expect(columns(page)).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("[window-backdrop] a press beside the window closes it", async ({ page }) => {
    await openColumns(page);
    await page.mouse.click(8, 400);
    await expect(columns(page)).toHaveCount(0);
  });

  const picture = (page: Page) => page.getByRole("dialog", { name: "Delete the backup Photos?" });
  const rem = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  async function openPicture(page: Page) {
    await open(page, "/components/window");
    await stage(page, "WindowPicture").getByRole("button", { name: "Delete the backup" }).click();
    await expect(picture(page)).toBeVisible();
  }

  test("[window-picture] a band as wide as the card leads it, and no notch is drawn", async ({ page }) => {
    await openPicture(page);
    const band = await picture(page).evaluate((card) => {
      const el = card.querySelector(".glim-window-picture")!;
      const c = card.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      return {
        first: card.firstElementChild === el,
        edges: [b.left - c.left, c.right - b.right, b.top - c.top].map(Math.round),
        height: b.height,
        notches: card.querySelectorAll(".glim-badge--heading").length,
      };
    });
    expect(band).toMatchObject({ first: true, edges: [0, 0, 0], notches: 0 });
    expect(band.height).toBeGreaterThanOrEqual(8.5 * (await rem(page)) - 0.5);
  });

  test("[window-picture-question] the title stands under the picture as the question", async ({ page }) => {
    await openPicture(page);
    const question = picture(page).getByRole("heading", { name: "Delete the backup Photos?" });
    await expect(question).toBeVisible();
    const look = await question.evaluate((h) => {
      const s = getComputedStyle(h);
      const band = h.closest(".glim-window")!.querySelector(".glim-window-picture")!;
      return {
        size: parseFloat(s.fontSize) / parseFloat(getComputedStyle(document.documentElement).fontSize),
        weight: s.fontWeight,
        align: s.textAlign,
        below: band.getBoundingClientRect().bottom <= h.getBoundingClientRect().top,
      };
    });
    expect(look).toEqual({ size: 1.375, weight: "600", align: "start", below: true });
  });

  test("[window-picture-sub] one quieter line under the question, the rest in its (i)", async ({ page }) => {
    await openPicture(page);
    const question = picture(page).getByRole("heading", { name: "Delete the backup Photos?" });
    const line = picture(page).getByText("It frees 12 GB, and the files on your disk stay.");
    await expect(line).toBeVisible();
    const [lineColour, questionColour] = await Promise.all([line, question].map((l) => l.evaluate((e) => getComputedStyle(e).color)));
    expect(lineColour).not.toBe(questionColour);
    const info = picture(page).getByRole("img", { name: "A backup holds copies only, so deleting it never touches your files." });
    await expect(info).toBeVisible();
    const [i, q] = await Promise.all([info.boundingBox(), question.boundingBox()]);
    expect(i!.y + i!.height / 2).toBeGreaterThan(q!.y);
    expect(i!.y + i!.height / 2).toBeLessThan(q!.y + q!.height);
  });

  test("[window-picture-width] a window with a picture is 37rem wide", async ({ page }) => {
    await openPicture(page);
    const width = (await picture(page).boundingBox())!.width;
    expect(Math.abs(width - 37 * (await rem(page)))).toBeLessThanOrEqual(1);
  });

  test("[window-picture-short] the band is left out on a screen under 30rem tall", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 440 });
    await openPicture(page);
    await expect(picture(page).locator(".glim-window-picture")).toBeHidden();
    await expect(picture(page).getByRole("heading", { name: "Delete the backup Photos?" })).toBeInViewport();
    await expect(picture(page).getByRole("button", { name: "Delete" })).toBeInViewport();
  });

  test("[window-picture-option] Don't ask again stands in the foot, box first", async ({ page }) => {
    await openPicture(page);
    const option = picture(page).locator(".glim-modal-foot").getByRole("checkbox", { name: "Don't ask again" });
    await expect(option).toBeVisible();
    const order = await option.evaluate((b) => {
      const box = b.querySelector(".glim-checkbox-box")!.getBoundingClientRect();
      const words = b.lastElementChild!.getBoundingClientRect();
      return getComputedStyle(b).direction === "rtl" ? box.left >= words.right - 1 : box.right <= words.left + 1;
    });
    expect(order).toBe(true);
  });
});

test.describe("ActionColumn", () => {
  const demo = (page: Page) => stage(page, "ActionColumnAdd");
  const add = (page: Page) => demo(page).getByRole("button", { name: "Add" });
  const menu = (page: Page) => page.getByRole("menu", { name: "Add" });
  const entry = (page: Page, name: string) => menu(page).getByRole("menuitem", { name });
  const cancel = (page: Page) => page.locator(".glim-column-cancel");
  const topOf = (el: Locator) => el.evaluate((e) => e.getBoundingClientRect().top);

  // Opens the column with its button near one end of the window. The entries
  // rise into place, so they are measured once they have arrived.
  async function openColumn(page: Page, block: ScrollLogicalPosition = "end") {
    await open(page, "/components/action-column");
    // Room on both sides, so the button reaches either end of the window.
    await page.addStyleTag({ content: "main { padding-block: 100vh !important; }" });
    await add(page).evaluate((el, block) => el.scrollIntoView({ block }), block);
    await add(page).focus();
    await page.keyboard.press("Enter");
    await expect(menu(page)).toBeVisible();
    await page.locator(".glim-modal-backdrop").evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  }

  test("[column-role] a named menu of buttons", async ({ page }) => {
    await openColumn(page);
    await expect(menu(page).getByRole("menuitem")).toHaveCount(3);
  });

  test("[column-place] cancel covers the button and the choices rise above it", async ({ page }) => {
    await openColumn(page);
    const [button, over] = [await add(page).evaluate((e) => e.getBoundingClientRect().toJSON()), (await cancel(page).boundingBox())!];
    expect(over.x + over.width).toBeCloseTo(button.right, 0);
    expect(over.y + over.height).toBeCloseTo(button.bottom, 0);
    expect(over.width).toBeGreaterThanOrEqual(button.width - 0.5);
    expect(await topOf(entry(page, "Import a file"))).toBeLessThan(await topOf(entry(page, "Folder")));
    expect(await topOf(entry(page, "Folder"))).toBeLessThan(over.y);
  });

  test("[column-below] a button at the top opens downwards", async ({ page }) => {
    await openColumn(page, "start");
    const button = await add(page).evaluate((e) => e.getBoundingClientRect().top);
    const over = (await cancel(page).boundingBox())!;
    expect(over.y).toBeCloseTo(button, 0);
    expect(await topOf(entry(page, "Folder"))).toBeGreaterThanOrEqual(over.y + over.height);
    expect(await topOf(entry(page, "Import a file"))).toBeGreaterThan(await topOf(entry(page, "Folder")));
  });

  test("[column-focus] focus is on the nearest choice", async ({ page }) => {
    await openColumn(page);
    await expect(entry(page, "Folder")).toBeFocused();
  });

  for (const [block, up] of [["end", "ArrowUp"], ["start", "ArrowDown"]] as const) {
    test(`[column-arrows] ${up} leads away from a button at the ${block}`, async ({ page }) => {
      await openColumn(page, block);
      await page.keyboard.press(up);
      await expect(entry(page, "Import a file")).toBeFocused();
      await page.keyboard.press(up);
      await expect(entry(page, "Folder")).toBeFocused();
    });
  }

  test("[column-pick] a choice runs and focus is back on the button", async ({ page }) => {
    await openColumn(page);
    await page.keyboard.press("Enter");
    await expect(menu(page)).toHaveCount(0);
    await expect(demo(page).locator("[data-last]")).toHaveText("Last choice: Folder.");
    await expect(add(page)).toBeFocused();
  });

  test("[column-reason] a choice with a reason is held back", async ({ page }) => {
    await openColumn(page);
    await expect(entry(page, "Another device")).toBeDisabled();
    await expect(entry(page, "Another device")).toContainText("No other device is paired yet.");
  });

  for (const way of ["Escape", "Cancel", "a press beside it"]) {
    test(`[column-leave] ${way} closes it with nothing chosen`, async ({ page }) => {
      await openColumn(page);
      if (way === "Escape") await page.keyboard.press("Escape");
      else if (way === "Cancel") await cancel(page).click();
      else await page.mouse.click(5, 5);
      await expect(menu(page)).toHaveCount(0);
      await expect(demo(page).locator("[data-last]")).toHaveText("Last choice: nothing yet.");
      await expect(add(page)).toBeFocused();
    });
  }

  test("[column-attrs] a choice carries the app's attributes", async ({ page }) => {
    await openColumn(page);
    await expect(menu(page).locator('[data-tour="folder"]')).toHaveText("Folder");
  });

  test("[column-narrow] the column stays inside a phone's window", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openColumn(page);
    const long = entry(page, "Import a file");
    await long.locator(".glim-column-words > span").first().evaluate((el) => (el.textContent = "Import a file somebody sent from another computer"));
    for (const box of [await long.boundingBox(), await cancel(page).boundingBox()]) {
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    }
    expect((await long.boundingBox())!.height).toBeGreaterThan(48);
  });
});

test.describe("ContextMenu", () => {
  const menu = (page: Page) => page.getByRole("menu", { name: "File" });
  const sortMenu = (page: Page) => page.getByRole("menu", { name: "Sort by" });
  const last = (page: Page) => stage(page, "ContextMenuRows").locator("[data-last]");

  test("[menu-id] the menu carries its id", async ({ page }) => {
    await openMenu(page);
    await expect(page.locator("#demo-file-menu")).toHaveAttribute("role", "menu");
  });

  async function openMenu(page: Page) {
    await open(page, "/components/context-menu");
    const more = stage(page, "ContextMenuRows").getByRole("button", { name: "More" });
    await more.focus();
    await page.keyboard.press("Enter");
    await expect(menu(page)).toBeVisible();
    return more;
  }

  test("[menu-role] a menu of items, checkboxes and radios", async ({ page }) => {
    await openMenu(page);
    await expect(menu(page).getByRole("menuitem", { name: "Open" })).toHaveCount(1);
    await expect(menu(page).getByRole("menuitemcheckbox", { name: "Show hidden files" })).toHaveAttribute("aria-checked", "false");
    await menu(page).getByRole("menuitem", { name: "Sort by" }).hover();
    await expect(sortMenu(page).getByRole("menuitemradio", { name: "Name" })).toHaveAttribute("aria-checked", "true");
    await expect(sortMenu(page).getByRole("menuitemradio", { name: "Size" })).toHaveAttribute("aria-checked", "false");
  });

  test("[menu-focus] focus is on the first row", async ({ page }) => {
    await openMenu(page);
    await expect(menu(page).getByRole("menuitem", { name: "Open" })).toBeFocused();
  });

  test("[menu-focus-ring] opened with the pointer, the ring waits for a key", async ({ page }) => {
    const outline = (el: Locator) => el.evaluate((e) => getComputedStyle(e).outlineStyle);
    const wash = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);
    const row = (name: string) => menu(page).getByRole("menuitem", { name: new RegExp(`^${name}`) });
    const more = await openMenu(page);
    expect(await outline(row("Open"))).toBe("solid");
    await page.keyboard.press("Escape");
    await expect(menu(page)).toHaveCount(0);

    await more.click();
    await expect(row("Open")).toBeFocused();
    await page.mouse.move(0, 0);
    expect(await outline(row("Open"))).toBe("none");
    expect(await wash(row("Open"))).toBe("rgba(0, 0, 0, 0)");
    await page.keyboard.press("ArrowDown");
    await expect(row("Rename")).toBeFocused();
    expect(await outline(row("Rename"))).toBe("solid");
  });

  test("[menu-arrows] the arrows skip disabled rows and wrap", async ({ page }) => {
    await openMenu(page);
    // A row is named by its label and then its key, as a desktop menu reads it.
    const row = (name: string) => menu(page).getByRole("menuitem", { name: new RegExp(`^${name}`) });
    await page.keyboard.press("ArrowDown");
    await expect(row("Rename")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(row("Sort by")).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await expect(row("Open")).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(row("Downloads")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(row("Open")).toBeFocused();
  });

  test("[menu-home-end] Home and End reach the ends", async ({ page }) => {
    await openMenu(page);
    await page.keyboard.press("End");
    await expect(menu(page).getByRole("menuitem", { name: "Downloads" })).toBeFocused();
    await page.keyboard.press("Home");
    await expect(menu(page).getByRole("menuitem", { name: "Open" })).toBeFocused();
  });

  test("[menu-type] a letter moves to the next row that starts with it", async ({ page }) => {
    await openMenu(page);
    const row = (name: string) => menu(page).getByRole("menuitem", { name: new RegExp(`^${name}`) });
    await page.keyboard.press("s");
    await expect(row("Sort by")).toBeFocused();
    await page.keyboard.press("s");
    await expect(menu(page).getByRole("menuitemcheckbox", { name: "Show hidden files" })).toBeFocused();
    await page.keyboard.press("S");
    await expect(row("Select the same kind")).toBeFocused();
    await page.keyboard.press("s");
    await expect(row("Sort by")).toBeFocused();
    await page.keyboard.press("p");
    await expect(row("Sort by")).toBeFocused();
  });

  test("[menu-pick] a choice runs, closes and hands focus back", async ({ page }) => {
    const more = await openMenu(page);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(menu(page)).toHaveCount(0);
    await expect(last(page)).toContainText("Last choice: Rename");
    await expect(more).toBeFocused();
  });

  test("[menu-check] an on or off row flips and the menu stays", async ({ page }) => {
    await openMenu(page);
    const hidden = menu(page).getByRole("menuitemcheckbox", { name: "Show hidden files" });
    await hidden.focus();
    await page.keyboard.press("Enter");
    await expect(hidden).toHaveAttribute("aria-checked", "true");
    await expect(hidden).toBeFocused();
    await page.keyboard.press("Space");
    await expect(hidden).toHaveAttribute("aria-checked", "false");
    await expect(menu(page)).toBeVisible();
  });

  test("[menu-radio] a choice in a submenu is ticked and every menu closes", async ({ page }) => {
    await openMenu(page);
    await menu(page).getByRole("menuitem", { name: "Sort by" }).focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(last(page)).toContainText("Sorted by Size");
  });

  test("[menu-sub-id] a submenu carries the id its row names", async ({ page }) => {
    await openMenu(page);
    await menu(page).getByRole("menuitem", { name: "Sort by" }).hover();
    await expect(page.locator("#demo-sort-menu")).toHaveAttribute("role", "menu");
  });

  test("[menu-sub-open] ArrowRight opens the submenu beside its row, on the body", async ({ page }) => {
    await openMenu(page);
    const host = menu(page).getByRole("menuitem", { name: "Sort by" });
    await host.focus();
    await page.keyboard.press("ArrowRight");
    await expect(sortMenu(page).getByRole("menuitemradio", { name: "Name" })).toBeFocused();
    await expect(host).toHaveAttribute("aria-expanded", "true");
    expect(await sortMenu(page).evaluate((m) => m.parentElement === document.body)).toBe(true);
    const row = (await host.boundingBox())!;
    const box = (await sortMenu(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(row.x + row.width);
  });

  test("[menu-sub-back] ArrowLeft closes the submenu and returns to its row", async ({ page }) => {
    await openMenu(page);
    const host = menu(page).getByRole("menuitem", { name: "Sort by" });
    await host.focus();
    await page.keyboard.press("ArrowRight");
    await expect(sortMenu(page)).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(sortMenu(page)).toHaveCount(0);
    await expect(host).toBeFocused();
  });

  test("[menu-sub-hover] the pointer opens and closes a submenu", async ({ page }) => {
    await openMenu(page);
    await menu(page).getByRole("menuitem", { name: "Sort by" }).hover();
    await expect(sortMenu(page)).toBeVisible();
    await menu(page).getByRole("menuitem", { name: "Rename" }).hover();
    await expect(sortMenu(page)).toHaveCount(0);
  });

  test("[menu-sub-nested] a submenu's row opens a deeper menu by key and by pointer", async ({ page }) => {
    await openMenu(page);
    const group = page.getByRole("menu", { name: "Group" });
    const date = page.getByRole("menu", { name: "By date" });
    await menu(page).getByRole("menuitem", { name: "Group" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(group.getByRole("menuitemcheckbox", { name: "By kind" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await expect(date.getByRole("menuitemradio", { name: "Day" })).toBeFocused();
    const row = (await group.getByRole("menuitem", { name: /^By date/ }).boundingBox())!;
    const deep = (await date.boundingBox())!;
    expect(deep.x).toBeGreaterThanOrEqual(row.x + row.width);
    await page.keyboard.press("ArrowLeft");
    await expect(date).toHaveCount(0);
    await expect(group.getByRole("menuitem", { name: /^By date/ })).toBeFocused();
    await group.getByRole("menuitem", { name: /^By date/ }).hover();
    await expect(date).toBeVisible();
    await group.getByRole("menuitemcheckbox", { name: "By kind" }).hover();
    await expect(date).toHaveCount(0);
    await expect(group).toBeVisible();
    await group.getByRole("menuitem", { name: /^By date/ }).hover();
    await date.getByRole("menuitemradio", { name: "Year" }).click();
    await expect(page.getByRole("menu")).toHaveCount(0);
    await openMenu(page);
    await menu(page).getByRole("menuitem", { name: "Group" }).hover();
    await expect(group.getByRole("menuitem", { name: /^By date/ }).locator(".glim-menu-detail")).toHaveText("Year");
  });

  test("[menu-detail] a detail stands quiet before the caret and names the row", async ({ page }) => {
    await openMenu(page);
    const sort = menu(page).getByRole("menuitem", { name: "Sort by Name", exact: true });
    await expect(sort).toHaveCount(1);
    const detail = (await sort.locator(".glim-menu-detail").boundingBox())!;
    const caret = (await sort.locator(".glim-menu-caret").boundingBox())!;
    const label = (await sort.locator(".glim-menu-label").boundingBox())!;
    expect(detail.x).toBeGreaterThan(label.x);
    expect(caret.x).toBeGreaterThanOrEqual(detail.x + detail.width);
    const colour = (el: Element) => getComputedStyle(el).color;
    expect(await sort.locator(".glim-menu-detail").evaluate(colour)).not.toBe(await sort.locator(".glim-menu-label").evaluate(colour));
    await sort.hover();
    await expect.poll(() => sort.locator(".glim-menu-detail").evaluate(colour)).toBe(await sort.locator(".glim-menu-label").evaluate(colour));
  });

  test("[menu-head-edit] the pencil is a row named by its tip", async ({ page }) => {
    await openMenu(page);
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowUp");
    await expect(menu(page).getByRole("menuitem", { name: "Edit bookmarks" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(menu(page)).toHaveCount(0);
    await expect(last(page)).toContainText("Last choice: Edit bookmarks");
  });

  test("[menu-tidy] doubled and trailing separators are dropped", async ({ page }) => {
    await openMenu(page);
    await expect(menu(page).getByRole("separator")).toHaveCount(2);
  });

  test("[menu-escape] Escape closes every menu and hands focus back", async ({ page }) => {
    const more = await openMenu(page);
    await menu(page).getByRole("menuitem", { name: "Sort by" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(sortMenu(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(more).toBeFocused();
  });

  test("[menu-outside] a click outside closes it", async ({ page }) => {
    await openMenu(page);
    await page.locator("main h1").click();
    await expect(menu(page)).toHaveCount(0);
  });

  test("[menu-edge] the menu stays inside the window", async ({ page }) => {
    await open(page, "/components/context-menu");
    const list = stage(page, "ContextMenuRows").getByRole("list", { name: "Files" });
    await list.evaluate((el) =>
      el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: innerWidth - 4, clientY: innerHeight - 4 })),
    );
    await expect(menu(page)).toBeVisible();
    const box = (await menu(page).boundingBox())!;
    const view = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(view.width);
    expect(box.y + box.height).toBeLessThanOrEqual(view.height);
  });

  test("[menu-end] a menu opened with end lines its end edge up with the point", async ({ page }) => {
    await open(page, "/components/list-row");
    const more = stage(page, "ListRowBasic").getByRole("group", { name: "archive-copy", exact: true }).getByRole("button", { name: "More" });
    const edges = async () => {
      await more.click();
      const rowMenu = page.getByRole("menu", { name: "More" });
      await expect(rowMenu).toBeVisible();
      const [button, list] = [(await more.boundingBox())!, (await rowMenu.boundingBox())!];
      await page.keyboard.press("Escape");
      return { button, list };
    };
    const ltr = await edges();
    expect(ltr.list.x + ltr.list.width).toBeCloseTo(ltr.button.x + ltr.button.width, 0);
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    const rtl = await edges();
    expect(rtl.list.x).toBeCloseTo(rtl.button.x, 0);
  });

  test("[menu-lit] the row under the pointer or the keys fills with the accent", async ({ page }) => {
    const row = (name: string) => menu(page).getByRole("menuitem", { name: new RegExp(`^${name}`) });
    await openMenu(page);
    expect(await lit(row("Open"))).toEqual(LIT);
    await row("Select the same kind").hover();
    expect(await lit(row("Select the same kind"))).toEqual(LIT);
    await row("Paste").hover();
    expect((await lit(row("Paste"))).fill).toBe(false);
    await row("Sort by").hover();
    expect(await lit(row("Sort by"))).toEqual(LIT);
    const current = sortMenu(page).getByRole("menuitemradio", { name: "Name" });
    await current.hover();
    expect(await lit(current)).toEqual(LIT);

    const hidden = menu(page).getByRole("menuitemcheckbox", { name: "Show hidden files" });
    await hidden.click();
    await expect(hidden).toHaveAttribute("aria-checked", "true");
    // The box fades into its ticked fill, so it is read once it settles.
    const turned = () => hidden.evaluate((row) => {
      const box = getComputedStyle(row.querySelector(".glim-checkbox-box")!).backgroundColor;
      return box === getComputedStyle(row).color && box !== getComputedStyle(row).backgroundColor;
    });
    await expect.poll(turned).toBe(true);
  });

  test("[menu-lit-look] a lit row stands off the menu with its words legible in every look", async ({ page }) => {
    await open(page, "/components/context-menu");
    for (const look of [{ theme: "light" }, { theme: "dark" }, { theme: "dark", oled: true }, { theme: "dark", rainbow: "on" }, { theme: "light", contrast: "more" }, { theme: "dark", accent: "#222222" }]) {
      const what = JSON.stringify(look);
      await relook(page, { ...look, motion: "off" });
      await stage(page, "ContextMenuRows").getByRole("button", { name: "More" }).click();
      const row = menu(page).getByRole("menuitem", { name: /^Select the same kind/ });
      await row.hover();
      expect(await lit(row), what).toEqual(LIT);
      expect(await contrast(row, true), what).toBeGreaterThanOrEqual(1.08);
      expect(await contrast(row), what).toBeGreaterThanOrEqual(4.5);
      await page.keyboard.press("Escape");
    }
  });

  test("[menu-delete] Delete stands like every other row", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await stage(page, "MenuBarDemo").getByRole("menuitem", { name: "File" }).click();
    const file = page.locator("#demo-bar-file");
    const look = (name: string) =>
      file.getByRole("menuitem", { name }).evaluate((row) => ({ ink: getComputedStyle(row).color, glyph: getComputedStyle(row.querySelector(".glim-menu-glyph")!).color, after: row.previousElementSibling?.getAttribute("role") ?? null }));
    const [upload, remove] = [await look("Upload"), await look("Delete")];
    expect({ ink: remove.ink, glyph: remove.glyph }).toEqual({ ink: upload.ink, glyph: upload.glyph });
    expect(remove.after).toBe("menuitem");
  });

  test("[menu-ask] a row that cannot be undone asks in place and runs on the second press", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await stage(page, "MenuBarDemo").getByRole("menuitem", { name: "File" }).click();
    const file = page.locator("#demo-bar-file");
    await file.getByRole("menuitem", { name: "Delete" }).click();
    const asking = file.getByRole("menuitem", { name: "Really delete?" });
    await expect(asking).toBeVisible();
    await expect(asking).toBeFocused();
    expect(await asking.evaluate((row) => getComputedStyle(row).backgroundColor)).toBe(
      await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement("i"));
        probe.style.backgroundColor = "var(--status-fail-solid)";
        const colour = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return colour;
      }),
    );
    await expect(stage(page, "MenuBarDemo").locator("[data-last]")).toContainText("nothing yet");
    await asking.click();
    await expect(file).toBeHidden();
    await expect(stage(page, "MenuBarDemo").locator("[data-last]")).toContainText("Delete");
  });

  test("[menu-ask-rest] Escape or another row puts an asking row back and keeps the menu", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await stage(page, "MenuBarDemo").getByRole("menuitem", { name: "File" }).click();
    const file = page.locator("#demo-bar-file");
    await file.getByRole("menuitem", { name: "Delete" }).click();
    await expect(file.getByRole("menuitem", { name: "Really delete?" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(file).toBeVisible();
    await expect(file.getByRole("menuitem", { name: "Delete" })).toBeVisible();
    await file.getByRole("menuitem", { name: "Delete" }).click();
    await page.keyboard.press("ArrowUp");
    await expect(file.getByRole("menuitem", { name: "Delete" })).toBeVisible();
    await expect(stage(page, "MenuBarDemo").locator("[data-last]")).toContainText("nothing yet");
  });
});

test.describe("MenuBar", () => {
  const bar = (page: Page) => stage(page, "MenuBarDemo").getByRole("menubar", { name: "Menu" });
  const word = (page: Page, name: string) => bar(page).getByRole("menuitem", { name });
  const menuOf = (page: Page, name: string) => page.getByRole("menu", { name });

  test("[bar-id] a menu of the bar carries its id", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "File").click();
    await expect(page.locator("#demo-bar-file")).toHaveAttribute("role", "menu");
  });

  test("[bar-role] a named menubar of words that open menus", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await expect(bar(page).getByRole("menuitem")).toHaveCount(4);
    await expect(word(page, "File")).toHaveAttribute("aria-haspopup", "menu");
    await expect(word(page, "File")).toHaveAttribute("aria-expanded", "false");
  });

  test("[bar-one-stop] the bar is one tab stop", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await expect(bar(page).locator('[tabindex="0"]')).toHaveCount(1);
    await word(page, "File").focus();
    await page.keyboard.press("Tab");
    expect(await bar(page).evaluate((b) => b.contains(document.activeElement))).toBe(false);
  });

  test("[bar-arrows] the arrows move between the words and wrap", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "File").focus();
    await page.keyboard.press("ArrowRight");
    await expect(word(page, "Edit")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(word(page, "Help")).toBeFocused();
  });

  test("[bar-home-end] Home and End reach the first and the last word", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "Edit").focus();
    await page.keyboard.press("End");
    await expect(word(page, "Help")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(word(page, "File")).toBeFocused();
  });

  test("[bar-up] ArrowUp opens the menu on its last row", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "File").focus();
    await page.keyboard.press("ArrowUp");
    await expect(menuOf(page, "File").getByRole("menuitem", { name: "Delete" })).toBeFocused();
  });

  test("[bar-open] ArrowDown and Enter open the menu on its first row", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "File").focus();
    await page.keyboard.press("ArrowDown");
    await expect(menuOf(page, "File").getByRole("menuitem", { name: "New folder" })).toBeFocused();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Enter");
    await expect(menuOf(page, "File").getByRole("menuitem", { name: "New folder" })).toBeFocused();
    await expect(word(page, "File")).toHaveAttribute("aria-expanded", "true");
  });

  test("[bar-step] left and right move to the next menu", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "File").focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await expect(menuOf(page, "File")).toHaveCount(0);
    await expect(menuOf(page, "Edit").getByRole("menuitem", { name: "Copy" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(menuOf(page, "File").getByRole("menuitem", { name: "New folder" })).toBeFocused();
  });

  test("[bar-hover] the pointer on another word opens its menu", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "File").click();
    await expect(menuOf(page, "File")).toBeVisible();
    await word(page, "Edit").hover();
    await expect(menuOf(page, "Edit")).toBeVisible();
    await expect(menuOf(page, "File")).toHaveCount(0);
  });

  test("[bar-toggle] a click on the open menu's word closes it", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "File").click();
    await expect(menuOf(page, "File")).toBeVisible();
    await word(page, "File").click();
    await expect(menuOf(page, "File")).toHaveCount(0);
  });

  test("[bar-escape] Escape closes the menu and returns to its word", async ({ page }) => {
    await open(page, "/components/menu-bar");
    await word(page, "View").click();
    await expect(menuOf(page, "View")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menuOf(page, "View")).toHaveCount(0);
    await expect(word(page, "View")).toBeFocused();
  });

  test("[bar-open-surface] the open word stands on the menu's surface", async ({ page }) => {
    await open(page, "/components/menu-bar");
    const ground = (l: Locator) => l.evaluate((e) => getComputedStyle(e).backgroundColor);
    await word(page, "Edit").hover();
    const hovered = await ground(word(page, "Edit"));
    await word(page, "File").click();
    await expect(menuOf(page, "File")).toBeVisible();
    await page.mouse.move(4, 4);
    const opened = await ground(word(page, "File"));
    expect(opened).toBe(await ground(menuOf(page, "File")));
    expect(opened).not.toBe(hovered);
    const box = await word(page, "File").evaluate((e) => ({ h: e.getBoundingClientRect().height, size: getComputedStyle(e).fontSize }));
    expect(box.h).toBeCloseTo(30, 0);
    expect(box.size).toBe("14px");
  });

  test("[bar-sub] a bar's submenu row shows its detail and opens its menu", async ({ page }) => {
    await open(page, "/components/menu-bar");
    const bar = stage(page, "MenuBarDemo").getByRole("menubar", { name: "Menu" });
    await bar.getByRole("menuitem", { name: "View" }).click();
    const layout = page.getByRole("menuitem", { name: "Layout Details", exact: true });
    await expect(layout.locator(".glim-menu-detail")).toHaveText("Details");
    await layout.hover();
    await page.getByRole("menu", { name: "Layout" }).getByRole("menuitemradio", { name: "Tiles" }).click();
    await bar.getByRole("menuitem", { name: "View" }).click();
    await expect(page.getByRole("menuitem", { name: "Layout Tiles", exact: true })).toHaveCount(1);
  });
});

test.describe("Checkbox", () => {
  const again = (page: Page) => stage(page, "CheckboxBasic").getByRole("checkbox", { name: "Don't show again" });

  test("[check-role] checkbox with aria-checked", async ({ page }) => {
    await open(page, "/components/checkbox");
    await expect(again(page)).toHaveAttribute("aria-checked", "false");
  });

  test("[check-space] Space flips", async ({ page }) => {
    await open(page, "/components/checkbox");
    await again(page).focus();
    await page.keyboard.press("Space");
    await expect(again(page)).toHaveAttribute("aria-checked", "true");
  });

  test("[check-enter] Enter leaves it as it is", async ({ page }) => {
    await open(page, "/components/checkbox");
    await again(page).focus();
    await page.keyboard.press("Enter");
    await expect(again(page)).toHaveAttribute("aria-checked", "false");
  });

  test("[check-name] the label is the name, also hidden", async ({ page }) => {
    await open(page, "/components/checkbox");
    await expect(again(page)).toHaveCount(1);
    const write = stage(page, "CheckboxBasic").getByRole("checkbox", { name: "The owner may write" });
    await expect(write).toHaveCount(1);
    await expect(write).toHaveText("");
  });

  test("[check-slim] a slim box is the box alone, named by its label", async ({ page }) => {
    await open(page, "/components/checkbox");
    const box = stage(page, "CheckboxSlim").getByRole("checkbox", { name: "desktop.ini" });
    await expect(box).toHaveAttribute("aria-checked", "false");
    await expect(box).toHaveText("");
    expect(await box.evaluate((e) => getComputedStyle(e).paddingInlineStart)).toBe("0px");
    const size = await box.evaluate((e) => [e.getBoundingClientRect().width, (e.firstElementChild as HTMLElement).getBoundingClientRect().width]);
    expect(size[0]).toBe(size[1]);
    await box.hover();
    expect(await box.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    await box.click();
    await expect(box).toHaveAttribute("aria-checked", "true");
  });

  test("[check-disabled] a disabled box ignores clicks", async ({ page }) => {
    await open(page, "/components/checkbox");
    const name = stage(page, "CheckboxBasic").getByRole("checkbox", { name: "Name, always shown" });
    await expect(name).toBeDisabled();
    await name.click({ force: true });
    await expect(name).toHaveAttribute("aria-checked", "true");
  });
});

// A custom property as the element resolves it, through a probe inside it.
function token(el: Locator, name: string) {
  return el.evaluate((e, n) => {
    const probe = e.appendChild(document.createElement("span"));
    probe.style.color = `var(${n})`;
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, name);
}

test.describe("TextField", () => {
  const box = (page: Page, name: string) => stage(page, "TextFieldBasic").getByRole("textbox", { name, exact: true });

  test("[text-name] the label names the field", async ({ page }) => {
    await open(page, "/components/text-field");
    await expect(box(page, "Job name")).toHaveCount(1);
  });

  test("[text-model] the value follows the typing", async ({ page }) => {
    await open(page, "/components/text-field");
    await box(page, "Job name").fill("nightly");
    await expect(stage(page, "TextFieldBasic").locator("output")).toHaveText("nightly");
  });

  test("[text-width] the widths", async ({ page }) => {
    await open(page, "/components/text-field");
    const width = (name: string) => box(page, name).evaluate((e) => e.getBoundingClientRect().width);
    expect(await width("Port")).toBeCloseTo(88, 0);
    expect(await width("Job name")).toBeCloseTo(352, 0);
    expect(await width("Group")).toBeCloseTo(192, 0);
    const column = await stage(page, "TextFieldBasic").locator("[data-column]").evaluate((e) => e.getBoundingClientRect().width);
    expect(await width("Address")).toBeCloseTo(column, 0);
  });

  test("[text-attrs] attributes land on the field", async ({ page }) => {
    await open(page, "/components/text-field");
    await expect(box(page, "Port")).toHaveAttribute("data-hook", "port");
    await expect(box(page, "Port")).toHaveAttribute("maxlength", "5");
    await expect(box(page, "Address")).toHaveAttribute("type", "url");
  });

  test("[text-mono-rtl] a path reads left to right on a right-to-left page", async ({ page }) => {
    await rightToLeft(page);
    await open(page, "/components/text-field");
    const demo = stage(page, "TextFieldBasic");
    await expect(demo.getByRole("textbox", { name: "Job name" })).toHaveCSS("direction", "rtl");
    const address = demo.getByRole("textbox", { name: "Address" });
    await expect(address).toHaveCSS("direction", "ltr");
    await expect(address).toHaveCSS("unicode-bidi", "plaintext");
    await address.fill("smb://bottich/media/");
    await expect(address).not.toHaveCSS("unicode-bidi", "plaintext");
    await expect(address).toHaveCSS("text-align", "right");
    await open(page, "/components/glyph-field");
    const folder = stage(page, "GlyphFieldBasic").locator("input").last();
    await expect(folder).toHaveCSS("direction", "ltr");
    const glyph = folder.locator("xpath=..").locator(".glim-glyph-field-glyph");
    expect((await glyph.boundingBox())!.x).toBeGreaterThan((await folder.boundingBox())!.x);
  });

  test("[text-focus] focus shows in the fill, without a ring", async ({ page }) => {
    await open(page, "/components/text-field");
    const look = () => box(page, "Address").evaluate((e) => ({ outline: getComputedStyle(e).outlineStyle, ground: getComputedStyle(e).backgroundColor }));
    const rest = await look();
    await box(page, "Address").focus();
    // The fill changes through a short transition.
    await expect.poll(async () => (await look()).ground).not.toBe(rest.ground);
    expect((await look()).outline).toBe("none");
  });

  test("[text-area] a text area starts three lines tall and grows with its text up to ten", async ({ page }) => {
    await open(page, "/components/text-field");
    const notes = box(page, "Notes");
    await expect(notes).toHaveJSProperty("tagName", "TEXTAREA");
    const look = () => notes.evaluate((e) => ({ height: e.getBoundingClientRect().height, line: parseFloat(getComputedStyle(e).lineHeight), resize: getComputedStyle(e).resize }));
    await notes.fill("");
    const empty = await look();
    expect(empty.resize).toBe("none");
    expect(empty.height).toBeGreaterThanOrEqual(3 * empty.line);
    expect(empty.height).toBeLessThan(4 * empty.line + 20);
    await notes.fill(Array.from({ length: 6 }, (_, i) => `line ${i + 1}`).join("\n"));
    await expect.poll(async () => (await look()).height).toBeGreaterThan(empty.height + 2 * empty.line);
    await notes.fill(Array.from({ length: 30 }, (_, i) => `line ${i + 1}`).join("\n"));
    const full = await look();
    expect(full.height).toBeLessThanOrEqual(10 * full.line + 20);
  });

  test("[text-area-texts] a short label stands over a text area, with the hint in the (i) beside it", async ({ page }) => {
    await open(page, "/components/text-field");
    const demo = stage(page, "TextAreaTexts");
    const field = demo.getByRole("textbox", { name: "Patterns" });
    const head = demo.locator(".glim-field-head");
    const [over, area] = [(await head.boundingBox())!, (await field.boundingBox())!];
    const gap = area.y - over.y - over.height;
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThanOrEqual(8);
    await expect(head.locator("label")).toHaveText("Patterns");
    await expect(field).toHaveAccessibleDescription("");
    await centre(field);
    await head.locator('[data-glim="InfoBubble"]').hover();
    await expect(page.getByRole("tooltip")).toContainText("folders named cache.");
    await field.fill("[abc");
    await expect(demo.locator('[data-glim="FieldError"]')).toBeVisible();
    await expect(field).toHaveAccessibleDescription("A bracket is never closed.");
    await expect(field).toBeFocused();
  });
});

test.describe("FieldRow", () => {
  const rows = (page: Page) => stage(page, "FieldRowBasic");

  test("[row-grow] in a group a growing field takes what the names leave", async ({ page }) => {
    await open(page, "/components/field-row");
    const gap = await stage(page, "FieldRowGroup").locator(".glim-field-row", { has: page.locator(".glim-field--grow") }).first().evaluate((r) => {
      const field = r.querySelector(".glim-field--grow")!.getBoundingClientRect();
      return Math.round(r.getBoundingClientRect().right - field.right);
    });
    expect(gap).toBe(0);
  });

  test("[row-switch] a press anywhere on a row with a switch flips it", async ({ page }) => {
    await open(page, "/components/field-row");
    const row = rows(page).locator(".glim-field-row", { hasText: /^Notify/ });
    const notify = row.getByRole("switch", { name: "Notify", exact: true });
    await expect(notify).toHaveAttribute("aria-checked", "true");
    const box = (await row.boundingBox())!;
    const ground = () => row.evaluate((r) => getComputedStyle(r).backgroundColor);
    const rest = await ground();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect.poll(ground).not.toBe(rest);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(notify).toHaveAttribute("aria-checked", "false");
    expect(await row.evaluate((r) => getComputedStyle(r).cursor)).toBe("pointer");
  });

  test("[row-switch-name] on a phone a long name breaks beside its switch", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await open(page, "/components/field-row");
    const row = rows(page).locator(".glim-field-row", { hasText: /^Notify/ });
    const at = await row.evaluate((r) => {
      const label = r.querySelector(".glim-field-row-label")!;
      const line = label.getBoundingClientRect().height;
      label.textContent = "Notify me about every backup that ran, whether it worked or not";
      const [name, toggle, box] = [label, r.querySelector(".glim-toggle")!, r].map((e) => e.getBoundingClientRect());
      return { wraps: name!.height > line * 1.5, beside: toggle!.left >= name!.right && toggle!.top < name!.bottom, end: box!.right - toggle!.right < 16 };
    });
    expect(at).toEqual({ wraps: true, beside: true, end: true });
  });

  test("[row-copy] a copy field goes under a name that would cut its value short", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await open(page, "/components/field-row");
    const row = rows(page).locator(".glim-field-row", { hasText: /^Link/ });
    const under = await row.evaluate(async (r) => {
      r.querySelector(".glim-field-row-label")!.textContent = "Address people open";
      await new Promise(requestAnimationFrame);
      const [name, field] = [".glim-field-row-label", ".glim-copy"].map((c) => r.querySelector(c)!.getBoundingClientRect());
      return field!.top >= name!.bottom && field!.width >= 256;
    });
    expect(under).toBe(true);
  });

  test("[row-gone] a control can take its own row away", async ({ page }) => {
    await open(page, "/components/field-row");
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const demo = stage(page, "FieldRowReset");
    await demo.getByRole("button", { name: "Reset" }).click();
    await expect(demo.locator(".glim-field-row", { hasText: /^Tile order/ })).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("[row-confirm] a field shares its row with a confirm button and moves under its name without room", async ({ page }) => {
    await open(page, "/components/field-row");
    const demo = stage(page, "FieldRowReset");
    const row = demo.locator(".glim-field-row", { hasText: /^Share link/ });
    const look = () =>
      row.evaluate((r) => {
        const [name, field, button] = [".glim-field-row-name", "input", ".glim-btn"].map((s) => r.querySelector(s)!.getBoundingClientRect());
        return { width: Math.round(field!.width), under: field!.top >= name!.bottom, together: Math.abs(field!.top - button!.top) < 1, end: Math.round(r.getBoundingClientRect().right - button!.right) || 0 };
      });
    await expect.poll(look).toEqual({ width: 192, under: false, together: true, end: 0 });
    await row.evaluate((r) => (r.parentElement!.style.width = "300px"));
    await expect.poll(look).toMatchObject({ under: true, together: true, end: 0 });
  });

  test("[row-many] two controls stand together at the row's end", async ({ page }) => {
    await open(page, "/components/field-row");
    const gaps = await rows(page).locator(".glim-field-row", { hasText: /^Hours/ }).evaluate((r) => {
      const [a, b] = r.querySelectorAll(".glim-time");
      return { between: Math.round(b.getBoundingClientRect().left - a.getBoundingClientRect().right), end: Math.round(r.getBoundingClientRect().right - b.getBoundingClientRect().right) };
    });
    expect(gaps).toEqual({ between: 16, end: 0 });
  });

  test("[row-name] the row names its control", async ({ page }) => {
    await open(page, "/components/field-row");
    await expect(rows(page).getByRole("textbox", { name: "Name", exact: true })).toHaveCount(1);
    await expect(rows(page).getByRole("switch", { name: "Notify", exact: true })).toHaveCount(1);
    await expect(rows(page).getByRole("radiogroup", { name: "Compression", exact: true })).toHaveCount(1);
    await expect(rows(page).getByRole("combobox", { name: "Keep", exact: true })).toHaveCount(1);
    await expect(rows(page).getByRole("spinbutton", { name: "Copies", exact: true })).toHaveCount(1);
    await expect(rows(page).locator('input[aria-label="Password"]')).toHaveCount(1);
    await expect(rows(page).getByRole("textbox", { name: "Link", exact: true })).toHaveValue("smb://bottich/media");
    await expect(rows(page).getByRole("slider", { name: "Volume", exact: true })).toHaveCount(1);
    await expect(rows(page).getByRole("combobox", { name: "Zone", exact: true })).toHaveCount(1);
    const beside = (name: string, box: string) =>
      rows(page).locator(".glim-field-row", { hasText: new RegExp(`^${name}`) }).evaluate((r, b) => r.querySelector(b)!.getBoundingClientRect().left >= r.querySelector(".glim-field-row-name")!.getBoundingClientRect().right, box);
    expect(await beside("Volume", ".glim-slider")).toBe(true);
    expect(await beside("Zone", ".glim-combobox")).toBe(true);
    const end = await rows(page).locator(".glim-field-row", { hasText: /^Volume/ }).evaluate((r) => Math.round(r.getBoundingClientRect().right - r.querySelector(".glim-slider-value")!.getBoundingClientRect().right));
    expect(end).toBe(0);
  });

  test("[row-own-name] a control's own label wins", async ({ page }) => {
    await open(page, "/components/field-row");
    await expect(rows(page).getByRole("textbox", { name: "Its own name", exact: true })).toHaveCount(1);
  });

  test("[row-press] a click on the label reaches the control", async ({ page }) => {
    await open(page, "/components/field-row");
    await rows(page).getByText("Name", { exact: true }).click();
    await expect(rows(page).getByRole("textbox", { name: "Name", exact: true })).toBeFocused();
    const notify = rows(page).getByRole("switch", { name: "Notify", exact: true });
    await expect(notify).toHaveAttribute("aria-checked", "true");
    await rows(page).getByText("Notify", { exact: true }).click();
    await expect(notify).toHaveAttribute("aria-checked", "false");
    await rows(page).getByText("Compression", { exact: true }).click();
    await expect(rows(page).getByRole("radio", { name: "Even" })).toHaveAttribute("aria-checked", "true");
  });

  test("[row-hint] the (i) stays out of the control's name", async ({ page }) => {
    await open(page, "/components/field-row");
    await expect(rows(page).locator('.glim-info-icon[aria-label="Renaming it keeps the backups made so far."]')).toHaveCount(1);
    await expect(rows(page).getByRole("textbox", { name: "Name", exact: true })).toHaveAccessibleName("Name");
  });

  test("[row-words] markup in the label leaves the name alone", async ({ page }) => {
    await open(page, "/components/field-row");
    await expect(rows(page).locator(".glim-field-row-label small")).toHaveText("optional");
    await expect(rows(page).getByRole("textbox", { name: "Token", exact: true })).toHaveCount(1);
  });

  test("[row-value] a lone value is a pill at the row's end", async ({ page }) => {
    await open(page, "/components/field-row");
    await expect(rows(page).locator(".glim-field-row .glim-pill", { hasText: "2 hours ago" })).toHaveCount(1);
    await expect(rows(page).locator(".glim-pill--fail", { hasText: "3" })).toHaveCount(1);
    const ends = await rows(page).locator(".glim-field-row", { hasText: "Last run" }).evaluate((row) => {
      const end = row.querySelector(".glim-pill")!.getBoundingClientRect().right;
      return Math.abs(end - row.getBoundingClientRect().right);
    });
    expect(ends).toBeLessThan(1);
  });

  // Where a row's field stands: its width, whether it is beside the label, and what is left behind it.
  const place = (rowsOf: Locator, name: string, field: string) =>
    rowsOf.locator(".glim-field-row", { hasText: new RegExp(`^${name}`) }).evaluate((r, f) => {
      const box = r.querySelector(f)!.getBoundingClientRect();
      const label = r.querySelector(".glim-field-row-name")!.getBoundingClientRect();
      const row = r.getBoundingClientRect();
      return { width: Math.round(box.width), beside: box.top < label.bottom && box.left >= label.right, end: Math.round(row.right - box.right) || 0, row: Math.round(row.width) };
    }, field);

  test("[row-widths] the fields of a card share the width of the widest", async ({ page }) => {
    await open(page, "/components/field-row");
    for (const [name, field] of [["Name", "input"], ["Password", ".glim-secret"], ["Link", ".glim-copy"], ["Address", "input"], ["Keep", ".glim-select-trigger"], ["Copies", ".glim-num-field"], ["Zone", ".glim-combobox"]] as const) {
      expect(await place(rows(page), name, field), name).toMatchObject({ width: 352, beside: true, end: 0 });
    }
  });

  test("[row-short] a short number stays narrow and out of the shared width", async ({ page }) => {
    await open(page, "/components/field-row");
    const short = stage(page, "FieldRowShort");
    for (const [name, field] of [["Name", "input"], ["Folder", "input"]] as const) {
      expect(await place(short, name, field), name).toMatchObject({ width: 352, beside: true, end: 0 });
    }
    expect(await place(short, "Keep for", ".glim-num-wrap")).toMatchObject({ width: 120, beside: true, end: 0 });
    expect(await place(short, "Copies", ".glim-num-wrap")).toMatchObject({ width: 120, beside: true, end: 0 });
    const free = await short.locator(".glim-num-wrap", { has: page.locator(".glim-num-unit") }).evaluate((wrap) => {
      const unit = wrap.querySelector(".glim-num-unit")!.getBoundingClientRect();
      const arrows = wrap.querySelector(".glim-num-steppers")!.getBoundingClientRect();
      return arrows.left - unit.right;
    });
    expect(free, "the unit stays clear of the arrows").toBeGreaterThanOrEqual(0);
  });

  test("[row-strip] a selector is as wide as its labels and stands beside the row's", async ({ page }) => {
    await open(page, "/components/field-row");
    const strip = await place(rows(page), "Compression", '[data-glim="Selector"]');
    expect(strip).toMatchObject({ beside: true, end: 0 });
    expect(strip.width).toBeLessThan(320);
    const cut = await rows(page).getByRole("radio").evaluateAll((all) => all.filter((s) => s.scrollWidth > s.clientWidth).length);
    expect(cut).toBe(0);
  });

  test("[row-text] a settings row's label is body size, in a card and straight on the page", async ({ page }) => {
    await open(page, "/components/field-row");
    const sizes = await page.locator(".glim-field-row").first().evaluate((row) => {
      const loose = row.cloneNode(true) as HTMLElement;
      document.body.append(loose);
      const probe = document.createElement("span");
      probe.style.fontSize = "var(--text-body)";
      document.body.append(probe);
      const size = (r: Element) => getComputedStyle(r.querySelector(".glim-field-row-label")!).fontSize;
      return { inPage: size(row), loose: size(loose), body: getComputedStyle(probe).fontSize };
    });
    expect(sizes.body).toBe("14px");
    expect(sizes.inPage).toBe(sizes.body);
    expect(sizes.loose).toBe(sizes.body);
  });

  test("[row-group] the fields of a group start at one edge", async ({ page }) => {
    await open(page, "/components/field-row");
    const group = stage(page, "FieldRowGroup");
    const lefts = await group.locator(".glim-field--grow").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
    expect(new Set(lefts).size).toBe(1);
    expect((await place(group, "Notify", "[role=switch]")).end).toBe(0);
    const hours = await group.locator(".glim-field-row", { hasText: /^Hours/ }).evaluate((r) => {
      const [a, b] = r.querySelectorAll("input");
      return Math.round(b.getBoundingClientRect().left - a.getBoundingClientRect().right);
    });
    expect(hours).toBe(16);
  });

  test("[row-group-columns] two columns line up their own names", async ({ page }) => {
    await open(page, "/components/field-row");
    const look = await stage(page, "FieldRowColumns").locator(".glim-field-row-group").evaluate((g) => {
      const left = (name: string) => {
        const r = [...g.querySelectorAll(".glim-field-row")].find((x) => x.querySelector(".glim-field-row-label")!.textContent === name)!;
        return Math.round(r.querySelector("input")!.getBoundingClientRect().left);
      };
      const wide = [...g.querySelectorAll(".glim-field-row")].find((x) => x.querySelector(".glim-field-row-label")!.textContent === "Look in")!;
      return {
        first: [left("Name"), left("Size at least")],
        second: [left("Changed"), left("Owner")],
        // Firefox rounds a hair past the edge to -0, which toEqual tells apart from 0.
        wide: [Math.round(wide.querySelector("input")!.getBoundingClientRect().left), Math.round(g.getBoundingClientRect().right - wide.querySelector("input")!.getBoundingClientRect().right) || 0],
      };
    });
    expect(look.first[0]).toBe(look.first[1]);
    expect(look.second[0]).toBe(look.second[1]);
    expect(look.second[0]).toBeGreaterThan(look.first[0] + 100);
    expect(look.wide).toEqual([look.first[0], 0]);
  });

  test("[row-group-error] an error under a field leaves the name on the field's line", async ({ page }) => {
    await open(page, "/components/unit-field");
    const row = stage(page, "UnitFieldGroup").locator(".glim-field-row").first();
    const off = () =>
      row.evaluate((r) => {
        const middle = (el: Element) => el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2;
        return Math.abs(middle(r.querySelector(".glim-field-row-label")!) - middle(r.querySelector(".glim-num-wrap")!));
      });
    expect(await off()).toBeLessThanOrEqual(1);
    await row.getByRole("combobox").click();
    await page.getByRole("option", { name: "days" }).click();
    await expect(row.locator(".glim-field-error")).toBeVisible();
    await settled(row.locator(".glim-field-error"));
    expect(await off()).toBeLessThanOrEqual(1);
  });

  test("[row-stack] once one field has no room beside its label, every field goes under its own", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page, "/components/field-row");
    const all = rows(page);
    await expect.poll(async () => (await place(all, "Name", "input")).beside).toBe(false);
    for (const [name, field] of [["Name", "input"], ["Compression", '[data-glim="Selector"]'], ["Keep", ".glim-select-trigger"], ["Copies", ".glim-num-field"], ["Volume", ".glim-slider"]] as const) {
      const look = await place(all, name, field);
      expect(look.beside, name).toBe(false);
      if (name === "Compression") expect(look.width, name).toBeLessThan(look.row - 20);
      else expect(look, name).toMatchObject({ end: 0, width: look.row });
    }
    expect(await all.locator(".glim-field-row").first().evaluate((r) => r.clientWidth - r.parentElement!.clientWidth)).toBeLessThanOrEqual(0);
    expect((await place(all, "Notify", '[role="switch"]')).beside).toBe(true);
    expect((await place(all, "Last run", ".glim-pill")).beside).toBe(true);
    const gaps = await all.locator(".glim-field-row[data-stacked]").evaluateAll((found) =>
      found.flatMap((r) => {
        const next = r.nextElementSibling?.querySelector(".glim-field-row-name")?.getBoundingClientRect();
        const [name, field] = [r.firstElementChild!.getBoundingClientRect(), r.lastElementChild!.getBoundingClientRect()];
        return next ? [{ own: field.top - name.bottom, next: next.top - field.bottom }] : [];
      }),
    );
    expect(gaps.length).toBeGreaterThan(2);
    for (const gap of gaps) expect(gap.next).toBeGreaterThan(1.5 * gap.own);
  });

  test("[row-stack-card] the card's own width decides, whatever the window's", async ({ page }) => {
    await open(page, "/components/field-row");
    const all = rows(page);
    const box = all.locator(".glim-field-row").first();
    const set = (width: string) => box.evaluate((r, w) => (r.parentElement!.style.width = w), width);
    await set("260px");
    await expect.poll(async () => (await place(all, "Name", "input")).beside).toBe(false);
    await expect.poll(async () => (await place(all, "Compression", '[data-glim="Selector"]')).beside).toBe(false);
    const strip = all.locator(".glim-field-row", { hasText: /^Compression/ }).locator('[data-glim="Selector"]');
    expect(await strip.evaluate((s) => s.parentElement!.getBoundingClientRect().width - s.getBoundingClientRect().width)).toBeGreaterThan(20);
    await set("100%");
    await expect.poll(async () => (await place(all, "Name", "input")).beside).toBe(true);
    await expect.poll(async () => (await place(all, "Compression", '[data-glim="Selector"]')).beside).toBe(true);
  });

  test("[row-long-name] a long label runs onto a second line beside its switch", async ({ page }) => {
    await open(page, "/components/field-row");
    const row = rows(page).locator(".glim-field-row", { hasText: /^Notify/ });
    await row.evaluate((r) => {
      (r as HTMLElement).style.width = "200px";
      r.querySelector(".glim-field-row-label")!.textContent = "Notify me each time a job ends early";
    });
    const look = await place(rows(page), "Notify", '[role="switch"]');
    expect(look).toMatchObject({ beside: true, end: 0 });
    expect((await row.boundingBox())!.height).toBeGreaterThan(36);
  });

  test("[row-narrow] without room the control moves under the label and comes back", async ({ page }) => {
    await open(page, "/components/text-field");
    const demo = stage(page, "FieldErrors");
    const row = demo.locator(".glim-field-row");
    const look = () =>
      row.evaluate((r) => {
        const field = r.querySelector("input")!.getBoundingClientRect();
        return { under: field.top >= r.querySelector(".glim-field-row-name")!.getBoundingClientRect().bottom, whole: Math.round(field.width) === Math.round(r.getBoundingClientRect().width) };
      });
    const set = (width: string) => row.evaluate((r, w) => (r.parentElement!.style.width = w), width);
    await set("200px");
    await expect.poll(look).toEqual({ under: true, whole: true });
    await expect(row).toHaveAttribute("data-stacked", "");
    await set("480px");
    await expect.poll(look).toEqual({ under: false, whole: false });
  });
});

test.describe("PathField", () => {
  const demo = (page: Page) => stage(page, "PathFieldBasic");
  const field = (page: Page) => demo(page).getByRole("textbox", { name: "Target", exact: true });
  const button = (page: Page) => demo(page).getByRole("button", { name: "Choose a folder" });
  const picker = (page: Page) => page.getByRole("dialog", { name: "Choose a folder" });

  test("[path-name] the row names the field, its words the button", async ({ page }) => {
    await open(page, "/components/path-field");
    await expect(field(page)).toHaveValue("/mnt/user/media");
    await expect(button(page)).toHaveCount(1);
  });

  test("[path-pick] the answer lands in the field", async ({ page }) => {
    await open(page, "/components/path-field");
    await button(page).click();
    await expect(picker(page).getByRole("treeitem", { name: "media" })).toHaveAttribute("aria-selected", "true");
    await picker(page).getByRole("treeitem", { name: "archive" }).click();
    await picker(page).getByRole("button", { name: "Choose", exact: true }).click();
    await expect(field(page)).toHaveValue("/mnt/user/archive");
    await expect(field(page)).toBeFocused();
    await expect(demo(page).locator("output")).toHaveText("Picked /mnt/user/archive");
  });

  test("[path-keep] no answer leaves the field as it was", async ({ page }) => {
    await open(page, "/components/path-field");
    await button(page).click();
    await picker(page).getByRole("button", { name: "Cancel" }).click();
    await expect(field(page)).toHaveValue("/mnt/user/media");
    await expect(field(page)).toBeFocused();
  });

  test("[path-button] the button follows the label mode", async ({ page }) => {
    await open(page, "/components/path-field", { labels: "glyph" });
    const look = await button(page).evaluate((b) => ({ w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height }));
    expect(look.w).toBeCloseTo(look.h, 0);
    await page.evaluate(() => localStorage.setItem("gs-docs-look", JSON.stringify({ labels: "text" })));
    await page.reload();
    await page.locator("main h1").waitFor();
    await expect(button(page).getByText("Choose a folder")).toBeVisible();
  });

  test("[path-half] it stays beside the label in a half column", async ({ page }) => {
    await open(page, "/components/path-field");
    const row = demo(page).locator(".glim-field-row", { hasText: "Half" });
    const beside = await row.evaluate((r) => r.querySelector(".glim-path")!.getBoundingClientRect().left >= r.querySelector(".glim-field-row-name")!.getBoundingClientRect().right);
    expect(beside).toBe(true);
  });

  test("[path-width] the widths", async ({ page }) => {
    await open(page, "/components/path-field");
    // The rows of the card share one width, so the short one is as wide as the rest.
    const look = await demo(page).locator(".glim-field-row", { hasText: "Short" }).evaluate((r) => ({
      path: Math.round(r.querySelector(".glim-path")!.getBoundingClientRect().width),
    }));
    expect(look.path).toBe(384);
  });

  test("[path-narrow] little room leaves the glyph alone", async ({ page }) => {
    await open(page, "/components/path-field");
    const row = demo(page).locator(".glim-field-row", { hasText: /^Half/ });
    const look = await row.evaluate((r) => {
      const b = r.querySelector(".glim-btn")!.getBoundingClientRect();
      const path = r.querySelector(".glim-path")!.getBoundingClientRect().width;
      return { square: Math.abs(b.width - b.height) < 1, rest: path - b.width - r.querySelector("input")!.getBoundingClientRect().width };
    });
    expect(look.square).toBe(true);
    expect(look.rest).toBeLessThan(13);
    await expect(row.getByRole("button", { name: "Choose" })).toHaveCount(1);
    await expect(button(page).first().getByText("Choose a folder")).toBeVisible();
  });

  test("[path-narrow-first] a narrow field draws its glyph alone from the first frame", async ({ page }) => {
    // Notes each pick button's look on the second animation frame after it appears,
    // when a measurement that waits for a paint has not come in yet.
    await page.addInitScript(() => {
      const seen = new Map<Element, number>();
      const first: string[] = [];
      Object.assign(window, { pathFirst: first });
      let frame = 0;
      const tick = () => {
        frame++;
        for (const b of document.querySelectorAll('[data-demo="PathFieldBasic"] .glim-path > .glim-btn')) {
          if (!seen.has(b)) seen.set(b, frame);
          else if (seen.get(b) === frame - 1) first.push(b.className);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await open(page, "/components/path-field");
    const buttons = demo(page).locator(".glim-path > .glim-btn");
    await expect.poll(() => page.evaluate(() => (window as unknown as { pathFirst: string[] }).pathFirst.length)).toBe(await buttons.count());
    const now = await buttons.evaluateAll((els) => els.map((e) => e.className));
    expect(await page.evaluate(() => (window as unknown as { pathFirst: string[] }).pathFirst)).toEqual(now);
    expect(now.some((c) => c.includes("glim-btn-icon"))).toBe(true);
  });

  test("[path-attrs] attributes reach the field and the button", async ({ page }) => {
    await open(page, "/components/path-field");
    await expect(field(page)).toHaveAttribute("data-hook", "target");
    await expect(button(page)).toHaveAttribute("data-pick-for", "target");
  });

  test("[path-error] the error line stands under the field and the button", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const folder = stage(page, "AutoBackupCardUnlocked").locator(".glim-backup-folder");
    const input = folder.locator(".glim-path input");
    const line = folder.locator(".glim-field-error");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const id = await line.getAttribute("id");
    expect(id).toBeTruthy();
    expect((await input.getAttribute("aria-describedby"))!.split(" ")).toContain(id);
    // The line slides in from 4px above, so it is measured once it has landed.
    await line.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const path = (await folder.locator(".glim-path").boundingBox())!;
    const under = (await line.boundingBox())!;
    expect(under.y).toBeGreaterThanOrEqual(path.y + path.height - 1);
    await input.fill("/mnt/user/backups");
    await expect(input).not.toHaveAttribute("aria-invalid", "true");
    await expect(folder.locator('.glim-field-error:not([data-closing])')).toHaveCount(0);
  });

  test("[path-folders] with folders the button opens the folder window, and its folder lands in the field", async ({ page }) => {
    await open(page, "/components/path-field");
    const backups = demo(page).getByRole("textbox", { name: "Backups", exact: true });
    await demo(page).getByRole("button", { name: "Browse" }).click();
    const win = page.getByRole("dialog", { name: "Choose a folder" });
    await expect(win.locator(".glim-folder-band")).toContainText("/mnt/user/backups");
    await win.getByRole("button", { name: "arrowloop", exact: true }).click();
    await expect(win.locator(".glim-folder-band")).toContainText("arrowloop");
    await win.getByRole("button", { name: "Use this folder" }).click();
    await expect(win).toBeHidden();
    await expect(backups).toHaveValue("/mnt/user/backups/arrowloop");
    await expect(backups).toBeFocused();
  });
});

test.describe("FolderWindow", () => {
  const demo = (page: Page) => stage(page, "FolderWindowBasic");
  const win = (page: Page) => page.getByRole("dialog", { name: "Choose a folder" });
  const band = (page: Page) => win(page).locator(".glim-folder-band");
  const list = (page: Page) => win(page).locator(".glim-folder-list");
  const folders = (page: Page) => list(page).locator(".glim-folder-row:has(.glim-folder-name)");
  const names = (page: Page) => folders(page).evaluateAll((all) => all.map((r) => r.textContent?.trim()));
  const search = (page: Page) => win(page).getByRole("searchbox", { name: "Search folders" });
  const row = (page: Page, name: string) => list(page).getByRole("button", { name, exact: true });
  const choose = (page: Page) => win(page).getByRole("button", { name: "Use this folder" });
  const picked = (page: Page) => demo(page).locator("output");

  async function show(page: Page, opener = "Choose a folder", look?: Record<string, unknown>) {
    await open(page, "/components/folder-window", look);
    await demo(page).getByRole("button", { name: opener }).click();
    await expect(win(page)).toBeVisible();
  }

  test("[folder-dialog] a dialog named by its notch, at its start, the search focused, Cancel and Use this folder in its foot", async ({ page }) => {
    await show(page);
    await expect(win(page)).toHaveAttribute("aria-modal", "true");
    await expect(search(page)).toBeFocused();
    await expect(band(page)).toContainText("/mnt/user/backups");
    expect(await names(page)).toEqual(["arrowloop", "bombvault", "rechner"]);
    await expect(win(page).locator(".glim-modal-foot .glim-window-actions button")).toHaveText(["Cancel", "Use this folder"]);
  });

  test("[folder-frame] a card's notch, the body 20px in and 36px down, the foot ending 20px above the edge with its buttons 8px apart", async ({ page }) => {
    await show(page);
    const frame = await win(page).evaluate((card) => {
      const edge = card.getBoundingClientRect();
      const notch = card.querySelector(".glim-window-title .glim-badge")!;
      const band = card.querySelector(".glim-folder-band")!.getBoundingClientRect();
      const foot = card.querySelector(".glim-window-actions")!.getBoundingClientRect();
      const [cancel, use] = [...card.querySelectorAll(".glim-window-actions > *")].map((b) => b.getBoundingClientRect());
      // Firefox lays boxes out on a 1/60px grid, so a gap can come back a hair off.
      const px = (n: number) => Math.round(n * 10) / 10;
      return {
        notch: px(notch.getBoundingClientRect().height),
        notchSize: getComputedStyle(notch).fontSize,
        top: px(band.top - edge.top),
        start: px(band.left - edge.left),
        end: px(edge.right - band.right),
        bottom: px(edge.bottom - foot.bottom),
        buttons: px(use!.left - cancel!.right),
      };
    });
    expect(frame).toEqual({ notch: 22, notchSize: "12px", top: 36, start: 20, end: 20, bottom: 20, buttons: 8 });
  });

  test("[folder-search-room] the search is 39px tall and 28px above the list", async ({ page }) => {
    await show(page);
    const field = (await win(page).locator(".glim-folder-search").boundingBox())!;
    const rows = (await list(page).boundingBox())!;
    expect(field.height).toBeCloseTo(39, 1);
    expect(rows.y - (field.y + field.height)).toBeCloseTo(28, 1);
  });

  test("[folder-band] Selected names the folder, every folder on its way opens it, the last stands bold", async ({ page }) => {
    await show(page);
    await expect(band(page).locator(".glim-folder-band-label")).toHaveText("Chosen");
    await expect(band(page).getByRole("button")).toHaveText(["/", "mnt", "user"]);
    const last = band(page).locator(".glim-folder-crumb--here");
    await expect(last).toHaveText("backups");
    expect(Number(await last.evaluate((e) => getComputedStyle(e).fontWeight))).toBeGreaterThanOrEqual(600);
    await band(page).getByRole("button", { name: "user" }).click();
    await expect(band(page).locator(".glim-folder-crumb--here")).toHaveText("user");
    expect(await names(page)).toEqual(["appdata", "backups", "media"]);
  });

  test("[folder-open] a row opens its folder, the band follows and the search empties", async ({ page }) => {
    await show(page);
    await search(page).fill("bomb");
    await row(page, "bombvault").click();
    await expect(band(page).locator(".glim-folder-crumb--here")).toHaveText("bombvault");
    await expect(search(page)).toHaveValue("");
    await expect(list(page)).toContainText("No folders in here.");
  });

  test("[folder-up] one level up lists the folder above, and from a drive's top the places", async ({ page }) => {
    await show(page);
    await row(page, "One level up").click();
    await expect(band(page).locator(".glim-folder-crumb--here")).toHaveText("user");
    await band(page).getByRole("button", { name: "/" }).click();
    await expect(band(page).locator(".glim-folder-crumb--here")).toHaveText("/");
    await row(page, "One level up").click();
    await expect(band(page)).toContainText("Drives and roots");
    expect(await names(page)).toEqual(["/"]);
    await expect(row(page, "One level up")).toHaveCount(0);
  });

  test("[folder-search] the rows narrow by name in any case, and one sentence says when none fits", async ({ page }) => {
    await show(page);
    await search(page).fill("LOOP");
    expect(await names(page)).toEqual(["arrowloop"]);
    await search(page).fill("zzz");
    await expect(folders(page)).toHaveCount(0);
    await expect(list(page)).toContainText("No folder matches.");
  });

  test("[folder-search-clear] the grey button or Escape empties the search, a second Escape closes", async ({ page }) => {
    await show(page);
    await search(page).fill("arr");
    await win(page).getByRole("button", { name: "Clear search" }).click();
    await expect(search(page)).toHaveValue("");
    await expect(search(page)).toBeFocused();
    await search(page).fill("arr");
    await page.keyboard.press("Escape");
    await expect(search(page)).toHaveValue("");
    await expect(win(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(win(page)).toBeHidden();
  });

  test("[folder-arrows] ArrowDown walks from the search down the rows, ArrowUp from the first row back", async ({ page }) => {
    await show(page);
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "One level up")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(row(page, "arrowloop")).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await expect(search(page)).toBeFocused();
  });

  test("[folder-new] New folder is the last row; Enter makes and opens it, Escape gives up the name only", async ({ page }) => {
    await show(page);
    await expect(list(page).locator(".glim-folder-row").last()).toHaveText("New folder");
    await row(page, "New folder").click();
    const name = win(page).getByRole("textbox", { name: "New folder" });
    await expect(name).toBeFocused();
    await name.fill("fresh");
    await page.keyboard.press("Enter");
    await expect(band(page).locator(".glim-folder-crumb--here")).toHaveText("fresh");
    await expect(list(page)).toContainText("No folders in here.");
    await row(page, "New folder").click();
    await win(page).getByRole("textbox", { name: "New folder" }).fill("gone");
    await page.keyboard.press("Escape");
    await expect(win(page)).toBeVisible();
    await expect(win(page).getByRole("textbox", { name: "New folder" })).toHaveCount(0);
    await expect(row(page, "New folder")).toBeFocused();
  });

  test("[folder-new-refused] a refused name says why and stays to be fixed", async ({ page }) => {
    await show(page);
    await row(page, "New folder").click();
    const name = win(page).getByRole("textbox", { name: "New folder" });
    await name.fill("a/b");
    await win(page).getByRole("button", { name: "Create" }).click();
    await expect(win(page).locator(".glim-folder-error")).toHaveText("A folder name cannot hold a slash.");
    await expect(name).toHaveValue("a/b");
  });

  test("[folder-hidden] the switch at the foot's start lists hidden folders, and the app keeps its state", async ({ page }) => {
    await show(page);
    const flip = win(page).locator(".glim-window-start").getByRole("switch", { name: "Show hidden folders" });
    await row(page, "One level up").click();
    expect(await names(page)).toEqual(["appdata", "backups", "media"]);
    await flip.click();
    await expect(flip).toHaveAttribute("aria-checked", "true");
    await expect(row(page, ".Recycle.Bin")).toBeVisible();
    await win(page).getByRole("button", { name: "Cancel" }).click();
    await demo(page).getByRole("button", { name: "Choose a folder" }).click();
    await expect(win(page).getByRole("switch", { name: "Show hidden folders" })).toHaveAttribute("aria-checked", "true");
    await row(page, "One level up").click();
    await expect(row(page, ".Recycle.Bin")).toBeVisible();
  });

  test("[folder-places] places stand as tiles above the search; a tile opens, a whole place is handed over", async ({ page }) => {
    await show(page);
    const tiles = win(page).locator(".glim-provider-pick button.glim-readme-btn");
    await expect(tiles).toHaveCount(4);
    const tilesBottom = await win(page).locator(".glim-provider-pick").evaluate((e) => e.getBoundingClientRect().bottom);
    const searchTop = await search(page).evaluate((e) => e.closest(".glim-folder-search")!.getBoundingClientRect().top);
    expect(tilesBottom).toBeLessThan(searchTop);
    await win(page).getByRole("button", { name: /^Family NAS/ }).click();
    await expect(band(page)).toContainText("Family NAS:");
    expect(await names(page)).toEqual(["media", "photos"]);
    await row(page, "photos").click();
    await expect(band(page)).toContainText("Family NAS: photos");
    await win(page).getByRole("button", { name: /^USB stick/ }).click();
    await expect(win(page)).toBeHidden();
    await expect(picked(page)).toHaveText("Picked: /mnt/disks/usb");
  });

  test("[folder-place-names] a place known by an id reads by its name, while it is read too", async ({ page }) => {
    await show(page);
    await win(page).getByRole("button", { name: /^Backup disk/ }).click();
    await expect(list(page)).toContainText("Listing the folders…");
    await expect(band(page).locator(".glim-folder-path")).toHaveText("Backup disk");
    await row(page, "arrowloop").click();
    await expect(band(page).locator(".glim-folder-path")).toHaveText("Backup disk/arrowloop");
    await expect(band(page).locator(".glim-folder-path")).toHaveAttribute("title", "Backup disk/arrowloop");
    await win(page).getByRole("button", { name: /^Family NAS/ }).click();
    await expect(band(page).locator(".glim-folder-path")).toHaveText("Family NAS:");
    await row(page, "photos").click();
    await expect(band(page).locator(".glim-folder-path")).toHaveText("Family NAS: photos");
  });

  test("[folder-no-answer] a place that does not answer is named, and Try again asks once more", async ({ page }) => {
    await show(page);
    const line = win(page).getByRole("alert");
    await win(page).getByRole("button", { name: /^Cabin Pi/ }).click();
    await expect(line.locator("p")).toHaveText("Cabin Pi didn't answer. Check that it's switched on and reachable, then try again.");
    await expect(line.getByRole("button")).toHaveText("Try again");
    await expect(band(page).locator(".glim-folder-crumb--here")).toHaveText("backups");
    expect(await names(page)).toEqual(["arrowloop", "bombvault", "rechner"]);
    await line.getByRole("button", { name: "Try again" }).click();
    await expect(list(page)).toContainText("Listing the folders…");
    await expect(line).toHaveCount(0);
    await expect(line).toContainText("Cabin Pi didn't answer.");
    await row(page, "bombvault").click();
    await expect(line).toHaveCount(0);
  });

  test("[folder-no-answer] a start that gets no answer opens the top with the line", async ({ page }) => {
    await show(page, "Start on Cabin Pi");
    await expect(win(page).getByRole("alert")).toContainText("Cabin Pi didn't answer.");
    await expect(band(page)).toContainText("Drives and roots");
    expect(await names(page)).toEqual(["/"]);
  });

  test("[folder-choose] Use this folder hands over the open folder, and waits at the top and while reading", async ({ page }) => {
    await show(page, "Start somewhere unknown");
    await expect(choose(page)).toBeDisabled();
    await row(page, "/").click();
    await row(page, "mnt").click();
    await row(page, "user").click();
    await row(page, "media").click();
    await expect(choose(page)).toBeDisabled();
    await expect(row(page, "films")).toBeVisible();
    await choose(page).click();
    await expect(win(page)).toBeHidden();
    await expect(picked(page)).toHaveText("Picked: /mnt/user/media");
  });

  test("[folder-busy] the band names the folder at once and the list says it is reading", async ({ page }) => {
    await show(page);
    await row(page, "One level up").click();
    await row(page, "media").click();
    await expect(band(page).locator(".glim-folder-crumb--here")).toHaveText("media");
    await expect(list(page)).toContainText("Listing the folders…");
    await expect(row(page, "backups")).toHaveCount(0);
    await expect(row(page, "films")).toBeVisible();
  });

  test("[folder-start] a start that cannot be listed opens the top of the tree", async ({ page }) => {
    await show(page, "Start somewhere unknown");
    await expect(band(page)).toContainText("Drives and roots");
    expect(await names(page)).toEqual(["/"]);
    await expect(win(page).locator(".glim-folder-error")).toHaveCount(0);
  });

  test("[folder-error] a folder that cannot be listed says why and the last listing stays", async ({ page }) => {
    await show(page);
    await band(page).getByRole("button", { name: "mnt" }).click();
    await row(page, "locked").click();
    await expect(win(page).locator(".glim-folder-error")).toHaveText("Permission denied: /mnt/locked");
    await expect(band(page).locator(".glim-folder-crumb--here")).toHaveText("mnt");
    expect(await names(page)).toEqual(["disk1", "locked", "user"]);
  });

  test("[folder-hue] opened from a card with a rainbow position, the window wears its colour", async ({ page }) => {
    await open(page, "/components/folder-window", { rainbow: "on" });
    const opener = demo(page).getByRole("button", { name: "Choose a folder" });
    const cardAccent = await opener.evaluate((el) => getComputedStyle(el).getPropertyValue("--accent").trim());
    const pageAccent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim());
    expect(cardAccent).not.toBe(pageAccent);
    await opener.click();
    await expect(win(page)).toHaveClass(/glim-hue/);
    expect(await win(page).evaluate((el) => getComputedStyle(el).getPropertyValue("--accent").trim())).toBe(cardAccent);
  });
});

test.describe("Tree", () => {
  const tree = (page: Page) => stage(page, "TreeBasic").getByRole("tree", { name: "Folders" });
  const item = (page: Page, name: string) => tree(page).getByRole("treeitem", { name, exact: true });
  const note = (page: Page) => stage(page, "TreeBasic").locator("output");

  async function start(page: Page) {
    await open(page, "/components/tree");
    await expect(item(page, "user")).toBeVisible();
  }

  test("[tree-role] a tree of items that say their place", async ({ page }) => {
    await start(page);
    await expect(item(page, "mnt")).toHaveAttribute("aria-level", "1");
    await expect(item(page, "mnt")).toHaveAttribute("aria-expanded", "true");
    await expect(item(page, "user")).toHaveAttribute("aria-level", "2");
    await expect(item(page, "user")).toHaveAttribute("aria-expanded", "false");
    await expect(item(page, "boot")).not.toHaveAttribute("aria-expanded", /./);
  });

  test("[tree-one-stop] one tab stop on the chosen row", async ({ page }) => {
    await start(page);
    const stops = await tree(page).getByRole("treeitem").evaluateAll((rows) => rows.filter((r) => (r as HTMLElement).tabIndex === 0).map((r) => r.textContent?.trim()));
    expect(stops).toEqual(["user"]);
  });

  test("[tree-arrows] the arrows move the focus and the choice", async ({ page }) => {
    await start(page);
    await item(page, "user").focus();
    await page.keyboard.press("ArrowDown");
    await expect(item(page, "disk1")).toBeFocused();
    await expect(item(page, "disk1")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowUp");
    await expect(item(page, "user")).toBeFocused();
  });

  test("[tree-right] right opens, then goes to the first child", async ({ page }) => {
    await start(page);
    await item(page, "user").focus();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "user")).toHaveAttribute("aria-expanded", "true");
    await expect(item(page, "media")).toBeVisible();
    await expect(item(page, "user")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(item(page, "media")).toBeFocused();
  });

  test("[tree-left] left closes, then goes to the parent", async ({ page }) => {
    await start(page);
    await item(page, "disk1").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(item(page, "mnt")).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(item(page, "mnt")).toHaveAttribute("aria-expanded", "false");
    await expect(item(page, "disk1")).toHaveCount(0);
  });

  test("[tree-home-end] Home and End", async ({ page }) => {
    await start(page);
    await item(page, "user").focus();
    await page.keyboard.press("End");
    await expect(item(page, "boot")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(item(page, "mnt")).toBeFocused();
  });

  test("[tree-type] a letter jumps", async ({ page }) => {
    await start(page);
    await item(page, "mnt").focus();
    await page.keyboard.press("b");
    await expect(item(page, "boot")).toBeFocused();
  });

  test("[tree-press] a click chooses, the chevron only opens", async ({ page }) => {
    await start(page);
    await item(page, "disk1").click();
    await expect(item(page, "disk1")).toHaveAttribute("aria-selected", "true");
    await expect(item(page, "user")).toHaveAttribute("aria-selected", "false");
    await item(page, "user").locator(".glim-tree-toggle").click();
    await expect(item(page, "user")).toHaveAttribute("aria-expanded", "true");
    await expect(item(page, "disk1")).toHaveAttribute("aria-selected", "true");
    await item(page, "boot").focus();
    await page.keyboard.press("Space");
    await expect(item(page, "boot")).toHaveAttribute("aria-selected", "true");
  });

  test("[tree-activate] Enter and a double click act on a row", async ({ page }) => {
    await start(page);
    await item(page, "boot").focus();
    await page.keyboard.press("Enter");
    await expect(note(page)).toContainText("Acted on /boot");
    await item(page, "disk1").dblclick();
    await expect(note(page)).toContainText("Acted on /mnt/disk1");
  });

  test("[tree-lazy] a list is asked for once", async ({ page }) => {
    await start(page);
    await expect(note(page)).toContainText("2 lists asked for");
    await item(page, "user").locator(".glim-tree-toggle").click();
    await expect(note(page)).toContainText("3 lists asked for");
    await item(page, "user").locator(".glim-tree-toggle").click();
    await item(page, "user").locator(".glim-tree-toggle").click();
    await expect(item(page, "media")).toBeVisible();
    await expect(note(page)).toContainText("3 lists asked for");
  });

  test("[tree-start-open] rows open from the start show their children", async ({ page }) => {
    await start(page);
    await expect(item(page, "disk1")).toBeVisible();
  });

  test("[tree-chosen-hover] the chosen row stays filled under the pointer", async ({ page }) => {
    await start(page);
    const ground = () => item(page, "user").evaluate((e) => getComputedStyle(e).backgroundColor);
    const rest = await ground();
    await item(page, "user").hover();
    await page.waitForTimeout(200);
    expect(await ground()).toBe(rest);
  });

  test("[tree-attrs] a node's attributes reach its row", async ({ page }) => {
    await start(page);
    await expect(item(page, "boot")).toHaveAttribute("data-pick", "/boot");
  });
});

test.describe("RowMark", () => {
  const marks = (page: Page) => stage(page, "RowMarkBasic").locator(".glim-rowmark");

  test("[mark-look] on fills with the accent and shows the tick", async ({ page }) => {
    await open(page, "/components/row-mark");
    const look = (at: number) =>
      marks(page).nth(at).evaluate((m) => {
        const accent = document.createElement("span");
        accent.style.color = "var(--accent)";
        m.appendChild(accent);
        const want = getComputedStyle(accent).color;
        accent.remove();
        return { ground: getComputedStyle(m).backgroundColor === want, tick: getComputedStyle(m).color };
      });
    const on = await look(0);
    const off = await look(1);
    expect(on.ground).toBe(true);
    expect(on.tick).not.toBe("rgba(0, 0, 0, 0)");
    expect(off.ground).toBe(false);
    expect(off.tick).toBe("rgba(0, 0, 0, 0)");
  });

  test("[mark-round] it reads the pill radius", async ({ page }) => {
    await open(page, "/components/row-mark");
    const radius = async (shape: string) => {
      await page.evaluate((s) => localStorage.setItem("gs-docs-look", JSON.stringify({ shape: s })), shape);
      await page.reload();
      await page.locator("main h1").waitFor();
      return marks(page).first().evaluate((m) => getComputedStyle(m).borderTopLeftRadius);
    };
    expect(await radius("square")).not.toBe(await radius("round"));
  });

  test("[mark-hidden] hidden from screen readers", async ({ page }) => {
    await open(page, "/components/row-mark");
    await expect(marks(page).first()).toHaveAttribute("aria-hidden", "true");
  });
});

test.describe("ListRow", () => {
  const demo = (page: Page) => stage(page, "ListRowBasic");
  const row = (page: Page, name: string) => demo(page).getByRole("group", { name, exact: true });
  const end = (page: Page, name: string) => row(page, name).locator(".glim-list-row-end");
  const action = (page: Page, name: string) => end(page, name).getByRole("button", { name: "Run" });
  const more = (page: Page, name: string) => end(page, name).getByRole("button", { name: "More" });
  const rowMenu = (page: Page) => page.getByRole("menu", { name: "More" });
  const output = (page: Page) => demo(page).locator("output");
  const ground = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);

  test("[list-row-rest] the action and the More button are in view at rest", async ({ page }) => {
    await open(page, "/components/list-row");
    await page.mouse.move(0, 0);
    await expect(action(page, "nightly-backup")).toBeVisible();
    await expect(more(page, "nightly-backup")).toBeVisible();
    const before = await more(page, "nightly-backup").boundingBox();
    await row(page, "nightly-backup").hover({ position: { x: 60, y: 10 } });
    expect(await more(page, "nightly-backup").boundingBox()).toEqual(before);
  });

  test("[list-row-hover] the pointer lights the row, fills the tile and steps the action up", async ({ page }) => {
    await open(page, "/components/list-row");
    await page.mouse.move(0, 0);
    const tile = row(page, "nightly-backup").locator(".glim-list-row-tile");
    const [rowRest, tileRest, actionRest] = [await ground(row(page, "nightly-backup")), await ground(tile), await ground(action(page, "nightly-backup"))];
    await row(page, "nightly-backup").hover({ position: { x: 60, y: 10 } });
    await expect.poll(() => ground(row(page, "nightly-backup"))).not.toBe(rowRest);
    await expect.poll(() => ground(tile)).not.toBe(tileRest);
    await expect.poll(() => ground(action(page, "nightly-backup"))).not.toBe(actionRest);
  });

  test("[list-row-focus] Tab reaches the More button, then the action", async ({ page }) => {
    await open(page, "/components/list-row");
    await row(page, "nightly-backup").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveAttribute("aria-label", "Runs at three in the morning.");
    await page.keyboard.press("Tab");
    await expect(more(page, "nightly-backup")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(action(page, "nightly-backup")).toBeFocused();
  });

  test("[list-row-more] the More button opens every other action under it", async ({ page }) => {
    await open(page, "/components/list-row");
    await more(page, "nightly-backup").focus();
    await page.keyboard.press("Enter");
    await expect(rowMenu(page)).toBeVisible();
    await expect(more(page, "nightly-backup")).toHaveAttribute("aria-expanded", "true");
    await expect(rowMenu(page).getByRole("menuitem")).toHaveText(["Pause", "Edit", "Show runs", "Delete"]);
    await expect(rowMenu(page).getByRole("separator")).toHaveCount(0);
    const [button, list] = [(await more(page, "nightly-backup").boundingBox())!, (await rowMenu(page).boundingBox())!];
    expect(list.y).toBeGreaterThan(button.y + button.height - 1);
    await page.keyboard.press("Escape");
    await expect(rowMenu(page)).toBeHidden();
    await expect(more(page, "nightly-backup")).toBeFocused();
    await more(page, "nightly-backup").click();
    await rowMenu(page).getByRole("menuitem", { name: "Edit" }).click();
    await expect(rowMenu(page)).toBeHidden();
    await expect(output(page)).toHaveText("Opened 0. Last choice: Edit.");
  });

  test("[list-row-action] the action runs once and the row stays shut", async ({ page }) => {
    await open(page, "/components/list-row");
    await action(page, "nightly-backup").click();
    await expect(output(page)).toHaveText("Opened 0. Last choice: Run.");
  });

  test("[list-row-open] a click, Enter and Space open the row", async ({ page }) => {
    await open(page, "/components/list-row");
    await row(page, "nightly-backup").click({ position: { x: 60, y: 10 } });
    await expect(output(page)).toContainText("Opened 1.");
    await row(page, "nightly-backup").focus();
    await page.keyboard.press("Enter");
    await expect(output(page)).toContainText("Opened 2.");
    await page.keyboard.press("Space");
    await expect(output(page)).toContainText("Opened 3.");
  });

  test("[list-row-still] a row without a handler is no tab stop", async ({ page }) => {
    await open(page, "/components/list-row");
    await expect(row(page, "archive-copy")).not.toHaveAttribute("tabindex", /./);
  });

  test("[list-row-actions] its buttons, its menu and its (i) do not open it", async ({ page }) => {
    await open(page, "/components/list-row");
    await action(page, "nightly-backup").click();
    await more(page, "nightly-backup").click();
    await rowMenu(page).getByRole("menuitem", { name: "Pause" }).click();
    await row(page, "nightly-backup").locator(".glim-info-icon").click();
    await expect(output(page)).toContainText("Opened 0.");
  });

  test("[list-row-ellipsis] a long name ends in an ellipsis", async ({ page }) => {
    await open(page, "/components/list-row");
    const look = await demo(page).locator(".glim-list-row-title").last().evaluate((t) => ({ cut: t.scrollWidth > t.clientWidth, height: t.closest(".glim-list-row")!.getBoundingClientRect().height }));
    const other = await row(page, "nightly-backup").evaluate((r) => r.getBoundingClientRect().height);
    expect(look.cut).toBe(true);
    expect(look.height).toBeCloseTo(other, 1);
  });

  test("[list-row-steady] a row with a quiet line drops its buttons under the name on a narrow screen", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, "/components/list-row");
    await expect(row(page, "weekly-offsite").locator(".glim-list-row-meta")).toHaveText("Last run yesterday, 22:00 · next on Sunday");
    const [name, buttons] = [(await row(page, "weekly-offsite").locator(".glim-list-row-text").boundingBox())!, (await end(page, "weekly-offsite").boundingBox())!];
    expect(buttons.y).toBeGreaterThanOrEqual(name.y + name.height - 1);
  });

  test("[list-row-narrow] below 600px the badges and the status move under the name", async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 800 });
    await open(page, "/components/list-row");
    const narrow = stage(page, "ListRowStates").getByRole("group", { name: "camera-roll", exact: true });
    const name = (await narrow.locator(".glim-list-row-title").boundingBox())!;
    for (const part of [".glim-list-row-badges", ".glim-list-row-status"]) {
      await expect(narrow.locator(part)).toBeVisible();
      const box = (await narrow.locator(part).boundingBox())!;
      expect(box.y, part).toBeGreaterThanOrEqual(name.y + name.height);
    }
    expect(Math.abs((await narrow.locator(".glim-list-row-badges").boundingBox())!.x - name.x)).toBeLessThanOrEqual(1);
    await expect(narrow.locator(".glim-list-row-status")).toContainText("Away");
  });

  test("[list-row-wrap] more badges than a narrow row has room for wrap inside it", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, "/components/list-row");
    const over = await stage(page, "ListRowStates").getByRole("group", { name: "camera-roll", exact: true }).evaluate((row) => {
      const pill = row.querySelector(".glim-list-row-badges > *")!;
      for (const words of ["Reads and writes", "Ends in 30 days", "Used yesterday"]) {
        const next = pill.cloneNode() as HTMLElement;
        next.textContent = words;
        pill.parentElement!.append(next);
      }
      const edge = row.getBoundingClientRect().right;
      return [...pill.parentElement!.children].map((b) => b.getBoundingClientRect().right - edge);
    });
    expect(over).toHaveLength(4);
    for (const past of over) expect(past).toBeLessThanOrEqual(0);
  });

  test("[list-row-states] a running row's dot sends out rings in the accent, a resting row's dot is quiet and says why", async ({ page }) => {
    await open(page, "/components/list-row");
    const states = stage(page, "ListRowStates");
    const running = states.getByRole("group", { name: "photos-sync", exact: true }).locator(".glim-status-dot");
    const resting = states.getByRole("group", { name: "camera-roll", exact: true });
    const accent = await states.getByRole("group", { name: "photos-sync", exact: true }).evaluate((e) => getComputedStyle(e).getPropertyValue("--accent").trim());
    expect(await running.evaluate((e) => getComputedStyle(e).animationName)).toBe("glim-live-ring");
    expect(await running.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
    const swatch = (color: string) => page.evaluate((c) => { const d = document.createElement("i"); d.style.color = c; document.body.append(d); const v = getComputedStyle(d).color; d.remove(); return v; }, color);
    expect(await running.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await swatch(accent));
    const muted = await resting.evaluate((e) => getComputedStyle(e).getPropertyValue("--stone-text-muted").trim());
    expect(await resting.locator(".glim-status-dot").evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(await swatch(muted));
    expect(await resting.locator(".glim-status-dot").evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
    const why = resting.locator(".glim-list-row-status").getByRole("img", { name: "The drive is not connected." });
    await centre(why);
    await why.hover();
    await expect(page.getByRole("tooltip")).toContainText("The drive is not connected.");
    await relook(page, { motion: "off" });
    expect(await running.evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  });

  test("[list-row-action-tip] the action's bubble says what it does, a greyed action says why", async ({ page }) => {
    await open(page, "/components/list-row");
    const states = stage(page, "ListRowStates");
    const cases = [
      ["camera-roll", "Copies the new photos now, outside the schedule."],
      ["photos-sync", "It is running already."],
    ] as const;
    for (const [name, tip] of cases) {
      await page.mouse.move(0, 0);
      await expect(page.locator(".glim-bubble")).toHaveCount(0);
      const button = states.getByRole("group", { name, exact: true }).getByRole("button", { name: "Run now" });
      await centre(button);
      await button.hover({ force: true });
      await expect(page.locator(".glim-bubble", { hasText: tip }), name).toBeVisible();
    }
    await expect(states.getByRole("group", { name: "photos-sync", exact: true }).getByRole("button", { name: "Run now" })).toBeDisabled();
  });

  test("[list-row-window] in a window the More button wears the action's fill", async ({ page }) => {
    await open(page, "/components/list-row");
    const jobs = page.getByRole("dialog", { name: "Jobs" });
    const inWindow = jobs.getByRole("group", { name: "nightly-backup", exact: true });
    const [run, more] = [inWindow.getByRole("button", { name: "Run" }), inWindow.getByRole("button", { name: "More" })];
    for (const look of [{ theme: "dark" }, { theme: "dark", oled: true }, { theme: "light" }]) {
      const what = JSON.stringify(look);
      await relook(page, { ...look, motion: "off" });
      await stage(page, "ListRowWindow").getByRole("button", { name: "Show the jobs" }).click();
      await page.mouse.move(0, 0);
      expect(await ground(more), what).toBe(await ground(run));
      expect(await contrast(more, true), what).toBeGreaterThanOrEqual(1.08);
      await inWindow.hover({ position: { x: 60, y: 10 } });
      expect(await ground(more), what).toBe(await ground(run));
      expect(await contrast(more, true), what).toBeGreaterThanOrEqual(1.08);
      await run.hover();
      const lit = await ground(run);
      await more.hover();
      expect(await ground(more), what).toBe(lit);
      expect(await contrast(more), what).toBeGreaterThanOrEqual(3);
      await page.keyboard.press("Escape");
      await expect(jobs).toHaveCount(0);
    }
  });
});

test.describe("ListRow on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 800, height: 800 } });

  test("[list-row-touch] the action and the More button are in view", async ({ page }) => {
    await open(page, "/components/list-row");
    const end = stage(page, "ListRowBasic").locator(".glim-list-row-end").first();
    await expect(end.getByRole("button", { name: "Run" })).toBeVisible();
    await expect(end.getByRole("button", { name: "More" })).toBeVisible();
  });
});

test.describe("ListRow with remove", () => {
  const row = (page: Page, name: string) => stage(page, "ListRowRemove").getByRole("group", { name, exact: true });
  const end = (page: Page, name: string) => row(page, name).locator(".glim-list-row-end");
  const output = (page: Page) => stage(page, "ListRowRemove").locator("output");
  const NAME = "ubuntu-24.04.iso";

  test("[list-row-remove] Delete stands between More and the action, a glyph in view at rest", async ({ page }) => {
    await open(page, "/components/list-row", { motion: "off" });
    await centre(row(page, NAME));
    await page.mouse.move(0, 0);
    const order = await end(page, NAME).getByRole("button").evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label") ?? b.textContent?.trim()));
    expect(order).toEqual(["More", "Delete", "Pause"]);
    const remove = end(page, NAME).getByRole("button", { name: "Delete" });
    await expect(remove).toBeVisible();
    await expect(remove.locator("svg")).toBeVisible();
    await expect(remove.locator(".glim-btn-label, .glim-label-reactive")).toHaveCount(0);
    const before = await remove.boundingBox();
    await row(page, NAME).hover({ position: { x: 60, y: 10 } });
    expect(await remove.boundingBox()).toEqual(before);
    await remove.hover();
    await expect(page.locator(".glim-bubble", { hasText: "Delete" })).toBeVisible();
  });

  test("[list-row-remove-quiet] Delete wears the action's quiet fill, never the fault colour", async ({ page }) => {
    for (const theme of ["dark", "light"]) {
      await open(page, "/components/list-row", { theme, motion: "off" });
      await centre(row(page, NAME));
      await page.mouse.move(0, 0);
      const pause = end(page, NAME).getByRole("button", { name: "Pause" });
      const remove = end(page, NAME).getByRole("button", { name: "Delete" });
      await expect(remove, theme).toHaveClass(/glim-btn-subtle/);
      await expect(remove, theme).not.toHaveClass(/glim-btn--danger/);
      const look = (b: Locator) => b.evaluate((e) => ({ fill: getComputedStyle(e).backgroundColor, ink: getComputedStyle(e).color }));
      expect(await look(remove), theme).toEqual(await look(pause));
      await row(page, NAME).hover({ position: { x: 60, y: 10 } });
      expect(await look(remove), `${theme}, lit`).toEqual(await look(pause));
    }
  });

  test("[list-row-remove-run] Delete runs once and the row stays shut", async ({ page }) => {
    await open(page, "/components/list-row");
    await end(page, NAME).getByRole("button", { name: "Delete" }).click();
    await expect(output(page)).toHaveText(`Opened 0. Last choice: Delete ${NAME}.`);
  });

  test("[list-row-remove-phone] Delete stays in view on a phone, inside the row", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/list-row");
    const box = (await row(page, NAME).boundingBox())!;
    for (const name of ["Pause", "Delete", "More"]) {
      const b = end(page, NAME).getByRole("button", { name });
      await expect(b, name).toBeVisible();
      const r = (await b.boundingBox())!;
      expect(r.x, name).toBeGreaterThanOrEqual(box.x);
      expect(r.x + r.width, name).toBeLessThanOrEqual(box.x + box.width + 0.5);
    }
  });
});

test.describe("ListRow with remove on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 800, height: 800 } });

  test("[list-row-remove] Delete is in view without a hover", async ({ page }) => {
    await open(page, "/components/list-row");
    const end = stage(page, "ListRowRemove").locator(".glim-list-row-end").first();
    await expect(end.getByRole("button", { name: "Delete" })).toBeVisible();
  });
});

test.describe("ListGroupHead", () => {
  const demo = (page: Page) => stage(page, "ListGroupBasic");
  const list = (page: Page) => demo(page).getByRole("list");
  const head = (page: Page, name: string) => demo(page).locator(".glim-list-group-head").filter({ hasText: name });
  const order = (page: Page) =>
    list(page).evaluate((l) => [...l.children].map((c) => (c.classList.contains("glim-list-group-head") ? `#${c.querySelector(".glim-list-group-name")!.textContent}` : (c.querySelector("[data-glim-title]")?.getAttribute("data-glim-title") ?? c.querySelector("strong")!.textContent!))));
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const middle = async (el: Locator) => {
    const box = (await el.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  // The list is taller than the window, so it starts near the top, where the
  // first item and the headings it is carried to are all in view.
  async function toTop(page: Page) {
    await list(page).evaluate((l) => window.scrollBy({ top: l.getBoundingClientRect().top - 80, behavior: "instant" }));
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  }
  // A mouse arms this list by holding still, as a finger does.
  async function lift(page: Page, name: string) {
    const item = list(page).getByRole("listitem").filter({ hasText: name }).first();
    await toTop(page);
    const at = await middle(item);
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.waitForTimeout(600);
    return at;
  }
  async function carryTo(page: Page, from: { x: number; y: number }, to: Locator) {
    const at = await middle(to);
    for (let i = 1; i <= 8; i++) await page.mouse.move(from.x, from.y + ((at.y - from.y) * i) / 8);
  }

  test("[group-state] the line under each name says how its items stand", async ({ page }) => {
    await open(page, "/components/list-group");
    const state = (name: string) => head(page, name).locator(".glim-list-group-state");
    await expect(state("Backups")).toHaveText("Not all fine: 1 of 2");
    await expect(state("Backups")).toHaveAttribute("data-state", "failed");
    await expect(state("Media")).toHaveText("Running, 1 of 2 fine");
    await expect(state("Archive")).toHaveText("1 of 1 fine");
    await expect(state("Inbox")).toHaveCount(0);
    const ink = await state("Backups").evaluate((el) => {
      const probe = document.createElement("span");
      probe.style.color = "var(--status-fail-text)";
      el.append(probe);
      const want = getComputedStyle(probe).color;
      probe.remove();
      return { want, got: getComputedStyle(el).color };
    });
    expect(ink.got).toBe(ink.want);
  });

  test("[group-fold] the fold button folds and opens its group", async ({ page }) => {
    await open(page, "/components/list-group");
    const fold = head(page, "Media").getByRole("button", { name: "Fold Media" });
    await expect(fold).toHaveAttribute("aria-expanded", "true");
    await fold.click();
    const open_ = head(page, "Media").getByRole("button", { name: "Open Media" });
    await expect(open_).toHaveAttribute("aria-expanded", "false");
    await expect(head(page, "Media")).toHaveAttribute("data-folded", "");
    await expect(said(page)).toHaveText("Media folded");
    expect(await order(page)).not.toContain("films");
    await expect(head(page, "Media").locator(".glim-list-group-fold svg")).toHaveCSS("rotate", "-90deg");
    await open_.click();
    await expect(said(page)).toHaveText("Media open");
    expect(await order(page)).toContain("films");
  });

  test("[group-end] More and then its action stand at its end, in the order a row puts its buttons", async ({ page }) => {
    await open(page, "/components/list-group");
    const run = await head(page, "Backups").getByRole("button", { name: "Run group" }).boundingBox();
    const more = await head(page, "Backups").getByRole("button", { name: "More" }).boundingBox();
    expect(more!.x + more!.width).toBeLessThanOrEqual(run!.x);
    await head(page, "Backups").getByRole("button", { name: "Run group" }).click();
    await expect(said(page)).toHaveText("Run Backups");
  });

  test("[group-action-tone] the action wears More's neutral fill and lights under the pointer like it", async ({ page }) => {
    await open(page, "/components/list-group");
    const fill = (b: Locator) => b.evaluate((e) => getComputedStyle(e).backgroundColor);
    const run = head(page, "Backups").getByRole("button", { name: "Run group" });
    const more = head(page, "Backups").getByRole("button", { name: "More" });
    await expect(run).toHaveClass(/glim-btn-neutral/);
    expect(await fill(run)).toBe(await fill(more));
    const rest = await fill(run);
    await run.hover();
    await expect.poll(() => fill(run)).not.toBe(rest);
  });

  test("[group-more] More is a neutral button showing its glyph alone", async ({ page }) => {
    for (const labels of ["text", "textGlyph", "glyph", "reactive"]) {
      await open(page, "/components/list-group", { labels });
      const more = head(page, "Backups").getByRole("button", { name: "More" });
      await expect(more, labels).toHaveClass(/glim-btn-neutral/);
      await expect(more, labels).toHaveAttribute("aria-haspopup", "menu");
      await expect(more.locator("svg"), labels).toBeVisible();
      await expect(more.locator(".glim-btn-label, .glim-label-reactive"), labels).toHaveCount(0);
      expect(await more.evaluate((b) => getComputedStyle(b).backgroundColor), labels).not.toBe("rgba(0, 0, 0, 0)");
    }
  });

  test("[group-card] a heading and its items make one card with the name in the notch, each item a card inside it", async ({ page }) => {
    await open(page, "/components/list-group");
    const box = async (l: Locator) => (await l.boundingBox())!;
    const top = await box(head(page, "Backups"));
    const photos = list(page).getByRole("listitem").filter({ hasText: "photos" });
    const row = await box(photos);
    const card = await box(photos.locator('[data-glim="Card"]'));
    const name = await box(head(page, "Backups").locator(".glim-list-group-name"));
    await expect(photos).toHaveClass(/glim-list-group-item/);
    expect(Math.abs(row.x - top.x)).toBeLessThan(1);
    expect(Math.abs(row.width - top.width)).toBeLessThan(1);
    expect(Math.abs(row.y - (top.y + top.height))).toBeLessThan(1);
    expect(Math.abs(name.y + name.height / 2 - top.y)).toBeLessThan(2);
    expect(card.x).toBeGreaterThan(row.x);
    expect(card.x + card.width).toBeLessThan(row.x + row.width);
  });

  test("[group-nested] an item inside a group's card lies on it one step lower, its name in bold rather than in a notch", async ({ page }) => {
    await open(page, "/components/list-group");
    const card = list(page).getByRole("listitem").filter({ hasText: "photos" }).locator('[data-glim="Card"]');
    await expect(card).not.toHaveAttribute("data-glim-title");
    await expect(card.locator(".glim-badge")).toHaveCount(0);
    await expect(card.locator("strong")).toHaveText("photos");
    const ground = await card.evaluate((el) => {
      const probe = document.createElement("span");
      probe.style.backgroundColor = "var(--stone-surface2)";
      document.body.append(probe);
      const want = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { want, got: getComputedStyle(el).backgroundColor };
    });
    expect(ground.got).toBe(ground.want);
  });

  test("[group-empty] an open group without items says so inside its card, a folded one says nothing", async ({ page }) => {
    await open(page, "/components/list-group");
    const empty = head(page, "Inbox").locator('[data-glim="EmptyState"]');
    await expect(empty).toHaveText(/Nothing here yet/);
    expect((await empty.boundingBox())!.y).toBeGreaterThan((await head(page, "Inbox").getByRole("button", { name: "Fold Inbox" }).boundingBox())!.y);
    await head(page, "Inbox").getByRole("button", { name: "Fold Inbox" }).click();
    await expect(empty).toHaveCount(0);
  });

  test("[group-loose] items in no group stand first, each a card outside any group's card", async ({ page }) => {
    await open(page, "/components/list-group");
    const first = list(page).getByRole("listitem").first();
    await expect(first).not.toHaveClass(/glim-list-group/);
    await expect(first.locator('[data-glim="Card"]')).toHaveAttribute("data-glim-title", "notes");
    await expect(list(page).getByRole("listitem").nth(1)).toHaveClass(/glim-list-group-head/);
  });

  test("[group-own] a group with a colour wears it with the rainbow off", async ({ page }) => {
    await open(page, "/components/list-group", { rainbow: "off" });
    const accent = (name: string) => head(page, name).evaluate((el) => getComputedStyle(el).getPropertyValue("--accent").trim());
    const root = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim());
    expect(await accent("Archive")).toBe("#8a5cf6");
    expect(await accent("Backups")).not.toBe(root);
    expect(await accent("Inbox")).toBe(root);
    const notch = (name: string) => head(page, name).locator(".glim-list-group-name").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await notch("Archive")).not.toBe(await notch("Inbox"));
  });

  test("[group-hold] a mouse that moves at once lifts nothing, one held still lifts", async ({ page }) => {
    await open(page, "/components/list-group");
    const before = await order(page);
    const item = list(page).getByRole("listitem").filter({ hasText: "notes" });
    await toTop(page);
    const at = await middle(item);
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await page.mouse.move(at.x, at.y + 60, { steps: 4 });
    await expect(item).not.toHaveClass(/glim-drag-lift/);
    await page.mouse.up();
    expect(await order(page)).toEqual(before);
    await lift(page, "notes");
    await expect(item).toHaveClass(/glim-drag-lift/);
    await page.mouse.up();
  });

  test("[group-drop] an item let go on a heading goes to the top of its group", async ({ page }) => {
    await open(page, "/components/list-group");
    const from = await lift(page, "notes");
    await carryTo(page, from, head(page, "Media"));
    await expect(head(page, "Media")).toHaveClass(/glim-drag-target/);
    await page.mouse.up();
    await expect(said(page)).toHaveText("notes into Media");
    await expect.poll(() => order(page)).toContain("notes");
    const now = await order(page);
    expect(now[now.indexOf("#Media") + 1]).toBe("notes");
    await expect(head(page, "Media")).not.toHaveClass(/glim-drag-target/);
  });

  test("[group-rest] a folded group opens under an item that rests on it", async ({ page }) => {
    await open(page, "/components/list-group");
    expect(await order(page)).not.toContain("old-disk");
    const from = await lift(page, "notes");
    await carryTo(page, from, head(page, "Archive"));
    await expect(head(page, "Archive").getByRole("button", { name: "Fold Archive" })).toBeVisible({ timeout: 2000 });
    expect(await order(page)).toContain("old-disk");
    await page.keyboard.press("Escape");
    await page.mouse.up();
  });

  test("[group-width] a long unwrapped line stays inside the list's frame", async ({ page }) => {
    await open(page, "/components/list-group");
    const widths = await list(page).evaluate((l) => {
      const line = document.createElement("span");
      line.style.cssText = "display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis";
      line.textContent = "a failure line that runs on ".repeat(80);
      l.querySelector(".glim-list-group-item")!.append(line);
      return { frame: l.parentElement!.clientWidth, list: l.getBoundingClientRect().width };
    });
    expect(widths.list).toBeLessThanOrEqual(widths.frame);
  });
});

test.describe("HueChoice", () => {
  const demo = (page: Page) => stage(page, "HueChoiceBasic");
  const row = (page: Page) => demo(page).getByRole("radiogroup", { name: "Colour" });
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');

  test("[hue-radio] the colours stand as one radio group", async ({ page }) => {
    await open(page, "/components/hue-choice");
    await expect(row(page).getByRole("radio")).toHaveCount(9);
    await expect(row(page).getByRole("radio", { name: "No colour" })).toHaveAttribute("aria-checked", "true");
    await row(page).getByRole("radio", { name: "Teal" }).click();
    await expect(said(page)).toHaveText("teal");
    await expect(row(page).getByRole("radio", { name: "Teal" })).toHaveAttribute("aria-checked", "true");
    await expect(row(page).getByRole("radio", { checked: true })).toHaveCount(1);
  });

  test("[hue-keys] the arrow keys choose round the row", async ({ page }) => {
    await open(page, "/components/hue-choice");
    await row(page).getByRole("radio", { name: "No colour" }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(said(page)).toHaveText("magenta");
    await expect(row(page).getByRole("radio", { name: "Magenta" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(said(page)).toHaveText("none");
    await page.keyboard.press("ArrowDown");
    await expect(said(page)).toHaveText("red");
    await expect(row(page).getByRole("radio", { name: "Red" })).toBeFocused();
  });

  test("[hue-own] the last disc mixes a colour of its own", async ({ page }) => {
    await open(page, "/components/hue-choice");
    await demo(page).getByRole("button", { name: "Own colour" }).click();
    const hex = page.getByRole("textbox", { name: "Hex" });
    await expect(hex).toBeVisible();
    await expect(page.locator(".glim-picker-name")).toHaveCount(0);
    await hex.fill("#123456");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(said(page)).toHaveText("#123456");
    const own = demo(page).getByRole("button", { name: "Own colour #123456" });
    await expect(own).toHaveAttribute("aria-pressed", "true");
    await expect(own.locator("span")).toHaveCSS("background-color", "rgb(18, 52, 86)");
    await expect(row(page).getByRole("radio", { checked: true })).toHaveCount(0);
  });
});

test.describe("AccentChoice", () => {
  const demo = (page: Page) => stage(page, "AccentChoiceBasic");
  const row = (page: Page) => demo(page).getByRole("radiogroup", { name: "Accent" });
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const own = (page: Page) => demo(page).locator(".glim-hue-disc--own");

  test("[accent-radio] the presets stand as one radio group with Sunflower in force", async ({ page }) => {
    await open(page, "/components/accent-choice");
    await expect(row(page).getByRole("radio", { name: /^(Sunflower|Blue|Green|Red|Purple|Orange|Teal|Magenta)$/ })).toHaveCount(8);
    await expect(row(page).getByRole("radio", { name: "Sunflower" })).toHaveAttribute("aria-checked", "true");
    await row(page).getByRole("radio", { name: "Teal" }).click();
    await expect(said(page)).toHaveText("#3DDBD9");
    await expect(row(page).getByRole("radio", { name: "Teal" })).toHaveAttribute("aria-checked", "true");
    await expect(row(page).getByRole("radio", { checked: true })).toHaveCount(1);
  });

  test("[accent-keys] the arrow keys choose round the row", async ({ page, browserName }) => {
    await open(page, "/components/accent-choice");
    await row(page).getByRole("radio", { name: "Sunflower" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(said(page)).toHaveText("#1D99F3");
    await expect(row(page).getByRole("radio", { name: "Blue" })).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    // Before Sunflower stands the wand where the browser gives a colour, else the row turns round to Magenta.
    await expect(row(page).getByRole("radio", { name: browserName === "firefox" ? "System colour" : "Magenta" })).toBeFocused();
  });

  test("[accent-fixed] a preset chooses and opens nothing, the chosen one too", async ({ page }) => {
    await open(page, "/components/accent-choice");
    const blue = row(page).getByRole("radio", { name: "Blue" });
    await blue.click();
    await blue.click();
    await expect(page.locator('[data-glim="ColorPicker"]')).toHaveCount(0);
    await row(page).getByRole("radio", { name: "Sunflower" }).click();
    await expect(said(page)).toHaveText("#FCC419");
    await expect(demo(page).getByRole("button", { name: /reset/i })).toHaveCount(0);
  });

  test("[accent-own] the swatch after the presets mixes a colour of one's own", async ({ page }) => {
    await open(page, "/components/accent-choice");
    await demo(page).getByRole("button", { name: "Own colour" }).click();
    const hex = page.getByRole("textbox", { name: "Hex" });
    await expect(hex).toHaveValue(/#fcc419/i);
    await expect(page.locator(".glim-picker-name")).toHaveCount(0);
    await hex.fill("#123456");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(said(page)).toHaveText("#123456");
    const mixed = demo(page).getByRole("button", { name: "Own colour #123456" });
    await expect(mixed).toHaveAttribute("aria-pressed", "true");
    await expect(mixed.locator("span")).toHaveCSS("background-color", "rgb(18, 52, 86)");
    await expect(row(page).getByRole("radio", { checked: true })).toHaveCount(0);
    await expect(own(page)).toHaveCount(1);
  });

  test("[accent-system] the device's own colour stands first behind the wand, and only where there is one", async ({ page, browserName }) => {
    await open(page, "/components/accent-choice");
    const wand = row(page).getByRole("radio", { name: "System colour" });
    // Firefox hands out the system's AccentColor, Chromium counts as no source.
    if (browserName !== "firefox") {
      await expect(wand).toHaveCount(0);
      return;
    }
    await expect(row(page).getByRole("radio").first()).toHaveAttribute("aria-label", "System colour");
    await expect(wand.locator("svg")).toBeVisible();
    await wand.click();
    await expect(said(page)).toHaveText("system");
    await expect(wand).toHaveAttribute("aria-checked", "true");
  });
});

test.describe("RegionPicker", () => {
  const demo = (page: Page) => stage(page, "RegionPickerBasic");
  const trigger = (page: Page) => demo(page).locator(".glim-select-trigger");
  const list = (page: Page) => page.getByRole("listbox", { name: "Region", exact: true });
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');

  async function pick(page: Page, name: string) {
    await trigger(page).click();
    await list(page).getByRole("option", { name, exact: true }).click();
    await expect(list(page)).toBeHidden();
  }

  test("[region-auto] Automatic is in force and names the country it found", async ({ page }) => {
    await open(page, "/components/region-picker");
    await expect(trigger(page)).toContainText("Automatic (United States)");
    await expect(trigger(page).locator('.glim-select-glyph .glim-flag[data-flag="us"]')).toHaveCount(1);
    await expect(said(page)).toHaveText("auto 12/9/2026");
  });

  test("[region-list] Automatic first, then every country in the language's order with its flag", async ({ page }) => {
    await open(page, "/components/region-picker");
    await trigger(page).click();
    const options = list(page).getByRole("option");
    await expect(options).toHaveCount(251);
    await expect(options.nth(0)).toHaveAccessibleName("Automatic (United States)");
    await expect(options.nth(1)).toHaveAccessibleName("Afghanistan");
    await expect(options.nth(2)).toHaveAccessibleName("Åland Islands");
    await expect(options.locator(".glim-flag")).toHaveCount(251);
    const austria = list(page).getByRole("option", { name: "Austria", exact: true }).locator(".glim-flag");
    await expect(austria).toHaveAttribute("data-flag", "at");
    await expect.poll(() => austria.evaluate((el) => getComputedStyle(el).backgroundImage)).toMatch(/at\.svg|^url\("data:image\/svg/);
  });

  test("[region-pick] a country hands back its code and the dates follow it", async ({ page }) => {
    await open(page, "/components/region-picker");
    await pick(page, "United Kingdom");
    await expect(said(page)).toHaveText("GB 09/12/2026");
    await expect(trigger(page)).toContainText("United Kingdom");
    await expect(trigger(page).locator('.glim-select-glyph .glim-flag[data-flag="gb"]')).toHaveCount(1);
  });

  test("[region-back] Automatic hands back an empty code", async ({ page }) => {
    await open(page, "/components/region-picker");
    await pick(page, "Austria");
    await expect(said(page)).toHaveText("AT 09/12/2026");
    await pick(page, "Automatic (United States)");
    await expect(said(page)).toHaveText("auto 12/9/2026");
  });

  test("[region-row] in a FieldRow it takes the select field's width and the flag its own", async ({ page }) => {
    await open(page, "/components/region-picker");
    const root = demo(page).locator('[data-glim="RegionPicker"]');
    await expect(root).toHaveClass(/glim-select/);
    expect(await root.evaluate((el) => !!el.parentElement?.matches(".glim-field-row"))).toBe(true);
    const select = await root.evaluate((el) => el.getBoundingClientRect().width);
    const row = await root.evaluate((el) => el.parentElement!.getBoundingClientRect().width);
    expect(select).toBeGreaterThan(row / 3);
    await pick(page, "Austria");
    const [slot, flag] = await trigger(page).locator(".glim-select-glyph").evaluate((el) => [el.getBoundingClientRect().width, el.firstElementChild!.getBoundingClientRect().width]);
    expect(Math.abs(slot - flag)).toBeLessThan(0.5);
  });
});

test.describe("SpeedUnitChoice", () => {
  const demo = (page: Page) => stage(page, "SpeedUnitChoiceBasic");
  const row = (page: Page) => demo(page).locator('[data-glim="SpeedUnitChoice"]');
  const unit = (page: Page, name: string) => row(page).getByRole("radio", { name, exact: true });
  const field = (page: Page) => demo(page).getByRole("spinbutton", { name: "Bandwidth limit" });
  const shown = (page: Page, label: string) => demo(page).locator(".glim-field-row").filter({ hasText: label }).locator(".glim-pill");

  test("[speed-row] the label with its (i) stands at the start of the row, the two units at its end", async ({ page }) => {
    await open(page, "/components/speed-unit-choice");
    const group = row(page).getByRole("radiogroup", { name: "Show speeds in" });
    await expect(group.getByRole("radio")).toHaveText(["MB/s", "Mbit/s"]);
    await expect(unit(page, "MB/s")).toBeChecked();
    await expect(row(page).locator('[data-glim="InfoBubble"]')).toHaveCount(1);
    const label = (await row(page).locator(".glim-field-row-label").boundingBox())!;
    const strip = (await group.boundingBox())!;
    const whole = (await row(page).boundingBox())!;
    expect(label.x + label.width).toBeLessThan(strip.x);
    expect(strip.x + strip.width).toBeCloseTo(whole.x + whole.width, 0);
  });

  test("[speed-pick] the speeds and the limit follow the unit, and a size stays in bytes", async ({ page }) => {
    await open(page, "/components/speed-unit-choice");
    await expect(shown(page, "Download")).toHaveText("11.3 MB/s");
    await expect(field(page)).toHaveValue("11.92");
    await unit(page, "Mbit/s").click();
    await expect(unit(page, "Mbit/s")).toBeChecked();
    await expect(shown(page, "Download")).toHaveText("94.4 Mbit/s");
    await expect(field(page)).toHaveValue("100");
    await expect(shown(page, "File")).toHaveText("847 MB");
    await unit(page, "MB/s").click();
    await expect(shown(page, "Download")).toHaveText("11.3 MB/s");
    await expect(field(page)).toHaveValue("11.92");
  });

  test("[speed-draft] a change of unit drops an amount that is still being typed", async ({ page }) => {
    await open(page, "/components/speed-unit-choice");
    await field(page).fill("2.50");
    // Clicked from the page, the field keeps the focus, so nothing but the unit changes.
    await unit(page, "Mbit/s").evaluate((b) => (b as HTMLElement).click());
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveValue("20.97");
  });
});

test.describe("LanguagePicker", () => {
  const demo = (page: Page) => stage(page, "LanguagePickerBasic");
  const language = (page: Page) => demo(page).locator('[data-glim="LanguagePicker"] .glim-select-trigger');
  const region = (page: Page) => demo(page).locator('[data-glim="RegionPicker"] .glim-select-trigger');
  const list = (page: Page) => page.getByRole("listbox", { name: "Language", exact: true });
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const width = (el: Locator) => el.evaluate((node) => node.getBoundingClientRect().width);

  async function pick(page: Page, name: string) {
    await language(page).click();
    await list(page).getByRole("option", { name, exact: true }).click();
    await expect(list(page)).toBeHidden();
  }

  test("[language-shown] the language in force by its own name and flag, with no Automatic entry", async ({ page }) => {
    await open(page, "/components/language-picker");
    await expect(language(page)).toContainText("English");
    await expect(language(page).locator('.glim-select-glyph .glim-flag[data-flag="gb"]')).toHaveCount(1);
    await language(page).click();
    await expect(list(page).getByRole("option", { name: /automatic/i })).toHaveCount(0);
  });

  test("[language-list] every language by its own name with its flag, the languages of Spain with their regions' flags", async ({ page }) => {
    await open(page, "/components/language-picker");
    await language(page).click();
    const options = list(page).getByRole("option");
    await expect(options).toHaveCount(42);
    await expect(options.locator(".glim-flag")).toHaveCount(42);
    await expect(list(page).getByRole("option", { name: "日本語", exact: true })).toHaveCount(1);
    for (const [name, flag] of [["Català", "es-ct"], ["Galego", "es-ga"], ["Euskara", "es-pv"]]) {
      const drawn = list(page).getByRole("option", { name, exact: true }).locator(".glim-flag");
      await expect(drawn).toHaveAttribute("data-flag", flag);
      await expect.poll(() => drawn.evaluate((el) => getComputedStyle(el).backgroundImage)).toMatch(new RegExp(`/${flag}[-.][^/]*svg|^url\\("data:image\\/svg`));
    }
  });

  test("[language-pick] a language hands back its code and the trigger shows it", async ({ page }) => {
    await open(page, "/components/language-picker");
    await pick(page, "Deutsch");
    await expect(said(page)).toHaveText("de");
    await expect(language(page)).toContainText("Deutsch");
    await expect(language(page).locator('.glim-select-glyph .glim-flag[data-flag="de"]')).toHaveCount(1);
  });

  test("[language-hug] as wide as the language it shows, with the arrow every select has", async ({ page }) => {
    await open(page, "/components/language-picker");
    await pick(page, "Suomi");
    const short = await width(language(page));
    await pick(page, "Bahasa Indonesia");
    const long = await width(language(page));
    expect(long - short).toBeGreaterThan(20);
    expect(long).toBeLessThan((await width(demo(page))) / 2);
    await expect(language(page).locator(".glim-select-indicator")).toHaveCount(1);
    await expect(region(page).locator(".glim-select-indicator")).toHaveCount(1);
  });

  test("[region-hug] a RegionPicker beside it is as wide as the country it shows", async ({ page }) => {
    await open(page, "/components/language-picker");
    const regions = page.getByRole("listbox", { name: "Region", exact: true });
    const choose = async (name: string) => {
      await region(page).click();
      await regions.getByRole("option", { name, exact: true }).click();
      await expect(regions).toBeHidden();
    };
    await choose("Chad");
    const short = await width(region(page));
    await choose("United Kingdom");
    const long = await width(region(page));
    expect(long - short).toBeGreaterThan(20);
    expect(long).toBeLessThan((await width(demo(page))) / 2);
  });
});

test.describe("ColorChoice", () => {
  const demo = (page: Page) => stage(page, "ColorChoiceBasic");
  const swatch = (page: Page) => demo(page).locator(".glim-color-choice-swatch");
  const reset = (page: Page) => demo(page).getByRole("button", { name: "Reset colour" });
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');

  async function apply(page: Page, hex: string) {
    await swatch(page).click();
    await page.getByRole("textbox", { name: "Hex" }).fill(hex);
    await page.getByRole("button", { name: "Apply" }).click();
  }

  test("[color-choice-swatch] the swatch shows the app's default and is named by the label and the colour", async ({ page }) => {
    await open(page, "/components/color-choice");
    await expect(swatch(page)).toHaveAccessibleName("Download line, #1d99f3");
    await expect(swatch(page)).toHaveAttribute("title", "Choose a colour");
    await expect(swatch(page).locator("span")).toHaveCSS("background-color", "rgb(29, 153, 243)");
    await expect(reset(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("default");
  });

  test("[color-choice-pick] the swatch opens the picker on its colour and Apply takes the mixed one", async ({ page }) => {
    await open(page, "/components/color-choice");
    await swatch(page).click();
    await expect(page.getByRole("textbox", { name: "Hex" })).toHaveValue(/1d99f3/i);
    await expect(page.locator(".glim-picker-name")).toHaveCount(0);
    await page.getByRole("textbox", { name: "Hex" }).fill("#ff832b");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(said(page)).toHaveText("#ff832b");
    await expect(swatch(page)).toHaveAccessibleName("Download line, #ff832b");
    await expect(swatch(page).locator("span")).toHaveCSS("background-color", "rgb(255, 131, 43)");
  });

  test("[color-choice-reset] Reset colour shows while another colour is in force and brings the default back", async ({ page }) => {
    await open(page, "/components/color-choice");
    await apply(page, "#ff832b");
    await expect(reset(page)).toBeVisible();
    await reset(page).click();
    await expect(said(page)).toHaveText("default");
    await expect(reset(page)).toHaveCount(0);
    await expect(swatch(page)).toHaveAccessibleName("Download line, #1d99f3");
  });

  test("[color-choice-default] applying the default hands back nothing", async ({ page }) => {
    await open(page, "/components/color-choice");
    await apply(page, "#ff832b");
    await apply(page, "#1D99F3");
    await expect(said(page)).toHaveText("default");
    await expect(reset(page)).toHaveCount(0);
  });
});

test.describe("ToneChoice", () => {
  const demo = (page: Page) => stage(page, "ToneChoiceBasic");
  const row = (page: Page) => demo(page).getByRole("radiogroup", { name: "Ground tone" });
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');

  test("[tone-radio] the accent and the presets stand as one radio group with the accent in force", async ({ page }) => {
    await open(page, "/components/tone-choice");
    await expect(row(page).getByRole("radio")).toHaveCount(9);
    const follow = row(page).getByRole("radio").first();
    await expect(follow).toHaveAttribute("aria-label", "Like the accent");
    await expect(follow).toHaveAttribute("aria-checked", "true");
    await expect(follow).toHaveClass(/glim-tone-follow/);
    await row(page).getByRole("radio", { name: "Teal" }).click();
    await expect(said(page)).toHaveText("#3DDBD9");
    await expect(row(page).getByRole("radio", { checked: true })).toHaveCount(1);
  });

  test("[tone-keys] the arrow keys choose round the row", async ({ page }) => {
    await open(page, "/components/tone-choice");
    await row(page).getByRole("radio", { name: "Like the accent" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(said(page)).toHaveText("#FCC419");
    await expect(row(page).getByRole("radio", { name: "Sunflower" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(row(page).getByRole("radio", { name: "Magenta" })).toBeFocused();
  });

  test("[tone-follow] the ring hands the stone back to the accent", async ({ page }) => {
    await open(page, "/components/tone-choice");
    await row(page).getByRole("radio", { name: "Blue" }).click();
    await expect(said(page)).toHaveText("#1D99F3");
    await row(page).getByRole("radio", { name: "Like the accent" }).click();
    await expect(said(page)).toHaveText("accent");
  });

  test("[tone-own] the swatch after the presets mixes a tone of one's own in the row's language", async ({ page }) => {
    await open(page, "/components/tone-choice");
    await demo(page).getByRole("button", { name: "Own colour" }).click();
    const hex = page.getByRole("textbox", { name: "Hex" });
    await expect(page.locator(".glim-picker-name")).toHaveCount(0);
    await hex.fill("#123456");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(said(page)).toHaveText("#123456");
    const mixed = demo(page).getByRole("button", { name: "Own colour #123456" });
    await expect(mixed).toHaveAttribute("aria-pressed", "true");
    await expect(row(page).getByRole("radio", { checked: true })).toHaveCount(0);
  });

  test("the look's ground tone and strength tint the page's stone and leave the accent", async ({ page }) => {
    await open(page, "/components/tone-choice");
    const chroma = () =>
      page.evaluate(() => {
        const probe = document.createElement("div");
        probe.style.color = "var(--stone-surface)";
        document.body.append(probe);
        const colour = getComputedStyle(probe).color;
        probe.remove();
        const n = colour.match(/[\d.]+/g)!.map(Number);
        // A relative oklch() may come back as oklch(), where the chroma is the second channel.
        return colour.startsWith("oklch") ? n[1]! : Math.max(n[0]!, n[1]!, n[2]!) - Math.min(n[0]!, n[1]!, n[2]!);
      });
    await page.evaluate(() => {
      document.documentElement.style.setProperty("--tone", "#1d99f3");
      document.documentElement.setAttribute("data-tone", "neutral");
    });
    expect(await chroma()).toBe(0);
    await page.evaluate(() => document.documentElement.setAttribute("data-tone", "strong"));
    const strong = await chroma();
    await page.evaluate(() => document.documentElement.setAttribute("data-tone", "soft"));
    expect(strong).toBeGreaterThan((await chroma()) * 2);
  });
});

test.describe("LineColorChoice", () => {
  const demo = (page: Page) => stage(page, "LineColorChoiceBasic");
  const row = (page: Page) => demo(page).getByRole("radiogroup", { name: "Download line" });
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');

  test("[line-color-radio] the default and the presets stand as one radio group with the default in force", async ({ page }) => {
    await open(page, "/components/line-color-choice");
    await expect(row(page).getByRole("radio")).toHaveCount(9);
    const ring = row(page).getByRole("radio").first();
    await expect(ring).toHaveAttribute("aria-label", "Default colour");
    await expect(ring).toHaveAttribute("aria-checked", "true");
    expect(await ring.locator("span").evaluate((e) => getComputedStyle(e).backgroundImage)).toContain("rgb(32, 201, 151)");
    await row(page).getByRole("radio", { name: "Teal" }).click();
    await expect(said(page)).toHaveText("#3DDBD9");
    await expect(row(page).getByRole("radio", { checked: true })).toHaveCount(1);
  });

  test("[line-color-keys] the arrow keys choose round the row", async ({ page }) => {
    await open(page, "/components/line-color-choice");
    await row(page).getByRole("radio", { name: "Default colour" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(said(page)).toHaveText("#FCC419");
    await expect(row(page).getByRole("radio", { name: "Sunflower" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(row(page).getByRole("radio", { name: "Magenta" })).toBeFocused();
  });

  test("[line-color-default] the ring hands the line back to its default", async ({ page }) => {
    await open(page, "/components/line-color-choice");
    await row(page).getByRole("radio", { name: "Blue" }).click();
    await expect(said(page)).toHaveText("#1D99F3");
    await row(page).getByRole("radio", { name: "Default colour" }).click();
    await expect(said(page)).toHaveText("default");
  });

  test("[line-color-own] the swatch after the presets mixes a colour of one's own, and the default mixed hands back nothing", async ({ page }) => {
    await open(page, "/components/line-color-choice");
    await demo(page).getByRole("button", { name: "Own colour" }).click();
    const hex = page.getByRole("textbox", { name: "Hex" });
    await expect(hex).toHaveValue(/20c997/i);
    await hex.fill("#123456");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(said(page)).toHaveText("#123456");
    const mixed = demo(page).getByRole("button", { name: "Own colour #123456" });
    await expect(mixed).toHaveAttribute("aria-pressed", "true");
    await expect(row(page).getByRole("radio", { checked: true })).toHaveCount(0);
    await mixed.click();
    await hex.fill("#20c997");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(said(page)).toHaveText("default");
  });
});

test.describe("ConnectionRow", () => {
  const row = (page: Page, name: string) => stage(page, "ConnectionRowBasic").getByRole("group", { name, exact: true });
  const button = (page: Page, name: string, label: string) => row(page, name).getByRole("button", { name: label, exact: true });
  const tile = (page: Page, name: string) => row(page, name).locator(".glim-connection-tile");
  // The packages' own glyphs carry glim-mark, the site's do not.
  const markOf = (el: Locator) => el.locator(".glim-btn-glyph svg.glim-mark").getAttribute("viewBox");

  test("[connection-name] a group named after the service holds its buttons", async ({ page }) => {
    await open(page, "/components/connection-row");
    await expect(row(page, "Mullvad VPN")).toBeVisible();
    await expect(button(page, "Mullvad VPN", "Edit")).toBeVisible();
  });

  test("[connection-brand] the tile is the row's height in the brand's colour, the mark in its ink", async ({ page }) => {
    await open(page, "/components/connection-row");
    const look = await tile(page, "Mullvad VPN").evaluate((t) => ({
      ground: getComputedStyle(t).backgroundColor,
      ink: getComputedStyle(t.querySelector("svg")!).fill,
      tall: t.getBoundingClientRect().height === t.closest(".glim-connection")!.getBoundingClientRect().height,
    }));
    expect(look).toEqual({ ground: hexToRgb(VPN_MARKS.mullvad.tile!), ink: hexToRgb(VPN_MARKS.mullvad.ink!), tall: true });
  });

  test("[connection-oled] in OLED a near-black tile keeps its edge only toward the row, and a coloured one wears none", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, "/components/connection-row", { oled: true });
    const edge = () => tile(page, "Mullvad VPN").evaluate((t) => getComputedStyle(t).boxShadow);
    expect(await edge()).toBe("oklch(1 0 0 / 0) -1px 0px 0px 0px inset");
    await tile(page, "Mullvad VPN").evaluate((t) => t.style.setProperty("--tile", "#181717"));
    expect(await edge()).toBe("oklch(1 0 0 / 0.2) -1px 0px 0px 0px inset");
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    expect(await edge()).toBe("oklch(1 0 0 / 0.2) 1px 0px 0px 0px inset");
  });

  test("[connection-wordmark] a wordmark takes the tile's width less a margin, where a symbol keeps its square", async ({ page }) => {
    await open(page, "/components/connection-row");
    const width = (name: string) => tile(page, name).evaluate((t) => ({ tile: t.getBoundingClientRect().width, mark: t.querySelector(".glim-connection-mark")!.getBoundingClientRect().width }));
    const word = await width("AllDebrid");
    const symbol = await width("Mullvad VPN");
    expect(word.mark).toBeGreaterThan(symbol.mark * 1.5);
    expect(word.mark).toBeLessThan(word.tile);
  });

  test("[connection-glyph] the app's glyph stands on the accent in the accent's ink", async ({ page }) => {
    await open(page, "/components/connection-row");
    const look = await tile(page, "Backup server").evaluate((t) => {
      const probe = document.createElement("span");
      probe.style.backgroundColor = "var(--accent)";
      probe.style.color = "var(--accent-contrast)";
      t.append(probe);
      const want = { ground: getComputedStyle(probe).backgroundColor, ink: getComputedStyle(probe).color };
      probe.remove();
      return { want, got: { ground: getComputedStyle(t).backgroundColor, ink: getComputedStyle(t).color } };
    });
    expect(look.got).toEqual(look.want);
  });

  test("[connection-buttons] a button stands only for a handler, in the order Test, Edit, Remove", async ({ page }) => {
    await open(page, "/components/connection-row");
    await expect(row(page, "Mullvad VPN").locator(".glim-connection-actions button")).toHaveText(["Test", "Edit", "Remove"]);
    await expect(row(page, "GitHub Container Registry").locator(".glim-connection-actions button")).toHaveText(["Edit", "Remove"]);
  });

  test("[connection-remove-ask] Remove asks in place, says in its bubble what goes, and only the second press removes", async ({ page }) => {
    await open(page, "/components/connection-row");
    const actions = row(page, "Mullvad VPN").locator(".glim-connection-actions button");
    const remove = button(page, "Mullvad VPN", "Remove");
    await centre(remove);
    await remove.hover();
    await expect(page.locator(".glim-bubble", { hasText: "nightly-backup and photos lose their way out" })).toBeVisible();
    await remove.click();
    await expect(actions.last()).toHaveAccessibleName("Really remove?");
    await expect(actions.last()).toHaveAttribute("data-connection", "remove");
    await expect(row(page, "Mullvad VPN")).toBeVisible();
    await actions.last().click();
    await expect(row(page, "Mullvad VPN")).toHaveCount(0);
  });

  test("[connection-action-ask] an action of the app's own asks in its own words", async ({ page }) => {
    await open(page, "/components/connection-row");
    const said = stage(page, "ConnectionRowBasic").locator("output").last();
    await button(page, "Nextcloud", "Sign out").click();
    const asking = button(page, "Nextcloud", "Really sign out?");
    await expect(asking).toHaveAttribute("data-connection", "sign-out");
    await expect(said).toHaveText("Nothing pressed yet");
    await asking.click();
    await expect(said).toHaveText("Signed out of Nextcloud");
  });

  test("[connection-ask-place] a question without room lies over the buttons, so the row keeps its height and the second press its spot", async ({ page }) => {
    await open(page, "/components/connection-row");
    const at = row(page, "Nextcloud");
    await at.evaluate((r) => (r.style.width = "560px"));
    for (const id of ["sign-out", "remove"]) {
      const pressed = at.locator(`[data-connection="${id}"]`);
      await centre(pressed);
      const rest = (await at.boundingBox())!;
      const spot = (await pressed.boundingBox())!;
      await pressed.click();
      await expect(pressed).toContainText("Really");
      const under = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest("[data-connection]")?.getAttribute("data-connection"), [spot.x + spot.width / 2, spot.y + spot.height / 2]);
      expect(under).toBe(id);
      expect((await at.boundingBox())!.height).toBeCloseTo(rest.height, 0);
      await page.keyboard.press("Escape");
      await expect(pressed).not.toContainText("Really");
      expect((await pressed.boundingBox())!.x).toBeCloseTo(spot.x, 0);
    }
  });

  test("[connection-ask-phone] on a phone an asking button shows its question in words inside the row", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, "/components/connection-row");
    const at = row(page, "Mullvad VPN");
    const remove = button(page, "Mullvad VPN", "Remove");
    const { width, height } = (await remove.boundingBox())!;
    expect(width).toBe(height);
    await remove.click();
    await expect(at.getByText("Really remove?", { exact: true })).toBeVisible();
    const [box, asking] = [(await at.boundingBox())!, (await button(page, "Mullvad VPN", "Really remove?").boundingBox())!];
    expect(asking.x).toBeGreaterThanOrEqual(box.x);
    expect(asking.x + asking.width).toBeLessThanOrEqual(box.x + box.width);
  });

  test("[connection-glyphs] Test, Edit and Remove wear the package's check, pencil and bin", async ({ page }) => {
    await open(page, "/components/connection-row");
    const worn = await Promise.all(["Test", "Edit", "Remove"].map((label) => markOf(button(page, "Mullvad VPN", label))));
    expect(worn).toEqual([MARKS.check.viewBox, MARKS.pencil.viewBox, MARKS.trash.viewBox]);
  });

  test("[connection-actions] the app's own actions stand first, then Test, Edit and Remove", async ({ page }) => {
    await open(page, "/components/connection-row");
    await expect(row(page, "Media share").locator(".glim-connection-actions button")).toHaveText(["Mount", "Test", "Edit", "Remove"]);
    await expect(button(page, "Media share", "Mount")).toHaveAttribute("data-connection", "mount");
  });

  test("[connection-action-run] an action runs with a ring, then turns green with a check and says what it did", async ({ page }) => {
    await open(page, "/components/connection-row");
    await button(page, "Media share", "Mount").click();
    await expect(button(page, "Media share", "Mount")).toHaveAttribute("aria-busy", "true");
    const done = button(page, "Media share", "Unmount");
    await expect(done).toHaveClass(/glim-btn--ok/);
    expect(await markOf(done)).toBe(MARKS.check.viewBox);
    await page.mouse.move(0, 0);
    await centre(done);
    await done.hover();
    await expect(page.locator(".glim-bubble", { hasText: "Mounted at /mnt/remotes/media" })).toBeVisible();
    await done.click();
    await expect(button(page, "Media share", "Mount")).not.toHaveClass(/glim-btn--ok/);
  });

  test("[connection-test] a test runs with a ring at the same width, then turns green with a check and says what it found", async ({ page }) => {
    await open(page, "/components/connection-row");
    const run = button(page, "Mullvad VPN", "Test");
    const width = (await run.boundingBox())!.width;
    await run.click();
    await expect(run).toHaveAttribute("aria-busy", "true");
    expect((await run.boundingBox())!.width).toBeCloseTo(width, 0);
    await expect(run).not.toHaveAttribute("aria-busy", "true");
    await expect(run).toHaveClass(/glim-btn--ok/);
    expect(await markOf(run)).toBe(MARKS.check.viewBox);
    await page.mouse.move(0, 0);
    await centre(run);
    await run.hover();
    await expect(page.locator(".glim-bubble", { hasText: "Reached" })).toBeVisible();
  });

  test("[connection-fail] a failed test turns red with a cross and shakes once", async ({ page }) => {
    await open(page, "/components/connection-row");
    const run = button(page, "Backup server", "Test");
    // The shake is over in a fifth of a second, so it is counted as it starts.
    await run.evaluate((el) => {
      el.dataset.shakes = "0";
      el.addEventListener("animationstart", (e) => {
        if ((e as AnimationEvent).animationName.startsWith("glim-shake")) el.dataset.shakes = String(Number(el.dataset.shakes) + 1);
      });
    });
    await run.click();
    await expect(run).toHaveClass(/glim-btn--danger/);
    await expect(run).toHaveAttribute("data-shakes", "1");
    expect(await markOf(run)).toBe(MARKS.close.viewBox);
  });

  test("[connection-ground] in light, dark and OLED every button stands a step off the row, and its hover lifts it again", async ({ page }) => {
    await open(page, "/components/connection-row");
    for (const [scheme, oled] of [["light", false], ["dark", false], ["dark", true]] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.evaluate((o) => localStorage.setItem("gs-docs-look", JSON.stringify({ oled: o })), oled);
      await page.reload();
      await page.locator("main h1").first().waitFor();
      const media = row(page, "Media share");
      // An app that draws its own buttons into the row may hand it a quiet one.
      await media.locator(".glim-connection-actions").evaluate((a) => a.insertAdjacentHTML("afterbegin", '<button type="button" class="glim-btn glim-btn-subtle glim-btn--subtle">Share</button>'));
      const ground = await media.evaluate((r) => getComputedStyle(r).backgroundColor);
      for (const label of ["Share", "Mount", "Test", "Edit", "Remove"]) {
        const b = button(page, "Media share", label);
        const fill = () => b.evaluate((e) => getComputedStyle(e).backgroundColor);
        // What rests on surface3 lights one step further than the hover.
        const [hover, raised, surface3] = await b.evaluate((e) =>
          ["var(--hover)", "var(--hover-raised)", "var(--stone-surface3)"].map((v) => {
            const probe = e.appendChild(document.createElement("span"));
            probe.style.backgroundColor = v;
            const c = getComputedStyle(probe).backgroundColor;
            probe.remove();
            return c;
          }),
        );
        const rest = await fill();
        const lit = rest === surface3 ? raised : hover;
        const look = `${label} in ${scheme}${oled ? " OLED" : ""}`;
        expect(rest, look).not.toBe(ground);
        await b.hover();
        await expect.poll(fill, look).toBe(lit);
        expect(lit, look).not.toBe(rest);
        expect(lit, look).not.toBe(ground);
        await page.mouse.move(0, 0);
      }
    }
  });

  test("[connection-badge] a badge stands at the end of the name's line, smaller than the buttons, and moves under the name before it is cut", async ({ page }) => {
    await open(page, "/components/connection-row");
    const ghcr = row(page, "GitHub Container Registry");
    const box = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
    const name = ghcr.locator(".glim-connection-name");
    const badge = ghcr.locator(".glim-badge");
    const head = ghcr.locator(".glim-connection-head");
    expect((await box(badge)).height).toBeLessThan((await box(button(page, "GitHub Container Registry", "Edit"))).height);
    expect(Math.abs((await box(head)).right - (await box(badge)).right)).toBeLessThan(1);
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    expect(Math.abs((await box(badge)).left - (await box(head)).left)).toBeLessThan(1);
    await page.evaluate(() => (document.documentElement.dir = "ltr"));
    await page.setViewportSize({ width: 480, height: 800 });
    expect((await box(badge)).top).toBeGreaterThanOrEqual((await box(name)).bottom);
    expect(await name.evaluate((n) => n.scrollWidth <= n.clientWidth)).toBe(true);
  });

  test("[connection-hint] the (i) stands right after the name and stays there on a phone", async ({ page }) => {
    await open(page, "/components/connection-row");
    const share = row(page, "Media share");
    const icon = share.locator(".glim-connection-name .glim-info-icon");
    const words = share.locator(".glim-connection-words");
    const beside = async () => {
      const [i, w] = [(await icon.boundingBox())!, (await words.boundingBox())!];
      expect(i.x - (w.x + w.width)).toBeGreaterThan(0);
      expect(i.x - (w.x + w.width)).toBeLessThan(12);
      expect(Math.abs(i.y + i.height / 2 - (w.y + w.height / 2))).toBeLessThan(3);
    };
    await beside();
    // A scroll closes an open bubble, so the row is in view before the pointer comes.
    await icon.scrollIntoViewIfNeeded();
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await icon.hover();
    await expect(page.locator(".glim-bubble", { hasText: "only while it is mounted" })).toBeVisible();
    await words.evaluate((w) => (w.textContent = "The share with every film and series of the last ten years"));
    await page.setViewportSize({ width: 390, height: 800 });
    await beside();
    await share.locator(".glim-connection-head").evaluate((h) => h.insertAdjacentHTML("beforeend", '<span class="glim-toggle" style="width: 44px; height: 24px"></span>'));
    await beside();
    expect((await icon.boundingBox())!.x).toBeLessThan((await share.locator(".glim-toggle").boundingBox())!.x);
  });

  test("[connection-badge-ground] in light, dark and OLED a badge keeps a ground of its own between the well and the buttons, without a ring, and does not answer the pointer", async ({ page }) => {
    await open(page, "/components/connection-row");
    for (const [scheme, oled] of [["light", false], ["dark", false], ["dark", true]] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.evaluate((o) => localStorage.setItem("gs-docs-look", JSON.stringify({ oled: o })), oled);
      await page.reload();
      await page.locator("main h1").first().waitFor();
      const ghcr = row(page, "GitHub Container Registry");
      // The demo's badges all report a failure, so a neutral one joins them.
      await ghcr.locator(".glim-connection-badges").evaluate((b) => b.insertAdjacentHTML("beforeend", '<span class="glim-badge glim-badge--medium glim-badge--neutral">Read only</span>'));
      const edit = await button(page, "GitHub Container Registry", "Edit").evaluate((b) => getComputedStyle(b).backgroundColor);
      const well = await ghcr.evaluate((r) => getComputedStyle(r).backgroundColor);
      const where = `${scheme}${oled ? " OLED" : ""}`;
      const look = (badge: Locator) => badge.evaluate((e) => ({ ground: getComputedStyle(e).backgroundColor, wash: getComputedStyle(e).backgroundImage, ring: getComputedStyle(e).boxShadow, cursor: getComputedStyle(e).cursor }));
      const fail = await look(ghcr.locator(".glim-badge--fail"));
      const neutral = await look(ghcr.locator(".glim-badge--neutral"));
      expect(fail.wash, where).toContain("gradient");
      expect(neutral.ground, where).not.toBe(edit);
      expect(neutral.ground, where).not.toBe(well);
      expect(neutral.ring, where).toBe("none");
      for (const badge of [ghcr.locator(".glim-badge--fail"), ghcr.locator(".glim-badge--neutral")]) {
        const rest = await look(badge);
        expect(rest.cursor, where).not.toBe("pointer");
        await badge.hover();
        expect(await look(badge), where).toEqual(rest);
        await page.mouse.move(0, 0);
      }
    }
  });

  test("[connection-narrow] below 640px the buttons, the app's own among them, show their glyphs alone and keep their names", async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 800 });
    await open(page, "/components/connection-row");
    for (const label of ["Mount", "Test", "Edit", "Remove"]) {
      const b = button(page, "Media share", label);
      await expect(b.locator("svg")).toBeVisible();
      expect(await b.evaluate((e) => Math.abs(e.getBoundingClientRect().width - e.getBoundingClientRect().height) < 1)).toBe(true);
    }
  });

  test("[connection-phone] on a phone a row with two buttons keeps them beside its status", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/connection-row");
    const registry = row(page, "GitHub Container Registry");
    const box = (part: string) => registry.locator(part).evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
    const about = await box(".glim-connection-about");
    const actions = await box(".glim-connection-actions");
    expect(actions.top).toBeLessThan(about.bottom);
    expect(actions.left).toBeGreaterThanOrEqual(about.right);
  });

  test("[connection-phone] on a phone three buttons stand under the status, which keeps the row's width", async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 932 });
    await open(page, "/components/connection-row");
    const box = (part: string) => row(page, "Nextcloud").locator(part).evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
    const about = await box(".glim-connection-about");
    expect((await box(".glim-connection-actions")).top).toBeGreaterThanOrEqual(about.bottom);
    expect(about.width).toBeCloseTo((await box(".glim-connection-foot")).width, 0);
  });
});

test.describe("ConnectionRow targets", () => {
  const demo = (page: Page) => stage(page, "ConnectionRowTargets");
  const row = (page: Page, name: string) => demo(page).getByRole("group", { name, exact: true });
  const box = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
  const NAMES = ["Nextcloud", "OpenCloud", "Offsite bucket", "Old NAS", "Maria's laptop", "NAS (SFTP)"];

  test("[connection-state] a badge at the top right says how the last check went, each state on its own ground", async ({ page }) => {
    await open(page, "/components/connection-row");
    const badge = (name: string) => row(page, name).locator(".glim-connection-badges .glim-badge");
    for (const [name, words, tone] of [
      ["Nextcloud", "Connected", "ok"],
      ["Offsite bucket", "Not checked", "neutral"],
      ["Old NAS", "Not connected", "fail"],
      ["Maria's laptop", "Only through the relay", "warn"],
    ] as const) {
      await expect(badge(name)).toHaveText(words);
      await expect(badge(name)).toHaveClass(new RegExp(`glim-badge--${tone}`));
      const head = await box(row(page, name).locator(".glim-connection-head"));
      const at = await box(badge(name));
      expect(Math.abs(head.right - at.right), name).toBeLessThan(1);
      expect(at.top, name).toBeLessThan((await box(row(page, name).locator(".glim-connection-foot"))).top);
    }
    for (const [scheme, oled] of [["light", false], ["dark", false], ["dark", true]] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await relook(page, { oled });
      for (const name of ["Nextcloud", "Old NAS", "Maria's laptop"]) {
        expect(await badge(name).evaluate((e) => getComputedStyle(e).backgroundImage), `${name} ${scheme}`).toContain("gradient");
        expect(await contrast(badge(name)), `${name} ${scheme}${oled ? " OLED" : ""}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test("[connection-place] the line under the name is the host and its port, without scheme, path or settings", async ({ page }) => {
    await open(page, "/components/connection-row");
    const status = (name: string) => row(page, name).locator(".glim-connection-status").first();
    await expect(status("Nextcloud")).toHaveText("10.234.78.6");
    await expect(status("OpenCloud")).toHaveText("10.234.78.7:9200");
    await expect(status("NAS (SFTP)")).toHaveText("10.234.78.3");
    for (const line of await demo(page).locator(".glim-connection-status").allTextContents()) {
      expect(line).not.toMatch(/:\/\/|=/);
    }
  });

  test("[connection-list] every row is one height, at least 7rem, with its content in the middle and its tile the row's height", async ({ page }) => {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, "/components/connection-row");
      const rows = await Promise.all(NAMES.map((n) => box(row(page, n))));
      for (const [i, r] of rows.entries()) {
        expect(r.height, `${NAMES[i]} at ${width}`).toBeGreaterThanOrEqual(112);
        expect((await box(row(page, NAMES[i]!).locator(".glim-connection-tile"))).height, `${NAMES[i]} at ${width}`).toBeCloseTo(r.height, 0);
      }
      if (width === 1280) for (const r of rows) expect(r.height).toBeCloseTo(rows[0]!.height, 0);
      const laptop = row(page, "Maria's laptop");
      const head = await box(laptop.locator(".glim-connection-head"));
      const foot = await box(laptop.locator(".glim-connection-foot"));
      const whole = await box(laptop);
      expect(Math.abs((head.top + foot.bottom) / 2 - (whole.top + whole.bottom) / 2), `centred at ${width}`).toBeLessThan(2);
    }
  });

  test("[connection-add-tiles] stacked tiles with their picture over their words, as many to a line as fit at 9rem", async ({ page }) => {
    await open(page, "/components/connection-row");
    const tiles = demo(page).locator("button.glim-choice.glim-choice--stacked");
    await expect(tiles).toHaveCount(5);
    for (const tile of await tiles.all()) {
      await expect(tile.locator(".glim-choice-art svg.glim-art")).toHaveCount(1);
      expect((await box(tile.locator(".glim-choice-art"))).bottom).toBeLessThanOrEqual((await box(tile.locator(".glim-choice-title"))).top);
    }
    const tops = async () => Promise.all((await tiles.all()).map(async (t) => Math.round((await box(t)).top)));
    expect(new Set(await tops()).size).toBe(1);
    await tiles.filter({ hasText: "Cloud" }).first().click();
    await expect(demo(page).locator("output")).toHaveText("Adding: Cloud");
    await page.setViewportSize({ width: 390, height: 900 });
    const grid = await box(demo(page).locator(".glim-choice-grid"));
    const narrow = await tops();
    expect(narrow.filter((top) => top === narrow[0]).length).toBe(Math.floor((grid.width + 12) / (144 + 12)));
  });
});

test.describe("IconButton", () => {
  const demo = (page: Page) => stage(page, "IconButtonBasic");
  const copy = (page: Page) => demo(page).getByRole("button", { name: "Copy the path" });

  test("[icon-modes] a square with its glyph alone in every label mode", async ({ page }) => {
    await open(page, "/components/icon-button");
    for (const labels of ["text", "textGlyph", "glyph", "reactive"]) {
      await page.evaluate((l) => localStorage.setItem("gs-docs-look", JSON.stringify({ labels: l })), labels);
      await page.reload();
      await page.locator("main h1").waitFor();
      const look = await copy(page).evaluate((b) => ({ w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height, words: b.textContent, glyph: !!b.querySelector("svg") }));
      expect(look).toEqual({ w: 32, h: 32, words: "", glyph: true });
    }
  });

  test("[icon-pressed] the pressed state", async ({ page }) => {
    await open(page, "/components/icon-button");
    const pin = demo(page).getByRole("button", { name: "Pin" });
    await expect(pin).toHaveAttribute("aria-pressed", "false");
    const rest = await pin.evaluate((b) => getComputedStyle(b).backgroundColor);
    await pin.click();
    await page.mouse.move(0, 0);
    await expect(pin).toHaveAttribute("aria-pressed", "true");
    expect(await pin.evaluate((b) => getComputedStyle(b).backgroundColor)).not.toBe(rest);
  });

  test("[icon-href] an href makes it a link in the same square", async ({ page }) => {
    await open(page, "/components/icon-button");
    const link = demo(page).getByRole("link", { name: "Open the manual" });
    await expect(link).toHaveAttribute("href", "#/guide/palette");
    const box = await link.evaluate((b) => [b.getBoundingClientRect().width, b.getBoundingClientRect().height]);
    expect(box).toEqual([32, 32]);
  });

  test("[icon-absent] the square stays and no button is drawn", async ({ page }) => {
    await open(page, "/components/icon-button");
    const gap = demo(page).locator("[data-row] > span.glim-icon-btn-gap");
    await expect(gap).toHaveCount(1);
    await expect(demo(page).getByRole("button", { name: "Move up" })).toHaveCount(0);
    expect(await gap.evaluate((g) => g.getBoundingClientRect().width)).toBe(32);
  });

  test("[icon-name] the tip is the name", async ({ page }) => {
    await open(page, "/components/icon-button");
    await expect(copy(page)).toHaveCount(1);
  });

  test("[icon-tip] the tip shows in the bubble", async ({ page }) => {
    await open(page, "/components/icon-button");
    await centre(copy(page));
    await copy(page).hover();
    await expect(page.locator(".glim-bubble", { hasText: "Copy the path" })).toBeVisible();
  });

  test("[icon-keys] Enter and Space act", async ({ page }) => {
    await open(page, "/components/icon-button");
    await copy(page).focus();
    await page.keyboard.press("Enter");
    await expect(demo(page).locator("output")).toHaveText("Pressed 1");
    await page.keyboard.press("Space");
    await expect(demo(page).locator("output")).toHaveText("Pressed 2");
  });

  test("[icon-reach] the glyph takes the accent, the ground stays clear", async ({ page }) => {
    await open(page, "/components/icon-button");
    await page.mouse.move(0, 0);
    const look = () => copy(page).evaluate((b) => ({ ink: getComputedStyle(b).color, ground: getComputedStyle(b).backgroundColor }));
    const rest = await look();
    await centre(copy(page));
    await copy(page).hover();
    await expect.poll(async () => (await look()).ink).not.toBe(rest.ink);
    expect((await look()).ground).toBe("rgba(0, 0, 0, 0)");
  });

  test("[icon-disabled] a disabled one does nothing", async ({ page }) => {
    await open(page, "/components/icon-button");
    const off = demo(page).getByRole("button", { name: "Delete" });
    await expect(off).toBeDisabled();
    await off.click({ force: true });
    await expect(demo(page).locator("output")).toHaveText("Pressed 0");
  });
});

test.describe("PasswordField", () => {
  const field = (page: Page, name: string) => stage(page, "PasswordFieldBasic").locator(`input[aria-label="${name}"]`);
  // A disabled eye sits in the box that keeps its bubble, so it is found from the wrapper.
  const eye = (page: Page, name: string) => field(page, name).locator("xpath=..").getByRole("button");

  test("[pw-expose] the input is within reach, the eye takes attributes", async ({ page }) => {
    await open(page, "/components/password-field");
    await stage(page, "PasswordFieldBasic").getByRole("button", { name: "Focus the password" }).click();
    await expect(field(page, "Password")).toBeFocused();
    await expect(stage(page, "PasswordFieldBasic").locator('[data-hook="eye"]')).toHaveAccessibleName("Show");
  });

  test("[pw-focus] focus shows in the fill, without a ring", async ({ page }) => {
    await open(page, "/components/password-field");
    const box = field(page, "Password");
    const look = () => box.evaluate((e) => ({ outline: getComputedStyle(e).outlineStyle, ground: getComputedStyle(e).backgroundColor }));
    const rest = await look();
    await box.focus();
    // The fill changes through a short transition.
    await expect.poll(async () => (await look()).ground).not.toBe(rest.ground);
    expect((await look()).outline).toBe("none");
  });

  test("[pw-hidden] hidden at first, the eye named Show", async ({ page }) => {
    await open(page, "/components/password-field");
    await expect(field(page, "Password")).toHaveAttribute("type", "password");
    await expect(eye(page, "Password")).toHaveAccessibleName("Show");
  });

  test("[pw-reveal] Enter shows, Space hides again", async ({ page }) => {
    await open(page, "/components/password-field");
    await eye(page, "Password").focus();
    await page.keyboard.press("Enter");
    await expect(field(page, "Password")).toHaveAttribute("type", "text");
    await expect(eye(page, "Password")).toHaveAccessibleName("Hide");
    await page.keyboard.press("Space");
    await expect(field(page, "Password")).toHaveAttribute("type", "password");
    await expect(eye(page, "Password")).toHaveAccessibleName("Show");
  });

  test("[pw-keep] the value stays as typed", async ({ page }) => {
    await open(page, "/components/password-field");
    await field(page, "Password").fill("hunter2 and more");
    await eye(page, "Password").click();
    await expect(field(page, "Password")).toHaveValue("hunter2 and more");
  });

  test("[pw-width] as wide as a plain field, the eye inside", async ({ page }) => {
    await open(page, "/components/password-field");
    const plain = (await field(page, "User name").boundingBox())!;
    const secret = (await field(page, "Password").boundingBox())!;
    const glyph = (await eye(page, "Password").boundingBox())!;
    expect(secret.width).toBeCloseTo(plain.width, 0);
    expect(glyph.x).toBeGreaterThan(secret.x);
    expect(glyph.x + glyph.width).toBeLessThanOrEqual(secret.x + secret.width);
  });

  test("[pw-disabled] a disabled field has a disabled eye", async ({ page }) => {
    await open(page, "/components/password-field");
    await expect(field(page, "Token")).toBeDisabled();
    await expect(eye(page, "Token")).toBeDisabled();
  });

  test("[pw-disabled-height] a disabled field stands as tall as an enabled one, its eye inside", async ({ page }) => {
    await open(page, "/components/password-field");
    const wrap = (name: string) => field(page, name).locator("xpath=..");
    const enabled = (await wrap("Password").boundingBox())!;
    const off = (await wrap("Token").boundingBox())!;
    const glyph = (await eye(page, "Token").boundingBox())!;
    expect(off.height).toBeCloseTo(enabled.height, 0);
    expect(glyph.y).toBeGreaterThanOrEqual(off.y);
    expect(glyph.y + glyph.height).toBeLessThanOrEqual(off.y + off.height);
  });

  const twice = (page: Page) => stage(page, "PasswordFieldConfirm");
  const first = (page: Page) => twice(page).locator('input[aria-label="New password"]');
  const second = (page: Page) => twice(page).getByLabel("Confirm password", { exact: true });
  const mismatch = (page: Page) => twice(page).locator(".glim-field-error");

  test("[pw-confirm-stands] both fields stand before anything is typed", async ({ page }) => {
    await open(page, "/components/password-field");
    await expect(first(page)).toHaveValue("");
    await expect(second(page)).toBeVisible();
    await expect(second(page)).toHaveAttribute("placeholder", "Once more");
    await expect(second(page)).toHaveAttribute("type", "password");
    await expect(second(page)).toHaveAttribute("autocomplete", "new-password");
    await expect(second(page).locator("xpath=..").getByRole("button")).toHaveAccessibleName("Show");
    const a = (await first(page).boundingBox())!;
    const b = (await second(page).boundingBox())!;
    expect(Math.abs(b.width - a.width)).toBeLessThan(1);
    expect(b.y).toBeGreaterThan(a.y + a.height);
    const size = (label: string) => page.getByText(label, { exact: true }).first().evaluate((el) => getComputedStyle(el).fontSize);
    expect(await size("Confirm password")).toBe(await size("New password"));
  });

  test("[pw-confirm-mismatch] a line under the second field while the two differ", async ({ page }) => {
    await open(page, "/components/password-field");
    await first(page).fill("hunter22");
    await expect(mismatch(page)).toHaveCount(0);
    await second(page).fill("hunter2");
    await expect(mismatch(page)).toHaveText("The passwords do not match");
    await expect(second(page)).toHaveAttribute("aria-invalid", "true");
    await expect(second(page)).toHaveAccessibleDescription("The passwords do not match");
    await expect(mismatch(page).locator("xpath=..")).toHaveAttribute("aria-live", "polite");
    expect((await mismatch(page).boundingBox())!.y).toBeGreaterThan((await second(page).boundingBox())!.y);
    await second(page).fill("hunter22");
    await expect(mismatch(page)).toHaveCount(0);
    await expect(second(page)).not.toHaveAttribute("aria-invalid", "true");
  });

  test("[pw-confirm-submit] Set password waits for the two to match", async ({ page }) => {
    await open(page, "/components/password-field");
    const set = twice(page).getByRole("button", { name: "Set password" });
    await expect(set).toBeDisabled();
    await first(page).fill("hunter22");
    await expect(set).toBeDisabled();
    await second(page).fill("hunter23");
    await expect(set).toBeDisabled();
    await second(page).fill("hunter22");
    await expect(set).toBeEnabled();
    await first(page).fill("hunter222");
    await expect(set).toBeDisabled();
    await second(page).fill("hunter222");
    await set.click();
    await expect(twice(page).locator("output")).toHaveText("Password set");
    await expect(first(page)).toHaveValue("");
    await expect(second(page)).toHaveValue("");
    await expect(set).toBeDisabled();
  });

  test("[pw-confirm-empty] emptying the first field empties the second", async ({ page }) => {
    await open(page, "/components/password-field");
    await first(page).fill("hunter22");
    await second(page).fill("hunter22");
    await first(page).fill("");
    await expect(second(page)).toHaveValue("");
    await expect(mismatch(page)).toHaveCount(0);
  });

  test("[pw-confirm-second-first] the second field filled first keeps its value and waits for the first", async ({ page }) => {
    await open(page, "/components/password-field");
    const set = twice(page).getByRole("button", { name: "Set password" });
    await second(page).fill("hunter22");
    await expect(mismatch(page)).toHaveText("The passwords do not match");
    await expect(set).toBeDisabled();
    await first(page).fill("hunter22");
    await expect(second(page)).toHaveValue("hunter22");
    await expect(mismatch(page)).toHaveCount(0);
    await expect(set).toBeEnabled();
  });
});

// Every text the button shows from here on, one entry per frame.
const faces = (button: Locator) =>
  button.evaluate((b) => {
    const seen: string[] = ((window as unknown as { faces: string[] }).faces = []);
    const look = () => {
      if (!b.isConnected) return;
      seen.push(b.querySelector(".glim-btn-label")!.textContent!);
      requestAnimationFrame(look);
    };
    look();
  });
const seen = (page: Page) => page.evaluate(() => [...new Set((window as unknown as { faces: string[] }).faces)]);

test.describe("ConfirmButton", () => {
  const demo = (page: Page) => stage(page, "ConfirmButtonBasic");
  const nth = (page: Page, i: number) => demo(page).locator('[data-glim="ConfirmButton"]').nth(i).getByRole("button");
  const arm = async (page: Page, i = 0) => {
    await open(page, "/components/confirm-button");
    await nth(page, i).click();
  };

  test("[confirm-arm] the first press asks, in words, in the danger hue and to a screen reader", async ({ page }) => {
    await open(page, "/components/confirm-button");
    await expect(nth(page, 0)).toHaveAccessibleName("Remove location");
    await nth(page, 0).focus();
    await page.keyboard.press("Enter");
    await expect(nth(page, 0)).toHaveAccessibleName("Really remove the location?");
    await expect(nth(page, 0)).toHaveClass(/glim-confirm-button--armed/);
    await expect(demo(page).getByRole("status").filter({ hasText: "Really" })).toHaveText("Really remove the location? Press again to confirm.");
  });

  test("[confirm-fire] the second press does it", async ({ page }) => {
    await arm(page);
    await nth(page, 0).click();
    await expect(demo(page).getByRole("note")).toHaveText("The location is removed.");
  });

  test("[confirm-tells] the words beside it say what the second press does while it asks", async ({ page }) => {
    await arm(page, 2);
    const warning = demo(page).getByText("Everything on /dev/sdb is lost for good");
    await expect(warning).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(warning).toHaveCount(0);
    await nth(page, 2).click();
    await nth(page, 2).click();
    await expect(warning).toBeVisible();
    await demo(page).getByRole("button", { name: "Bring it back" }).click();
    await expect(demo(page).getByText("Disk /dev/sdb, 2 TB")).toBeVisible();
  });

  test("[confirm-work] the question stays with the busy ring until the work is done", async ({ page }) => {
    await arm(page, 2);
    const button = nth(page, 2);
    await faces(button);
    await button.click();
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).toHaveAccessibleName("Really wipe it all?");
    expect(await button.evaluate((b) => getComputedStyle(b).backgroundImage)).toBe("none");
    const fault = await token(demo(page), "--status-fail-solid");
    await expect.poll(() => button.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(fault);
    await expect(demo(page).getByRole("status").filter({ hasText: "Press again" })).toHaveCount(0);
    await button.click();
    await expect(demo(page).getByRole("note")).toHaveText("The disk is wiped.");
    expect(await seen(page)).toEqual(["Really wipe it all?"]);
  });

  test("[confirm-width] it rests as wide as its words and grows only to ask", async ({ page }) => {
    await open(page, "/components/confirm-button");
    const rest = (await nth(page, 2).boundingBox())!.width;
    await nth(page, 2).click();
    await expect(nth(page, 2)).toHaveAccessibleName("Really wipe it all?");
    expect((await nth(page, 2).boundingBox())!.width).toBeGreaterThan(rest + 20);
    await page.keyboard.press("Escape");
    await expect(nth(page, 2)).not.toHaveAccessibleName("Really wipe it all?");
    expect((await nth(page, 2).boundingBox())!.width).toBe(rest);
  });

  test("[confirm-floor] a question shorter than the resting words leaves the button its size", async ({ page }) => {
    await open(page, "/components/confirm-button");
    const button = nth(page, 3);
    const rest = (await button.boundingBox())!;
    await button.click();
    await expect(button).toHaveAccessibleName("Really?");
    await page.mouse.move(0, 0);
    await expect.poll(async () => Math.abs((await button.boundingBox())!.width - rest.width)).toBeLessThan(0.5);
    expect(Math.abs((await button.boundingBox())!.height - rest.height)).toBeLessThan(0.5);
    await page.keyboard.press("Escape");
    await expect(button).not.toHaveAccessibleName("Really?");
    expect((await button.boundingBox())!.width).toBe(rest.width);
  });

  test("[confirm-rest] it rests like the buttons around it and takes colour under the pointer", async ({ page }) => {
    await open(page, "/components/confirm-button", { labels: "textGlyph" });
    const accent = await token(demo(page), "--accent");
    const ground = (i: number) => nth(page, i).evaluate((b) => getComputedStyle(b).backgroundColor);
    const ink = (i: number) => nth(page, i).locator(".glim-btn-glyph").evaluate((g) => getComputedStyle(g).color);
    for (const i of [0, 1, 2]) {
      await page.mouse.move(0, 0);
      const [rest, mark] = [await ground(i), await ink(i)];
      expect(rest).toBe(await token(demo(page), "--stone-surface3"));
      expect(rest).not.toBe(accent);
      await nth(page, i).hover();
      await expect.poll(() => ground(i)).not.toBe(rest);
      await expect.poll(() => ink(i)).not.toBe(mark);
    }
  });

  test("[confirm-ask-ink] the glyph of an asking button takes the ink of its words, under the pointer too", async ({ page }) => {
    await open(page, "/components/confirm-button", { labels: "textGlyph" });
    await nth(page, 0).hover();
    await nth(page, 0).click();
    await expect(nth(page, 0)).toHaveClass(/glim-confirm-button--armed/);
    const fault = await token(demo(page), "--status-fail-solid");
    await expect.poll(() => nth(page, 0).evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(fault);
    await expect
      .poll(() => nth(page, 0).evaluate((b) => getComputedStyle(b.querySelector(".glim-btn-glyph")!).color === getComputedStyle(b).color))
      .toBe(true);
  });

  test("[confirm-glyph] a glyph-only button rests narrow and grows to ask in words", async ({ page }) => {
    await open(page, "/components/confirm-button");
    const { width: rest, height } = (await nth(page, 1).boundingBox())!;
    expect(rest).toBe(height);
    await nth(page, 1).click();
    await expect(nth(page, 1).getByText("Really delete?")).toBeVisible();
    expect((await nth(page, 1).boundingBox())!.width).toBeGreaterThan(rest + 40);
  });

  test("[confirm-name] the button carries the name and data the app gives it, and keeps the name while it asks", async ({ page }) => {
    await open(page, "/components/confirm-button");
    await expect(nth(page, 1)).toHaveAccessibleName("Delete container nginx-proxy");
    await expect(nth(page, 1)).toHaveAttribute("data-row", "nginx-proxy");
    await nth(page, 1).click();
    await expect(nth(page, 1)).toHaveAccessibleName("Really delete? Delete container nginx-proxy");
  });

  test("[confirm-back] it rests again after four seconds", async ({ page }) => {
    await arm(page);
    await expect(nth(page, 0)).toHaveAccessibleName("Really remove the location?");
    await expect(nth(page, 0)).toHaveAccessibleName("Remove location", { timeout: 6000 });
    await expect(nth(page, 0)).not.toHaveClass(/glim-confirm-button--armed/);
  });

  test("[confirm-escape] Escape lets it rest", async ({ page }) => {
    await arm(page);
    await page.keyboard.press("Escape");
    await expect(nth(page, 0)).toHaveAccessibleName("Remove location");
  });

  test("[confirm-away] a press elsewhere lets it rest", async ({ page }) => {
    await arm(page);
    await page.locator("main h1").first().click();
    await expect(nth(page, 0)).toHaveAccessibleName("Remove location");
  });
});

test.describe("CopyField", () => {
  const value = (page: Page) => stage(page, "CopyFieldBasic").getByRole("textbox", { name: "Share address" });
  const button = (page: Page) => stage(page, "CopyFieldBasic").getByRole("button");

  test("[copy-name] a read-only field and a Copy button", async ({ page }) => {
    await open(page, "/components/copy-field");
    await expect(value(page)).toHaveAttribute("readonly", "");
    await expect(value(page)).toHaveValue("smb://bottich/media/filme");
    await expect(button(page)).toHaveAccessibleName("Copy");
  });

  test("[copy-press] Enter copies and says so", async ({ page, context, browserName }) => {
    if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "/components/copy-field");
    await button(page).focus();
    await page.keyboard.press("Enter");
    await expect(button(page)).toHaveAccessibleName("Copied");
    await expect(stage(page, "CopyFieldBasic").getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("smb://bottich/media/filme");
  });

  test("[copy-back] the button reads Copy again", async ({ page, context, browserName }) => {
    if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "/components/copy-field");
    await button(page).click();
    await expect(button(page)).toHaveAccessibleName("Copied");
    await expect(button(page)).toHaveAccessibleName("Copy", { timeout: 4000 });
  });

  test("[copy-refused] the value is selected instead", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) } });
      document.execCommand = () => false;
    });
    await open(page, "/components/copy-field");
    await button(page).click();
    await expect(value(page)).toBeFocused();
    const selected = await value(page).evaluate((e: HTMLInputElement) => e.value.slice(e.selectionStart!, e.selectionEnd!));
    expect(selected).toBe("smb://bottich/media/filme");
    await expect(button(page)).toHaveAccessibleName("Copy");
  });
});

test.describe("SavedSpace", () => {
  const demo = (page: Page) => stage(page, "SavedSpaceBasic");

  test("[saved-bars] the parts fill the upper bar, and what they take together is measured against it", async ({ page }) => {
    await open(page, "/components/saved-space");
    const bars = await demo(page).locator(".glim-saved-bars").evaluate((el) => {
      const [apart, together] = [...el.children].map((bar) => ({
        width: bar.getBoundingClientRect().width,
        filled: [...bar.children].map((part) => part.getBoundingClientRect().width),
        ground: getComputedStyle(bar).backgroundImage,
      }));
      return { apart: apart!, together: together! };
    });
    expect(bars.apart.filled).toHaveLength(3);
    // Two gaps of 2px part the three.
    expect(bars.apart.filled.reduce((a, b) => a + b, 4)).toBeCloseTo(bars.apart.width, 0);
    expect(bars.apart.filled[0]!).toBeGreaterThan(bars.apart.filled[1]!);
    expect(bars.together.filled[0]! / bars.together.width).toBeCloseTo(431 / 1144, 2);
    expect(bars.together.ground).toContain("gradient");
  });

  test("[saved-legend] each entry carries the colour of its part", async ({ page }) => {
    await open(page, "/components/saved-space");
    const colours = await demo(page).evaluate((el) => ({
      parts: [...el.querySelectorAll(".glim-saved-apart > span")].map((s) => getComputedStyle(s).backgroundColor),
      keys: [...el.querySelectorAll(".glim-saved-legend > li")].map((li) => getComputedStyle(li, "::before").backgroundColor),
    }));
    expect(colours.keys).toEqual(colours.parts);
    expect(new Set(colours.parts).size).toBe(3);
    await expect(demo(page).getByRole("listitem")).toHaveText([/Tower\s*612\sGB/, /Attic\s*384\sGB/, /Office\s*148\sGB/]);
  });

  test("[saved-words] a screen reader hears the sentence and skips the bars", async ({ page }) => {
    await open(page, "/components/saved-space");
    await expect(demo(page).locator("figcaption > p")).toHaveText(/^Takes 431\sGB\. Kept apart it would be 1\.1\sTB\. Saved: 713\sGB\.$/);
    await expect(demo(page).locator(".glim-saved-bars")).toHaveAttribute("aria-hidden", "true");
  });
});

test.describe("Meter", () => {
  const meters = (page: Page) => stage(page, "MeterLevels");

  test("[meter-role] a meter with its value and words", async ({ page }) => {
    await open(page, "/components/meter");
    const disk = meters(page).getByRole("meter", { name: "disk1" });
    await expect(disk).toHaveAttribute("aria-valuenow", "42");
    await expect(disk).toHaveAttribute("aria-valuetext", "2.3 TB free of 4 TB");
  });

  test("[meter-full] at the threshold the fill is the fault colour", async ({ page }) => {
    await open(page, "/components/meter");
    const fill = (name: string) => meters(page).getByRole("meter", { name }).locator(".glim-meter-fill");
    const fault = await token(meters(page), "--status-fail-solid");
    expect(await fill("cache").evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(fault);
    expect(await fill("backups").evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(fault);
    expect(await fill("disk1").evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe(fault);
  });

  test("[meter-busy] without a value a busy progressbar with still stripes", async ({ page }) => {
    await open(page, "/components/meter");
    const disk = meters(page).getByRole("progressbar", { name: "disk2" });
    await expect(disk).toHaveAttribute("aria-busy", "true");
    await expect(disk).not.toHaveAttribute("aria-valuenow");
    const fill = disk.locator(".glim-meter-fill");
    expect(await fill.evaluate((e) => getComputedStyle(e).backgroundImage)).toContain("repeating-linear-gradient");
    expect(await fill.evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  });

  test("[meter-still] nothing moves on a meter, even in a storm", async ({ page }) => {
    await open(page, "/components/meter", { motion: "storm" });
    for (const demo of ["MeterLevels", "MeterQuiet"]) {
      const moving = await stage(page, demo).evaluate((root) =>
        Array.from(root.querySelectorAll(".glim-meter-track, .glim-meter-fill")).filter(
          (e) => getComputedStyle(e).animationName !== "none" || getComputedStyle(e, "::after").animationName !== "none",
        ).length,
      );
      expect(moving).toBe(0);
    }
  });

  test("[meter-space] an 8px bar with what is in use under its start and what is free under its end, side by side, heard once", async ({ page }) => {
    await open(page, "/components/meter");
    const media = stage(page, "MeterSpace").getByRole("meter", { name: "media" });
    const space = media.locator("xpath=..");
    const legend = space.locator(".glim-meter-space-legend > span");
    const box = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
    const track = await box(media);
    expect(track.height).toBe(8);
    expect(track.width).toBeLessThanOrEqual(416);
    await expect(legend).toHaveText(["1.5 TB in use", "2.2 TB of 3.6 TB free"]);
    await expect(media).toHaveAttribute("aria-valuetext", "1.5 TB in use, 2.2 TB of 3.6 TB free");
    await expect(media).toHaveAttribute("aria-valuenow", "40");
    await expect(space.locator(".glim-meter-space-legend")).toHaveAttribute("aria-hidden", "true");
    expect(await space.locator(".glim-meter-space-legend").evaluate((e) => getComputedStyle(e).fontVariantNumeric)).toContain("tabular-nums");
    const [used, free] = [await box(legend.first()), await box(legend.last())];
    expect(used.top).toBeGreaterThanOrEqual(track.bottom);
    expect(Math.abs(used.left - track.left)).toBeLessThan(1);
    expect(Math.abs(free.right - track.right)).toBeLessThan(1);
    // On a narrow row each line wraps in its own column, so the free line never drops under the used one.
    expect(await space.locator(".glim-meter-space-legend").evaluate((e) => getComputedStyle(e).flexWrap)).toBe("nowrap");
  });

  test("[meter-space-levels] the accent below three quarters, the warning colour from there, the fault colour from nine tenths", async ({ page }) => {
    await open(page, "/components/meter");
    const fill = (name: string) =>
      stage(page, "MeterSpace")
        .getByRole("meter", { name })
        .locator(".glim-meter-fill")
        .evaluate((e) => {
          const probe = document.createElement("span");
          probe.style.cssText = "position: absolute; background-color: var(--accent); color: var(--status-warn-solid); border-color: var(--status-fail-solid)";
          e.append(probe);
          const want = getComputedStyle(probe);
          const colours = { accent: want.backgroundColor, warn: want.color, fail: want.borderTopColor };
          probe.remove();
          const got = getComputedStyle(e).backgroundColor;
          return Object.entries(colours).find(([, c]) => c === got)?.[0];
        });
    expect(await fill("media")).toBe("accent");
    expect(await fill("photos")).toBe("warn");
    expect(await fill("backups")).toBe("fail");
  });

  test("[meter-space-slosh] the end of a space meter sloshes and rests level at off", async ({ page }) => {
    await open(page, "/components/meter");
    await relook(page, { motion: "wild" });
    const end = () => stage(page, "MeterSpace").getByRole("meter", { name: "media" }).locator(".glim-meter-fill").evaluate((e) => getComputedStyle(e, "::after").animationName);
    expect(await end()).toBe("glim-slosh-surge");
    await relook(page, { motion: "off" });
    expect(await end()).toBe("none");
  });

  test("[meter-quiet] slim and grey, the accent under the pointer, red from the threshold", async ({ page }) => {
    await open(page, "/components/meter");
    const quiet = stage(page, "MeterQuiet");
    const fill = (name: string) => quiet.getByRole("meter", { name }).locator(".glim-meter-fill");
    const colour = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);
    const track = quiet.getByRole("meter", { name: "holiday.mkv" });
    expect(await track.evaluate((e) => e.getBoundingClientRect().height)).toBeLessThanOrEqual(6);
    expect(await colour(fill("holiday.mkv"))).toBe(await token(quiet, "--stone-text-muted"));
    expect(await colour(fill("photos"))).toBe(await token(quiet, "--status-fail-solid"));
    expect(await colour(fill("disk1"))).toBe(await token(quiet, "--stone-text-muted"));
    await quiet.getByRole("button", { name: /free/ }).hover();
    expect(await colour(fill("disk1"))).toBe(await token(quiet, "--accent"));
  });

  test("[meter-value] a medium meter says its level beside the track", async ({ page }) => {
    await open(page, "/components/meter");
    const media = stage(page, "MeterLevels").getByRole("meter", { name: "media" });
    const row = media.locator("xpath=..");
    await expect(row).toHaveClass(/glim-meter-row--medium/);
    await expect(row.locator(".glim-meter-value")).toHaveText(/31\s?%/);
    await expect(row.locator(".glim-meter-value")).toHaveAttribute("aria-hidden", "true");
    await expect(stage(page, "MeterLevels").getByRole("meter", { name: "disk1" }).locator("xpath=..")).not.toHaveClass(/glim-meter-row/);
  });

  test("[meter-tip] the words show in the bubble", async ({ page }) => {
    await open(page, "/components/meter");
    const disk = meters(page).getByRole("meter", { name: "cache" });
    await centre(disk);
    await disk.hover();
    await expect(page.getByRole("tooltip")).toHaveText("50 GB free of 1 TB");
  });
});

test.describe("ProgressBar", () => {
  const bar = (page: Page, name: string) => stage(page, "ProgressBarStates").getByRole("progressbar", { name });
  const sheen = (page: Page, name: string) =>
    bar(page, name).locator(".glim-progress-fill").evaluate((e) => getComputedStyle(e, "::after").animationName);

  test("[progress-role] a progressbar with its value", async ({ page }) => {
    await open(page, "/components/progress-bar");
    await expect(bar(page, "Copying")).toHaveAttribute("aria-valuenow", "62");
    await expect(bar(page, "Copying")).toHaveAttribute("aria-valuetext", "2.5 GB of 4 GB");
  });

  test("[progress-sheen] a sheen crosses the fill while the work runs", async ({ page }) => {
    await open(page, "/components/progress-bar");
    expect(await sheen(page, "Copying")).toBe("glim-progress-sheen");
  });

  test("[progress-still] paused, done and failed stand still", async ({ page }) => {
    await open(page, "/components/progress-bar");
    for (const name of ["Paused", "Done", "Failed"]) expect(await sheen(page, name)).toBe("none");
    const fill = (name: string) => bar(page, name).locator(".glim-progress-fill").evaluate((e) => getComputedStyle(e).backgroundColor);
    const states = stage(page, "ProgressBarStates");
    expect(await fill("Paused")).toBe(await token(states, "--status-neutral-solid"));
    expect(await fill("Failed")).toBe(await token(states, "--status-fail-solid"));
  });

  test("[progress-reduced] no sheen under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/components/progress-bar");
    expect(await sheen(page, "Copying")).toBe("none");
    expect(await bar(page, "Preparing").locator(".glim-progress-fill").evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
  });

  test("[progress-busy] without a value no aria-valuenow and a moving light", async ({ page }) => {
    await open(page, "/components/progress-bar");
    await expect(bar(page, "Preparing")).not.toHaveAttribute("aria-valuenow");
    expect(await bar(page, "Preparing").locator(".glim-progress-fill").evaluate((e) => getComputedStyle(e).animationName)).toBe("glim-indeterminate");
  });
});

test.describe("ColorPicker", () => {
  const swatch = (page: Page, name = "Label colour") => page.getByRole("button", { name, exact: true });
  const panel = (page: Page) => page.locator(".glim-picker-panel--float");
  const square = (page: Page) => panel(page).getByRole("slider", { name: "Saturation and brightness" });
  const hue = (page: Page) => panel(page).getByRole("slider", { name: "Hue" });
  const hex = (page: Page) => panel(page).getByRole("textbox", { name: "Hex" });
  const applied = (page: Page) => stage(page, "ColorPickerSwatch").locator("[data-applied]").first();

  async function openPicker(page: Page) {
    await open(page, "/components/color-picker");
    await centre(swatch(page));
    await swatch(page).click();
    await expect(panel(page)).toBeVisible();
  }

  test("[picker-role] two named sliders, the square's value the colour", async ({ page }) => {
    await openPicker(page);
    await expect(square(page)).toHaveAttribute("aria-valuetext", "#1b6b73");
    await expect(hue(page)).toHaveAttribute("aria-valuenow", /^\d+$/);
  });

  test("[picker-open] it floats beside its control, focus on the square", async ({ page }) => {
    await openPicker(page);
    await expect(square(page)).toBeFocused();
    const trigger = (await swatch(page).boundingBox())!;
    const box = (await panel(page).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);
  });

  test("[picker-arrows] the arrows move the colour, Shift further", async ({ page }) => {
    await openPicker(page);
    await page.keyboard.press("ArrowRight");
    await expect(hex(page)).not.toHaveValue("#1b6b73");
    await expect(hex(page)).toHaveValue(await square(page).getAttribute("aria-valuetext") as string);
    await hue(page).focus();
    const before = Number(await hue(page).getAttribute("aria-valuenow"));
    await page.keyboard.press("ArrowRight");
    await expect(hue(page)).toHaveAttribute("aria-valuenow", String(before + 3));
    await page.keyboard.press("Shift+ArrowRight");
    await expect(hue(page)).toHaveAttribute("aria-valuenow", String(before + 33));
  });

  test("[picker-drag] the handle follows past the edge", async ({ page }) => {
    await openPicker(page);
    const box = (await square(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width + 60, box.y + box.height + 60, { steps: 4 });
    await page.mouse.up();
    await expect(hex(page)).toHaveValue("#000000");
    // The handle stands on the square's far corner, though the pointer went past it.
    const corner = await square(page)
      .locator(".glim-picker-dot")
      .evaluate((dot) => [parseFloat(getComputedStyle(dot).left) - dot.parentElement!.clientWidth, parseFloat(getComputedStyle(dot).top) - dot.parentElement!.clientHeight]);
    corner.forEach((d) => expect(Math.abs(d)).toBeLessThan(0.5));
  });

  test("[picker-hex] a typed colour moves the square and the name", async ({ page }) => {
    await openPicker(page);
    await hex(page).fill("#e53935");
    await expect(square(page)).toHaveAttribute("aria-valuetext", "#e53935");
    await expect(panel(page).locator(".glim-picker-name")).toHaveText("Rot");
  });

  test("[picker-name] the nearest name in OKLab", async ({ page }) => {
    await openPicker(page);
    await expect(panel(page).locator(".glim-picker-name")).toHaveText("Petrol");
    await hex(page).fill("#2a90f5");
    await expect(panel(page).locator(".glim-picker-name")).toHaveText("Azurblau");
  });

  test("[picker-apply] Enter applies, closes and gives the focus back", async ({ page }) => {
    await openPicker(page);
    await hex(page).fill("#1e6fe0");
    await page.keyboard.press("Enter");
    await expect(panel(page)).toHaveCount(0);
    await expect(applied(page)).toHaveText("Blau #1e6fe0");
    await expect(swatch(page)).toBeFocused();
  });

  test("[picker-escape] Escape closes without applying", async ({ page }) => {
    await openPicker(page);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
    await expect(applied(page)).toHaveText("Petrol #1b6b73");
    await expect(swatch(page)).toBeFocused();
  });

  test("[picker-outside] a click beside it closes without applying", async ({ page }) => {
    await openPicker(page);
    await page.keyboard.press("ArrowUp");
    await page.locator("main h1").click();
    await expect(panel(page)).toHaveCount(0);
    await expect(applied(page)).toHaveText("Petrol #1b6b73");
  });

  test("[picker-window] over a window, Escape and Tab stay with the picker", async ({ page }) => {
    await open(page, "/components/color-picker");
    await stage(page, "ColorPickerSwatch").getByRole("button", { name: "Open in a window" }).click();
    const dialog = page.getByRole("dialog", { name: "Label" });
    await expect(dialog).toBeVisible();
    await swatch(page, "Label colour in the window").click();
    await expect(square(page)).toBeFocused();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => !!document.activeElement?.closest(".glim-picker-panel"))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });
});

test.describe("ColorPicker without a framework", () => {
  noFramework();
  const plain = (page: Page) => stage(page, "ColorPickerVanilla");
  const swatch = (page: Page) => page.getByRole("button", { name: "Label colour, no framework", exact: true });
  const panel = (page: Page) => page.locator(".glim-picker-panel--float");
  const hex = (page: Page) => panel(page).getByRole("textbox", { name: "Hex" });
  const said = (page: Page) => plain(page).locator("[data-event]");
  const applied = (page: Page) => plain(page).locator("[data-applied]");

  async function openPlain(page: Page) {
    await open(page, "/components/color-picker");
    await centre(swatch(page));
    await swatch(page).click();
    await expect(panel(page)).toBeVisible();
  }

  // Every element of the open panel by tag, classes, role and name, the
  // drawings inside the glyphs left out.
  const shape = (page: Page) =>
    panel(page).evaluate((root) =>
      [root, ...root.querySelectorAll("*:not(svg *)")].map((e) =>
        [e.tagName, [...e.classList].sort().join("."), e.getAttribute("role") ?? "", e.getAttribute("aria-label") ?? ""].join(" "),
      ),
    );

  test("[picker-vanilla-markup] the same picker as the components draw", async ({ page }) => {
    await open(page, "/components/color-picker");
    const framework = page.getByRole("button", { name: "Label colour", exact: true });
    await centre(framework);
    await framework.click();
    await expect(panel(page)).toBeVisible();
    const drawn = await shape(page);
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
    await centre(swatch(page));
    await swatch(page).click();
    await expect(panel(page)).toBeVisible();
    expect(await shape(page)).toEqual(drawn);
    await expect(panel(page).getByRole("slider", { name: "Saturation and brightness" })).toBeFocused();
  });

  test("[picker-vanilla-preview] the preview, the name and onInput follow every step", async ({ page }) => {
    await openPlain(page);
    await expect(panel(page).locator(".glim-picker-name")).toHaveText("Petrol");
    await page.keyboard.press("ArrowRight");
    const moved = await hex(page).inputValue();
    expect(moved).not.toBe("#1b6b73");
    await expect(said(page)).toHaveText(`Preview ${moved}`);
    await hex(page).fill("#e53935");
    await expect(panel(page).locator(".glim-picker-name")).toHaveText("Rot");
    expect(await panel(page).evaluate((e) => e.style.getPropertyValue("--glim-picker-colour"))).toBe("#e53935");
    await expect(said(page)).toHaveText("Preview #e53935");
    const presets = panel(page).getByRole("group", { name: "Ready colours" }).getByRole("button");
    await expect(presets).toHaveCount(8);
    const ready = (await presets.nth(2).getAttribute("aria-label"))!;
    await presets.nth(2).click();
    await expect(hex(page)).toHaveValue(ready);
    await expect(presets.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect(applied(page)).toHaveText("Petrol #1b6b73");
  });

  test("[picker-vanilla-apply] Apply and Enter hand the colour over and close", async ({ page }) => {
    await openPlain(page);
    await hex(page).fill("#1e6fe0");
    await page.keyboard.press("Enter");
    await expect(panel(page)).toHaveCount(0);
    await expect(applied(page)).toHaveText("Blau #1e6fe0");
    await expect(swatch(page)).toBeFocused();
    await swatch(page).click();
    await hex(page).fill("#e53935");
    await panel(page).getByRole("button", { name: "Apply" }).click();
    await expect(panel(page)).toHaveCount(0);
    await expect(applied(page)).toHaveText("Rot #e53935");
    await expect(swatch(page)).toBeFocused();
  });

  test("[picker-vanilla-cancel] Escape and a click beside it apply nothing", async ({ page }) => {
    await openPlain(page);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(panel(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("Cancelled");
    await expect(applied(page)).toHaveText("Petrol #1b6b73");
    await expect(swatch(page)).toBeFocused();
    await swatch(page).click();
    await page.keyboard.press("ArrowUp");
    await page.locator("main h1").click();
    await expect(panel(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("Cancelled");
    await expect(applied(page)).toHaveText("Petrol #1b6b73");
  });
});

test.describe("SignInCard", () => {
  const card = (page: Page, demo = "SignInCardBasic") => stage(page, demo).locator(".glim-signin-card");
  const field = (page: Page, name: string, demo?: string) => card(page, demo).getByLabel(name, { exact: true });
  const button = (page: Page, name: string, demo?: string) => card(page, demo).getByRole("button", { name, exact: true });
  const said = (page: Page) => stage(page, "SignInCardBasic").locator('[data-hook="said"]');
  const box = async (el: Locator) => (await el.boundingBox())!;
  // A token's colour as the browser computes it, to compare with a computed background.
  const token = (page: Page, name: string) =>
    page.evaluate((n) => {
      const probe = document.body.appendChild(document.createElement("div"));
      probe.style.backgroundColor = `var(${n})`;
      const colour = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return colour;
    }, name);
  const ground = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);

  async function openReset(page: Page, demo?: string) {
    await button(page, "Forgot password?", demo).click();
    await expect(field(page, demo ? "Code from the log or a recovery code" : "Code from the container log", demo)).toBeVisible();
  }

  test("[signin-head] the logo large above the centred name, no pill", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const logo = await box(card(page).locator(".glim-signin-logo"));
    const name = card(page).getByRole("heading", { level: 1, name: "GlimStone" });
    const head = await box(name);
    const frame = await box(card(page));
    expect(logo.height).toBeGreaterThanOrEqual(56);
    expect(logo.y + logo.height).toBeLessThanOrEqual(head.y);
    expect(Math.abs(logo.x + logo.width / 2 - (frame.x + frame.width / 2))).toBeLessThan(1);
    expect(await name.evaluate((e) => getComputedStyle(e).textAlign)).toBe("center");
    expect(Math.abs(head.x + head.width / 2 - (frame.x + frame.width / 2))).toBeLessThan(1);
    await expect(stage(page, "SignInCardBasic").locator(".glim-badge, .glim-eyebrow")).toHaveCount(0);
  });

  // A logo the way apps ship one: a viewBox, and no width or height unless given.
  async function setLogo(page: Page, as: "img" | "svg", [w, h]: number[], size?: number) {
    await card(page)
      .locator(".glim-signin-logo")
      .evaluate(
        async (span, { as, markup, size }) => {
          if (as === "img") {
            const img = document.createElement("img");
            img.src = `data:image/svg+xml,${encodeURIComponent(markup)}`;
            span.replaceChildren(img);
            await img.decode();
          } else {
            span.innerHTML = markup;
            if (size) for (const side of ["width", "height"]) span.firstElementChild!.setAttribute(side, String(size));
          }
        },
        { as, markup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#888"/></svg>`, size },
      );
    return box(card(page).locator(`.glim-signin-logo > ${as}`));
  }

  test("[signin-logo] every logo 7.5rem tall at its own proportions", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const frame = await box(card(page));
    const own = await box(card(page).locator(".glim-signin-logo > img"));
    expect(own.height).toBeCloseTo(120, 0);
    expect(own.width).toBeCloseTo(120, 0);
    const shapes = [
      [587, 901.8],
      [1000, 1000],
      [331.5, 172.9],
    ];
    for (const as of ["img", "svg"] as const) {
      for (const [w, h] of shapes) {
        const logo = await setLogo(page, as, [w, h]);
        expect(logo.height, `${as} ${w}x${h}`).toBeCloseTo(120, 0);
        expect(logo.width, `${as} ${w}x${h}`).toBeCloseTo((120 * w) / h, 0);
        expect(Math.abs(logo.x + logo.width / 2 - (frame.x + frame.width / 2))).toBeLessThan(1);
      }
    }
    const sized = await setLogo(page, "svg", [411.74, 411.73], 64);
    expect(sized.height).toBeCloseTo(120, 0);
    expect(sized.width).toBeCloseTo(120, 0);
  });

  test("[signin-logo] a wide logo stays inside the card on a phone", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await page.setViewportSize({ width: 375, height: 812 });
    await expect.poll(async () => (await box(card(page))).width).toBeLessThan(384);
    const frame = await box(card(page));
    for (const as of ["img", "svg"] as const) {
      const logo = await setLogo(page, as, [1000, 100]);
      expect(logo.x).toBeGreaterThanOrEqual(frame.x + 32 - 0.5);
      expect(logo.x + logo.width).toBeLessThanOrEqual(frame.x + frame.width - 32 + 0.5);
    }
  });

  test("[signin-labels] each label above its field, in normal case", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const label = card(page).locator("label", { hasText: /^Password$/ });
    expect(await label.evaluate((e) => getComputedStyle(e).textTransform)).toBe("none");
    expect((await box(label)).y + (await box(label)).height).toBeLessThanOrEqual((await box(field(page, "Password"))).y);
    await openReset(page);
    for (const name of ["Code from the container log", "New password", "Confirm password"]) {
      const own = card(page).locator("label", { hasText: name });
      expect(await own.evaluate((e) => getComputedStyle(e).textTransform)).toBe("none");
      expect((await box(own)).y).toBeLessThan((await box(field(page, name))).y);
    }
  });

  test("[signin-focus] the first empty field has the focus, as a field shows it", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const password = field(page, "Password");
    await expect(password).toBeFocused();
    expect(await password.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("none");
    // The fill changes through a short transition.
    const focus = await token(page, "--field-focus");
    await expect.poll(() => ground(password)).toBe(focus);
    await expect(field(page, "Name", "SignInCardSlots")).not.toBeFocused();
  });

  test("[signin-disabled] Sign in waits for the password", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const signIn = button(page, "Sign in");
    await expect(signIn).toBeDisabled();
    await field(page, "Password").pressSequentially("l");
    await expect(signIn).toBeEnabled();
    await field(page, "Password").fill("");
    await expect(signIn).toBeDisabled();
  });

  test("[signin-wide] every button as wide as the fields", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const width = (await box(card(page).locator(".glim-secret"))).width;
    for (const name of ["Sign in", "Sign in with Pocket ID"]) {
      expect((await box(button(page, name))).width).toBeCloseTo(width, 0);
    }
    await openReset(page);
    for (const name of ["Set password", "Back"]) {
      expect((await box(button(page, name))).width).toBeCloseTo(width, 0);
    }
  });

  test("[signin-error] a refusal stands above Sign in", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await field(page, "Password").fill("wrong");
    await page.keyboard.press("Enter");
    const alert = card(page).getByRole("alert");
    await expect(alert).toHaveText("That password is not right");
    expect((await box(alert)).y).toBeLessThan((await box(button(page, "Sign in"))).y);
    await expect(field(page, "Password")).toHaveValue("wrong");
  });

  test("[signin-steady] the card's top edge stays put through refusals and steps", async ({ page }) => {
    for (const viewport of [{ width: 1280, height: 860 }, { width: 375, height: 812 }]) {
      await page.setViewportSize(viewport);
      // A fresh page, since the hash alone does not reload it.
      await page.goto("about:blank");
      await open(page, "/components/sign-in-card");
      // The demo stands in the page's flow, and the real page fills the window.
      await stage(page, "SignInCardBasic").evaluate((demo) => {
        const wrap = demo.querySelector(".signin-demo")!;
        wrap.classList.remove("signin-demo");
        Object.assign(wrap.querySelector<HTMLElement>(".glim-signin")!.style, { position: "fixed", inset: "0", zIndex: "100", overflow: "auto" });
      });
      // Every top edge the card has in any frame from here on.
      await card(page).evaluate((c) => {
        const tops = new Set<number>();
        Object.assign(window, { signinTops: tops });
        const tick = () => {
          tops.add(Math.round(c.getBoundingClientRect().top * 10) / 10);
          requestAnimationFrame(tick);
        };
        tick();
      });
      const alert = card(page).getByRole("alert");
      await field(page, "Password").fill("wrong");
      await page.keyboard.press("Enter");
      await expect(alert).toHaveText("That password is not right");
      await field(page, "Password").fill("too-many");
      await page.keyboard.press("Enter");
      await expect(alert).toContainText("Too many tries");
      expect((await box(alert)).height).toBeGreaterThan(24);

      await field(page, "Password").fill("two-step");
      await page.keyboard.press("Enter");
      await expect(field(page, "Code")).toBeFocused();
      await expect(alert).toHaveCount(0);
      await field(page, "Code").fill("000000");
      await page.keyboard.press("Enter");
      await expect(alert).toHaveText("That code is not valid");
      await button(page, "Back").click();

      await openReset(page);
      await field(page, "Code from the container log").fill("ABCD-EFGH-JKLM");
      await field(page, "New password").fill("correct horse battery");
      await field(page, "Confirm password").fill("correct horse batterx");
      await button(page, "Set password").click();
      await expect(alert).toHaveText("The passwords do not match");
      await button(page, "Back").click();
      await expect(field(page, "Password")).toBeVisible();
      expect(await page.evaluate(() => [...(window as typeof window & { signinTops: Set<number> }).signinTops])).toHaveLength(1);
    }
  });

  test("[signin-code] the code field after the password", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await field(page, "Password").fill("two-step");
    await button(page, "Sign in").click();
    const code = field(page, "Code");
    await expect(code).toBeFocused();
    await expect(card(page).getByRole("alert")).toHaveCount(0);
    await expect(field(page, "Password")).toHaveValue("two-step");
    await expect(button(page, "Sign in")).toBeDisabled();
    await expect(button(page, "Forgot password?")).toHaveCount(0);
    await expect(button(page, "Sign in with Pocket ID")).toHaveCount(0);
    await code.fill("000000");
    await page.keyboard.press("Enter");
    await expect(card(page).getByRole("alert")).toHaveText("That code is not valid");
    await expect(code).toHaveValue("");
    await code.fill("123456");
    await page.keyboard.press("Enter");
    await expect(said(page)).toHaveText("Signed in with a code");
  });

  test("[signin-code] Back leaves the code step", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await field(page, "Password").fill("two-step");
    await button(page, "Sign in").click();
    await button(page, "Back").click();
    await expect(field(page, "Code")).toHaveCount(0);
    await expect(button(page, "Forgot password?")).toBeVisible();
  });

  test("[signin-passkey] the browser offers passkeys in the password field, and no button does", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await expect(field(page, "Password")).toHaveAttribute("autocomplete", "current-password webauthn");
    await expect(field(page, "Password", "SignInCardSlots")).toHaveAttribute("autocomplete", "current-password");
    await expect(button(page, "Sign in with a passkey")).toHaveCount(0);
  });

  test("[signin-service] the service's button under Sign in, with its mark", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const service = button(page, "Sign in with Pocket ID");
    expect((await box(service)).y).toBeGreaterThan((await box(button(page, "Sign in"))).y);
    expect((await box(service.locator(".glim-brand-svg svg"))).height).toBeCloseTo(14, 0);
    await expect(card(page).locator(".glim-btn")).toHaveCount(2);
    await service.click();
    await expect(said(page)).toHaveText("Off to Pocket ID");
  });

  test("[signin-forgot] a plain link, the card's last line, never underlined", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const forgot = button(page, "Forgot password?");
    const last = await card(page).locator("form > *").last().evaluate((e) => e.getAttribute("data-signin"));
    expect(last).toBe("forgot");
    expect((await box(forgot)).y).toBeGreaterThan((await box(button(page, "Sign in with Pocket ID"))).y);
    const look = () => forgot.evaluate((e) => ({ line: getComputedStyle(e).textDecorationLine, ground: getComputedStyle(e).backgroundColor, colour: getComputedStyle(e).color }));
    const rest = await look();
    expect(rest.line).toBe("none");
    expect(rest.ground).toBe("rgba(0, 0, 0, 0)");
    await forgot.hover();
    await expect.poll(async () => (await look()).colour).not.toBe(rest.colour);
    expect((await look()).line).toBe("none");
    await page.mouse.move(0, 0);
    await forgot.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(forgot).toBeFocused();
    expect((await look()).line).toBe("none");
    expect(await forgot.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("solid");
  });

  test("[signin-reset] the reset form in the same card, and back", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await openReset(page);
    await expect(field(page, "Code from the container log")).toBeFocused();
    await expect(field(page, "Password")).toHaveCount(0);
    await expect(card(page).getByRole("heading", { level: 1, name: "GlimStone" })).toBeVisible();
    await button(page, "Back").click();
    await expect(field(page, "Password")).toBeVisible();
    await expect(field(page, "Code from the container log")).toHaveCount(0);
  });

  test("[signin-reset-name] the reset form asks for the name in an app with several accounts", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const demo = "SignInCardSlots";
    await field(page, "Name", demo).fill("from the sign-in form");
    await openReset(page, demo);
    await expect(field(page, "Name", demo)).toHaveValue("");
    await field(page, "Code from the log or a recovery code", demo).fill("ABCD-EFGH-JKLM");
    await field(page, "New password", demo).fill("correct horse battery");
    await field(page, "Confirm password", demo).fill("correct horse battery");
    await expect(button(page, "Set password", demo)).toBeDisabled();
    await field(page, "Name", demo).fill("sam");
    await expect(button(page, "Set password", demo)).toBeEnabled();
  });

  test("[signin-reset-placeholder] the code field shows the shape of the log's code until the app says otherwise", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await openReset(page);
    await expect(field(page, "Code from the container log")).toHaveJSProperty("placeholder", "XXXX-XXXX-XXXX");
    await openReset(page, "SignInCardSlots");
    await expect(field(page, "Code from the log or a recovery code", "SignInCardSlots")).toHaveJSProperty("placeholder", "");
  });

  test("[signin-reset-check] a mismatched password is caught before sending, a short one only gets a quiet hint", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await openReset(page);
    await field(page, "Code from the container log").fill("ABCD-EFGH-JKLM");
    await field(page, "New password").fill("short");
    const hint = card(page).locator(".glim-field-note");
    await expect(hint).toHaveText("Under 12 characters. That works, though a longer password is harder to guess.");
    await expect(card(page).getByRole("alert")).toHaveCount(0);
    await expect(button(page, "Set password")).toBeEnabled();
    await field(page, "New password").fill("correct horse battery");
    await expect(hint).toHaveCount(0);
    await field(page, "Confirm password").fill("correct horse batterx");
    await button(page, "Set password").click();
    await expect(card(page).getByRole("alert")).toHaveText("The passwords do not match");
    await expect(said(page)).toHaveText("Nothing yet");
    await field(page, "Confirm password").fill("correct horse battery");
    await button(page, "Set password").click();
    await expect(said(page)).toHaveText("Password set");
  });

  test("[signin-slots] the app's fields above the password, its actions under Sign in", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const demo = "SignInCardSlots";
    const y = async (el: Locator) => (await box(el)).y;
    expect(await y(field(page, "Name", demo))).toBeLessThan(await y(field(page, "Password", demo)));
    expect(await y(card(page, demo).getByRole("switch", { name: "Stay signed in" }))).toBeLessThan(await y(field(page, "Password", demo)));
    const extra = button(page, "Sign in with Authentik", demo);
    expect(await y(extra)).toBeGreaterThan(await y(button(page, "Sign in", demo)));
    expect(await y(extra)).toBeLessThan(await y(button(page, "Forgot password?", demo)));
    expect((await box(extra)).width).toBeCloseTo((await box(button(page, "Sign in", demo))).width, 0);
  });

  test("[signin-step] the app's own step under the same head", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    const demo = "SignInCardSlots";
    await openReset(page, demo);
    await field(page, "Code from the log or a recovery code", demo).fill("ABCD-EFGH-JKLM");
    await field(page, "Name", demo).fill("sam");
    await field(page, "New password", demo).fill("correct horse battery");
    await field(page, "Confirm password", demo).fill("correct horse battery");
    await button(page, "Set password", demo).click();
    await expect(card(page, demo).getByRole("status")).toHaveText(/Your new password is set/);
    await expect(card(page, demo).getByRole("heading", { level: 1, name: "GlimStone" })).toBeVisible();
    await expect(button(page, "Set password", demo)).toHaveCount(0);
  });

  test("[signin-theme] the page and the card follow the system theme", async ({ page }) => {
    const seen: string[] = [];
    for (const colorScheme of ["dark", "light"] as const) {
      await page.emulateMedia({ colorScheme });
      await open(page, "/components/sign-in-card");
      const surface = await ground(card(page));
      expect(await ground(stage(page, "SignInCardBasic").locator(".glim-signin"))).toBe(await token(page, "--stone-ground"));
      expect(surface).toBe(await token(page, "--stone-surface"));
      seen.push(surface);
    }
    expect(seen[0]).not.toBe(seen[1]);
  });

  test("[signin-theme] OLED puts the page on black and the card a visible step off it", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, "/components/sign-in-card", { oled: true });
    expect(await ground(stage(page, "SignInCardBasic").locator(".glim-signin"))).toBe("rgb(0, 0, 0)");
    expect(await ground(card(page))).toMatch(/^oklch\(0\.22 /);
  });

  test("[signin-width] 24rem wide, a phone's width less 16px either side", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    expect((await box(card(page))).width).toBeCloseTo(384, 0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(async () => (await box(card(page))).width).toBeLessThan(384);
    const frame = await box(stage(page, "SignInCardBasic").locator(".glim-signin"));
    const narrow = await box(card(page));
    expect(narrow.width).toBeCloseTo(frame.width - 32, 0);
    expect(narrow.x - frame.x).toBeCloseTo(16, 0);
  });
});

test("[signin-new-password] a first password is typed twice and sent once both agree", async ({ page }) => {
  await open(page, "/components/sign-in-card");
  const demo = stage(page, "SignInCardInvite");
  const first = demo.getByLabel("Password", { exact: true });
  const second = demo.getByLabel("Confirm password", { exact: true });
  await expect(first).toHaveAttribute("autocomplete", "new-password");
  await expect(second).toHaveAttribute("autocomplete", "new-password");
  await first.fill("short");
  await expect(demo.locator(".glim-signin-card")).toContainText("12");
  await first.fill("a long new password");
  await second.fill("a long new pasword");
  await demo.getByRole("button", { name: "Set password" }).click();
  await expect(demo.getByRole("alert")).toHaveText("The passwords do not match");
  await expect(second).toBeFocused();
  await expect(demo.locator('[data-hook="said"]')).toHaveText("Nothing yet");
  await second.fill("a long new password");
  await demo.getByRole("button", { name: "Set password" }).click();
  await expect(demo.locator('[data-hook="said"]')).toHaveText("Welcome, your password has 19 characters");
});

test.describe("SignInCard refusals and engines", () => {
  const card = (page: Page) => stage(page, "SignInCardBasic").locator(".glim-signin-card");
  const field = (page: Page, name: string) => card(page).getByLabel(name, { exact: true });
  const button = (page: Page, name: string) => card(page).getByRole("button", { name, exact: true });
  // A shake lasts a few hundred milliseconds, which a poll under load can miss
  // between two looks, so an observer set up before the key press keeps the
  // name of every element that took the class.
  const watchShakes = (page: Page) =>
    page.evaluate(() => {
      const seen: string[] = [];
      (window as unknown as { shook: string[] }).shook = seen;
      new MutationObserver(() => {
        for (const el of document.querySelectorAll(".glim-shake")) seen.push((el.getAttribute("aria-label") ?? el.textContent ?? "").trim());
      }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    });
  const shook = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { shook: string[] }).shook));
  const selected = (el: Locator) => el.evaluate((e: HTMLInputElement) => e.selectionStart === 0 && e.selectionEnd === e.value.length && e.value.length > 0);
  // Every transform the button wears while a refused password comes back.
  const movesOnRefusal = (page: Page) =>
    card(page).evaluate((c) => {
      // Found again on every frame, since the busy bubble wraps the button in a new node.
      const button = () => c.querySelector<HTMLButtonElement>('[data-signin="submit"]')!;
      const seen = new Set<string>();
      const start = performance.now();
      return new Promise<string[]>((done) => {
        const tick = () => {
          seen.add(getComputedStyle(button()).transform);
          if (performance.now() - start < 900) requestAnimationFrame(tick);
          else done([...seen].filter((t) => t !== "none"));
        };
        button().click();
        tick();
      });
    });
  const tokenStyle = (page: Page, prop: string, value: string) =>
    page.evaluate(
      ([p, v]) => {
        const probe = document.body.appendChild(document.createElement("div"));
        probe.style.setProperty(p, v);
        const out = getComputedStyle(probe).getPropertyValue(p);
        probe.remove();
        return out;
      },
      [prop, value],
    );

  test("[signin-shake] a refused password shakes Sign in and selects the password", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await field(page, "Password").fill("wrong");
    await watchShakes(page);
    await page.keyboard.press("Enter");
    await shook(page).toContain("Sign in");
    await expect(card(page).getByRole("alert")).toHaveText("That password is not right");
    await expect(field(page, "Password")).toBeFocused();
    expect(await selected(field(page, "Password"))).toBe(true);
  });

  test("[signin-shake] a refused code shakes Sign in and takes the code field", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await field(page, "Password").fill("two-step");
    await page.keyboard.press("Enter");
    await expect(field(page, "Code")).toBeFocused();
    expect(await button(page, "Sign in").evaluate((e) => e.classList.contains("glim-shake"))).toBe(false);
    await field(page, "Code").fill("000000");
    await watchShakes(page);
    await page.keyboard.press("Enter");
    await shook(page).toContain("Sign in");
    await expect(field(page, "Code")).toBeFocused();
  });

  test("[signin-shake] a refused new password shakes Set password", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await button(page, "Forgot password?").click();
    await field(page, "Code from the container log").fill("ABCD-EFGH-JKLM");
    await field(page, "New password").fill("correct horse battery");
    await field(page, "Confirm password").fill("correct horse batterx");
    await watchShakes(page);
    await page.keyboard.press("Enter");
    await shook(page).toContain("Set password");
    await expect(field(page, "Confirm password")).toBeFocused();
    expect(await selected(field(page, "Confirm password"))).toBe(true);
  });

  test("[signin-still] the shake moves at the default motion", async ({ page }) => {
    await open(page, "/components/sign-in-card");
    await field(page, "Password").fill("wrong");
    expect((await movesOnRefusal(page)).length).toBeGreaterThan(0);
  });

  test("[signin-still] nothing moves with motion off", async ({ page }) => {
    await open(page, "/components/sign-in-card", { motion: "off" });
    await field(page, "Password").fill("wrong");
    expect(await movesOnRefusal(page)).toEqual([]);
    await expect(card(page).getByRole("alert")).toHaveText("That password is not right");
  });

  test("[signin-still] nothing moves under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/components/sign-in-card");
    await field(page, "Password").fill("wrong");
    expect(await movesOnRefusal(page)).toEqual([]);
    await expect(card(page).getByRole("alert")).toHaveText("That password is not right");
  });

  test("[signin-engines] Sign in wears the accent", async ({ page }) => {
    await open(page, "/components/sign-in-card", { accent: "#4DABF7" });
    await field(page, "Password").fill("x");
    // A button that turns enabled crosses from the disabled wash to its fill on the control transition.
    await expect.poll(() => button(page, "Sign in").evaluate((e) => getComputedStyle(e).backgroundColor)).toBe("rgb(77, 171, 247)");
  });

  test("[signin-engines] the card, fields and buttons take the shape", async ({ page }) => {
    const radii: Record<string, string[]> = {};
    await open(page, "/components/sign-in-card");
    for (const shape of ["round", "square"]) {
      await relook(page, { shape });
      const radius = (el: Locator) => el.evaluate((e) => getComputedStyle(e).borderTopLeftRadius);
      const seen = [await radius(card(page)), await radius(field(page, "Password")), await radius(button(page, "Sign in"))];
      expect(seen).toEqual([
        await tokenStyle(page, "border-top-left-radius", "var(--radius-card)"),
        await tokenStyle(page, "border-top-left-radius", "var(--radius-control)"),
        await tokenStyle(page, "border-top-left-radius", "var(--radius-pill)"),
      ]);
      radii[shape] = seen;
    }
    expect(radii.square).not.toEqual(radii.round);
  });
});

test.describe("A second press on the opener", () => {
  async function twice(opener: Locator, popup: Locator) {
    await opener.click();
    await expect(popup).toBeVisible();
    await expect(opener).toHaveAttribute("aria-expanded", "true");
    await opener.click();
    await expect(popup).toHaveCount(0);
    await expect(opener).toHaveAttribute("aria-expanded", "false");
    await expect(opener).toBeFocused();
  }

  test("[list-row-more-toggle] a second press on More closes the row's menu", async ({ page }) => {
    await open(page, "/components/list-row");
    const more = stage(page, "ListRowBasic").getByRole("group", { name: "nightly-backup", exact: true }).locator(".glim-list-row-end").getByRole("button", { name: "More" });
    await twice(more, page.getByRole("menu", { name: "More" }));
  });

  test("[group-more-toggle] a second press on a heading's More closes its menu", async ({ page }) => {
    await open(page, "/components/list-group");
    const more = stage(page, "ListGroupBasic").locator(".glim-list-group-head").filter({ hasText: "Backups" }).getByRole("button", { name: "More" });
    await twice(more, page.getByRole("menu"));
  });

  test("[menu-opener-toggle] a second press on the control that opened the menu closes it", async ({ page }) => {
    await open(page, "/components/context-menu");
    await twice(stage(page, "ContextMenuRows").getByRole("button", { name: "More" }), page.getByRole("menu", { name: "File" }));
  });

  test("[select-toggle] a second press where the trigger stands closes the list", async ({ page }) => {
    await open(page, "/components/select");
    const trigger = stage(page, "SelectZag").locator(".glim-select-trigger");
    const before = await trigger.innerText();
    await trigger.click();
    const list = page.getByRole("listbox", { name: "Time zone", exact: true });
    await expect(list).toBeVisible();
    // The list opens on the chosen option, which covers the trigger, so the
    // second press lands on that option and keeps the value.
    const box = (await trigger.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(list).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveText(before);
    await expect(trigger).toBeFocused();
  });

  test("[combo-toggle] a second press on the arrow closes the list", async ({ page }) => {
    await open(page, "/components/combobox");
    const arrow = stage(page, "ComboboxZag").locator(".glim-combobox-toggle");
    const field = stage(page, "ComboboxZag").getByRole("combobox");
    await arrow.click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await arrow.click();
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await expect(field).toBeFocused();
  });
});

test.describe("glim-hue-icon", () => {
  noFramework();

  test("[hue-icon-rest] a glyph in the hue rests grey and lights only when reached", async ({ page }) => {
    await open(page, "/engines/colour");
    for (const rainbow of ["on", "reactive", "off"]) {
      await relook(page, { rainbow });
      const colours = await page.evaluate(() => {
        const paint = (value: string) => {
          const probe = document.createElement("div");
          probe.style.color = value;
          document.body.append(probe);
          const c = getComputedStyle(probe).color;
          probe.remove();
          return c;
        };
        const item = document.createElement("button");
        item.className = "glim-hue glim-hue-icon";
        item.style.cssText = "--item-hue: #c81e1e; --item-hue-glyph: #c81e1e; position: fixed; top: 40px; left: 40px; width: 60px; height: 60px";
        item.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M2 2h20v20H2z" fill="currentColor"/></svg>';
        item.id = "hue-probe";
        document.body.append(item);
        // A glyph lit in the hue takes the hue's lit step, which an item that owns the hue works out the same way.
        const hued = document.createElement("div");
        hued.className = "glim-hue-own";
        hued.style.cssText = "--item-hue: #c81e1e; --item-hue-glyph: #c81e1e";
        document.body.append(hued);
        const lit = document.documentElement.dataset.rainbow ? getComputedStyle(hued).getPropertyValue("--accent-glyph-lit") : "var(--accent-glyph-lit)";
        hued.remove();
        return { muted: paint("var(--stone-text-muted)"), lit: paint(lit) };
      });
      const glyph = page.locator("#hue-probe svg");
      await page.mouse.move(0, 0);
      await expect(glyph, `${rainbow} at rest`).toHaveCSS("color", colours.muted);
      await page.locator("#hue-probe").hover();
      await expect(glyph, `${rainbow} under the pointer`).toHaveCSS("color", colours.lit);
      await page.mouse.move(0, 0);
      await page.locator("#hue-probe").focus();
      await expect(glyph, `${rainbow} with the focus`).toHaveCSS("color", colours.lit);
      await page.evaluate(() => document.getElementById("hue-probe")!.remove());
    }
  });
});

test.describe("glim-page-enter", () => {
  noFramework();

  test("[page-enter-settled] a page that has come in holds no transform", async ({ page }) => {
    await open(page, "/engines/motion");
    const levels: [string, boolean][] = [["off", false], ["subtle", false], ["wild", false], ["storm", false], ["subtle", true], ["storm", true]];
    for (const [motion, reduce] of levels) {
      await page.emulateMedia({ reducedMotion: reduce ? "reduce" : "no-preference" });
      await relook(page, { motion });
      const settled = await page.evaluate(async () => {
        const entered = document.createElement("div");
        entered.className = "glim-page-enter";
        document.querySelector("main")!.append(entered);
        await Promise.all(entered.getAnimations().map((a) => a.finished));
        const backdrop = document.createElement("div");
        backdrop.style.cssText = "position: fixed; inset: 0";
        entered.append(backdrop);
        const r = backdrop.getBoundingClientRect();
        const transform = getComputedStyle(entered).transform;
        entered.remove();
        const view = document.documentElement;
        return {
          transform,
          pinnedToWindow: r.top === 0 && r.left === 0 && r.width === view.clientWidth && r.height === view.clientHeight,
        };
      });
      expect(settled, `${motion}${reduce ? ", reduced" : ""}`).toEqual({ transform: "none", pinnedToWindow: true });
    }
  });
});

test.describe("useDragArmed", () => {
  const tiles = (page: Page) => stage(page, "DragArmedTiles").getByRole("list");
  const rows = (page: Page) => stage(page, "DragArmedRows").getByRole("list");
  const item = (list: Locator, name: string) => list.getByRole("listitem").filter({ hasText: name });

  async function hold(list: Locator, name: string) {
    const held = item(list, name);
    await centre(held);
    const box = (await held.boundingBox())!;
    await list.page().mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await list.page().mouse.down();
  }

  // The largest turn of each tile over a few frames, longer than a beat at every level.
  const turns = (list: Locator) =>
    list.evaluate(async (l) => {
      const most: Record<string, number> = {};
      for (let frame = 0; frame < 16; frame++) {
        for (const tile of l.children) {
          const name = tile.textContent!.trim();
          most[name] = Math.max(most[name] ?? 0, Math.abs(parseFloat(getComputedStyle(tile).rotate) || 0));
        }
        await new Promise((done) => requestAnimationFrame(done));
      }
      return most;
    });

  // How far the top edge of each item's box travels over a whole cycle of its
  // animation, read by seeking it while paused. Frames watched for a while can
  // miss a swing: an alternating beat goes three quarters of its cycle without
  // reaching one extreme, and the first frames after the start stand still.
  const travel = (list: Locator) =>
    list.evaluate((l) =>
      Object.fromEntries(
        [...l.children].map((row) => {
          const tops = [row.getBoundingClientRect().top];
          for (const a of row.getAnimations()) {
            const { duration, direction } = a.effect!.getTiming();
            const cycle = Number(duration) * (direction?.startsWith("alternate") ? 2 : 1);
            const at = a.currentTime;
            a.pause();
            for (let step = 0; step <= 64; step++) {
              a.currentTime = (cycle * step) / 64;
              tops.push(row.getBoundingClientRect().top);
            }
            a.currentTime = at;
            a.play();
          }
          return [row.textContent!.trim(), Math.max(...tops) - Math.min(...tops)];
        }),
      ),
    );

  const animations = (list: Locator) =>
    list.evaluate((l) => Object.fromEntries([...l.children].map((i) => [i.textContent!.trim(), getComputedStyle(i).animationName])));

  const othersTremble = async (list: Locator, held: string) => {
    const seen = await turns(list);
    expect(seen[held]).toBe(0);
    for (const [name, turn] of Object.entries(seen)) if (name !== held) expect(turn, name).toBeGreaterThan(0.5);
  };

  test("[drag-wiggle] the others tremble while one is held", async ({ page }) => {
    await open(page, "/engines/motion");
    await hold(tiles(page), "Mail");
    await othersTremble(tiles(page), "Mail");
    const delays = await tiles(page).evaluate((l) => [...l.children].slice(1).map((t) => getComputedStyle(t).animationDelay));
    expect(new Set(delays).size).toBeGreaterThan(1);
    await page.mouse.up();
    expect(Object.values(await turns(tiles(page)))).toEqual([0, 0, 0, 0, 0, 0]);
  });

  test("[drag-wiggle-rerender] the tremble outlasts the list's own class", async ({ page }) => {
    await open(page, "/engines/motion");
    await hold(tiles(page), "Music");
    await page.mouse.move(0, 0, { steps: 4 });
    await expect(tiles(page)).toHaveClass(/is-moving/);
    await othersTremble(tiles(page), "Music");
  });

  // Each level's beat in ms and row lift in px from tokens.css, read back before
  // measuring so a variant cannot run at another level. Compared as numbers,
  // since the built stylesheet writes 100ms as .1s.
  const ROW_DIALS = { wild: [120, 1.5], subtle: [140, 1], storm: [100, 2] } as const;

  for (const motion of ["wild", "subtle", "storm"] as const) {
    test(`[drag-wiggle-rows] full-width rows tremble with the row wiggle at ${motion}`, async ({ page }) => {
      await open(page, "/engines/motion", { motion });
      await hold(rows(page), "debian-13.iso");
      const dials = await item(rows(page), "podcast-episode-212.mp3").evaluate((r) => {
        const dur = getComputedStyle(r).getPropertyValue("--motion-wiggle-dur").trim();
        const lift = getComputedStyle(r).getPropertyValue("--motion-row-tremble-lift").trim();
        return [parseFloat(dur) * (dur.endsWith("ms") ? 1 : 1000), parseFloat(lift)];
      });
      expect(dials).toEqual(ROW_DIALS[motion]);
      const names = await animations(rows(page));
      expect(names["debian-13.iso"]).toBe("none");
      for (const [name, animation] of Object.entries(names)) if (name !== "debian-13.iso") expect(animation, name).toBe("glim-row-wiggle");
      const seen = await travel(rows(page));
      for (const [name, moved] of Object.entries(seen)) if (name !== "debian-13.iso") expect(moved, name).toBeGreaterThanOrEqual(1.5);
      expect(Math.max(...Object.values(seen))).toBeLessThan(6);
      await page.mouse.up();
      expect(Object.values(await animations(rows(page)))).toEqual(Array(5).fill("none"));
    });
  }

  for (const marker of ["aria-grabbed", "data-held"]) {
    test(`[drag-wiggle-held] an item marked ${marker}="true" stays still`, async ({ page }) => {
      await open(page, "/engines/motion");
      for (const [list, held, marked] of [
        [tiles(page), "Mail", "Notes"],
        [rows(page), "debian-13.iso", "firmware-v4.bin"],
      ] as const) {
        await hold(list, held);
        await item(list, marked).evaluate((el, m) => el.setAttribute(m, "true"), marker);
        expect((await animations(list))[marked]).toBe("none");
        expect((await travel(list))[marked]).toBe(0);
        await item(list, marked).evaluate((el, m) => el.removeAttribute(m), marker);
        await page.mouse.up();
      }
    });
  }

  test("[drag-drop-edge] an item passes its neighbour once its leading edge crosses the neighbour's middle", async ({ page }) => {
    await open(page, "/engines/motion");
    for (const [list, axis] of [
      [tiles(page), "x"],
      [rows(page), "y"],
    ] as const) {
      const names = () => list.getByRole("listitem").allTextContents();
      const [first, second, ...rest] = await names();
      await centre(item(list, first));
      const held = (await item(list, first).boundingBox())!;
      const next = (await item(list, second).boundingBox())!;
      // How far the held item's leading edge is from the next one's middle.
      const reach = axis === "x" ? next.x + next.width / 2 - (held.x + held.width) : next.y + next.height / 2 - (held.y + held.height);
      // Pressed by its trailing edge, so the pointer is still over the item
      // when its leading edge is already past the neighbour's middle.
      const x = axis === "x" ? held.x + 4 : held.x + held.width / 2;
      const y = axis === "y" ? held.y + 4 : held.y + held.height / 2;
      for (const [by, order] of [
        [reach - 6, [first, second, ...rest]],
        [reach + 6, [second, first, ...rest]],
      ] as const) {
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(axis === "x" ? x + by : x, axis === "y" ? y + by : y, { steps: 4 });
        await page.mouse.up();
        expect(await names()).toEqual(order);
      }
    }
  });

  for (const [what, look, reduce] of [
    ["with motion off", { motion: "off" }, false],
    ["under reduced motion", undefined, true],
  ] as const) {
    test(`[drag-wiggle-still] nothing trembles ${what}`, async ({ page }) => {
      if (reduce) await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, "/engines/motion", look);
      await hold(tiles(page), "Mail");
      await expect(item(tiles(page), "Mail")).toHaveClass(/glim-drag-lift/);
      expect(Object.values(await turns(tiles(page)))).toEqual([0, 0, 0, 0, 0, 0]);
      await page.mouse.up();
      await hold(rows(page), "debian-13.iso");
      await expect(item(rows(page), "debian-13.iso")).toHaveClass(/glim-drag-lift/);
      expect(Object.values(await travel(rows(page)))).toEqual([0, 0, 0, 0, 0]);
    });
  }
});

test.describe("NotifyCard", () => {
  const demo = (page: Page) => stage(page, "NotifyCardBasic");
  const row = (page: Page, id: string) => demo(page).locator(`[data-notify-channel="${id}"]`);
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const dialog = (page: Page, name: string) => page.getByRole("dialog", { name });

  test("[notify-tiles] one tile per channel, with its mark, its line and its buttons in view", async ({ page }) => {
    await open(page, "/components/notify-card");
    await expect(demo(page).locator("[data-notify-channel]")).toHaveCount(4);
    await expect(demo(page).locator(".glim-connection-name")).toHaveText(["ntfy", "Team chat", "Email (SMTP)", "Unraid notifications"]);
    await expect(row(page, "ntfy").locator(".glim-connection-status")).toHaveText("https://ntfy.sh/bravo-alerts · Only on failure");
    await expect(row(page, "smtp").locator(".glim-connection-status")).toHaveText("me@example.com · Switched off");
    const [tile, mark] = [(await row(page, "ntfy").boundingBox())!, (await row(page, "ntfy").locator(".glim-connection-tile").boundingBox())!];
    expect(mark.height).toBeGreaterThan(tile.height - 3);
    expect(mark.width).toBeGreaterThan(60);
    for (const name of ["Send test", "Edit", "Remove channel"]) await expect(row(page, "ntfy").getByRole("button", { name })).toBeVisible();
    await expect(row(page, "ntfy").getByRole("switch")).toHaveAttribute("aria-checked", "true");
    const buttons = row(page, "ntfy").locator(".glim-connection-actions button");
    await expect(buttons).toHaveText(["Send test", "Edit", "Remove channel"]);
    expect(new Set(await buttons.evaluateAll((all) => all.map((b) => Math.round(b.getBoundingClientRect().y)))).size).toBe(1);
    const [name, badge, knob] = [".glim-connection-name", ".glim-connection-badges", '[role="switch"]'].map((part) => row(page, "unraid").locator(part));
    const middle = async (part: typeof name) => { const box = (await part!.boundingBox())!; return box.y + box.height / 2; };
    expect(Math.abs((await middle(badge)) - (await middle(name)))).toBeLessThanOrEqual(2);
    expect((await badge!.boundingBox())!.x).toBeGreaterThan((await name!.boundingBox())!.x + 100);
    await page.setViewportSize({ width: 390, height: 900 });
    await expect.poll(async () => Math.abs((await badge!.boundingBox())!.x - (await name!.boundingBox())!.x)).toBeLessThanOrEqual(1);
    expect((await badge!.boundingBox())!.y).toBeGreaterThan((await knob!.boundingBox())!.y);
  });

  test("[notify-grid] every tile spans the card's width, one below the other, in a wide card too", async ({ page }) => {
    await page.setViewportSize({ width: 1720, height: 1000 });
    await open(page, "/components/notify-card");
    const grid = demo(page).locator(".glim-notify-tiles");
    await grid.evaluate((g) => { (g as HTMLElement).style.width = "1000px"; });
    const width = (await grid.boundingBox())!.width;
    const tiles = await grid.evaluate((g) => [...g.children].map((c) => c.getBoundingClientRect()).map((r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) })));
    expect(new Set(tiles.map((t) => t.x)).size).toBe(1);
    expect(new Set(tiles.map((t) => t.y)).size).toBe(tiles.length);
    for (const t of tiles) expect(Math.abs(t.w - width)).toBeLessThanOrEqual(1);
  });

  test("[notify-switch] a switch saves on the flip, and one the kit refuses opens the form", async ({ page }) => {
    await open(page, "/components/notify-card");
    const ntfy = row(page, "ntfy").getByRole("switch");
    await ntfy.click();
    await expect(said(page)).toHaveText("Settings saved");
    await expect(ntfy).toHaveAttribute("aria-checked", "false");
    await expect(row(page, "ntfy").locator(".glim-connection-status")).toContainText("Switched off");
    await row(page, "smtp").getByRole("switch").click();
    const form = dialog(page, "Edit Email (SMTP)");
    await expect(form).toBeVisible();
    await expect(form.locator(".glim-field-error")).toHaveText("This one still needs filling in.");
    await expect(row(page, "smtp").getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  test("[notify-test] a tile's test says in its line how it went", async ({ page }) => {
    await open(page, "/components/notify-card");
    await row(page, "ntfy").getByRole("button", { name: "Send test" }).click();
    await expect(row(page, "ntfy").locator(".glim-connection-status")).toHaveText("https://ntfy.sh/bravo-alerts · Sent");
    const discord = row(page, "discord").getByRole("button", { name: "Send test" });
    await discord.click();
    await expect(row(page, "discord").locator(".glim-connection-status")).toContainText("The service turned down the token or password.");
    await expect(discord).toHaveClass(/glim-btn--danger/);
  });

  test("[notify-add] the picker's services come first and the webhook last, and Save adds the channel", async ({ page }) => {
    await open(page, "/components/notify-card");
    await demo(page).getByRole("button", { name: "Add channel" }).click();
    const picker = dialog(page, "Add channel");
    const names = await picker.locator(".glim-provider-pick button.glim-readme-btn").evaluateAll((all) => all.map((b) => b.getAttribute("aria-label")));
    expect(names[0]).toMatch(/^Apprise/);
    expect(names.at(-1)).toMatch(/^Webhook/);
    await picker.getByRole("button", { name: /^Gotify/ }).click();
    await picker.getByLabel("Server URL").fill("https://push.example.com");
    await picker.getByRole("button", { name: "Save" }).click();
    await expect(picker).toBeHidden();
    await expect(said(page)).toHaveText("Settings saved");
    await expect(demo(page).locator("[data-notify-channel]")).toHaveCount(5);
    await expect(row(page, "gotify").locator(".glim-connection-status")).toHaveText("https://push.example.com · Only on failure");
  });

  test("[notify-lines] Apprise's addresses have a short label, an (i) and an example", async ({ page }) => {
    await open(page, "/components/notify-card");
    await demo(page).getByRole("button", { name: "Add channel" }).click();
    const picker = dialog(page, "Add channel");
    await picker.getByRole("button", { name: /^Apprise/ }).click();
    const area = picker.locator("textarea");
    await expect(area).toHaveAttribute("placeholder", "tgram://bottoken/ChatID");
    await expect(area).toHaveAccessibleDescription("");
    await expect(picker.getByText("One address per line")).toHaveCount(0);
    await expect(picker.getByRole("img", { name: /^One address per line/ })).toBeVisible();
  });

  test("[notify-problem] a refused save keeps the form open with the reason under its field", async ({ page }) => {
    await open(page, "/components/notify-card");
    await demo(page).getByRole("button", { name: "Add channel" }).click();
    const picker = dialog(page, "Add channel");
    await picker.getByRole("button", { name: /^ntfy/ }).click();
    await picker.getByLabel("Topic URL").fill("ntfy.sh/bravo");
    await picker.getByRole("button", { name: "Save" }).click();
    await expect(picker.locator(".glim-field-error")).toHaveText("Use an address that starts with http:// or https://.");
    await expect(picker).toBeVisible();
    await expect(demo(page).locator("[data-notify-channel]")).toHaveCount(4);
  });

  test("[notify-secret] a stored token stays out of its field and a moved address asks for it again", async ({ page }) => {
    await open(page, "/components/notify-card");
    await row(page, "ntfy").getByRole("button", { name: "Edit" }).click();
    const form = dialog(page, "Edit ntfy");
    const token = form.getByLabel("Access token (optional)", { exact: true });
    await expect(token).toHaveValue("");
    await expect(form.locator(".glim-field-note")).toHaveText("Saved. Leave the field empty to keep it.");
    await form.getByLabel("Topic URL").fill("https://ntfy.example.com/bravo");
    await expect(form.locator(".glim-field-note")).toHaveText("The new address is saved once you enter this again.");
  });

  test("[notify-events] the app's event kinds are boxes, and the last ticked one stays", async ({ page }) => {
    await open(page, "/components/notify-card");
    await row(page, "discord").getByRole("button", { name: "Edit" }).click();
    const form = dialog(page, "Edit Team chat");
    const box = (name: string) => form.getByRole("checkbox", { name });
    await expect(box("A file request got an upload")).toHaveAttribute("aria-checked", "true");
    await expect(box("Storage is almost full")).toHaveAttribute("aria-checked", "false");
    await box("A file request got an upload").click();
    await expect(box("A file request got an upload")).toHaveAttribute("aria-checked", "true");
    await form.getByRole("button", { name: "Cancel" }).click();
    await row(page, "ntfy").getByRole("button", { name: "Edit" }).click();
    for (const b of await dialog(page, "Edit ntfy").getByRole("checkbox").all()) await expect(b).toHaveAttribute("aria-checked", "true");
  });

  test("[notify-idle] a kind that cannot send here says so in its tile and its form", async ({ page }) => {
    await open(page, "/components/notify-card");
    await expect(row(page, "unraid").locator(".glim-badge")).toHaveText("Sends nothing here");
    await expect(row(page, "ntfy").locator(".glim-badge")).toHaveCount(0);
    await row(page, "unraid").getByRole("button", { name: "Edit" }).click();
    await expect(dialog(page, "Edit Unraid notifications").locator(".glim-notice-reason")).toHaveText(/no Unraid server/);
  });

  test("[notify-idle-dismiss] the form's notice stays away for its kind, after a reload too, and the tile keeps its badge", async ({ page }) => {
    await open(page, "/components/notify-card");
    const edit = dialog(page, "Edit Unraid notifications");
    await row(page, "unraid").getByRole("button", { name: "Edit" }).click();
    await edit.locator(".glim-notice").getByRole("button", { name: "Dismiss notice" }).click();
    await expect(edit.locator(".glim-notice:not([data-leaving])")).toHaveCount(0);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.endsWith("notice-notify-unavailable-unraid")).length)).toBe(1);
    await page.reload();
    await page.locator("main h1").first().waitFor();
    await expect(row(page, "unraid").locator(".glim-badge")).toHaveText("Sends nothing here");
    await row(page, "unraid").getByRole("button", { name: "Edit" }).click();
    await expect(edit.locator(".glim-notify-form")).toBeVisible();
    await expect(edit.locator(".glim-notice")).toHaveCount(0);
  });

  test("[notify-remove] a channel goes on the second press of its own button", async ({ page }) => {
    await open(page, "/components/notify-card");
    const remove = row(page, "ntfy").locator('[data-notify="remove-ntfy"]');
    await remove.hover();
    await expect(page.locator(".glim-bubble")).toHaveText("It stops sending right away.");
    await remove.click();
    await expect(remove).toContainText("Really remove?");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(demo(page).locator("[data-notify-channel]")).toHaveCount(4);
    await remove.click();
    await expect(demo(page).locator("[data-notify-channel]")).toHaveCount(3);
    await expect(said(page)).toHaveText("Settings saved");
  });

  test("[notify-phone] the tiles and a form fit a phone without a sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/notify-card");
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(await wide()).toBe(false);
    let last = 0;
    for (const id of ["ntfy", "discord", "smtp", "unraid"]) {
      const tile = (await row(page, id).boundingBox())!;
      expect(tile.y, id).toBeGreaterThanOrEqual(last);
      last = tile.y + tile.height;
      const [name, knob] = [(await row(page, id).locator(".glim-connection-name").boundingBox())!, (await row(page, id).getByRole("switch").boundingBox())!];
      expect(Math.abs(name.y + name.height / 2 - knob.y - knob.height / 2), id).toBeLessThanOrEqual(2);
      for (const part of [".glim-connection-name", '[role="switch"]', '[data-notify^="edit-"]', '[data-notify^="remove-"]']) {
        const box = (await row(page, id).locator(part).boundingBox())!;
        expect(box.x, `${id} ${part}`).toBeGreaterThanOrEqual(tile.x);
        expect(box.x + box.width, `${id} ${part}`).toBeLessThanOrEqual(tile.x + tile.width + 1);
      }
    }
    await row(page, "smtp").getByRole("button", { name: "Edit" }).click();
    const form = dialog(page, "Edit Email (SMTP)");
    await expect(form).toBeVisible();
    expect(await form.evaluate((d) => d.scrollWidth <= d.clientWidth + 1)).toBe(true);
    expect(await wide()).toBe(false);
  });
});

test.describe("EncryptionCard", () => {
  const demo = (page: Page) => stage(page, "EncryptionCardBasic");
  const state = (page: Page, n: number) => stage(page, "EncryptionCardStates").locator('[data-glim="EncryptionCard"]').nth(n);
  const title = (card: Locator) => card.locator(".glim-backup-guard-title");
  const line = (card: Locator) => card.locator(".glim-backup-guard-line");
  const codes = (page: Page) => page.getByRole("dialog", { name: "Recovery codes" });

  async function make(page: Page) {
    await demo(page).getByRole("button", { name: "Make new ones" }).click();
    await demo(page).locator('[data-glim="ConfirmButton"] button').click();
    await expect(codes(page)).toBeVisible();
  }

  test("[encryption-band] the band wears the accent only while everything is encrypted", async ({ page }) => {
    await open(page, "/components/encryption-card");
    await expect(title(demo(page))).toHaveText("Everything is encrypted");
    await expect(demo(page).locator(".glim-backup-guard--warn")).toHaveCount(0);
    await expect(title(state(page, 2))).toHaveText("The key is not protected");
    await expect(state(page, 2).locator(".glim-backup-guard--warn")).toHaveCount(1);
    await expect(title(state(page, 0))).toHaveText("Not encrypted");
    await expect(state(page, 0).locator(".glim-backup-guard--warn")).toHaveCount(1);
    const shackle = (card: Locator) => card.locator(".glim-backup-lock path").getAttribute("d");
    expect(await shackle(state(page, 2))).toBe(await shackle(state(page, 0)));
    expect(await shackle(state(page, 2))).not.toBe(await shackle(demo(page)));
  });

  test("[encryption-codes] the codes left stand in one row with the button that makes new ones", async ({ page }) => {
    await open(page, "/components/encryption-card");
    const row = demo(page).locator('[data-glim="FieldRow"]');
    await expect(row.locator(".glim-pill")).toHaveText("Unused: 4");
    await expect(row.getByRole("button", { name: "Make new ones" })).toBeVisible();
    await expect(demo(page).locator(".glim-signin-tile-foot")).toHaveCount(0);
    await expect(state(page, 2).locator('[data-glim="FieldRow"]')).toContainText("None yet");
    await expect(state(page, 2).getByRole("button", { name: "Create codes" })).toBeEnabled();
  });

  test("[encryption-picture] a picture stands on top, and the app's own rows follow the codes", async ({ page }) => {
    await open(page, "/components/encryption-card");
    const card = stage(page, "EncryptionCardPicture").locator('[data-glim="EncryptionCard"]');
    const parts = await card.first().locator(".glim-signin-tile-body").evaluate((b) => [...b.children].map((e) => e.classList[0]));
    expect(parts).toEqual(["encryption-demo-picture", "glim-backup-guard", "glim-field-row-group"]);
    await expect(card.first().locator(".glim-field-row-label")).toHaveText(["Recovery codes", "Encrypt the backups"]);
    await expect(card.last().locator(".glim-field-row-label")).toHaveText(["Encrypt the backups"]);
    await expect(card.last().locator(".glim-field-row > .glim-toggle")).toHaveCount(1);
  });

  test("[encryption-off] without encryption the band says what turns it on, and the codes are gone", async ({ page }) => {
    await open(page, "/components/encryption-card");
    await expect(line(state(page, 0))).toContainText("password");
    await expect(line(state(page, 1))).toContainText(/sign out/i);
    for (const n of [0, 1]) {
      await expect(state(page, n).locator('[data-glim="FieldRow"]')).toHaveCount(0);
      await expect(state(page, n).locator(".glim-btn")).toHaveCount(0);
    }
  });

  test("[encryption-again] new codes ask once more while old ones are left", async ({ page }) => {
    await open(page, "/components/encryption-card");
    await demo(page).getByRole("button", { name: "Make new ones" }).click();
    await page.waitForTimeout(500);
    await expect(codes(page)).toHaveCount(0);
    await demo(page).locator('[data-glim="ConfirmButton"] button').click();
    await expect(codes(page)).toBeVisible();
    await expect(demo(page).locator('[data-glim="FieldRow"]')).toContainText("Unused: 5");
  });

  test("[encryption-window] the codes stay until they are saved", async ({ page }) => {
    await open(page, "/components/encryption-card");
    await make(page);
    await expect(codes(page).locator("li")).toHaveCount(5);
    const tops = await codes(page).locator("li").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(5);
    await codes(page).getByRole("button", { name: "Download" }).click();
    await expect(demo(page).locator('[data-hook="said"]')).toHaveText("Saved bravo-codes.txt");
    await codes(page).getByRole("button", { name: "Copy all" }).click();
    await page.mouse.click(5, 5);
    await expect(codes(page)).toBeVisible();
    await codes(page).getByRole("button", { name: "I've saved them" }).last().click();
    await expect(codes(page)).toHaveCount(0);
  });

  test("[encryption-one-set] codes that also sign in say so at the row and over new ones", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const card = stage(page, "SignInTileOneSet").locator('[data-glim="EncryptionCard"]');
    await expect(card.locator('[data-glim="FieldRow"] [data-glim="InfoBubble"]')).toHaveAttribute("aria-label", /if the phone with your authenticator app is missing/);
    await card.getByRole("button", { name: "Make new ones" }).click();
    await card.locator('[data-glim="ConfirmButton"] button').click();
    await expect(codes(page)).toContainText("in place of a forgotten password or a missing phone");
  });

  test("[encryption-signed-off] with the sign-in off new codes ask for the current password in the card", async ({ page }) => {
    await open(page, "/components/encryption-card");
    const card = state(page, 3);
    await card.getByRole("button", { name: "Make new ones" }).click();
    await card.locator('[data-glim="ConfirmButton"] button').click();
    const field = card.locator('input[autocomplete="current-password"]');
    await expect(field).toBeVisible();
    await expect(codes(page)).toHaveCount(0);
    const create = card.getByRole("button", { name: "Create codes" });
    await expect(create).toBeDisabled();
    await card.getByRole("button", { name: "Cancel" }).click();
    await expect(field).toHaveCount(0);
    await card.getByRole("button", { name: "Make new ones" }).click();
    await card.locator('[data-glim="ConfirmButton"] button').click();
    await field.fill("bravo");
    await create.click();
    await expect(codes(page)).toBeVisible();
    await codes(page).getByRole("button", { name: "I've saved them" }).last().click();
    await expect(field).toHaveCount(0);
  });

  test("[encryption-wrong-password] a wrong password stays under its field, and too many ask for a wait", async ({ page }) => {
    await open(page, "/components/encryption-card");
    const card = state(page, 3);
    await card.getByRole("button", { name: "Make new ones" }).click();
    await card.locator('[data-glim="ConfirmButton"] button').click();
    const field = card.locator('input[autocomplete="current-password"]');
    await field.fill("nope");
    await field.press("Enter");
    await expect(card).toContainText("The current password isn't right");
    await expect(codes(page)).toHaveCount(0);
    await field.fill("nope again");
    await expect(card).not.toContainText("The current password isn't right");
    await field.press("Enter");
    await expect(card).toContainText("The current password isn't right");
    await field.press("Enter");
    await expect(card).toContainText("Too many tries");
    await expect(field).toBeVisible();
  });

  test("[encryption-phone] the card and its window fit a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/encryption-card");
    const fits = (el: Locator) => el.evaluate((e) => e.scrollWidth <= e.clientWidth + 1);
    expect(await fits(demo(page).locator('[data-glim="EncryptionCard"]'))).toBe(true);
    await make(page);
    expect(await fits(codes(page))).toBe(true);
  });
});

test.describe("AppPasswordCard", () => {
  const demo = (page: Page) => stage(page, "AppPasswordCardBasic");
  const save = (page: Page) => demo(page).getByRole("button", { name: "Save password" });
  const field = (page: Page, name: string) => demo(page).getByLabel(name, { exact: true });

  async function set(page: Page, password: string) {
    await open(page, "/components/app-password-card");
    await demo(page).getByRole("button", { name: "Set a password" }).click();
    await field(page, "New password").fill(password);
    await field(page, "Confirm password").fill(password);
  }

  async function saved(page: Page) {
    await set(page, "letmein");
    await save(page).click();
    await expect(demo(page).locator('[data-glim="FieldRow"]')).toHaveText(/Set$/);
  }

  test("[app-password-none] without a password the card is an empty state", async ({ page }) => {
    await open(page, "/components/app-password-card");
    await expect(demo(page).locator(".glim-empty-title")).toHaveText("No password yet");
    const foot = (await demo(page).locator(".glim-signin-tile-foot").boundingBox())!;
    const button = (await demo(page).getByRole("button", { name: "Set a password" }).boundingBox())!;
    expect(Math.abs(foot.x + foot.width - (button.x + button.width))).toBeLessThanOrEqual(1);
  });

  test("[app-password-set] saving waits until both fields agree", async ({ page }) => {
    await open(page, "/components/app-password-card");
    await demo(page).getByRole("button", { name: "Set a password" }).click();
    await expect(field(page, "Confirm password")).toBeVisible();
    await expect(save(page)).toBeDisabled();
    await field(page, "New password").fill("letmein");
    await expect(save(page)).toBeDisabled();
    await field(page, "Confirm password").fill("letmein");
    await save(page).click();
    await expect(demo(page).getByRole("button", { name: "Change", exact: true })).toBeVisible();
  });

  test("[app-password-short] a short password gets a quiet line and is taken", async ({ page }) => {
    await set(page, "short");
    await expect(demo(page).locator(".glim-field-note")).toContainText("a longer one is harder to guess");
    await expect(demo(page).locator(".glim-field-error")).toHaveCount(0);
    await expect(save(page)).toBeEnabled();
  });

  test("[app-password-change] a set password offers Change and Remove, which ask for it", async ({ page }) => {
    await saved(page);
    await demo(page).getByRole("button", { name: "Change", exact: true }).click();
    await expect(field(page, "Current password")).toBeVisible();
    await expect(field(page, "New password")).toBeVisible();
    await demo(page).getByRole("button", { name: "Cancel" }).click();
    await demo(page).getByRole("button", { name: "Remove password" }).click();
    await expect(field(page, "Current password")).toBeVisible();
    await expect(demo(page).getByLabel("New password", { exact: true })).toHaveCount(0);
  });

  test("[app-password-wrong] a wrong current password keeps the form with the reason under the field", async ({ page }) => {
    await saved(page);
    await demo(page).getByRole("button", { name: "Remove password" }).click();
    await field(page, "Current password").fill("nope");
    await demo(page).getByRole("button", { name: "Remove password" }).click();
    await expect(demo(page).locator(".glim-field-error")).toBeVisible();
    await expect(field(page, "Current password")).toHaveValue("nope");
  });

  test("[app-password-remove] removing says what can be read again and goes with the current password", async ({ page }) => {
    await saved(page);
    await demo(page).getByRole("button", { name: "Remove password" }).click();
    await expect(demo(page).locator(".glim-signin-tile-text")).toContainText("Bravo");
    await field(page, "Current password").fill("letmein");
    await demo(page).getByRole("button", { name: "Remove password" }).click();
    await expect(demo(page).locator(".glim-empty-title")).toHaveText("No password yet");
  });
});

test.describe("AutoBackupCard", () => {
  const demo = (page: Page) => stage(page, "AutoBackupCardBasic");
  const status = (page: Page) => demo(page).locator(".glim-backup-status");
  const guard = (page: Page) => demo(page).locator(".glim-backup-guard");
  const tile = (page: Page, label: string) => demo(page).locator(".glim-backup-tile").filter({ has: page.locator(".glim-backup-tile-label", { hasText: label }) });
  const noPassword = (page: Page) => stage(page, "AutoBackupCardOpen").locator(".glim-backup-guard");
  const ground = (el: ReturnType<Page["locator"]>) => el.evaluate((e) => getComputedStyle(e).backgroundColor);

  test("[backup-status] the band at the top holds the switch, the last and next run and the copies kept", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    await expect(status(page).getByRole("switch", { name: "Back up automatically" })).toHaveAttribute("aria-checked", "true");
    await expect(status(page).locator(".glim-backup-state")).toHaveText("Backs up automatically");
    await expect(status(page).locator(".glim-backup-line")).toHaveText(/^Backed up 3 hours ago · next (today|tomorrow) at 03:00$/);
    await expect(status(page).locator(".glim-backup-slot")).toHaveCount(14);
    await expect(status(page).locator('.glim-backup-slot[data-slot="kept"]')).toHaveCount(9);
    await expect(status(page).locator('.glim-backup-slot[data-slot="next"]')).toHaveCount(1);
    await expect(status(page).locator(".glim-backup-kept")).toHaveText("9 of 14 kept");
    const kept = status(page).locator('.glim-backup-slot[data-slot="kept"]').first();
    const next = status(page).locator('.glim-backup-slot[data-slot="next"]');
    expect(await next.evaluate((e) => getComputedStyle(e).outlineStyle)).toBe("dashed");
    expect(await next.evaluate((e) => getComputedStyle(e).outlineColor)).toBe(await ground(kept));
  });

  test("[backup-off] the switch takes the tiles and the folder away and brings them back", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    await expect(demo(page).locator(".glim-backup-tile")).toHaveCount(3);
    await status(page).getByRole("switch").press("Space");
    await expect(status(page).locator(".glim-backup-state")).toHaveText("Automatic backups are off");
    await expect(status(page).locator(".glim-backup-line")).toHaveText("Backed up 3 hours ago");
    await expect(status(page).locator('.glim-backup-slot[data-slot="next"]')).toHaveCount(0);
    await expect(demo(page).locator(".glim-backup-tile")).toHaveCount(0);
    await expect(demo(page).locator(".glim-backup-folder")).toHaveCount(0);
    await expect(guard(page)).toBeVisible();
    await status(page).getByRole("switch").click();
    await expect(demo(page).locator(".glim-backup-tile")).toHaveCount(3);
    await expect(tile(page, "Keep").locator("input")).toHaveValue("14");
  });

  test("[backup-tiles] the schedule stands in three one-line tiles of one width, the name at the start and the field at the end", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page, "/components/auto-backup-card");
    await expect(demo(page).locator(".glim-backup-tile-label")).toHaveText(["Interval", "At", "Keep"]);
    await expect(demo(page).locator(".glim-backup-tile .glim-info-icon")).toHaveCount(0);
    const widths = await demo(page).locator(".glim-backup-tile").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
    expect(new Set(widths).size).toBe(1);
    const tops = await demo(page).locator(".glim-backup-tile").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
    const rows = await demo(page).locator(".glim-backup-tile").evaluateAll((els) =>
      els.map((e) => {
        const t = e.getBoundingClientRect();
        const label = e.querySelector(".glim-backup-tile-label")!.getBoundingClientRect();
        const field = e.lastElementChild!.getBoundingClientRect();
        const start = getComputedStyle(e).direction === "rtl" ? t.right - label.right : label.left - t.left;
        return { start: Math.round(start), end: Math.round(t.right - field.right), centred: Math.abs(label.top + label.height / 2 - (field.top + field.height / 2)) < 1, height: Math.round(t.height - field.height) };
      }),
    );
    for (const row of rows) expect(row).toEqual({ start: 12, end: 12, centred: true, height: 24 });
    await expect(tile(page, "Interval").getByRole("spinbutton", { name: "Days between backups" })).toHaveValue("1");
    await expect(demo(page).locator(".glim-backup-folder-label")).toHaveText("Folder");
    expect(await ground(demo(page).locator(".glim-backup-tile").first())).toBe(await ground(status(page)));
  });

  test("[backup-schedule] a count saves once it is whole and in range, and can be emptied on the way", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const days = tile(page, "Interval").locator("input");
    await days.fill("");
    await expect(days).toHaveValue("");
    await days.fill("14");
    await days.blur();
    await expect(days).toHaveValue("14");
    await days.fill("0");
    await days.blur();
    await expect(days).toHaveValue("14");
  });

  test("[backup-folder] the picker's folder stands in the field, and an empty field shows where the copies go", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const folder = demo(page).locator(".glim-backup-folder input");
    await expect(folder).toHaveValue("");
    await expect(folder).toHaveAttribute("placeholder", "/config/backups");
    await demo(page).locator(".glim-backup-folder").getByRole("button", { name: "Choose a folder" }).click();
    await expect(folder).toHaveValue("/mnt/user/backups/bravo");
  });

  test("[backup-guard] a set password heads the tinted band, which offers nothing to change it", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    await expect(guard(page).locator(".glim-backup-guard-title")).toHaveText("Protected by a password");
    await expect(guard(page).locator(".glim-backup-guard-line")).toHaveText("Stored credentials go in encrypted.");
    await expect(guard(page).locator("input")).toHaveCount(0);
    await expect(guard(page).getByRole("button")).toHaveCount(0);
    expect(await ground(guard(page))).not.toBe(await ground(status(page)));
  });

  test("[backup-open] without a password the band names the card that sets one", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    await expect(noPassword(page).locator(".glim-backup-guard-title")).toHaveText("No password");
    await expect(noPassword(page).locator(".glim-backup-guard-line")).toHaveText("Set a password under Sign-in to back up credentials too.");
    await expect(noPassword(page).locator("input")).toHaveCount(0);
    await expect(noPassword(page).getByRole("button")).toHaveCount(0);
    const shackle = (band: Locator) => band.locator(".glim-backup-lock path").getAttribute("d");
    expect(await shackle(noPassword(page))).not.toBe(await shackle(guard(page)));
  });

  test("[backup-phone] the card fits a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/auto-backup-card");
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    for (const el of await page.locator(".glim-backup-tile, .glim-backup-status, .glim-backup-guard").all()) {
      expect(await el.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
    }
  });

  test("[backup-credentials] with a password set the credentials switch works and the line follows it", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const on = guard(page).getByRole("switch", { name: "Include credentials" });
    await expect(guard(page).locator(".glim-backup-carry")).toContainText("Credentials");
    await expect(on).toHaveAttribute("aria-checked", "true");
    await on.click();
    await expect(on).toHaveAttribute("aria-checked", "false");
    await expect(guard(page).locator(".glim-backup-guard-line")).toHaveText("Credentials stay out.");
  });

  test("[backup-credentials-waiting] without a password the credentials switch stays off and says why", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const on = noPassword(page).getByRole("switch", { name: "Include credentials" });
    await expect(on).toHaveAttribute("aria-checked", "false");
    await on.click({ force: true });
    await expect(on).toHaveAttribute("aria-checked", "false");
    await expect(on).toHaveAccessibleDescription(/^Set a password under Sign-in/);
  });

  test("[backup-more] the app's buttons stand alone at the card's end on the right", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const more = demo(page).locator(".glim-backup-more");
    await expect(more.getByRole("button")).toHaveText(["Export settings", "Import settings"]);
    await expect(demo(page).locator(".glim-subcard-title")).toHaveCount(0);
    const card = (await demo(page).locator('[data-glim="AutoBackupCard"]').boundingBox())!;
    const last = (await more.getByRole("button").last().boundingBox())!;
    const g = (await guard(page).boundingBox())!;
    expect(last.y).toBeGreaterThan(g.y + g.height);
    expect(Math.abs(last.x + last.width - (g.x + g.width))).toBeLessThanOrEqual(1);
    expect(last.x + last.width).toBeLessThan(card.x + card.width);
    expect(await more.evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe("0px");
  });

  test("[backup-sealed] an app that locks the copies itself says so in the band, with nothing to type", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const sealed = stage(page, "AutoBackupCardSealed").locator(".glim-backup-guard");
    await expect(sealed.locator(".glim-backup-guard-title")).toHaveText("Locked by Bravo");
    await expect(sealed.locator(".glim-backup-guard-line")).toHaveText(/^Bravo locks the passwords/);
    await expect(sealed.locator("input")).toHaveCount(0);
    await expect(sealed.getByRole("button")).toHaveCount(0);
  });

  test("[backup-no-time] a schedule without a time of day has no At tile and names no next copy", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const sealed = stage(page, "AutoBackupCardSealed");
    await expect(sealed.locator(".glim-backup-tile-label")).toHaveText(["Interval", "Keep"]);
    await expect(sealed.locator(".glim-backup-line")).toHaveText("Backed up 3 hours ago");
    await expect(tile(page, "At")).toHaveCount(1);
  });

  test("[backup-unlocked] an app that leaves the copies unlocked says so in the warning tint", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const unlocked = stage(page, "AutoBackupCardUnlocked").locator(".glim-backup-guard");
    await expect(unlocked).toHaveClass(/glim-backup-guard--warn/);
    await expect(unlocked.locator(".glim-backup-guard-title")).toHaveText("Not locked");
    await expect(unlocked.locator(".glim-backup-guard-line")).toHaveText(/^Bravo leaves the backups unlocked/);
    await expect(unlocked.locator("input")).toHaveCount(0);
    await expect(unlocked.getByRole("button")).toHaveCount(0);
    expect(await ground(unlocked)).not.toBe(await ground(guard(page)));
  });

  test("[backup-folder-error] the app's folder error stands under the folder field", async ({ page }) => {
    await open(page, "/components/auto-backup-card");
    const folder = stage(page, "AutoBackupCardUnlocked").locator(".glim-backup-folder");
    await expect(folder.locator(".glim-field-error")).toHaveText("Use a full path that starts with /.");
    await folder.getByRole("button", { name: "Choose a folder" }).click();
    await expect(folder.locator("input")).toHaveValue("/mnt/user/backups/bravo");
    await expect(folder.locator('.glim-field-error:not([data-closing])')).toHaveCount(0);
    await folder.locator("input").fill("bravo");
    await expect(folder.locator(".glim-field-error")).toHaveText("Use a full path that starts with /.");
  });
});

test.describe("ConflictSides", () => {
  const demo = (page: Page) => stage(page, "ConflictSidesBasic");
  const side = (page: Page, name: string) => demo(page).getByRole("region", { name });
  const said = (page: Page) => demo(page).locator(".conflict-sides-said");
  const ground = (el: ReturnType<Page["locator"]>) => el.evaluate((e) => getComputedStyle(e).backgroundColor);

  test("[conflict-sides] each side shows its values and ends in its own Keep", async ({ page }) => {
    await open(page, "/components/conflict-sides");
    const left = side(page, "Left side");
    await expect(left.locator(".glim-conflict-place")).toHaveText("/mnt/user/documents");
    await expect(left.locator("dt")).toHaveText(["Size", "Changed", "Now named"]);
    await expect(left.locator("dd").last()).toHaveText("budget-2027.ods");
    await expect(side(page, "Right side").locator("dd").last()).toHaveText("budget-2027 (conflict).ods");
    const keep = left.getByRole("button", { name: "Keep this one" });
    const box = (await left.boundingBox())!;
    const k = (await keep.boundingBox())!;
    expect(k.y + k.height).toBeLessThanOrEqual(box.y + box.height);
    expect(k.width).toBeGreaterThan(box.width * 0.8);
    await keep.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Keep /mnt/user/documents");
  });

  test("[conflict-newer] only the newer side is lit, with its badge and the accent Keep", async ({ page }) => {
    await open(page, "/components/conflict-sides");
    const left = side(page, "Left side");
    const right = side(page, "Right side");
    await expect(left.locator(".glim-badge")).toHaveText("Newer");
    await expect(right.locator(".glim-badge")).toHaveCount(0);
    expect(await ground(left)).not.toBe(await ground(right));
    await expect(left.getByRole("button", { name: "Keep this one" })).toHaveClass(/glim-btn--accent/);
    await expect(right.getByRole("button", { name: "Keep this one" })).toHaveClass(/glim-btn--neutral/);
    expect(await left.evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe("0px");
  });

  test("[conflict-differs] a value that differs is marked on both sides, without an underline", async ({ page }) => {
    await open(page, "/components/conflict-sides");
    for (const name of ["Left side", "Right side"]) {
      const marks = side(page, name).locator("mark");
      await expect(marks).toHaveCount(2);
      expect(await marks.first().evaluate((e) => getComputedStyle(e).textDecorationLine)).toBe("none");
      expect(await marks.first().evaluate((e) => getComputedStyle(e).backgroundColor)).toMatch(/color\(srgb|rgba/);
    }
    await expect(side(page, "Left side").locator("dd").last().locator("mark")).toHaveCount(0);
  });

  test("[conflict-size-unknown] a size not known yet stands quiet and is not marked", async ({ page }) => {
    await open(page, "/components/conflict-sides");
    const sides = stage(page, "ConflictSidesUnknown");
    const size = (name: string) => sides.getByRole("region", { name }).locator("dd").first();
    await expect(size("Right side")).toHaveText("Not known yet");
    await expect(size("Left side")).toHaveText("700 MB");
    await expect(sides.locator(".glim-conflict-values dd").first().locator("mark")).toHaveCount(0);
    await expect(size("Right side").locator("mark")).toHaveCount(0);
    const ink = (el: Locator) => el.evaluate((e) => getComputedStyle(e).color);
    const muted = await ink(sides.locator("dt").first());
    expect(await ink(size("Right side").locator("span"))).toBe(muted);
    expect(await ink(size("Left side").locator("span"))).not.toBe(muted);
  });

  test("[conflict-keep] a side's Keep hands that side on and waits for the app", async ({ page }) => {
    await page.clock.install();
    await open(page, "/components/conflict-sides");
    await side(page, "Right side").getByRole("button", { name: "Keep this one" }).click();
    await expect(demo(page).getByRole("button", { name: "Keep both files" })).toBeDisabled();
    await page.clock.runFor(300);
    await expect(said(page)).toHaveText("Kept the right side");
    await expect(demo(page).getByRole("button", { name: "Keep both files" })).toBeEnabled();
  });

  test("[conflict-both] the trash line stands under the sides, and Keep both files centred under it", async ({ page }) => {
    await open(page, "/components/conflict-sides");
    const both = demo(page).getByRole("button", { name: "Keep both files" });
    const trash = demo(page).locator(".glim-conflict-trash");
    await expect(trash).toHaveText("The other version goes to the trash.");
    const sides = (await demo(page).locator(".glim-conflict-sides").boundingBox())!;
    const t = (await trash.boundingBox())!;
    const b = (await both.boundingBox())!;
    expect(t.y).toBeGreaterThan(sides.y + sides.height);
    expect(b.y).toBeGreaterThanOrEqual(t.y + t.height);
    expect(Math.abs(t.x + t.width / 2 - (sides.x + sides.width / 2))).toBeLessThanOrEqual(2);
    expect(Math.abs(b.x + b.width / 2 - (sides.x + sides.width / 2))).toBeLessThanOrEqual(2);
    await both.click();
    await expect(said(page)).toHaveText("Kept both files");
  });

  test("[conflict-phone] the sides stand one under the other on a phone, and a long Keep wraps", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/conflict-sides");
    const l = (await side(page, "Left side").boundingBox())!;
    const r = (await side(page, "Right side").boundingBox())!;
    expect(r.y).toBeGreaterThanOrEqual(l.y + l.height);
    const labels = stage(page, "ConflictSidesBasic").locator(":is(.glim-conflict-keep, .glim-conflict-both .glim-btn) .glim-btn-label");
    expect(await labels.evaluateAll((all) => all.map((e) => getComputedStyle(e).whiteSpace))).toEqual(["normal", "normal", "normal"]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  });
});

test.describe("BackupCard", () => {
  const demo = (page: Page) => stage(page, "BackupCardBasic");
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const dialog = (page: Page) => page.getByRole("dialog");
  const exportButton = (page: Page) => demo(page).getByRole("button", { name: "Export settings" });
  const importButton = (page: Page) => demo(page).getByRole("button", { name: "Import settings" });
  const PLAIN = JSON.stringify({ app: "Bravo", locked: false, settings: { theme: "dark" } });
  const LOCKED = JSON.stringify({ app: "Bravo", locked: true, settings: { theme: "dark" } });

  // Playwright intercepts the picker only while something listens for it, and
  // switching that on finishes after the call returns. Under load a second
  // pick's click can beat it, so one listener keeps it on for the whole test.
  test.beforeEach(({ page }) => {
    page.on("filechooser", () => {});
  });

  async function pick(page: Page, name: string, text: string) {
    const chooser = page.waitForEvent("filechooser");
    await importButton(page).click();
    await (await chooser).setFiles({ name, mimeType: "application/json", buffer: Buffer.from(text) });
    await expect(dialog(page)).toBeVisible();
  }

  test("[backup-card-rest] Export and Import stand side by side at the card's end, both neutral", async ({ page }) => {
    await open(page, "/components/backup-card");
    const a = (await exportButton(page).boundingBox())!;
    const b = (await importButton(page).boundingBox())!;
    expect(Math.abs(a.y + a.height / 2 - (b.y + b.height / 2))).toBeLessThan(2);
    expect(b.x).toBeGreaterThan(a.x);
    const card = (await demo(page).locator('[data-glim="BackupCard"]').boundingBox())!;
    expect(card.x + card.width - (b.x + b.width)).toBeLessThan(40);
    await expect(exportButton(page)).toHaveClass(/glim-btn-neutral/);
    await expect(importButton(page)).toHaveClass(/glim-btn-neutral/);
  });

  for (const [width, lines] of [[412, 1], [390, 2]] as const) {
    test(`[backup-card-row] at ${width} Export and Import keep their glyphs on ${lines === 1 ? "one line" : "two lines"}, their words whole`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page, "/components/backup-card");
      const row = await stage(page, "BackupCardBasic").evaluate((d) => {
        const buttons = [...d.querySelectorAll(".glim-backup-actions .glim-btn")];
        return {
          lines: new Set(buttons.map((b) => Math.round(b.getBoundingClientRect().top))).size,
          whole: buttons.every((b) => b.scrollWidth <= b.clientWidth),
          glyphs: buttons.filter((b) => b.querySelector(".glim-btn-glyph")!.getClientRects().length).length,
        };
      });
      expect(row).toEqual({ lines, whole: true, glyphs: 2 });
    });
  }

  test("[backup-card-export-ask] the export window asks its question, and Cancel saves nothing", async ({ page }) => {
    await open(page, "/components/backup-card");
    await exportButton(page).click();
    await expect(dialog(page).locator(".glim-modal-question")).toHaveText("Write all settings to one file?");
    await expect(dialog(page).locator(".glim-modal-text")).toContainText("optional");
    await expect(dialog(page).locator('input[type="password"]')).toHaveCount(2);
    await expect(dialog(page).getByRole("button", { name: "Export settings" })).toBeEnabled();
    await dialog(page).getByRole("button", { name: "Cancel" }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("Nothing yet.");
  });

  test("[backup-card-export-plain] an empty password exports the file under the app's name and the day", async ({ page }) => {
    await open(page, "/components/backup-card");
    await exportButton(page).click();
    const download = page.waitForEvent("download");
    await dialog(page).getByRole("button", { name: "Export settings" }).click();
    expect((await download).suggestedFilename()).toMatch(/^bravo-\d{4}-\d{2}-\d{2}\.json$/);
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("Exported without a password.");
  });

  test("[backup-card-export-password] a password is asked for twice and exported once both agree", async ({ page }) => {
    await open(page, "/components/backup-card");
    await exportButton(page).click();
    const go = dialog(page).getByRole("button", { name: "Export settings" });
    await dialog(page).locator('input[type="password"]').nth(1).fill("castle-keep");
    await expect(go).toBeDisabled();
    await dialog(page).locator('input[type="password"]').nth(1).fill("");
    await expect(go).toBeEnabled();
    await dialog(page).locator('input[type="password"]').first().fill("castle-keep");
    await expect(go).toBeDisabled();
    await dialog(page).locator('input[type="password"]').nth(1).fill("castle-kee");
    await expect(go).toBeDisabled();
    await dialog(page).locator('input[type="password"]').nth(1).fill("castle-keep");
    await expect(go).toBeEnabled();
    const download = page.waitForEvent("download");
    await go.click();
    await download;
    await expect(said(page)).toHaveText("Exported with a password.");
  });

  test("[backup-card-import-confirm] a picked file is named in the question, and only Import hands it on", async ({ page }) => {
    await open(page, "/components/backup-card");
    await pick(page, "bravo-plain.json", PLAIN);
    await expect(dialog(page).locator(".glim-modal-question")).toContainText("bravo-plain.json");
    await expect(dialog(page).locator('input[type="password"]')).toHaveCount(0);
    await dialog(page).getByRole("button", { name: "Cancel" }).click();
    await expect(said(page)).toHaveText("Nothing yet.");
    await pick(page, "bravo-plain.json", PLAIN);
    await dialog(page).getByRole("button", { name: "Import settings" }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("Imported bravo-plain.json.");
  });

  test("[backup-card-import-locked] a locked file asks for its password and asks again when it is wrong", async ({ page }) => {
    await open(page, "/components/backup-card");
    await pick(page, "bravo-locked.json", LOCKED);
    const field = dialog(page).locator('input[type="password"]');
    const go = dialog(page).getByRole("button", { name: "Import settings" });
    await expect(field).toHaveCount(1);
    await expect(dialog(page).locator(".glim-field-note")).toHaveText("This file has a password. Enter it to import the settings.");
    await expect(go).toBeDisabled();
    await field.fill("wrong");
    await go.click();
    await expect(dialog(page).locator(".glim-field-error")).toHaveText("That password doesn't open this file.");
    await expect(said(page)).toHaveText("Nothing yet.");
    await dialog(page).locator('input[type="password"]').fill("castle-keep");
    await dialog(page).getByRole("button", { name: "Import settings" }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("Imported bravo-locked.json.");
  });

  test("[backup-card-enter] Enter in a password field presses the window's own button", async ({ page }) => {
    await open(page, "/components/backup-card");
    const field = dialog(page).locator('input[type="password"]');
    await exportButton(page).click();
    await field.first().fill("castle-keep");
    await field.first().press("Enter");
    await expect(dialog(page)).toBeVisible();
    await expect(said(page)).toHaveText("Nothing yet.");
    await field.nth(1).fill("castle-keep");
    await expect(dialog(page).getByRole("button", { name: "Export settings" })).toBeEnabled();
    const download = page.waitForEvent("download");
    await field.nth(1).press("Enter");
    await download;
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("Exported with a password.");
    await pick(page, "bravo-locked.json", LOCKED);
    await field.press("Enter");
    await expect(dialog(page)).toBeVisible();
    await field.fill("castle-keep");
    await expect(dialog(page).getByRole("button", { name: "Import settings" })).toBeEnabled();
    await field.press("Enter");
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(page)).toHaveText("Imported bravo-locked.json.");
  });

  test("[backup-card-failed] a refused import says why under the buttons", async ({ page }) => {
    await open(page, "/components/backup-card");
    await pick(page, "notes.txt", "shopping list");
    await dialog(page).getByRole("button", { name: "Import settings" }).click();
    const alert = demo(page).getByRole("alert");
    await expect(alert).toHaveText("That file is not a Bravo backup.");
    const box = (await alert.boundingBox())!;
    const button = (await importButton(page).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(button.y + button.height);
  });

  test("[backup-card-phone] the card and its windows fit a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/backup-card");
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(await wide()).toBe(false);
    await exportButton(page).click();
    await dialog(page).locator('input[type="password"]').first().fill("castle-keep");
    const card = (await dialog(page).boundingBox())!;
    expect(card.x).toBeGreaterThanOrEqual(0);
    expect(card.x + card.width).toBeLessThanOrEqual(390);
    expect(await wide()).toBe(false);
  });

  test.describe("checked", () => {
    const checked = (page: Page) => stage(page, "BackupCardChecked");
    const told = (page: Page) => checked(page).locator('[data-hook="said"]');
    const SEALED = JSON.stringify({ app: "Bravo", locked: false, sealed: true, settings: { theme: "dark" } });

    async function pickInto(page: Page, name: string, text: string, mimeType = "application/json") {
      const chooser = page.waitForEvent("filechooser");
      await checked(page).getByRole("button", { name: "Import settings" }).click();
      const picker = await chooser;
      await picker.setFiles({ name, mimeType, buffer: Buffer.from(text) });
      await expect(dialog(page)).toBeVisible();
    }

    test("[backup-card-seal] a sealed export needs no password and keeps its own ending", async ({ page }) => {
      await open(page, "/components/backup-card");
      await checked(page).getByRole("button", { name: "Export settings" }).click();
      const seal = dialog(page).getByRole("switch", { name: "Seal with the key of Bravo" });
      await expect(seal).not.toBeChecked();
      await expect(dialog(page).locator('input[type="password"]')).toHaveCount(2);
      await seal.click();
      await expect(dialog(page).locator('input[type="password"]')).toHaveCount(0);
      await expect(dialog(page).locator(".glim-modal-text")).toHaveCount(0);
      await expect(dialog(page).locator(".glim-info-icon")).toHaveAttribute("aria-label", /^Only an instance of Bravo with the same key/);
      const download = page.waitForEvent("download");
      await dialog(page).getByRole("button", { name: "Export settings" }).click();
      expect((await download).suggestedFilename()).toMatch(/^bravo-\d{4}-\d{2}-\d{2}\.sealed$/);
      await expect(told(page)).toHaveText("Exported sealed.");
    });

    test("[backup-card-archive] Import offers zip and sealed files and hands the file on whole", async ({ page }) => {
      await open(page, "/components/backup-card");
      await expect(checked(page).locator('input[type="file"]')).toHaveAttribute("accept", ".json,.sealed,.zip");
      await expect(demo(page).locator('input[type="file"]')).toHaveAttribute("accept", ".json,application/json");
      await pickInto(page, "bravo.zip", PLAIN, "application/zip");
      await expect(dialog(page).locator(".glim-backup-report li").last()).toHaveText(`Read from ${Buffer.byteLength(PLAIN)} bytes`);
    });

    test("[backup-card-secret] a file sealed by another instance asks for its key in the app's words", async ({ page }) => {
      await open(page, "/components/backup-card");
      await pickInto(page, "bravo.sealed", SEALED, "application/octet-stream");
      const field = dialog(page).locator('input[type="password"]');
      await expect(dialog(page).locator(".glim-field-row-label")).toHaveText("App key");
      await expect(dialog(page).locator(".glim-field-note")).toHaveText("Another instance of Bravo sealed this file. Enter its app key to open it.");
      await expect(dialog(page).locator(".glim-modal-question")).toHaveCount(0);
      await field.fill("castle-keep");
      await dialog(page).getByRole("button", { name: "Import settings" }).click();
      await expect(dialog(page).locator(".glim-field-error")).toHaveText("That key doesn't open this file.");
      await dialog(page).locator('input[type="password"]').fill("bravo-key");
      await dialog(page).getByRole("button", { name: "Import settings" }).click();
      await expect(dialog(page).locator(".glim-backup-report li")).toHaveCount(3);
      await dialog(page).getByRole("button", { name: "Import settings" }).click();
      await expect(told(page)).toHaveText("Imported bravo.sealed.");
    });

    test("[backup-card-check] the report stands under one question and only Import goes on", async ({ page }) => {
      await open(page, "/components/backup-card");
      await pickInto(page, "bravo-plain.json", PLAIN);
      await expect(dialog(page).locator(".glim-modal-question")).toHaveText("Here is what bravo-plain.json holds. Import these settings in place of the current ones?");
      await expect(dialog(page).locator(".glim-backup-report li")).toHaveText(["Theme: dark", "Language: English", `Read from ${Buffer.byteLength(PLAIN)} bytes`]);
      await dialog(page).getByRole("button", { name: "Cancel" }).click();
      await expect(dialog(page)).toHaveCount(0);
      await expect(told(page)).toHaveText("Nothing yet.");
      await pickInto(page, "bravo-plain.json", PLAIN);
      await dialog(page).getByRole("button", { name: "Import settings" }).click();
      await expect(dialog(page)).toHaveCount(0);
      await expect(told(page)).toHaveText("Imported bravo-plain.json.");
    });
  });
});

test.describe("RelayCard", () => {
  const demo = (page: Page) => stage(page, "RelayCardBasic");
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const state = (page: Page) => demo(page).locator('[data-relay="state"]');
  const sentence = (page: Page) => demo(page).locator('[data-relay="said"]');
  const count = (page: Page) => demo(page).locator('[data-relay="count"]');
  const pick = (page: Page, name: string) => demo(page).getByRole("radio", { name, exact: true }).click();
  const more = (page: Page) => page.getByRole("dialog");
  const openMore = async (page: Page, title: string) => {
    await demo(page).getByRole("button", { name: "Info & setup" }).click();
    await expect(page.getByRole("dialog", { name: title })).toBeVisible();
  };

  test("[relay-ways] three ways in one picker, each with its glyph", async ({ page }) => {
    await open(page, "/components/relay-card");
    const ways = demo(page).getByRole("radio");
    await expect(ways).toHaveText(["ParleyPort", "Self-hosted", "This instance"]);
    for (const way of await ways.all()) await expect(way.locator(".glim-relay-glyph svg")).toHaveCount(1);
    await expect(ways.first()).toHaveAttribute("aria-checked", "true");
    await pick(page, "Self-hosted");
    await expect(said(page)).toHaveText("Way: own");
    await expect(demo(page).getByRole("radio", { name: "Self-hosted" })).toHaveAttribute("aria-checked", "true");
  });

  test("[relay-state] the badge in the picture's top right corner and the sentence under the picture say what holds", async ({ page }) => {
    await open(page, "/components/relay-card");
    await expect(state(page)).toHaveText("Connected");
    await expect(sentence(page)).toHaveText("Your instances reach each other through ParleyPort.");
    await pick(page, "Self-hosted");
    await expect(state(page)).toHaveText("No connection");
    await expect(sentence(page)).toHaveText("Your ParleyPort at relay.example.org:8760 is not answering.");
    await pick(page, "This instance");
    await expect(state(page)).toHaveText("Connected");
    await expect(sentence(page)).toHaveText("Your instances reach each other through this instance.");
    await expect(demo(page).locator('[data-relay="picture"] [data-relay="state"]')).toHaveCount(1);
    for (const width of [1280, 420]) {
      await page.setViewportSize({ width, height: 900 });
      const pic = (await demo(page).locator('[data-relay="picture"]').boundingBox())!;
      const badge = (await state(page).boundingBox())!;
      expect(badge.y - pic.y).toBeGreaterThan(0);
      expect(badge.y - pic.y).toBeLessThan(32);
      expect(pic.x + pic.width - (badge.x + badge.width)).toBeGreaterThan(0);
      expect(pic.x + pic.width - (badge.x + badge.width)).toBeLessThan(32);
    }
  });

  test("[relay-way] the card says what the picked way is, and only ParleyPort names its limits", async ({ page }) => {
    await open(page, "/components/relay-card");
    const way = demo(page).locator('.glim-relay-side [data-relay="way"] p');
    await expect(way).toHaveText(["The project runs ParleyPort free of charge.", "Up to 5 MB/s and 2 GB a day for each group of paired instances."]);
    await pick(page, "Self-hosted");
    await expect(way).toHaveText(["You run ParleyPort yourself instead of using the project's relay."]);
    expect((await demo(page).locator('.glim-relay-side > :not([data-relay="count"])').allTextContents()).join(" ")).not.toMatch(/MB\/s|limit/i);
    await expect(count(page)).toHaveText("No data limit, your own relay has no limit.");
    await pick(page, "This instance");
    await expect(way).toHaveText(["This instance serves your group as its relay. The others switch to it on their own."]);
    expect((await demo(page).locator('.glim-relay-side > :not([data-relay="count"])').allTextContents()).join(" ")).not.toMatch(/MB\/s|limit/i);
    await expect(count(page)).toHaveText("No data limit, your instances reach each other directly over Yggdrasil.");
  });

  test("[relay-via] badges beside the state name the ways the reached members take", async ({ page }) => {
    await open(page, "/components/relay-card");
    const via = demo(page).locator('[data-relay="picture"] [data-relay="via"]');
    await expect(via).toHaveText(["Direct on the same network", "Via the relay"]);
    await expect(via.locator(".glim-badge").first()).toHaveClass(/glim-badge--ok/);
    await expect(via.locator(".glim-badge").last()).toHaveClass(/glim-badge--warn/);
    const state = (await demo(page).locator('[data-relay="state"]').boundingBox())!;
    const last = (await via.last().boundingBox())!;
    expect(last.x + last.width).toBeLessThanOrEqual(state.x);
    expect(Math.abs(last.y + last.height / 2 - (state.y + state.height / 2))).toBeLessThan(4);
    await pick(page, "Self-hosted");
    await expect(via).toHaveCount(0);
    await pick(page, "This instance");
    await expect(via).toHaveText(["Direct via Yggdrasil"]);
    await expect(via.locator(".glim-badge")).toHaveClass(/glim-badge--active/);
    expect((await demo(page).locator('.glim-relay-side > :not([data-relay="count"])').allTextContents()).join(" ")).not.toContain("Yggdrasil");
  });

  test("[relay-usage] today's traffic against ParleyPort's limit while a member goes through it, else no data limit and why", async ({ page }) => {
    await open(page, "/components/relay-card");
    await expect(count(page)).toHaveText("Transferred today: 340 MB of 2 GB");
    await expect(count(page).getByRole("meter")).toHaveAttribute("aria-valuenow", "17");
    await pick(page, "Self-hosted");
    await expect(count(page)).toHaveText("No data limit, your own relay has no limit.");
    await expect(count(page).getByRole("meter")).toHaveCount(0);
    await pick(page, "This instance");
    await expect(count(page)).toHaveText("No data limit, your instances reach each other directly over Yggdrasil.");
    await expect(count(page).getByRole("meter")).toHaveCount(0);
    const way = (await demo(page).locator('.glim-relay-side [data-relay="way"]').boundingBox())!;
    const line = (await count(page).boundingBox())!;
    expect(line.y).toBeGreaterThan(way.y + way.height - 1);
  });

  test("[relay-usage-unknown] ParleyPort without today's traffic draws no limit line, and an own relay keeps its line", async ({ page }) => {
    await open(page, "/components/relay-card");
    const direct = stage(page, "RelayCardDirect");
    const line = direct.locator('[data-relay="count"]');
    await expect(line).toHaveText("No data limit, your own relay has no limit.");
    await direct.getByRole("radio", { name: "ParleyPort", exact: true }).click();
    await expect(direct.getByRole("radio", { name: "ParleyPort", exact: true })).toHaveAttribute("aria-checked", "true");
    await expect(line).toHaveCount(0);
  });

  test("[relay-address] only the self-hosted way asks for an address", async ({ page }) => {
    await open(page, "/components/relay-card");
    const field = demo(page).getByLabel("Address of your ParleyPort");
    await expect(field).toHaveCount(0);
    await pick(page, "Self-hosted");
    await expect(field).toHaveValue("relay.example.org:8760");
    await expect(field).toHaveAttribute("placeholder", "relay.example.org:8760");
    await expect(field).not.toHaveAttribute("aria-invalid", "true");
    await field.fill("");
    await expect(said(page)).toHaveText("Address: ");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("Address missing");
    await expect(demo(page).locator('[data-relay="address"]')).toContainText("Address missing");
    await expect(state(page)).toHaveText("No connection");
    await expect(sentence(page)).toHaveText("Enter the address of your ParleyPort.");
    await pick(page, "This instance");
    await expect(field).toHaveCount(0);
  });

  test("[relay-address] Address missing stands right under the field in a wide card", async ({ page }) => {
    await page.setViewportSize({ width: 1983, height: 1000 });
    await open(page, "/components/relay-card");
    await pick(page, "Self-hosted");
    const field = demo(page).getByLabel("Address of your ParleyPort");
    await field.fill("");
    const box = (l: Locator) => l.evaluate((e) => e.getBoundingClientRect().toJSON() as DOMRect);
    const line = demo(page).locator('[data-relay="address"] .glim-field-error');
    await line.evaluate((e) => Promise.all(e.getAnimations().map((a) => a.finished)));
    expect((await box(line.locator("svg"))).top - (await box(field)).bottom).toBeLessThan(16);
  });

  test("[relay-serve-address] This instance asks for its address from outside and stays off the picture until it has one", async ({ page }) => {
    await open(page, "/components/relay-card");
    const serves = stage(page, "RelayCardServes");
    const field = serves.getByLabel("Address of this instance from outside");
    const way = serves.locator('.glim-relay-side [data-relay="way"] p');
    const line = serves.locator('[data-relay="count"]');
    await expect(field).toHaveAttribute("placeholder", "https://bravo.example.org");
    await expect(field).toHaveAccessibleDescription("Address missing");
    await expect(way).toHaveText(["This instance serves your group as its relay once you enter its address from outside. The others then switch to it on their own."]);
    await expect(serves.locator('[data-relay="said"]')).toHaveText("Your instances reach each other through ParleyPort.");
    await expect(line).toHaveText("Transferred today: 340 MB of 2 GB");
    await serves.getByRole("button", { name: "Info & setup" }).click();
    const window = page.getByRole("dialog", { name: "All about this instance's relay" });
    await expect(window.locator('[data-relay="setup"] li').last()).toContainText("once you enter its address from outside");
    await window.getByRole("button", { name: "Close" }).click();
    await field.pressSequentially("https://nas.example.org");
    await expect(field).toHaveValue("https://nas.example.org");
    await expect(field).toBeFocused();
    await expect(field).not.toHaveAttribute("aria-invalid", "true");
    await expect(way).toHaveText(["This instance serves your group as its relay. The others switch to it on their own."]);
    await expect(serves.locator('[data-relay="said"]')).toHaveText("Your instances reach each other through this instance.");
    await expect(line).toHaveText("No data limit, your own relay has no limit.");
    await field.fill("http://nas.example.org");
    await expect(serves.locator('[data-relay="address"] [data-glim="Notice"]')).toContainText("crosses the network in plain text");
    await serves.getByRole("radio", { name: "ParleyPort", exact: true }).click();
    await expect(field).toHaveCount(0);
    await pick(page, "This instance");
    await expect(demo(page).locator('[data-relay="address"]')).toHaveCount(0);
  });

  test("[relay-plaintext] an address without TLS gets a warning that can be dismissed for that address", async ({ page }) => {
    await open(page, "/components/relay-card");
    await pick(page, "Self-hosted");
    const field = demo(page).getByLabel("Address of your ParleyPort");
    const warning = demo(page).locator('[data-relay="address"] [data-glim="Notice"]');
    await field.fill("ws://192.168.1.5:8080");
    await expect(said(page)).toHaveText("Address: ws://192.168.1.5:8080");
    await expect(warning).toContainText("crosses the network in plain text");
    await expect(warning).toHaveClass(/glim-notice--warn/);
    await warning.getByRole("button", { name: "Dismiss notice" }).click();
    await expect(warning).toHaveCount(0);
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.endsWith("notice-relay-plaintext-ws://192.168.1.5:8080")).length)).toBe(1);
    await field.fill("ws://192.168.1.6:8080");
    await expect(warning).toContainText("crosses the network in plain text");
    await field.fill("ws://192.168.1.5:8080");
    await expect(warning).toHaveCount(0);
    await field.fill("wss://relay.example.org");
    await expect(warning).toHaveCount(0);
  });

  test("[relay-proxy] the self-hosted way offers a SOCKS5 proxy where the app takes one", async ({ page }) => {
    await open(page, "/components/relay-card");
    const field = demo(page).getByLabel("SOCKS5 proxy (optional)");
    await expect(field).toHaveCount(0);
    await pick(page, "Self-hosted");
    await expect(field).toHaveValue("");
    await expect(field).toHaveAttribute("placeholder", "socks5h://127.0.0.1:9050");
    await expect(field).toHaveAttribute("spellcheck", "false");
    const hint = "For Tor or another SOCKS5 proxy. Leave it empty to connect directly.";
    const control = demo(page).locator('[data-relay="proxy"]');
    await expect(control.locator('[data-glim="InfoBubble"]')).toHaveAttribute("aria-label", hint);
    await expect(control.locator(".glim-field-note")).toHaveCount(0);
    const address = (await demo(page).getByLabel("Address of your ParleyPort").boundingBox())!;
    const proxy = (await field.boundingBox())!;
    expect(proxy.height).toBeCloseTo(address.height, 0);
    await field.fill("socks5h://127.0.0.1:9050");
    await expect(said(page)).toHaveText("Proxy: socks5h://127.0.0.1:9050");
    await expect(field).toHaveValue("socks5h://127.0.0.1:9050");
    await pick(page, "This instance");
    await expect(field).toHaveCount(0);
    const direct = stage(page, "RelayCardDirect");
    await expect(direct.getByLabel("Address of your ParleyPort")).toBeVisible();
    await expect(direct.getByLabel("SOCKS5 proxy (optional)")).toHaveCount(0);
  });

  test("[relay-fields] in a wide card a line under a field never squeezes the fields", async ({ page }) => {
    await page.setViewportSize({ width: 2029, height: 1100 });
    await open(page, "/components/relay-card");
    await pick(page, "Self-hosted");
    await demo(page).getByLabel("Address of your ParleyPort").fill("");
    await expect(demo(page).locator('[data-relay="address"]')).toContainText("Address missing");
    const button = (await demo(page).getByRole("button", { name: "Check again" }).boundingBox())!;
    for (const name of ["Address of your ParleyPort", "SOCKS5 proxy (optional)"]) {
      const field = (await demo(page).getByLabel(name).boundingBox())!;
      expect(field.height).toBeCloseTo(button.height, 0);
    }
  });

  test("[relay-check-again] Check again tells the app and runs busy while the check lasts", async ({ page }) => {
    await open(page, "/components/relay-card");
    const again = demo(page).getByRole("button", { name: "Check again" });
    await expect(demo(page).locator(".glim-relay-foot").getByRole("button")).toHaveText(["Check again", "Info & setup"]);
    await again.click();
    await expect(said(page)).toHaveText("Checked again");
    await expect(again).toHaveAttribute("aria-busy", "true");
    await expect(state(page)).toHaveText("Checking");
    await expect(sentence(page)).toHaveText("Checking the connection.");
    await expect(again).not.toHaveAttribute("aria-busy", "true");
    await expect(state(page)).toHaveText("Connected");
  });

  test("[relay-window] Info & setup opens a window named after the way, with the way on top and Info and Setup side by side under it", async ({ page }) => {
    await open(page, "/components/relay-card");
    const yggdrasil: Record<string, RegExp> = {
      ParleyPort: /counts toward the relay's limit\.$/,
      "Self-hosted": /node of your ParleyPort\. They find a direct path past it when your ParleyPort can also be reached over UDP\.$/,
      "This instance": /node of the instance that is the relay\.$/,
    };
    for (const [name, title] of [
      ["ParleyPort", "All about the project's relay"],
      ["Self-hosted", "All about your self-hosted relay"],
      ["This instance", "All about this instance's relay"],
    ]) {
      await pick(page, name);
      await openMore(page, title);
      const parts = await more(page).locator("[data-relay]").evaluateAll((all) => all.map((e) => e.getAttribute("data-relay")));
      expect(parts.filter((p) => p !== "command")).toEqual(["way", "routes", "e2e", "sees", "hidden", "setup", "check"]);
      const groups = more(page).locator("[data-relay-group]");
      await expect(groups).toHaveCount(2);
      await expect(groups.locator(".glim-relay-group-head")).toHaveText(["Info", "Setup"]);
      await expect(groups.locator('[data-relay="way"]')).toHaveCount(0);
      await expect(groups.first().locator("[data-relay]")).toHaveCount(4);
      await expect(more(page).locator('[data-relay="e2e"]')).not.toHaveClass(/glim-relay-box/);
      await expect(more(page).locator('.glim-relay-box:has([data-relay="sees"]):has([data-relay="hidden"])')).toHaveCount(1);
      await expect(more(page).locator('[data-relay="routes"] li')).toHaveCount(3);
      await expect(more(page).locator('[data-relay="routes"] li').nth(1)).toContainText(yggdrasil[name]);
      await expect(more(page).locator('[data-relay="sees"] li')).toHaveText(["Which instance a message is for", "How big it is and when it arrives", "The IP addresses of your instances"]);
      await expect(more(page).locator('[data-relay="hidden"] li')).toHaveText(["What your instances send each other", "Your files", "Your twelve words"]);
      await more(page).getByRole("button", { name: "Close" }).click();
      await expect(more(page)).toHaveCount(0);
    }
  });

  test("[relay-window] the way spans the window above the two groups, which stand side by side when wide and Info first on a phone", async ({ page }) => {
    await open(page, "/components/relay-card");
    await openMore(page, "All about the project's relay");
    const way = more(page).locator('[data-relay="way"]');
    const [info, setup] = [more(page).locator('[data-relay-group="info"]'), more(page).locator('[data-relay-group="setup"]')];
    const spans = async () => {
      const [w, i, s] = [(await way.boundingBox())!, (await info.boundingBox())!, (await setup.boundingBox())!];
      expect(Math.abs(w.x - i.x)).toBeLessThan(2);
      expect(Math.abs(w.x + w.width - Math.max(i.x + i.width, s.x + s.width))).toBeLessThan(2);
      expect(i.y).toBeGreaterThan(w.y + w.height + 7);
      return [i, s];
    };
    const wide = await spans();
    expect(Math.abs(wide[0].y - wide[1].y)).toBeLessThan(2);
    expect(wide[1].x).toBeGreaterThan(wide[0].x + wide[0].width - 1);
    await page.setViewportSize({ width: 420, height: 900 });
    const narrow = await spans();
    expect(narrow[1].y).toBeGreaterThan(narrow[0].y + narrow[0].height - 1);
  });

  test("[relay-setup] the setup steps fit the way", async ({ page }) => {
    await open(page, "/components/relay-card");
    const steps = () => more(page).locator('[data-relay="setup"] li');
    await openMore(page, "All about the project's relay");
    await expect(steps()).toHaveText([/There is nothing to set up/]);
    await more(page).getByRole("button", { name: "Close" }).click();
    await pick(page, "Self-hosted");
    await openMore(page, "All about your self-hosted relay");
    await expect(steps()).toHaveCount(3);
    await expect(steps().nth(1)).toContainText("open UDP as well: the port your instances dial (443 for an https address), forwarded to 8760/udp.");
    await expect(steps().last()).toContainText("Enter its address on the card under “Address of your ParleyPort”.");
    await more(page).getByRole("button", { name: "Close" }).click();
    await pick(page, "This instance");
    await openMore(page, "All about this instance's relay");
    await expect(steps()).toHaveCount(3);
    await expect(steps().nth(1)).toContainText("/relay/connect");
    const logo = more(page).locator('[data-relay="way"] .glim-relay-way-mark img');
    await expect(logo).toHaveCount(1);
    expect(await logo.getAttribute("src")).toBe(await demo(page).locator('[data-relay="picture"] image').first().getAttribute("href"));
  });

  test("[relay-command] the self-hosted setup carries the Docker command to copy", async ({ page, context, browserName }) => {
    if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, "/components/relay-card");
    await openMore(page, "All about the project's relay");
    await expect(more(page).locator('[data-relay="command"]')).toHaveCount(0);
    await more(page).getByRole("button", { name: "Close" }).click();
    await pick(page, "Self-hosted");
    await openMore(page, "All about your self-hosted relay");
    const command = more(page).locator('[data-relay="setup"] li').first().locator('[data-relay="command"]');
    await expect(more(page).getByRole("button", { name: "Close" })).toBeFocused();
    expect(await command.getByRole("textbox").evaluate((f) => f.scrollLeft)).toBe(0);
    await expect(command.getByRole("textbox", { name: "Docker command for ParleyPort" })).toHaveValue(/^docker run -d --name parleyport /);
    await command.getByRole("button", { name: "Copy" }).click();
    await expect(command.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^docker run /);
  });

  test("[relay-window-fit] the window stays inside the screen and its body scrolls", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await open(page, "/components/relay-card");
    await pick(page, "Self-hosted");
    await openMore(page, "All about your self-hosted relay");
    const box = (await more(page).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(600);
    const body = more(page).locator(".glim-modal-body");
    expect(await body.evaluate((b) => b.scrollHeight > b.clientHeight)).toBe(true);
  });

  test("[relay-picture] the picture draws the way and is described", async ({ page }) => {
    await open(page, "/components/relay-card");
    const picture = demo(page).locator(".glim-relay-picture");
    await expect(picture).toHaveAttribute("role", "img");
    await expect(picture).toHaveAttribute("aria-label", /^Two instances in different networks talk through the relay/);
    await expect(picture.locator('[data-relay-node="relay"]')).toHaveCount(1);
    await expect(picture.locator(".glim-relay-name")).toHaveText("ParleyPort");
    await pick(page, "Self-hosted");
    await expect(picture.locator(".glim-relay-name")).toHaveText("ParleyPort");
    await expect(picture.locator(".glim-relay-pill-text")).toHaveText("self-hosted");
    await pick(page, "This instance");
    await expect(picture).toHaveAttribute("aria-label", /^One Bravo is the relay itself/);
    await expect(picture.locator('[data-relay-node="relay"]')).toHaveCount(0);
  });

  test("[relay-follows] while another instance serves the relay the card speaks of that one", async ({ page }) => {
    await open(page, "/components/relay-card");
    const card = stage(page, "RelayCardFollows");
    const home = (side: string) => card.locator(`.glim-relay-home [data-relay-node="${side}"]`);
    for (const name of ["ParleyPort", "Self-hosted"]) {
      await card.getByRole("radio", { name, exact: true }).click();
      await expect(card.getByRole("radio", { name, exact: true })).toHaveAttribute("aria-checked", "true");
      await expect(home("there")).toHaveCount(1);
      await expect(card.locator('[data-relay-node="relay"]')).toHaveCount(0);
      await expect(card.locator('[data-relay="said"]')).toHaveText("Your instances reach each other through your instance Cellar.");
      await expect(card.locator('.glim-relay-side [data-relay="way"] p')).toHaveText(["Your instance Cellar serves your group as its relay. The others switch to it on their own."]);
      await expect(card.locator('[data-relay="count"]')).toHaveText("No data limit, your own relay has no limit.");
    }
    await card.getByLabel("Address of your ParleyPort").fill("");
    await expect(card.locator('[data-relay="state"]')).toHaveText("Connected");
    await card.getByRole("button", { name: "Info & setup" }).click();
    const more = page.getByRole("dialog", { name: "All about the relay of Cellar" });
    await expect(more.locator(".glim-relay-way-head")).toHaveText("Cellar");
    await expect(more.locator(".glim-relay-way-mark img")).toHaveCount(1);
    await expect(more.locator('[data-relay="setup"] li')).toHaveCount(1);
    await more.getByRole("button", { name: "Close" }).click();
    await card.getByRole("radio", { name: "This instance", exact: true }).click();
    await expect(home("here")).toHaveCount(1);
    await expect(card.locator('[data-relay="said"]')).toHaveText("Your instances reach each other through this instance.");
  });

  test("[relay-mark] the picture draws the app's own mark for both instances", async ({ page }) => {
    await open(page, "/components/relay-card");
    for (const side of ["here", "there"]) {
      const node = demo(page).locator(`.glim-relay-picture [data-relay-node="${side}"]`);
      await expect(node.locator("image")).toHaveAttribute("href", /^data:image\/svg\+xml,/);
      await expect(node.locator("circle")).toHaveCount(0);
    }
  });

  test("[relay-still] without motion every letter rests in the picture, and with it they travel", async ({ page }) => {
    await open(page, "/components/relay-card");
    await relook(page, { motion: "off" });
    const picture = demo(page).locator(".glim-relay-picture");
    await expect(picture.locator(".glim-relay-parked").first()).toBeVisible();
    await relook(page, { motion: "wild" });
    await expect(picture.locator(".glim-relay-parked").first()).toBeHidden();
    expect(await picture.locator(".glim-relay-letter").first().evaluate((g) => getComputedStyle(g).animationName)).toBe("glim-relay-letter-in");
  });

  test("[relay-wide] a wide card sets the picture beside the controls", async ({ page }) => {
    await page.setViewportSize({ width: 1983, height: 1000 });
    await open(page, "/components/relay-card");
    const pic = (await demo(page).locator('[data-relay="picture"]').boundingBox())!;
    const side = (await demo(page).locator(".glim-relay-side").boundingBox())!;
    expect(side.x).toBeGreaterThanOrEqual(pic.x + pic.width);
    expect(Math.abs(side.y - pic.y)).toBeLessThan(4);
  });

  test("[relay-phone] the card and its window fit a phone without a sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/relay-card");
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    await expect(demo(page).locator(".glim-relay-picture")).toBeVisible();
    expect(await wide()).toBe(false);
    const pic = (await demo(page).locator('[data-relay="picture"]').boundingBox())!;
    expect((await demo(page).locator(".glim-relay-side").boundingBox())!.y).toBeGreaterThanOrEqual(pic.y + pic.height);
    await pick(page, "Self-hosted");
    await openMore(page, "All about your self-hosted relay");
    const box = (await more(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(await wide()).toBe(false);
  });
});

test.describe("SignInSceneChoice", () => {
  const demo = (page: Page) => stage(page, "SignInSceneChoiceBasic");
  const SCENES = ["Plain", "Paper cut", "Particles", "Stained glass"];
  const field = (page: Page) => demo(page).getByRole("button", { name: /^Sign-in screen: / });
  const panel = (page: Page) => demo(page).getByRole("dialog", { name: "Sign-in screen" });
  const shown = (page: Page) => panel(page).locator("[aria-live]");
  const picture = (page: Page) => panel(page).locator("canvas[data-shown]");
  const signIn = (page: Page) => demo(page).locator(".glim-signin");
  const password = (page: Page) => demo(page).getByLabel("Password", { exact: true });
  // The picture is out of sight a moment before the field hears of it, and a press in between still closes.
  const closed = async (page: Page) => {
    await expect(panel(page)).toHaveCount(0);
    await expect(field(page)).toHaveAttribute("aria-expanded", "false");
  };
  // Pressed in the page, since the app's page may lie over the field.
  const press = (at: Locator) => at.evaluate((el: HTMLElement) => el.click());
  const pick = async (page: Page, name: string) => {
    await press(field(page));
    const at = SCENES.indexOf((await shown(page).textContent())!);
    for (let by = (SCENES.indexOf(name) - at + 4) % 4; by > 0; by--) await press(panel(page).getByRole("button").last());
    await expect(shown(page)).toHaveText(name);
    await page.keyboard.press("Escape");
    await closed(page);
  };
  // The app's page the way an app shows it, over the whole window.
  const fill = (page: Page) =>
    page.addStyleTag({ content: ".scene-demo-page { position: fixed !important; inset: 0; z-index: 60; border-radius: 0 !important; } .scene-demo-page > * { height: 100dvh !important; }" });
  // Whether any pixel of the picture under the form differs from the page's ground.
  const under = (page: Page) =>
    signIn(page).evaluate((page) => {
      const canvas = page.querySelector<HTMLCanvasElement>(".glim-signin-scene-canvas")!;
      const frame = canvas.getBoundingClientRect();
      const scale = canvas.width / frame.width;
      const probe = document.createElement("canvas").getContext("2d")!;
      probe.fillStyle = getComputedStyle(page).backgroundColor;
      probe.fillRect(0, 0, 1, 1);
      const ground = probe.getImageData(0, 0, 1, 1).data;
      return [...page.querySelectorAll(".glim-signin-name, .glim-signin-form > *")].some((el) => {
        const r = el.getBoundingClientRect();
        const x = Math.max(0, r.x - frame.x);
        const y = Math.max(0, r.y - frame.y);
        const data = canvas.getContext("2d")!.getImageData(x * scale, y * scale, Math.min(r.width, frame.width - x) * scale, r.height * scale).data;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3]! > 8 && [0, 1, 2].some((c) => Math.abs(data[i + c]! - ground[c]!) * (data[i + 3]! / 255) > 10)) return true;
        }
        return false;
      });
    });
  const painted = (page: Page) => expect.poll(() => signIn(page).evaluate((el) => el.querySelector<HTMLCanvasElement>(".glim-signin-scene-canvas")?.getContext("2d")!.getImageData(0, 0, 400, 400).data.some((v) => v > 0))).toBe(true);

  test("[scene-field] the field names the chosen screen and opens on its picture", async ({ page }) => {
    await open(page, "/components/sign-in-scene");
    await expect(field(page)).toHaveAccessibleName("Sign-in screen: Paper cut");
    await expect(panel(page)).toHaveCount(0);
    await field(page).focus();
    await page.keyboard.press("Enter");
    await expect(field(page)).toHaveAttribute("aria-expanded", "true");
    await expect(shown(page)).toHaveText("Paper cut");
    await expect(picture(page)).toHaveAttribute("data-scene", "paper");
    await expect(panel(page).getByRole("button", { name: "Plain" })).toBeFocused();
  });

  test("[scene-page] an arrow picks the next screen and leaves the picture open", async ({ page }) => {
    await open(page, "/components/sign-in-scene");
    await field(page).click();
    for (const [scene, name] of [["grains", "Particles"], ["glass", "Stained glass"]] as const) {
      await panel(page).getByRole("button", { name }).click();
      await expect(signIn(page)).toHaveAttribute("data-scene", scene);
      await expect(picture(page)).toHaveAttribute("data-scene", scene);
      await expect(shown(page)).toHaveText(name);
    }
    await panel(page).getByRole("button", { name: "Plain" }).click();
    await expect(field(page)).toHaveAccessibleName("Sign-in screen: Plain");
    await expect(signIn(page)).not.toHaveAttribute("data-scene");
    await expect(signIn(page).locator(".glim-signin-scene")).toHaveCount(0);
    await panel(page).getByRole("button", { name: "Stained glass" }).click();
    await expect(shown(page)).toHaveText("Stained glass");
  });

  for (const dir of ["ltr", "rtl"] as const) {
    test(`[scene-keys] the arrow keys choose round the four, ${dir}`, async ({ page }) => {
      await open(page, "/components/sign-in-scene");
      await page.evaluate((d) => (document.documentElement.dir = d), dir);
      const [on, back] = dir === "ltr" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
      await field(page).focus();
      await page.keyboard.press("Enter");
      for (const [key, name] of [[on, "Particles"], ["ArrowDown", "Stained glass"], [on, "Plain"], [back, "Stained glass"], ["ArrowUp", "Particles"]] as const) {
        await page.keyboard.press(key);
        await expect(shown(page)).toHaveText(name);
      }
    });
  }

  test("[scene-close] Escape, a press beside it and a second press of the field close it", async ({ page }) => {
    await open(page, "/components/sign-in-scene");
    await field(page).focus();
    await page.keyboard.press("Enter");
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await closed(page);
    await expect(field(page)).toBeFocused();
    await field(page).click();
    await expect(panel(page)).toBeVisible();
    await page.mouse.click(5, 5);
    await closed(page);
    await field(page).click();
    await expect(panel(page)).toBeVisible();
    await field(page).click();
    await expect(panel(page)).toHaveCount(0);
    await page.waitForTimeout(100);
    await closed(page);
  });

  test("[scene-picture] every picture follows the theme", async ({ page }) => {
    await open(page, "/components/sign-in-scene", { theme: "dark" });
    await field(page).click();
    const corners = () =>
      panel(page).evaluate((el) => [...el.querySelectorAll("canvas")].map((c) => (c.width === 640 ? c.getContext("2d")!.getImageData(630, 350, 1, 1).data.slice(0, 3).reduce((a, b) => a + b) : -1)));
    await expect.poll(async () => (await corners()).filter((v) => v >= 0 && v < 200).length).toBe(4);
    await page.addStyleTag({ content: "* { transition: color 1s; }" });
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    await expect.poll(async () => (await corners()).filter((v) => v > 600).length).toBe(4);
  });

  test("[scene-size] the picture is 320 pixels wide and fits a narrow phone", async ({ page }) => {
    await open(page, "/components/sign-in-scene");
    await field(page).click();
    const box = () => picture(page).boundingBox();
    expect(await box()).toMatchObject({ width: 320, height: 180 });
    await page.setViewportSize({ width: 320, height: 640 });
    await expect.poll(async () => (await box())!.width).toBeLessThan(290);
    const { x, width } = (await panel(page).boundingBox())!;
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + width).toBeLessThanOrEqual(320);
  });

  test("[scene-form] the name stays the heading and the form lies free beside the picture", async ({ page }) => {
    await open(page, "/components/sign-in-scene");
    await fill(page);
    const name = signIn(page).getByRole("heading", { level: 1, name: "GlimStone" });
    await expect(name).toBeVisible();
    const card = signIn(page).locator(".glim-signin-card");
    expect(await card.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
    const logo = await signIn(page).locator(".glim-signin-scene-logo").boundingBox();
    const form = await card.boundingBox();
    expect(logo!.x + logo!.width).toBeLessThan(form!.x);
    await password(page).fill("wrong");
    await signIn(page).getByRole("button", { name: "Sign in" }).click();
    await expect(signIn(page).getByRole("alert")).toHaveText("That password is not right");
  });

  test("[scene-phone] the logo makes room for the form, and a tall form scrolls", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await open(page, "/components/sign-in-scene", { motion: "off" });
    const logo = () => signIn(page).locator(".glim-signin-scene-logo").boundingBox();
    const name = () => signIn(page).locator(".glim-signin-name").boundingBox();
    const small = (await logo())!;
    await fill(page);
    await expect.poll(async () => (await logo())!.height).toBeGreaterThan(small.height);
    const before = (await logo())!;
    expect(before.y + before.height).toBeLessThanOrEqual((await name())!.y);
    await signIn(page).getByRole("button", { name: "Forgot password?" }).click();
    await expect.poll(async () => (await logo())!.height).toBeLessThan(before.height);
    const after = (await logo())!;
    expect(after.y + after.height).toBeLessThanOrEqual((await name())!.y);
    await page.setViewportSize({ width: 390, height: 360 });
    await signIn(page).getByRole("button", { name: "Back" }).scrollIntoViewIfNeeded();
    await expect(signIn(page).getByRole("button", { name: "Back" })).toBeInViewport();
    await signIn(page).locator(".glim-signin-name").scrollIntoViewIfNeeded();
    await expect(signIn(page).locator(".glim-signin-name")).toBeInViewport();
  });

  test("[scene-finger] the picture follows a dragged finger, and the page stays", async ({ browser, browserName }) => {
    test.skip(browserName === "firefox", "Firefox has no touch emulation");
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await open(page, "/components/sign-in-scene", { motion: "off" });
    await painted(page);
    await fill(page);
    const card = signIn(page);
    await card.evaluate((el) => {
      const seen: string[] = [];
      Object.assign(window, { seen });
      for (const type of ["pointermove", "pointercancel"]) el.addEventListener(type, () => seen.push(type));
    });
    const touch = await context.newCDPSession(page);
    const drag = async (x: number, y: number, dx: number, dy: number) => {
      await page.evaluate(() => ((window as typeof window & { seen: string[] }).seen.length = 0));
      await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let i = 1; i <= 12; i++) {
        await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + dx * i, y: y + dy * i }] });
        await page.waitForTimeout(16);
      }
      await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      return page.evaluate(() => (window as typeof window & { seen: string[] }).seen);
    };
    for (const [dx, dy] of [[14, 0], [0, 14]] as const) {
      const seen = await drag(60, 120, dx, dy);
      expect(seen).not.toContain("pointercancel");
      expect(seen.length).toBeGreaterThan(6);
    }
    await card.getByRole("button", { name: "Forgot password?" }).click();
    await page.setViewportSize({ width: 390, height: 360 });
    await card.evaluate((el) => (el.scrollTop = 0));
    await drag(195, 200, 0, -8);
    await expect.poll(() => card.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await context.close();
  });

  test("[scene-clear] nothing of a still picture lies under the form", async ({ page }) => {
    await open(page, "/components/sign-in-scene", { motion: "off" });
    await fill(page);
    for (const size of [{ width: 1280, height: 720 }, { width: 820, height: 1100 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(size);
      for (const scene of ["Paper cut", "Stained glass"]) {
        await pick(page, scene);
        await painted(page);
        expect(await under(page), `${scene} at ${size.width}`).toBe(false);
      }
    }
  });

  for (const [motion, says] of [["wild", "a refusal shakes the form"], ["off", "at motion off a refusal moves nothing"]] as const) {
    test(`[scene-refused] ${says}`, async ({ page }) => {
      await open(page, "/components/sign-in-scene", { motion });
      await painted(page);
      await password(page).fill("wrong");
      // Pressed in the page, so a slow machine cannot spend the watch on the way to the button.
      const shaken = await signIn(page).evaluate(
        (el) =>
          new Promise<boolean>((done) => {
            el.querySelector<HTMLButtonElement>('[data-signin="submit"]')!.click();
            const until = performance.now() + 700;
            const look = () => {
              const on = el.querySelector(".glim-signin-form")!.getAnimations().length > 0;
              if (on || performance.now() > until) done(on);
              else requestAnimationFrame(look);
            };
            look();
          }),
      );
      expect(shaken).toBe(motion === "wild");
      await expect(signIn(page).getByRole("alert")).toHaveText("That password is not right");
    });
  }

  test("[scene-steady] the button stays in sight from the press to the refusal", async ({ page }) => {
    await open(page, "/components/sign-in-scene", { motion: "wild" });
    await painted(page);
    // The form has come in by then.
    await page.waitForTimeout(2000);
    await password(page).fill("wrong");
    // Read in the page after each frame, so a slow machine cannot miss the moment.
    const faintest = await signIn(page).evaluate(async (el) => {
      const button = () => el.querySelector<HTMLElement>('[data-signin="submit"]')!;
      const shown = () => {
        let part = 1;
        for (let at = button(); at !== el; at = at.parentElement!) part *= Number(getComputedStyle(at).opacity);
        return part;
      };
      button().click();
      let least = 1;
      for (const until = performance.now() + 1200; performance.now() < until; ) {
        await new Promise(requestAnimationFrame);
        least = Math.min(least, shown());
      }
      return least;
    });
    await expect(signIn(page).getByRole("alert")).toBeVisible();
    expect(faintest).toBe(1);
  });

  test("[scene-steady] a new step of the form still comes in", async ({ page }) => {
    await open(page, "/components/sign-in-scene", { motion: "wild" });
    await painted(page);
    await page.waitForTimeout(2000);
    const rises = await signIn(page).evaluate(async (el) => {
      el.querySelector<HTMLElement>('[data-signin="forgot"]')!.click();
      while (!el.querySelector('[data-signin="set-password"]')) await new Promise(requestAnimationFrame);
      return el.querySelector(".glim-signin-form")!.getAnimations({ subtree: true }).some((a) => "animationName" in a && a.animationName === "glim-signin-rise");
    });
    expect(rises).toBe(true);
  });

  for (const scene of SCENES.slice(1)) {
    test(`[scene-red] ${scene} turns red on a refusal and gets its colours back`, async ({ page }) => {
      await open(page, "/components/sign-in-scene", { motion: "wild" });
      await pick(page, scene);
      await painted(page);
      await page.waitForTimeout(2500);
      await password(page).fill("wrong");
      // Read in the page after each frame, so a slow machine cannot miss the second it lasts.
      const { before, most, after } = await signIn(page).evaluate(async (el) => {
        const canvas = el.querySelector<HTMLCanvasElement>(".glim-signin-scene-canvas")!;
        const red = () => {
          const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
          let sum = 0;
          for (let i = 0; i < data.length; i += 4) if (data[i + 3]! > 128) sum += Math.max(0, data[i]! - 1.6 * Math.max(data[i + 1]!, data[i + 2]!));
          return sum / (data.length / 4);
        };
        const frame = () => new Promise(requestAnimationFrame);
        const before = red();
        el.querySelector<HTMLButtonElement>('[data-signin="submit"]')!.click();
        let most = 0;
        for (const until = performance.now() + 5000; performance.now() < until && most <= before + 2; await frame()) most = red();
        for (const until = performance.now() + 4000; performance.now() < until && red() > before + 0.5; await frame());
        return { before, most, after: red() };
      });
      expect(most).toBeGreaterThan(before + 2);
      expect(after).toBeLessThanOrEqual(before + 0.5);
    });
  }

  test("[scene-burst] the particles fly apart to every side on a refusal and stay clear of the form", async ({ page }) => {
    await open(page, "/components/sign-in-scene", { motion: "wild" });
    await fill(page);
    await pick(page, "Particles");
    await painted(page);
    await page.waitForTimeout(3000);
    await password(page).fill("wrong");
    const { before, most, after, covered } = await signIn(page).evaluate(async (el) => {
      const canvas = el.querySelector<HTMLCanvasElement>(".glim-signin-scene-canvas")!;
      const logo = el.querySelector<HTMLElement>(".glim-signin-scene-logo")!;
      const form = el.querySelector<HTMLElement>(".glim-signin-card")!;
      const scale = canvas.width / canvas.clientWidth;
      // How many painted pixels lie further out than the logo, to each side, and how many under the form.
      const look = () => {
        const { data, width } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
        const r = (logo.offsetWidth / 2) * scale;
        const x0 = logo.offsetLeft * scale + r;
        const y0 = logo.offsetTop * scale + r;
        const out = [0, 0, 0, 0];
        let under = 0;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i]! < 200) continue;
          const at = (i - 3) / 4;
          const dx = (at % width) - x0;
          const dy = Math.floor(at / width) - y0;
          if (dx + x0 > form.offsetLeft * scale) under++;
          if (Math.hypot(dx, dy) > r) out[Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3]!++;
        }
        return { out, under };
      };
      const frame = () => new Promise(requestAnimationFrame);
      const before = look().out;
      el.querySelector<HTMLButtonElement>('[data-signin="submit"]')!.click();
      const most = [0, 0, 0, 0];
      let covered = 0;
      for (const until = performance.now() + 1200; performance.now() < until; await frame()) {
        const { out, under } = look();
        out.forEach((n, side) => (most[side] = Math.max(most[side]!, n)));
        covered = Math.max(covered, under);
      }
      await new Promise((done) => setTimeout(done, 2500));
      return { before, most, after: look().out, covered };
    });
    most.forEach((n, side) => expect(n, `side ${side}`).toBeGreaterThan(before[side]! + 500));
    after.forEach((n, side) => expect(n, `side ${side}`).toBeLessThan(before[side]! + 500));
    expect(covered).toBe(0);
  });

  test("[scene-red] the plain card's logo turns red on a refusal and gets its colours back", async ({ page }) => {
    await open(page, "/components/sign-in-scene", { motion: "wild" });
    await pick(page, "Plain");
    const logo = signIn(page).locator(".glim-signin-logo");
    const shades = async () => {
      const shot = (await logo.screenshot()).toString("base64");
      return page.evaluate(async (png) => {
        const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
        const g = new OffscreenCanvas(picture.width, picture.height).getContext("2d")!;
        g.drawImage(picture, 0, 0);
        const { data } = g.getImageData(0, 0, picture.width, picture.height);
        let red = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i]! > 90 && data[i]! > 1.6 * Math.max(data[i + 1]!, data[i + 2]!)) red++;
        return red / (data.length / 4);
      }, shot);
    };
    expect(await shades()).toBeLessThan(0.05);
    await password(page).fill("wrong");
    // Held in the middle, so the picture of it is taken in time.
    await signIn(page).evaluate(async (el) => {
      el.querySelector<HTMLButtonElement>('[data-signin="submit"]')!.click();
      const logo = el.querySelector(".glim-signin-logo")!;
      while (!logo.getAnimations().length) await new Promise(requestAnimationFrame);
      for (const a of logo.getAnimations()) {
        a.pause();
        a.currentTime = 300;
      }
    });
    expect(await shades()).toBeGreaterThan(0.25);
    await logo.evaluate((el) => el.getAnimations().forEach((a) => a.finish()));
    expect(await shades()).toBeLessThan(0.05);
  });

  for (const scene of SCENES.slice(1)) {
    test(`[scene-red] at motion off ${scene} keeps its colours`, async ({ page }) => {
      await open(page, "/components/sign-in-scene", { motion: "off" });
      await pick(page, scene);
      await painted(page);
      const red = () =>
        signIn(page).evaluate((el) => {
          const canvas = el.querySelector<HTMLCanvasElement>(".glim-signin-scene-canvas")!;
          const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
          let sum = 0;
          for (let i = 0; i < data.length; i += 4) if (data[i + 3]! > 128) sum += Math.max(0, data[i]! - 1.6 * Math.max(data[i + 1]!, data[i + 2]!));
          return sum / (data.length / 4);
        });
      const before = await red();
      await password(page).fill("wrong");
      await signIn(page).getByRole("button", { name: "Sign in" }).click();
      await expect(signIn(page).getByRole("alert")).toBeVisible();
      // The reason above the button makes the form taller, and the picture is drawn again for it.
      await page.waitForTimeout(300);
      expect(await red()).toBeLessThanOrEqual(before + 0.5);
    });
  }

  test("[scene-red] at motion off the plain logo keeps its colours", async ({ page }) => {
    await open(page, "/components/sign-in-scene", { motion: "off" });
    await pick(page, "Plain");
    await password(page).fill("wrong");
    await signIn(page).getByRole("button", { name: "Sign in" }).click();
    await expect(signIn(page).getByRole("alert")).toBeVisible();
    expect(await signIn(page).locator(".glim-signin-logo").evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  });

  test("[scene-open] the picture opens over the app, lets presses through and goes", async ({ page }) => {
    await open(page, "/components/sign-in-scene");
    await painted(page);
    await password(page).fill("letmein");
    const copy = page.evaluate(
      () =>
        new Promise<{ typed: string[]; pointers: string[] }>((done) => {
          new MutationObserver((_, watch) => {
            const over = document.querySelector<HTMLElement>(".glim-signin-opening");
            if (!over) return;
            watch.disconnect();
            done({ typed: [...over.querySelectorAll("input")].map((i) => i.value), pointers: [over, ...over.querySelectorAll("input, button")].map((el) => getComputedStyle(el).pointerEvents) });
          }).observe(document.body, { childList: true });
        }),
    );
    await signIn(page).getByRole("button", { name: "Sign in" }).click();
    const { typed, pointers } = await copy;
    expect(typed).toEqual(["•••••••"]);
    expect([...new Set(pointers)]).toEqual(["none"]);
    await expect(page.locator(".glim-signin-opening")).toHaveCount(0, { timeout: 2500 });
    await demo(page).getByRole("button", { name: "Sign out" }).click();
    await expect(password(page)).toBeVisible();
  });

  test("[scene-bar] the window bar stands still while the app comes up under it", async ({ page }) => {
    await open(page, "/components/sign-in-scene");
    await painted(page);
    const frame = demo(page).locator(".scene-demo-page");
    await frame.evaluate((el) => {
      const bar = document.createElement("div");
      bar.className = "glim-window-bar";
      // Solid puts the app in place of its box's first child, so the bar goes last.
      el.append(bar);
    });
    await password(page).fill("letmein");
    await signIn(page).getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator(".glim-signin-opening")).toHaveCount(1);
    const moving = await frame.evaluate((el) =>
      [el, ...el.children].filter((part) => part.getAnimations().some((a) => a.effect!.getTiming().duration === 800)).map((part) => part.classList[0]),
    );
    expect(moving).toEqual(["scene-demo-app"]);
  });

  for (const [calm, when] of [[false, "at motion off"], [true, "under reduced motion"]] as const) {
    test(`[scene-still] ${when} the picture stands and the app follows at once`, async ({ page }) => {
      if (calm) await page.emulateMedia({ reducedMotion: "reduce" });
      await open(page, "/components/sign-in-scene", calm ? {} : { motion: "off" });
      await painted(page);
      const shot = () => signIn(page).evaluate((el) => el.querySelector<HTMLCanvasElement>(".glim-signin-scene-canvas")!.toDataURL());
      const before = await shot();
      await page.mouse.move(500, 500);
      await page.waitForTimeout(200);
      expect((await shot()) === before).toBe(true);
      await password(page).fill("letmein");
      await signIn(page).getByRole("button", { name: "Sign in" }).click();
      await expect(demo(page).getByRole("button", { name: "Sign out" })).toBeVisible();
      await expect(page.locator(".glim-signin-opening")).toHaveCount(0);
    });
  }
});

test.describe("SignInTile", () => {
  const demo = (page: Page, name = "SignInTileBasic") => stage(page, name);
  const cardOf = (page: Page, card: string, name?: string) => demo(page, name).locator(`[data-signin-card="${card}"]`);
  const rowOf = (page: Page, row: string, name?: string) => demo(page, name).locator(`[data-signin-row="${row}"]`);
  const footOf = (page: Page, name?: string) => cardOf(page, "signIn", name).locator(".glim-signin-tile-body > .glim-empty-foot");
  const said = (page: Page, name?: string) => demo(page, name).locator('[data-hook="said"]');
  const dialog = (page: Page, name: string) => page.getByRole("dialog", { name });

  test("[signin-tile-below] a card of the app's own stands right under the sign-in card", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileEncryption";
    const cards = demo(page, name).locator(".glim-signin-tile > [data-signin-card]");
    await expect(cards).toHaveCount(3);
    expect(await cards.evaluateAll((els) => els.map((e) => e.getAttribute("data-signin-card")))).toEqual(["signIn", "encryption", "sessions"]);
    const hues = await cards.evaluateAll((els) => els.map((e) => (e as HTMLElement).style.getPropertyValue("--item-hue")));
    expect(hues).toEqual(["var(--rb-0)", "var(--rb-1)", "var(--rb-2)"]);
  });

  test("[signin-tile-cards] every card with one title", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const titles = ["Sign-in", "Sessions", "API tokens", "Sign-in services", "Accounts"];
    await expect(demo(page).locator("[data-signin-card] > .glim-panel-heading")).toHaveText(titles);
    for (const card of await demo(page).locator("[data-signin-card]").all()) await expect(card.locator(".glim-panel-heading")).toHaveCount(1);
  });

  test("[signin-tile-nothing] a sign-in card with nothing set up is an empty card with three buttons in one line", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileOpen";
    const card = cardOf(page, "signIn", name);
    await expect(card.locator(".glim-empty-title")).toHaveText("No password yet");
    await expect(card.locator('.glim-empty-art svg [id^="signin-password-clip-"]').first()).toBeAttached();
    await expect(card.locator('[data-signin-row], [role="switch"], .glim-field-row-group')).toHaveCount(0);
    const buttons = footOf(page, name).locator(".glim-btn");
    await expect(buttons).toHaveText(["Set a password", "Set up two-factor", "Add a passkey"]);
    const boxes = (l: Locator) => l.evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map(({ x, y, right, bottom }) => ({ x, y, right, bottom })));
    const [whole] = await boxes(card);
    const [title] = await boxes(card.locator(".glim-empty-title"));
    const row = await boxes(buttons);
    expect(new Set(row.map((b) => b.y)).size).toBe(1);
    expect(row[0]!.y).toBeGreaterThanOrEqual(title!.bottom);
    expect(whole!.right - row[2]!.right).toBeLessThan(26);
    expect(whole!.bottom - row[2]!.bottom).toBeLessThan(26);
    await page.setViewportSize({ width: 620, height: 700 });
    const [narrow] = await boxes(card);
    const line = await boxes(buttons);
    expect(new Set(line.map((b) => b.y)).size).toBe(1);
    expect(Math.abs(line[0]!.x - narrow!.x - (narrow!.right - line[2]!.right))).toBeLessThan(2);
    await page.setViewportSize({ width: 320, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  });

  test("[signin-tile-nothing] the app's own rows stand between the picture and the buttons", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileSwitch";
    await rowOf(page, "password", name).getByRole("button", { name: "Remove password" }).click();
    const ask = dialog(page, "Remove the password?");
    await ask.getByLabel("Current password", { exact: true }).fill("letmein");
    await ask.getByRole("button", { name: "Remove password" }).click();
    const body = cardOf(page, "signIn", name).locator(".glim-signin-tile-body");
    await expect(body.locator("> .glim-empty .glim-empty-title")).toHaveText("No password yet");
    await expect(body.locator("> .glim-field-row-group .glim-field-row-label")).toHaveText(["Address"]);
    await expect(body.getByRole("switch", { name: "Biometric unlock" })).toHaveCount(0);
    await expect(footOf(page, name).getByRole("button")).toHaveText(["Set a password", "Add a passkey", "Set up biometric unlock"]);
    const own = footOf(page, name).getByRole("button", { name: "Set up biometric unlock" });
    await expect(own).toBeDisabled();
    await centre(own);
    await own.hover({ force: true });
    await expect(page.locator(".glim-bubble", { hasText: "Ready once there’s a password" })).toBeVisible();
    expect(await body.evaluate((e) => [...e.children].map((c) => c.classList[0]))).toEqual(["glim-empty", "glim-field-row-group", "glim-signin-tile-foot"]);
    await expect(footOf(page, name).getByRole("button", { name: "Set a password" })).toBeFocused();
  });

  test("[signin-tile-nothing] on a phone the buttons stand in the middle with the app's own rows above them too", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileSwitch";
    await rowOf(page, "password", name).getByRole("button", { name: "Remove password" }).click();
    const ask = dialog(page, "Remove the password?");
    await ask.getByLabel("Current password", { exact: true }).fill("letmein");
    await ask.getByRole("button", { name: "Remove password" }).click();
    await expect(cardOf(page, "signIn", name).locator(".glim-signin-tile-body > .glim-field-row-group")).toBeVisible();
    await expect(footOf(page, name)).toHaveCSS("justify-content", "center");
  });

  test("[signin-tile-open] without a password the first one is offered and the rest says what it waits for", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileOpen";
    const ready = "Ready once there’s a password";
    const signIn = cardOf(page, "signIn", name);
    await expect(footOf(page, name).getByRole("button", { name: "Set a password" })).toBeEnabled();
    await expect(signIn).not.toContainText(ready);
    await expect(signIn.locator('.glim-panel-heading [data-glim="InfoBubble"]')).toHaveAttribute("aria-label", /everyone who reaches it is an admin/);
    for (const label of ["Set up two-factor", "Add a passkey"]) {
      const waiting = footOf(page, name).getByRole("button", { name: label });
      await expect(waiting).toBeDisabled();
      await centre(waiting);
      await waiting.hover({ force: true });
      await expect(page.locator(".glim-bubble", { hasText: ready })).toBeVisible();
      await page.mouse.move(0, 0);
      await expect(page.locator(".glim-bubble", { hasText: ready })).toHaveCount(0);
    }
    const sessions = cardOf(page, "sessions", name);
    await expect(sessions.locator(".glim-empty-title")).toHaveText(ready);
    await expect(sessions.locator('.glim-empty-art svg [id^="signin-sessions-waiting-"]').first()).toBeAttached();
    await expect(sessions.locator(".glim-empty-glyph")).toHaveCount(0);
    await expect(sessions.locator(".glim-btn")).toHaveCount(1);
    const button = sessions.getByRole("button", { name: "Sign out everywhere else" });
    await expect(button).toBeDisabled();
    await centre(button);
    await button.hover({ force: true });
    await expect(page.locator(".glim-bubble", { hasText: ready })).toBeVisible();
    await expect(cardOf(page, "services", name).getByRole("button", { name: "Add a sign-in service" })).toBeVisible();
    await expect(cardOf(page, "services", name).locator(".glim-empty-title")).toHaveText("No sign-in service yet");
    await expect(cardOf(page, "services", name).locator('.glim-empty-art svg [id^="signin-services-"]').first()).toBeAttached();
    await expect(cardOf(page, "services", name).locator(".glim-empty-hint")).toHaveCount(0);
    await cardOf(page, "tokens", name).getByRole("button", { name: "Create a token" }).click();
    const make = dialog(page, "Create a token");
    await expect(make).toContainText("A token made now stands for you and stops working once the app closes");
    await make.getByLabel("Name", { exact: true }).fill("Open script");
    await make.getByRole("button", { name: "Create", exact: true }).click();
    await dialog(page, "Your new token").getByRole("button", { name: "I’ve copied the token" }).click();
    await expect(cardOf(page, "tokens", name).locator(".glim-connection-status")).toContainText("ends when the app closes");
  });

  test("[signin-tile-marks] the password and the passkeys wear glyphs of their own", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const card = cardOf(page, "signIn");
    const passkey = card.locator('[data-signin-list="passkeys"] .glim-connection-mark svg').first().innerHTML();
    expect(await passkey).not.toBe(await rowOf(page, "password").locator(".glim-connection-mark svg").innerHTML());
  });

  test("[signin-tile-ways] the ways in that are set up are rows of one card, the others buttons in its foot, and the switches stand in one group between", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const card = cardOf(page, "signIn");
    const names = card.locator(".glim-signin-tile-body > .glim-signin-tile-rows > [data-signin-row] .glim-connection-name");
    await expect(names).toHaveText(["Password"]);
    await expect(footOf(page).locator(".glim-btn")).toHaveText(["Set up two-factor", "Add a passkey"]);
    await expect(card.locator(".glim-signin-tile-body > .glim-field-row-group > [data-signin-row]")).toHaveCount(1);
    const passkey = card.locator('[data-signin-list="passkeys"]').getByRole("group", { name: "Firefox on Windows" });
    await expect(passkey).toBeVisible();
    const [made, password] = [(await passkey.boundingBox())!, (await rowOf(page, "password").boundingBox())!];
    expect(Math.abs(made.x - password.x)).toBeLessThan(0.5);
    expect(Math.abs(made.width - password.width)).toBeLessThan(0.5);
    await expect(card.locator(".glim-empty")).toHaveCount(0);
  });

  test("[signin-tile-password-hint] the password's row is one line with its explanation in the (i)", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const password = rowOf(page, "password");
    await expect(password.locator(".glim-connection-status")).toHaveCount(0);
    await password.locator(".glim-connection-name .glim-info-icon").hover();
    await expect(page.locator(".glim-bubble", { hasText: "Changing it ends every other session" })).toBeVisible();
  });

  test("[signin-tile-one-passkey] each passkey is one tile, and what a passkey is sits in the tip of Add a passkey", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const card = cardOf(page, "signIn");
    await expect(card.locator('[data-signin-row="passkeys"]')).toHaveCount(0);
    await expect(card.locator('[data-signin-list="passkeys"] > .glim-connection')).toHaveCount(1);
    await expect(card.locator(".glim-connection", { hasText: "fingerprint, your face" })).toHaveCount(0);
    const add = footOf(page).getByRole("button", { name: "Add a passkey" });
    await expect(add).toBeEnabled();
    await add.hover();
    await expect(page.locator(".glim-bubble", { hasText: "A passkey signs you in with your fingerprint" })).toBeVisible();
  });

  test("[signin-tile-own-rows] the app's own rows close the sign-in card", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const rows = cardOf(page, "signIn", "SignInTileSwitch").locator(".glim-signin-tile-body > .glim-field-row-group > .glim-field-row");
    await expect(rows.locator(".glim-field-row-label")).toHaveText(["Require sign-in", "Address"]);
    await expect(rows.last().locator("> .glim-copy")).toHaveCount(1);
  });

  test("[signin-tile-own-ways] a way in of the app's own is a row after the passkeys", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const rows = cardOf(page, "signIn", "SignInTileSwitch").locator(".glim-signin-tile-rows").first();
    const own = rows.locator("> .glim-connection", { hasText: "Biometric unlock" });
    await expect(own).toHaveCount(1);
    expect(await rows.evaluate((r) => r.lastElementChild?.getAttribute("aria-label"))).toBe("Biometric unlock");
    await expect(own.getByRole("switch")).toHaveCount(1);
    await expect(footOf(page, "SignInTileSwitch").getByRole("button", { name: "Set up biometric unlock" })).toHaveCount(0);
    const tile = async (l: Locator) => l.locator(".glim-connection-tile").first().evaluate((e) => e.getBoundingClientRect().width);
    expect(await tile(own)).toBe(await tile(cardOf(page, "signIn", "SignInTileSwitch").locator('[data-signin-list="passkeys"] > .glim-connection')));
  });

  test("[signin-tile-form-foot] the open password form leaves the room under its buttons that the resting card has", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const card = stage(page, "SignInTileOpen").locator('[data-signin-card="signIn"]');
    const under = () =>
      card.evaluate((c) => {
        const ends = [...c.querySelectorAll(".glim-btn")].map((b) => b.getBoundingClientRect().bottom);
        return Math.round(c.getBoundingClientRect().bottom - Math.max(...ends));
      });
    const rest = await under();
    await card.getByRole("button", { name: "Set a password" }).click();
    await expect(card.locator('[data-signin-tile="save-password"]')).toBeVisible();
    expect(await under()).toBe(rest);
  });

  test("[signin-tile-password] the password's form opens under its row and closes with Cancel", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const row = rowOf(page, "password");
    const form = cardOf(page, "signIn").locator(".glim-signin-tile-rows > form");
    await expect(form).toHaveCount(0);
    await row.getByRole("button", { name: "Change", exact: true }).click();
    await expect(form.getByLabel("Current password", { exact: true })).toBeFocused();
    await expect(row.locator(".glim-btn")).toHaveCount(0);
    await expect(footOf(page)).toHaveCount(0);
    await form.getByRole("button", { name: "Cancel" }).click();
    await expect(form).toHaveCount(0);
    await expect(row.getByRole("button", { name: "Remove password" })).toBeVisible();
    await expect(row.getByRole("button", { name: "Change", exact: true })).toBeFocused();
    await expect(footOf(page)).toBeVisible();
  });

  test("[signin-tile-focus] the focus follows what is set up and taken away instead of falling off the card", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileOpen";
    const card = cardOf(page, "signIn", name);
    const add = footOf(page, name).getByRole("button", { name: "Set a password" });
    await add.press("Enter");
    await expect(card.getByLabel("New password", { exact: true })).toBeFocused();
    await expect(card.locator(".glim-empty")).toHaveCount(0);
    await expect(footOf(page, name)).toHaveCount(0);
    await card.getByRole("button", { name: "Cancel" }).press("Enter");
    await expect(add).toBeFocused();
    await add.press("Enter");
    await page.keyboard.type("a longer password");
    await card.getByLabel("Confirm password", { exact: true }).fill("a longer password");
    await card.getByRole("button", { name: "Save password" }).press("Enter");
    await expect(rowOf(page, "password", name).getByRole("button", { name: "Change", exact: true })).toBeFocused();
    const setUp = footOf(page, name).getByRole("button", { name: "Set up two-factor" });
    await setUp.press("Enter");
    const setup = dialog(page, "Set up two-factor");
    await setup.getByLabel("Code from the app").fill("123456");
    await setup.getByRole("button", { name: "Turn on" }).click();
    await dialog(page, "Recovery codes").getByRole("button", { name: "I’ve saved the codes" }).press("Enter");
    await expect(rowOf(page, "twoFactor", name).getByRole("button", { name: "New codes" })).toBeFocused();
    await rowOf(page, "twoFactor", name).getByRole("button", { name: "Turn off" }).press("Enter");
    const off = dialog(page, "Turn off two-factor");
    await off.getByLabel("Code from the app").fill("123456");
    await off.getByRole("button", { name: "Turn off" }).press("Enter");
    await expect(setUp).toBeFocused();
  });

  test("[signin-tile-short] a short new password gets a quiet hint and still saves", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileOpen";
    await footOf(page, name).getByRole("button", { name: "Set a password" }).click();
    const box = cardOf(page, "signIn", name);
    await box.getByLabel("New password", { exact: true }).fill("short");
    await expect(box.locator(".glim-field-note")).toHaveText("Under 12 characters. That works, though a longer password is harder to guess.");
    await expect(box.locator(".glim-field-error")).toHaveCount(0);
    await box.getByLabel("Confirm password", { exact: true }).fill("short");
    await box.getByRole("button", { name: "Save password" }).click();
    await expect(said(page, name)).toHaveText("Password set. Sign-in is on. A longer one would be harder to guess.");
  });

  test("[signin-tile-enter] Enter in a password field saves once both agree", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileOpen";
    await footOf(page, name).getByRole("button", { name: "Set a password" }).click();
    const box = cardOf(page, "signIn", name);
    const next = box.getByLabel("New password", { exact: true });
    const again = box.getByLabel("Confirm password", { exact: true });
    const save = box.getByRole("button", { name: "Save password" });
    await next.fill("a longer password");
    await next.press("Enter");
    await again.fill("a longer pasword");
    await again.press("Enter");
    await expect(again).toBeFocused();
    await expect(said(page, name)).not.toContainText("Password set");
    await again.fill("a longer password");
    await expect(save).toBeEnabled();
    await again.press("Enter");
    await expect(said(page, name)).toHaveText("Password set. Sign-in is on.");
    await rowOf(page, "password", name).getByRole("button", { name: "Change", exact: true }).click();
    await next.fill("another long password");
    await again.fill("another long password");
    await box.getByLabel("Current password", { exact: true }).fill("letmein");
    await expect(save).toBeEnabled();
    await box.getByLabel("Current password", { exact: true }).press("Enter");
    await expect(said(page, name)).toHaveText("Password saved. Every other session has ended.");
  });

  test("[signin-tile-ask] the question saves on the flip", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const toggle = rowOf(page, "askPassword").getByRole("switch");
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(said(page)).toHaveText("The question is off. Sensitive changes need a fresh sign-in.");
  });

  test("[signin-tile-reauth] a stale sign-in asks for the password, and the change goes on", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await cardOf(page, "tokens").getByRole("button", { name: "Create a token" }).click();
    const create = dialog(page, "Create a token");
    await create.getByLabel("Name").fill("Nightly export");
    await create.getByRole("button", { name: "Create" }).click();
    const ask = dialog(page, "Your password, please");
    await ask.getByLabel("Password", { exact: true }).fill("wrong");
    await ask.getByRole("button", { name: "Continue" }).click();
    await expect(ask.getByText("That password is wrong.")).toBeVisible();
    await ask.getByLabel("Password", { exact: true }).fill("letmein");
    await ask.getByRole("button", { name: "Continue" }).click();
    await expect(ask).toHaveCount(0);
    await expect(dialog(page, "Your new token")).toBeVisible();
    await dialog(page, "Your new token").getByRole("button", { name: "I’ve copied the token" }).click();
    await expect(cardOf(page, "tokens").getByRole("group", { name: "Nightly export" })).toBeVisible();
  });

  test("[signin-tile-codes] the recovery codes leave only through their acknowledgement", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await footOf(page).getByRole("button", { name: "Set up two-factor" }).click();
    const ask = dialog(page, "Your password, please");
    await ask.getByLabel("Password", { exact: true }).fill("letmein");
    await ask.getByRole("button", { name: "Continue" }).click();
    const setup = dialog(page, "Set up two-factor");
    await expect(setup.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
    await setup.getByLabel("Code from the app").fill("123456");
    await setup.getByRole("button", { name: "Turn on" }).click();
    const codes = dialog(page, "Recovery codes");
    await expect(codes.locator(".glim-signin-tile-codes li")).toHaveCount(10);
    await expect(codes.getByRole("button", { name: "Cancel" })).toHaveCount(0);
    await page.mouse.click(5, 5);
    await expect(codes).toBeVisible();
    await codes.getByRole("button", { name: "I’ve saved the codes" }).click();
    await expect(codes).toHaveCount(0);
    await expect(said(page)).toHaveText("Two-factor is on.");
    await expect(rowOf(page, "twoFactor").locator(".glim-badge")).toHaveText("On");
    await expect(rowOf(page, "twoFactor").locator(".glim-connection-status")).toHaveText("Recovery codes: 10 left");
    await expect(rowOf(page, "twoFactor").getByRole("button", { name: "Turn off" })).toBeVisible();
    await expect(footOf(page).locator(".glim-btn")).toHaveText(["Add a passkey"]);
  });

  test("[signin-tile-one-set] two-factor leaves the recovery codes to the encryption card", async ({ page }) => {
    const name = "SignInTileOneSet";
    await open(page, "/components/sign-in-tile");
    const row = rowOf(page, "twoFactor", name);
    await expect(row.locator(".glim-badge")).toHaveText("On");
    await expect(row.locator(".glim-connection-status")).toHaveCount(0);
    await expect(row.getByRole("button")).toHaveText(["Turn off"]);
    const middle = (l: Locator) => l.evaluate((e) => (e.getBoundingClientRect().top + e.getBoundingClientRect().bottom) / 2);
    for (const part of [row.locator(".glim-connection-name"), row.locator(".glim-badge"), row.getByRole("button")]) {
      expect(Math.abs((await middle(part)) - (await middle(row)))).toBeLessThan(1.5);
    }

    await row.getByRole("button", { name: "Turn off" }).click();
    const off = dialog(page, "Turn off two-factor");
    const code = off.getByLabel("Code from the app or a recovery code");
    await code.fill("7k2m9-qw4xr-b6tnh-e3fga");
    const whole = () => code.evaluate((el) => el.scrollWidth <= el.clientWidth);
    for (const width of [412, 1280]) {
      await page.setViewportSize({ width, height: 860 });
      await expect.poll(whole, `${width} px`).toBe(true);
    }
    await off.locator(".glim-field-row-label").evaluate((el) => (el.firstChild!.nodeValue = "Code aus der App oder ein Wiederherstellungscode"));
    await expect.poll(whole, "a longer label").toBe(true);
    await off.getByRole("button", { name: "Turn off" }).click();
    await expect(off).toHaveCount(0);

    await footOf(page, name).getByRole("button", { name: "Set up two-factor" }).click();
    const setup = dialog(page, "Set up two-factor");
    await setup.getByLabel("Code from the app").fill("123456");
    await setup.getByRole("button", { name: "Turn on" }).click();
    await expect(setup).toHaveCount(0);
    await expect(dialog(page, "Recovery codes")).toHaveCount(0);
    await expect(row.getByRole("button", { name: "Turn off" })).toBeFocused();
  });

  // Two-factor set up in the demo, whose password is "letmein" and whose code is 123456.
  async function twoFactorSetup(page: Page) {
    await footOf(page).getByRole("button", { name: "Set up two-factor" }).click();
    const ask = dialog(page, "Your password, please");
    await ask.getByLabel("Password", { exact: true }).fill("letmein");
    await ask.getByRole("button", { name: "Continue" }).click();
    return dialog(page, "Set up two-factor");
  }

  for (const [width, height] of [
    [412, 915],
    [1280, 800],
  ] as const) {
    test(`[signin-tile-key] the key to type in shows whole and centred under the QR code, without a visible label, its Copy beside it where the line has room, at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, "/components/sign-in-tile");
      const setup = await twoFactorSetup(page);
      const key = setup.getByRole("textbox", { name: "Key to type in" });
      await expect(key).toHaveText("JBSW Y3DP EHPK 3PXP JBSW Y3DP EHPK 3PXP");
      await expect(setup.getByText("Key to type in")).toHaveCount(0);
      await expect(setup.locator(".glim-signin-tile-text")).toHaveCount(0);
      await expect(setup.getByRole("button", { name: "Copy" })).toBeVisible();
      const fit = await key.evaluate((el) => {
        const body = el.closest(".glim-signin-tile-body")!.getBoundingClientRect();
        const box = el.getBoundingClientRect();
        const copy = el.parentElement!.querySelector(".glim-btn")!.getBoundingClientRect();
        const beside = copy.top < box.bottom;
        // Side by side the pair stands in the middle, one under the other each does.
        const [left, right] = beside ? [box.left, copy.right] : [box.left, box.right];
        const line = el.parentElement!;
        const gap = parseFloat(getComputedStyle(line).columnGap) || 0;
        return {
          whole: el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight,
          inside: box.left >= body.left && box.right <= body.right,
          off: Math.abs((left + right) / 2 - (body.left + body.width / 2)),
          beside,
          room: box.width + gap + copy.width <= line.getBoundingClientRect().width + 0.5,
        };
      });
      expect(fit.whole).toBe(true);
      expect(fit.inside).toBe(true);
      expect(fit.off).toBeLessThan(1.5);
      expect(fit.beside).toBe(fit.room);
      if (width >= 1280) expect(fit.beside).toBe(true);
    });
  }

  test("[signin-tile-off-code] the field that turns two-factor off names a recovery code and has room for one", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const setup = await twoFactorSetup(page);
    await setup.getByLabel("Code from the app").fill("123456");
    await setup.getByRole("button", { name: "Turn on" }).click();
    await dialog(page, "Recovery codes").getByRole("button", { name: "I’ve saved the codes" }).click();
    await rowOf(page, "twoFactor").getByRole("button", { name: "Turn off" }).click();
    const off = dialog(page, "Turn off two-factor");
    const code = off.getByLabel("Code from the app or a recovery code");
    await code.fill("7K2M9-QW4XR");
    expect(await code.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });

  test("[signin-tile-passkey-unnamed] a passkey left without a name goes by Passkey, and saving it so is no error", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await cardOf(page, "signIn").getByRole("button", { name: "Rename" }).click();
    const rename = dialog(page, "Rename the passkey");
    await rename.getByRole("textbox").fill("");
    await expect(rename.getByRole("textbox")).toHaveAttribute("placeholder", "Passkey");
    await rename.getByRole("button", { name: "Save" }).click();
    await expect(rename).toHaveCount(0);
    await expect(said(page)).toHaveText("Passkey renamed.");
    await expect(cardOf(page, "signIn").locator('[data-signin-list="passkeys"] .glim-connection-name')).toHaveText(["Passkey"]);
  });

  test("[signin-tile-reauth-cancel] Cancel in the password question leaves the change undone without a word", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await footOf(page).getByRole("button", { name: "Set up two-factor" }).click();
    const ask = dialog(page, "Your password, please");
    await ask.getByRole("button", { name: "Cancel" }).click();
    await expect(ask).toHaveCount(0);
    await expect(dialog(page, "Set up two-factor")).toHaveCount(0);
    await page.waitForTimeout(300);
    await expect(said(page)).toHaveText("Nothing yet");
  });

  test("[signin-tile-refused] a refused change shakes the button that sent it", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const button = footOf(page).getByRole("button", { name: "Set up two-factor" });
    await button.evaluate((el) => {
      const seen = window as unknown as { shaken?: boolean };
      new MutationObserver(() => (seen.shaken ||= el.classList.contains("glim-shake"))).observe(el, { attributes: true, attributeFilter: ["class"] });
    });
    await button.click();
    await dialog(page, "Your password, please").getByRole("button", { name: "Cancel" }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { shaken?: boolean }).shaken)).toBe(true);
  });

  test("[signin-tile-remove] a removal asks by name, and its button is no colour of its own", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const row = cardOf(page, "signIn").getByRole("group", { name: "Firefox on Windows" });
    await row.hover();
    await row.getByRole("button", { name: "Remove" }).click();
    const ask = page.locator('[data-glim="ConfirmDialog"]');
    await expect(ask).toContainText("“Firefox on Windows” will no longer sign you in. Your password still works.");
    const ground = (name: string) => ask.getByRole("button", { name }).evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(await ground("Remove")).toBe(await ground("Cancel"));
    await ask.getByRole("button", { name: "Remove" }).click();
    await expect(row).toHaveCount(0);
    await expect(said(page)).toHaveText("Passkey removed.");
  });

  test("[signin-tile-remove-password] the list of what goes with the password has its lead-in only when it lists something", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const isOpen = "Without a password the app is open to anyone who reaches its address.";
    const ask = dialog(page, "Remove the password?");
    await rowOf(page, "password").getByRole("button", { name: "Remove password" }).click();
    await expect(ask.locator(".glim-signin-tile-text")).toHaveText(`${isOpen} These go with it:`);
    await expect(ask.getByRole("listitem").first()).toHaveText("1 passkey");
    await ask.getByRole("button", { name: "Cancel" }).click();

    const name = "SignInTileOpen";
    await footOf(page, name).getByRole("button", { name: "Set a password" }).click();
    await demo(page, name).getByLabel("New password", { exact: true }).fill("a long enough one");
    await demo(page, name).getByLabel("Confirm password", { exact: true }).fill("a long enough one");
    await demo(page, name).getByRole("button", { name: "Save password" }).click();
    await rowOf(page, "password", name).getByRole("button", { name: "Remove password" }).click();
    await expect(ask.locator(".glim-signin-tile-text")).toHaveText(isOpen);
    await expect(ask.getByRole("list")).toHaveCount(0);
  });

  test("[signin-tile-rows] every sign-in list stands in connection rows: the kind's glyph or the service's mark on a tile, the name over a quiet line, the buttons at the end", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await expect(demo(page).locator("[data-signin-card] .glim-list-row")).toHaveCount(0);
    for (const card of ["signIn", "sessions", "tokens", "services", "accounts"]) {
      const row = cardOf(page, card).locator('[data-glim="ConnectionRow"]:not([data-signin-row="password"])').first();
      await expect(row.locator(".glim-connection-tile")).toHaveCount(1);
      await expect(row.locator(".glim-connection-status").first()).toBeVisible();
    }
    await expect(cardOf(page, "sessions").locator(".glim-connection-badges .glim-badge", { hasText: "This session" })).toHaveCount(1);
  });

  test("[signin-tile-wrap] a long name wraps on a phone, so two that start alike stay apart", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await open(page, "/components/sign-in-tile");
    await cardOf(page, "signIn").getByRole("button", { name: "Rename" }).click();
    const rename = dialog(page, "Rename the passkey");
    const long = "iPhone von Johannes (iCloud-Schlüsselbund, synchronisiert)";
    await rename.getByRole("textbox").fill(long);
    await rename.getByRole("button", { name: "Save" }).click();
    const name = cardOf(page, "signIn").locator(".glim-connection-name", { hasText: long });
    await expect(name).toBeVisible();
    expect(await name.evaluate((el) => el.scrollWidth > el.clientWidth + 1)).toBe(false);
  });

  test("[signin-tile-service-row] a service's switch speaks for itself and stands at the end of the name's line, above the buttons", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const rows = cardOf(page, "services").locator('[data-glim="ConnectionRow"]');
    await expect(rows.nth(0).locator(".glim-badge")).toHaveCount(0);
    await expect(rows.nth(1).locator(".glim-badge")).toHaveText("Not tested yet");
    await expect(rows.nth(2).locator(".glim-badge")).toHaveText("Paused");
    await expect(rows.nth(0).locator(".glim-connection-actions .glim-toggle")).toHaveCount(0);
    const toggle = await rows.nth(0).locator(".glim-connection-head .glim-toggle").boundingBox();
    const last = await rows.nth(0).locator(".glim-connection-actions .glim-btn").last().boundingBox();
    expect(toggle!.y + toggle!.height).toBeLessThanOrEqual(last!.y);
    expect(Math.abs(toggle!.x + toggle!.width - (last!.x + last!.width))).toBeLessThanOrEqual(2);
  });

  test("[signin-tile-paste] a client ID and secret pasted together fill both fields", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await cardOf(page, "services").getByRole("button", { name: "Add a sign-in service" }).click();
    await dialog(page, "Add a sign-in service").getByRole("button", { name: "Authelia" }).click();
    const form = dialog(page, "Authelia");
    const client = form.getByLabel("Client ID", { exact: true });
    await client.evaluate((el) => {
      const data = new DataTransfer();
      data.setData("text/plain", "glimstone\nsecret-123");
      const paste = new ClipboardEvent("paste", { bubbles: true, cancelable: true });
      Object.defineProperty(paste, "clipboardData", { value: data });
      el.dispatchEvent(paste);
    });
    await expect(client).toHaveValue("glimstone");
    await expect(form.getByLabel("Client secret", { exact: true })).toHaveValue("secret-123");
    await expect(form.locator('[data-glim="CopyField"]')).toHaveCount(1);
  });

  test("[signin-tile-ask-when] the question stands under the ways in, its bubble saying which changes ask", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const row = cardOf(page, "signIn").locator('[data-signin-row="askPassword"]');
    await expect(row).toContainText("Ask for the password on changes");
    await expect(row.locator('[data-glim="InfoBubble"]')).toHaveCount(1);
    await expect(cardOf(page, "askPassword")).toHaveCount(0);
  });

  test("[signin-tile-empty] a way in that is not set up has no row, only its button in the card's foot", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await expect(rowOf(page, "twoFactor")).toHaveCount(0);
    await expect(cardOf(page, "signIn").getByRole("button", { name: "Set up two-factor" })).toHaveCount(1);
    await expect(footOf(page).getByRole("button", { name: "Set up two-factor" })).toBeEnabled();
    const [whole, last] = [(await cardOf(page, "signIn").boundingBox())!, (await footOf(page).getByRole("button", { name: "Add a passkey" }).boundingBox())!];
    expect(whole.x + whole.width - (last.x + last.width)).toBeLessThan(26);
    expect(whole.y + whole.height - (last.y + last.height)).toBeLessThan(26);
  });

  test("[signin-tile-foot-glyphs] long words in the card's foot wrap and keep their glyphs", async ({ page }) => {
    await page.setViewportSize({ width: 440, height: 800 });
    await open(page, "/components/sign-in-tile");
    const foot = footOf(page);
    await foot.evaluate((f) => {
      const words = ["Zwei-Faktor einrichten", "Passkey hinzufügen"];
      f.querySelectorAll(".glim-btn-label").forEach((l, i) => ((l.firstChild as Text).data = words[i]!));
    });
    await expect
      .poll(() =>
        foot.locator(".glim-btn").evaluateAll((buttons) => ({
          glyphs: buttons.filter((b) => b.querySelector(".glim-btn-glyph")!.getClientRects().length).length,
          lines: new Set(buttons.map((b) => Math.round(b.getBoundingClientRect().top))).size,
        })),
      )
      .toEqual({ glyphs: 2, lines: 2 });
  });

  test("[signin-tile-empty-centre] an empty card's picture and title stand in its middle, its button in the corner under them, and on a phone all three stack in the middle", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const card = cardOf(page, "tokens", "SignInTileOpen");
    const box = async (l: Locator) => (await l.boundingBox())!;
    const [whole, say, button] = [await box(card), await box(card.locator(".glim-empty")), await box(card.getByRole("button", { name: "Create a token" }))];
    const title = await box(card.locator(".glim-empty-title"));
    const art = await box(card.locator(".glim-empty-art"));
    expect(Math.abs((art.y + title.y + title.height) / 2 - (whole.y + whole.height / 2))).toBeLessThan(3);
    expect(whole.y + whole.height - (button.y + button.height)).toBeLessThan(26);
    expect(whole.x + whole.width - (button.x + button.width)).toBeLessThan(26);
    expect(Math.round(whole.height)).toBe(160);
    await page.setViewportSize({ width: 390, height: 700 });
    const [narrowSay, narrowButton] = [await box(card.locator(".glim-empty")), await box(card.getByRole("button", { name: "Create a token" }))];
    expect(Math.round(narrowSay.height)).toBe(110);
    expect(narrowButton.y).toBeGreaterThanOrEqual(narrowSay.y + narrowSay.height);
    expect(say.height).toBeGreaterThan(narrowSay.height);
    const narrowCard = await box(card);
    expect(Math.abs(narrowButton.x + narrowButton.width / 2 - (narrowCard.x + narrowCard.width / 2))).toBeLessThan(2);
  });

  test("[signin-tile-foot-under-rows] on a phone the buttons under a list stay at the end, only an empty card's stand in the middle", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await page.setViewportSize({ width: 390, height: 700 });
    const card = cardOf(page, "sessions");
    await expect(card.locator('[data-glim="ConnectionRow"]')).toHaveCount(2);
    const [whole, button] = [(await card.boundingBox())!, (await card.getByRole("button", { name: "Sign out everywhere else" }).boundingBox())!];
    expect(whole.x + whole.width - (button.x + button.width)).toBeLessThan(26);
  });

  test("[signin-tile-passkey-row] a passkey row says when it was added, and under it when it was last used and where it works", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const row = cardOf(page, "signIn").getByRole("group", { name: "Firefox on Windows" });
    const lines = row.locator(".glim-connection-status");
    await expect(lines).toHaveCount(2);
    await expect(lines.first()).toHaveText("Added Nov 2, 2026, 2:20 PM");
  });

  test("[signin-tile-passkeys-here] Add a passkey stays once the last passkey is gone", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const card = cardOf(page, "signIn");
    const row = card.getByRole("group", { name: "Firefox on Windows" });
    await row.hover();
    await row.getByRole("button", { name: "Remove" }).click();
    await page.locator('[data-glim="ConfirmDialog"]').getByRole("button", { name: "Remove" }).click();
    await expect(row).toHaveCount(0);
    await expect(footOf(page).getByRole("button", { name: "Add a passkey" })).toBeEnabled();
    await expect(footOf(page).getByRole("button", { name: "Add a passkey" })).toBeFocused();
    await expect(card.locator('[data-signin-list="passkeys"]')).toHaveCount(0);
  });

  // Plain http on any name but localhost refuses passkeys, and a name under
  // .localhost still reaches the preview.
  test("[signin-tile-passkeys-address] an address that refuses passkeys leaves Add a passkey out and says why in the (i) at the title", async ({ page, baseURL }) => {
    const at = new URL(baseURL!);
    at.hostname = "passkeys.localhost";
    await page.goto(`${at.href}#/components/sign-in-tile?fw=${test.info().project.metadata.fw}`);
    await page.locator("main h1").first().waitFor();
    // The kit answers for passkeys itself as long as somebody has one, so the last one goes first.
    await cardOf(page, "signIn").getByRole("group", { name: "Firefox on Windows" }).getByRole("button", { name: "Remove" }).click();
    await page.locator('[data-glim="ConfirmDialog"]').getByRole("button", { name: "Remove" }).click();
    await expect(footOf(page).getByRole("button", { name: "Set up two-factor" })).toBeVisible();
    await expect(footOf(page).getByRole("button", { name: "Add a passkey" })).toHaveCount(0);
    await expect(rowOf(page, "password").getByRole("button", { name: "Change", exact: true })).toBeFocused();
    const why = cardOf(page, "signIn").locator('.glim-panel-heading [data-glim="InfoBubble"]');
    await centre(why);
    await why.hover();
    await expect(page.locator(".glim-bubble", { hasText: "Open the app under its name over https" })).toBeVisible();
  });

  test("[signin-tile-switch] turning the sign-in off asks for the password and leaves the password beside the switch", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileSwitch";
    const rows = demo(page, name).locator("[data-signin-row], [data-signin-list]");
    await expect(rows).toHaveCount(3);
    const toggle = rowOf(page, "signIn", name).getByRole("switch", { name: "Require sign-in" });
    await toggle.press("Space");
    const ask = page.getByRole("dialog").filter({ has: page.locator('input[type="password"]') });
    await expect(ask).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await ask.locator('input[type="password"]').fill("letmein");
    await page.keyboard.press("Enter");
    await expect(ask).toHaveCount(0);
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(rows).toHaveCount(2);
    await expect(cardOf(page, "signIn", name).locator(".glim-signin-tile-text")).toContainText("Bravo");
    await rowOf(page, "password", name).getByRole("button", { name: "Change", exact: true }).click();
    await cardOf(page, "signIn", name).getByLabel("Current password", { exact: true }).fill("letmein");
    await cardOf(page, "signIn", name).getByLabel("New password", { exact: true }).fill("a longer password");
    await cardOf(page, "signIn", name).getByLabel("Confirm password", { exact: true }).fill("a longer password");
    await cardOf(page, "signIn", name).getByRole("button", { name: "Save password" }).click();
    await expect(demo(page, name).locator('[data-hook="said"]')).toHaveText("Password saved. Every other session has ended.");
    await expect(rows).toHaveCount(2);
    await toggle.click();
    await expect(rows).toHaveCount(3);
  });

  test("[signin-tile-elsewhere] an account from a sign-in service is sent there for its password, two-factor and passkeys", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const name = "SignInTileService";
    await expect(cardOf(page, "signIn", name).locator(".glim-empty-title")).toHaveText("You sign in through Pocket ID, so this account has no password here.");
    await expect(cardOf(page, "signIn", name).locator("[data-signin-row]")).toHaveCount(0);
    const buttons = footOf(page, name).locator(".glim-btn");
    await expect(buttons).toHaveText(["Set up two-factor", "Add a passkey"]);
    for (const button of await buttons.all()) await expect(button).toBeDisabled();
    await centre(buttons.first());
    await buttons.first().hover({ force: true });
    await expect(page.locator(".glim-bubble", { hasText: "This comes from your sign-in service" })).toBeVisible();
    await expect(cardOf(page, "tokens", name).getByRole("button", { name: "Create a token" })).toBeVisible();
  });

  test("[signin-tile-names] a service is named by its own name, its kind or the app's word, never the protocol", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const names = cardOf(page, "services").locator(".glim-connection-name");
    await expect(names).toHaveText(["Pocket ID", "Home login", "Sign-in service"]);
    await expect(cardOf(page, "services")).not.toContainText("OIDC");
    await expect(cardOf(page, "services").getByRole("group", { name: "Pocket ID" }).locator(".glim-connection-tile .glim-brand-svg")).toHaveCount(1);
  });

  test("[signin-tile-config] a service from the configuration file has no Edit or Remove, and turns on again", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    const row = cardOf(page, "services").getByRole("group", { name: "Sign-in service" });
    await expect(row.locator(".glim-connection-status")).toContainText("from the configuration file");
    await expect(row.locator('[data-connection="test"], [data-connection="edit"], [data-connection="remove"]')).toHaveCount(0);
    await expect(row.getByRole("switch")).toHaveCount(0);
    await expect(row.locator(".glim-connection-badges")).toHaveText("Paused");
    await row.locator('[data-connection="confirm"]').click();
    await expect(said(page)).toHaveText("Sign-in service is on the sign-in page.");
    await expect(row.locator(".glim-connection-badges")).toHaveText("On");
    await expect(row.locator('[data-connection="confirm"]')).toHaveCount(0);
  });

  test("[signin-tile-services] the form of a picked service, and Turn on waits for the test", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await cardOf(page, "services").getByRole("button", { name: "Add a sign-in service" }).click();
    const picker = dialog(page, "Add a sign-in service");
    await picker.getByRole("button", { name: "Authelia" }).click();
    const form = dialog(page, "Authelia");
    for (const label of ["Address", "Client ID", "Client secret", "Redirect address"]) await expect(form.getByLabel(label, { exact: true }).first()).toBeVisible();
    await expect(form.locator(".glim-signin-tile-quiet")).toHaveText(/Authelia decides who may sign in/);
    await expect(form.locator('[data-signin-field="label"]')).toHaveAttribute("placeholder", "Authelia");
    const more = form.getByRole("button", { name: "More settings" });
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await expect(form.locator('[data-signin-field="scopes"]')).toBeHidden();
    await more.click();
    await expect(form.locator('[data-signin-field="scopes"]')).toBeVisible();
    await expect(form.getByRole("button", { name: "Turn on" })).toBeDisabled();
  });

  test("[signin-tile-role] a new service hands its newcomers the ordinary role, and an edited one its own", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await cardOf(page, "services").getByRole("button", { name: "Add a sign-in service" }).click();
    await dialog(page, "Add a sign-in service").getByRole("button", { name: "Authelia" }).click();
    const form = dialog(page, "Authelia");
    const role = form.locator('[data-signin-field="role"]');
    await expect(role.getByRole("radio", { name: "Member" })).toHaveAttribute("aria-checked", "true");
    await expect(form.locator(".glim-signin-tile-quiet")).toContainText("gets the role Member here");
    await role.getByRole("radio", { name: "Admin" }).click();
    await expect(form.locator(".glim-signin-tile-quiet")).toContainText("gets the role Admin here");
    await form.getByRole("button", { name: "Cancel" }).click();
    const row = cardOf(page, "services").getByRole("group", { name: "Pocket ID" });
    await row.locator('[data-connection="edit"]').click();
    await expect(dialog(page, "Pocket ID").locator('[data-signin-field="role"]').getByRole("radio", { name: "Admin" })).toHaveAttribute("aria-checked", "true");
  });

  test("[signin-tile-foot] a failed test reports under the form, and the foot keeps one row", async ({ page }) => {
    await open(page, "/components/sign-in-tile");
    await cardOf(page, "services").getByRole("button", { name: "Add a sign-in service" }).click();
    await dialog(page, "Add a sign-in service").getByRole("button", { name: "Authelia" }).click();
    const form = dialog(page, "Authelia");
    await form.getByLabel("Address", { exact: true }).fill("https://unreachable.example");
    await form.getByLabel("Client ID", { exact: true }).fill("glimstone");
    await form.getByLabel("Client secret", { exact: true }).fill("secret");
    await form.getByRole("button", { name: "Test sign-in" }).click();
    const ask = dialog(page, "Your password, please");
    await ask.getByLabel("Password", { exact: true }).fill("letmein");
    await ask.getByRole("button", { name: "Continue" }).click();
    const reason = "The app can’t reach https://unreachable.example. Is the address right, and can the app get there?";
    await expect(form.getByRole("alert")).toHaveText(reason);
    await expect(form.locator(".glim-window-start")).toHaveCount(0);
    // Firefox crashes on evaluateAll under a dialog found by its name, so the foot is found by CSS.
    const tops = await page.locator('[data-glim="PickerWindow"] .glim-window-actions .glim-btn').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
  });

  test("[signin-tile-modes] light, dark and OLED surfaces", async ({ page }) => {
    for (const look of [{ theme: "light" }, { theme: "dark" }, { theme: "dark", oled: true }]) {
      await open(page, "/components/sign-in-tile", look);
      const card = cardOf(page, "signIn");
      const surface = await card.evaluate((e) => getComputedStyle(e).backgroundColor);
      const expected = await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement("div"));
        probe.className = "glim-panel";
        const colour = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return colour;
      });
      expect(surface).toBe(expected);
    }
  });
});

test.describe("Fortress", () => {
  const TWELVE = "oak lamp tower harbour maple lantern bridge kettle cloud saddle feather lance";
  const inside = (page: Page) => stage(page, "FortressBasic");
  const outside = (page: Page) => stage(page, "FortressOut");
  const pairing = (page: Page) => stage(page, "FortressPairing");
  const settings = (page: Page) => stage(page, "FortressSettings");
  const others = (page: Page) => inside(page).getByRole("switch", { name: "Show the other apps of the fortress" });
  const dialog = (page: Page) => page.getByRole("dialog");
  const word = (page: Page, n: number) => dialog(page).getByRole("textbox", { name: `Word ${n}`, exact: true });
  const said = (el: Locator) => el.locator('[data-hook="said"]');
  // A shake is over in a fifth of a second, so it is counted as it starts.
  const countShakes = (el: Locator) =>
    el.evaluate((e) => {
      e.dataset.shakes = "0";
      e.addEventListener("animationstart", (a) => {
        if ((a as AnimationEvent).animationName.startsWith("glim-shake")) e.dataset.shakes = String(Number(e.dataset.shakes) + 1);
      });
    });
  const showOthers = async (page: Page) => {
    await others(page).click();
    await expect(inside(page).locator("[data-fortress-app]")).toHaveCount(4);
  };

  test("[fortress-others] the other apps and the permissions come with the switch and stay on this device", async ({ page }) => {
    await open(page, "/components/fortress");
    await expect(inside(page).locator("[data-fortress-app]")).toHaveCount(0);
    await expect(inside(page).locator(".glim-permissions")).toHaveCount(0);
    await others(page).focus();
    await page.keyboard.press("Space");
    await expect(inside(page).locator("[data-fortress-app]")).toHaveCount(4);
    await expect(inside(page).locator(".glim-permissions")).toBeVisible();
    await page.reload();
    await page.locator("main h1").first().waitFor();
    await expect(others(page)).toHaveAttribute("aria-checked", "true");
    await others(page).click();
    await expect(inside(page).locator("[data-fortress-app]")).toHaveCount(0);
  });

  test("[fortress-others-line] the switch counts the apps and devices and explains the fortress", async ({ page }) => {
    await open(page, "/components/fortress");
    await expect(inside(page).locator(".glim-fortress-switch")).toContainText("4 more apps on 4 devices. Applies to this device only.");
    await expect(inside(page).locator(".glim-fortress-switch .glim-info-icon")).toHaveAttribute("aria-label", /In a fortress your apps see each other/);
  });

  test("[fortress-app-card] a row per instance with its device, form, version and state", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const charlie = inside(page).locator('[data-fortress-app="charlie"]');
    await expect(charlie.locator(".glim-instance-row")).toHaveCount(2);
    const away = charlie.locator('[data-instance="c2"]');
    await expect(away).toContainText("Pocket");
    await expect(away).toContainText("Android app · v2.6.2 · Last seen 07:40");
    await expect(away).toContainText("Not reachable");
    await expect(inside(page).locator('[data-fortress-app="bravo"] .glim-instance-badges')).toContainText("A captcha waits");
    await expect(inside(page).locator('[data-fortress-app="delta"]').getByRole("button", { name: "Open in Unraid" })).toBeVisible();
  });

  test("[fortress-app-card] the rows stay under the head when a taller card stretches the row", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    // The demo's column is narrower than two cards, so the grid is held to two.
    await inside(page).locator(".glim-fortress-grid").nth(1).evaluate((g) => (g.style.gridTemplateColumns = "1fr 1fr"));
    const charlie = inside(page).locator('[data-fortress-app="charlie"]');
    const top = (sel: string) => inside(page).locator(sel).evaluate((e) => e.getBoundingClientRect().top);
    expect(await top('[data-fortress-app="charlie"]')).toBe(await top('[data-fortress-app="bravo"]'));
    const gap = await charlie.evaluate((c) => c.querySelector(".glim-instance-rows")!.getBoundingClientRect().top - c.querySelector(".glim-instance-facts")!.getBoundingClientRect().bottom);
    expect(gap).toBeLessThan(40);
  });

  test("[fortress-app-card] each row wears its device's glyph", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const drawn = (id: string) => inside(page).locator(`[data-instance="${id}"] .glim-instance-device path`).first().getAttribute("d");
    const path = (name: string) => GLYPHS.find((g) => g.name === name)!.svg.match(/ d="([^"]+)"/)![1];
    expect(await drawn("b1")).toBe(path("IconServer"));
    expect(await drawn("b3")).toBe(path("IconPhone"));
  });

  test("[fortress-app-logo] an app's own logo stands on its tile in the tile's ink", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const bravo = inside(page).locator('[data-fortress-app="bravo"]');
    await expect(bravo.locator("img")).toHaveCount(0);
    const [ink, drawn, mask] = await bravo.locator(".glim-instance-mark").evaluate((m) => {
      const logo = getComputedStyle(m.querySelector(".glim-instance-logo")!);
      return [getComputedStyle(m).color, logo.backgroundColor, logo.maskImage];
    });
    expect(drawn).toBe(ink);
    expect(mask).toMatch(/^url\(/);
  });

  test("[fortress-app-brand] an app from elsewhere stands on its logo's colour, the house's own on the accent", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const tile = (id: string) =>
      inside(page).locator(`[data-fortress-app="${id}"] .glim-instance-mark`).evaluate((m) => {
        const style = getComputedStyle(m);
        return { fill: style.backgroundColor, ink: style.color, logo: getComputedStyle(m.querySelector(".glim-instance-logo")!).backgroundColor };
      });
    const echo = await tile("echo");
    expect(echo.fill).toBe("rgb(61, 219, 217)");
    expect(echo.logo).toBe(echo.ink);
    expect(echo.ink).not.toBe("rgb(255, 255, 255)");
    expect((await tile("bravo")).fill).not.toBe(echo.fill);
  });

  test("[fortress-open-none] an instance with nothing to open offers nothing and says nothing", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const echo = inside(page).locator('[data-fortress-app="echo"]');
    await expect(echo.getByRole("button", { name: /^Open/ })).toHaveCount(0);
    await expect(echo.locator(".glim-instance-note")).toHaveCount(0);
    await expect(echo.locator(".glim-instance-acts .glim-btn")).toHaveText(["Remove"]);
  });

  test("[fortress-open-row] every row that opens has its own quiet Open", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const bravo = inside(page).locator('[data-fortress-app="bravo"]');
    const rowOpen = bravo.locator('.glim-instance-row [data-fortress="open"]');
    await expect(rowOpen).toHaveCount(1);
    await expect(rowOpen).toHaveAccessibleName("Open");
    await expect(rowOpen).toHaveClass(/glim-btn--subtle/);
    await expect(rowOpen.locator("svg")).toHaveCount(1);
    await expect(bravo.locator('[data-instance="b2"] [data-fortress="open"]')).toHaveCount(0);
  });

  test("[fortress-open-call] Open hands the app and the instance to onOpen", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    await inside(page).locator('[data-instance="c1"] [data-fortress="open"]').click();
    await expect(said(inside(page))).toHaveText("Opened Charlie on Studio");
    await inside(page).locator('[data-fortress-app="delta"]').getByRole("button", { name: "Open in Unraid" }).click();
    await expect(said(inside(page))).toHaveText("Opened Delta on Atlas");
  });

  const opening = (page: Page) => stage(page, "FortressOpen");
  const statusDemo = (page: Page) => stage(page, "FortressStatus");

  test("[fortress-open-refused] a refused Open goes to the app's toast and leaves the card as it was", async ({ page }) => {
    await open(page, "/components/fortress");
    const echo = opening(page).locator('[data-fortress-app="echo"]');
    await echo.getByRole("button", { name: "Open", exact: true }).click();
    await expect(said(opening(page))).toHaveText("Toast: This app needs an update before you can open it from here.");
    await expect(echo.locator(".glim-instance-note")).toHaveCount(0);
    await expect(echo.getByRole("button", { name: "Open", exact: true })).toBeVisible();
  });

  test("[fortress-same-claim] two members with one name warn and ask by the end of the id", async ({ page }) => {
    await open(page, "/components/fortress");
    const bravo = opening(page).locator('[data-fortress-app="bravo"]');
    const badge = bravo.locator(".glim-instance-badges .glim-badge", { hasText: "Named twice" });
    await expect(badge).toHaveClass(/warn/);
    await expect(badge.locator('[data-glim="InfoBubble"]')).toHaveAttribute("aria-label", "Two members call themselves Bravo on Atlas. Open only the one you know.");
    await bravo.locator('[data-instance="b9"] [data-fortress="open"]').click();
    await expect(dialog(page)).toHaveAccessibleName("Two members call themselves Bravo on Atlas");
    await expect(dialog(page)).toContainText("Open only if you know this is yours. Its id ends in 0b13.");
    await expect(dialog(page).getByRole("button", { name: "Open anyway" })).toBeVisible();
    await dialog(page).getByRole("button", { name: "Cancel" }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(opening(page))).toHaveText("Nothing yet");
    await bravo.locator('[data-instance="b9"] [data-fortress="open"]').click();
    await dialog(page).locator('[data-fortress="open-anyway"]').click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(opening(page))).toHaveText("Opened Bravo on Atlas (b9)");
  });

  test("[fortress-status] a plugin opens as its status window", async ({ page }) => {
    await open(page, "/components/fortress");
    await opening(page).locator('[data-fortress-app="delta"]').getByRole("button", { name: "Open", exact: true }).click();
    const win = dialog(page);
    await expect(win).toHaveAccessibleName("Delta on Atlas");
    await expect(win.locator(".glim-window-title img")).toHaveCount(1);
    await expect(win.locator('[data-fortress="state"]')).toHaveText("Needs a look");
    // The parts of a line are words apart for a screen reader and a copy, not only on screen.
    const words = (items: Locator) => items.evaluateAll((lis) => lis.map((li) => li.textContent!.replace(/\s+/g, " ").trim()));
    expect(await words(win.locator('[data-fortress="needs"] li'))).toEqual(["Warning 2 updates wait", "A new disk was found"]);
    await expect(win.locator('[data-fortress="work"] li')).toHaveCount(2);
    const bar = win.locator('[data-fortress="work"] [role="progressbar"]').first();
    await expect(bar).toHaveAttribute("aria-valuenow", "40");
    const share = await bar.evaluate((b) => {
      const fill = b.querySelector(".glim-progress-fill")!.getBoundingClientRect();
      const track = b.getBoundingClientRect();
      return { height: track.height, part: fill.width / track.width };
    });
    expect(share.height).toBeGreaterThan(4);
    expect(share.part).toBeCloseTo(0.4, 1);
    expect(await words(win.locator('[data-fortress="next"] li'))).toEqual(["Parity check Sunday 03:00"]);
    await expect(win.locator('[data-fortress="log"] li')).toHaveCount(10);
    expect((await words(win.locator('[data-fortress="log"] li')).then((l) => l[0]))).toBe("07:59 Checked the shares, round 12");
    // Every part of a line keeps a visible gap to the next, with a level badge and without one.
    const gaps = await win.locator(".glim-status-line").evaluateAll((lines) =>
      lines.flatMap((line) => {
        const parts = [...line.children].map((c) => c.getBoundingClientRect());
        return parts.slice(1).map((r, i) => r.left - parts[i]!.right);
      }),
    );
    expect(gaps.length).toBeGreaterThan(10);
    for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(4);
    await expect(win.locator('[data-fortress="where"]')).toHaveText("Delta keeps its settings in Unraid on Atlas.");
    await win.getByRole("button", { name: "Close" }).click();
    await expect(dialog(page)).toHaveCount(0);
  });

  test("[fortress-status-wait] loading and a missing report read calmly and leave the rest out", async ({ page }) => {
    await open(page, "/components/fortress");
    await statusDemo(page).locator('[data-hook="loading"]').click();
    await expect(dialog(page).locator('[data-fortress="loading"]')).toHaveText("Asking Delta how it's doing.");
    await expect(dialog(page).locator(".glim-status-section, [data-fortress='state']")).toHaveCount(0);
    await expect(dialog(page).locator('[data-fortress="where"]')).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
    await statusDemo(page).locator('[data-hook="error"]').click();
    const error = dialog(page).locator('[data-fortress="error"]');
    await expect(error).toHaveText("The app can't be reached right now. Try again in a moment.");
    const ink = await error.evaluate((e) => getComputedStyle(e).color);
    const fail = await error.evaluate((e) => {
      const probe = document.createElement("span");
      probe.style.color = "var(--status-fail-text)";
      e.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    });
    expect(ink).not.toBe(fail);
    await expect(dialog(page).locator(".glim-status-section")).toHaveCount(0);
    await expect(dialog(page).locator('[data-fortress="where"]')).toBeVisible();
  });

  test("[fortress-actions] the corner holds the phrase's actions inside, and outside the empty card holds Enter phrase", async ({ page }) => {
    await open(page, "/components/fortress");
    const corner = inside(page).locator(".glim-fortress-actions .glim-btn");
    await expect(corner).toHaveText(["Show phrase"]);
    await expect(corner.last()).toHaveClass(/glim-btn--accent/);
    await expect(outside(page).locator(".glim-fortress-actions")).toHaveCount(0);
    await showOthers(page);
    await expect(inside(page).getByRole("button", { name: /Change|Leave/ })).toHaveCount(0);
  });

  test("[fortress-no-address] no field asks for an address", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    await expect(inside(page).locator("input")).toHaveCount(0);
    await outside(page).getByRole("button", { name: "Enter phrase" }).click();
    const fields = dialog(page).locator("input");
    await expect(fields).toHaveCount(12);
    for (const label of await fields.evaluateAll((all) => all.map((f) => f.getAttribute("aria-label")))) expect(label).toMatch(/^Word \d+$/);
  });

  test("[fortress-paste] a pasted phrase spreads over the twelve fields", async ({ page }) => {
    await open(page, "/components/fortress");
    await outside(page).getByRole("button", { name: "Enter phrase" }).click();
    await expect(word(page, 1)).toBeFocused();
    await word(page, 1).fill(TWELVE);
    await expect(word(page, 12)).toHaveValue("lance");
    await expect(word(page, 5)).toHaveValue("maple");
    await expect(word(page, 12)).toBeFocused();
  });

  test("[fortress-space] a space moves on to the next field", async ({ page }) => {
    await open(page, "/components/fortress");
    await outside(page).getByRole("button", { name: "Enter phrase" }).click();
    await page.keyboard.type("oak ");
    await expect(word(page, 1)).toHaveValue("oak");
    await expect(word(page, 2)).toBeFocused();
  });

  test("[fortress-join-wait] Join waits for all twelve words", async ({ page }) => {
    await open(page, "/components/fortress");
    await outside(page).getByRole("button", { name: "Enter phrase" }).click();
    const join = dialog(page).getByRole("button", { name: "Join" });
    await expect(join).toBeDisabled();
    await word(page, 1).fill(TWELVE.split(" ").slice(0, 11).join(" "));
    await expect(join).toBeDisabled();
    await word(page, 12).fill("lance");
    await expect(join).toBeEnabled();
  });

  test("[fortress-join-locked] a join the kit turns away while the fortress is closed says why", async ({ page }) => {
    await open(page, "/components/fortress");
    await outside(page).getByRole("button", { name: "Enter phrase" }).click();
    await word(page, 1).fill(TWELVE.replace("oak", "shut"));
    await dialog(page).getByRole("button", { name: "Join" }).click();
    await expect(dialog(page).getByRole("alert")).toHaveText("The fortress takes no new apps right now because a member was removed. You need the new phrase to get in.");
  });

  test("[fortress-join-refused] refused words stay, with the reason and a shake", async ({ page }) => {
    await open(page, "/components/fortress");
    await outside(page).getByRole("button", { name: "Enter phrase" }).click();
    await word(page, 1).fill(TWELVE.replace("oak", "elm"));
    const join = dialog(page).getByRole("button", { name: "Join" });
    await countShakes(join);
    await join.click();
    await expect(dialog(page).getByRole("alert")).toHaveText("These words open no fortress. Check them and try again.");
    await expect(join).toHaveAttribute("data-shakes", "1");
    await expect(word(page, 1)).toHaveValue("elm");
  });

  test("[fortress-joined] taken words say the app is in, with its pairing", async ({ page }) => {
    await open(page, "/components/fortress");
    await outside(page).getByRole("button", { name: "Enter phrase" }).click();
    await word(page, 1).fill(TWELVE);
    await page.keyboard.press("Enter");
    await expect(dialog(page)).toContainText("Alpha is in the fortress now");
    await expect(dialog(page)).toContainText("The pairing with Pocket and Studio came along.");
    await expect(dialog(page).locator(".glim-modal-foot .glim-btn")).toHaveText(["Close"]);
    await dialog(page).getByRole("button", { name: "Close" }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(outside(page))).toHaveText("Joined");
  });

  test("[fortress-moves] the join window says the pairing moves along", async ({ page }) => {
    await open(page, "/components/fortress");
    await outside(page).getByRole("button", { name: "Enter phrase" }).click();
    await expect(dialog(page).locator('[data-fortress="moves"]')).toHaveText(
      "Alpha is already paired with Pocket and Studio. Joining moves that pairing into the fortress, so there is nothing to pair again.",
    );
  });

  test("[fortress-password] the password first, then the words in order", async ({ page }) => {
    await open(page, "/components/fortress");
    await inside(page).getByRole("button", { name: "Show phrase" }).click();
    const password = dialog(page).getByLabel("Password of Alpha");
    await expect(password).toBeFocused();
    await password.fill("nope");
    const unlock = dialog(page).locator('[data-fortress="unlock"]');
    await countShakes(unlock);
    await page.keyboard.press("Enter");
    await expect(dialog(page).getByRole("alert")).toHaveText("That password is not right.");
    await expect(unlock).toHaveAttribute("data-shakes", "1");
    await password.fill("letmein");
    await page.keyboard.press("Enter");
    await expect(dialog(page).locator('[data-fortress="words"] li')).toHaveText(TWELVE.split(" ").map((w, i) => `${i + 1}${w}`));
    await expect(dialog(page).locator(".glim-modal-foot .glim-btn")).toHaveText(["Close", "Copy"]);
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
  });

  test("[fortress-pairing] a row for the phrase and one for leaving", async ({ page }) => {
    await open(page, "/components/fortress");
    const rows = pairing(page).locator(".glim-field-row");
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0)).toContainText("Phrase");
    await expect(rows.nth(0).getByRole("button")).toHaveText("Change");
    await expect(rows.nth(1)).toContainText("This app in the fortress");
    await expect(rows.nth(1).getByRole("button")).toHaveText("Leave");
    await expect(rows.nth(1).locator(".glim-info-icon")).toHaveAttribute("aria-label", "Takes Alpha out of the fortress. The current phrase brings it back.");
  });

  test("[fortress-step-out] an app that pairing put in the fortress steps out on the second press and rejoins from either card", async ({ page }) => {
    await open(page, "/components/fortress");
    const box = stage(page, "FortressStepOut");
    const card = box.locator('[data-glim="FortressPairing"]');
    const row = card.locator(".glim-field-row");
    await expect(row).toHaveCount(1);
    await expect(row).toContainText("Your fortress");
    await expect(row.locator(".glim-badge")).toHaveText("In");
    await expect(row.locator(".glim-info-icon")).toHaveAttribute("aria-label", /^Every device Alpha is paired with is in your fortress/);
    const leave = row.locator('[data-fortress="stepOut"]');
    await expect(leave).toHaveText("Leave fortress");
    await leave.click();
    await expect(leave).toHaveText("Really leave?");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await leave.click();
    await expect(row.locator(".glim-badge")).toHaveText("Stepped out");
    const empty = box.locator('[data-glim="Fortress"] [data-fortress="out"]');
    await expect(empty).toContainText("Stepped out of the fortress");
    await empty.getByRole("button", { name: "Rejoin" }).click();
    await expect(row.locator(".glim-badge")).toHaveText("In");
    await expect(empty).toHaveCount(0);
    await leave.click();
    await leave.click();
    await row.getByRole("button", { name: "Rejoin" }).click();
    await expect(row.locator(".glim-badge")).toHaveText("In");
  });

  test("[fortress-qr] a camera reads the twelve words from the code", async ({ page }) => {
    await open(page, "/components/fortress");
    await inside(page).getByRole("button", { name: "Show phrase" }).click();
    await dialog(page).getByLabel("Password of Alpha").fill("letmein");
    await page.keyboard.press("Enter");
    const qr = dialog(page).getByRole("img", { name: "The phrase as a QR code" });
    expect(await qr.evaluate((e) => Math.round(e.getBoundingClientRect().width))).toBe(128);
    const shot = await qr.evaluate(async (svg) => {
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 256, 256);
      return [...ctx.getImageData(0, 0, 256, 256).data];
    });
    expect(jsQR(Uint8ClampedArray.from(shot), 256, 256)?.data).toBe(TWELVE);
    await expect(dialog(page)).toContainText("Scan it in the app that should join.");
  });

  test("[fortress-qr-size] an app with a denser code draws it larger, beside the words and on a phone", async ({ page }) => {
    await open(page, "/components/fortress");
    await page.evaluate(() => document.documentElement.style.setProperty("--glim-phrase-qr-size", "164px"));
    await inside(page).getByRole("button", { name: "Show phrase" }).click();
    await dialog(page).getByLabel("Password of Alpha").fill("letmein");
    await page.keyboard.press("Enter");
    const show = dialog(page).locator(".glim-phrase-show");
    const box = (sel: string) => show.locator(sel).evaluate((e) => {
      const r = e.getBoundingClientRect();
      const own = e.closest(".glim-phrase-show")!.getBoundingClientRect();
      return { width: Math.round(r.width), height: Math.round(r.height), top: r.top, right: r.right, bottom: r.bottom, left: r.left, over: Math.round(r.right - own.right) };
    });
    const qr = await box(".glim-phrase-qr");
    expect(qr).toMatchObject({ width: 164, height: 164, over: 0 });
    expect((await box(".glim-phrase-words")).right).toBeLessThan(qr.left);
    await page.setViewportSize({ width: 390, height: 800 });
    await expect.poll(async () => (await box(".glim-phrase-words")).bottom - (await box(".glim-phrase-qr")).top).toBeLessThanOrEqual(0);
    expect(await box(".glim-phrase-qr")).toMatchObject({ width: 164, height: 164, over: 0 });
  });

  test("[fortress-pairing-phrase] Show phrase beside Change, behind the password, and an empty corner below", async ({ page }) => {
    await open(page, "/components/fortress");
    const row = settings(page).locator(".glim-field-row").first();
    await expect(row.getByRole("button")).toHaveText(["Show phrase", "Change"]);
    await expect(settings(page).locator(".glim-fortress-actions")).toHaveCount(0);
    await row.getByRole("button", { name: "Show phrase" }).click();
    await dialog(page).getByLabel("Password of Alpha").fill("letmein");
    await page.keyboard.press("Enter");
    await expect(dialog(page).locator('[data-fortress="words"] li')).toHaveCount(12);
  });

  test("[fortress-phrase-row] on a phone Show phrase and Change share one row under the name", async ({ page }) => {
    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height: 800 });
      await open(page, "/components/fortress");
      const buttons = settings(page).locator('[data-glim="FortressPhraseRow"] .glim-btn');
      await expect(buttons).toHaveText(["Show phrase", "Change"]);
      await expect.poll(() => buttons.evaluateAll((all) => new Set(all.map((b) => Math.round(b.getBoundingClientRect().top))).size)).toBe(1);
      expect(await buttons.evaluateAll((all) => all.every((b) => b.querySelector(".glim-btn-label")!.scrollWidth <= b.clientWidth))).toBe(true);
    }
  });

  test("[fortress-rows] the phrase card holds Show phrase and Change, the fortress card Leave and the switch for the other apps", async ({ page }) => {
    await open(page, "/components/fortress");
    const card = settings(page).locator('[data-glim="FortressPairing"]');
    const phrase = settings(page).locator(".glim-panel").filter({ has: page.locator('[data-fortress="open-change"]') });
    await expect(phrase).toHaveCount(1);
    await expect(phrase.getByRole("button")).toHaveText(["Show phrase", "Change"]);
    await expect(phrase.locator(".glim-field-row")).toHaveAttribute("data-glim", "FortressPhraseRow");
    await expect(card.locator('[data-fortress="show"], [data-fortress="open-change"]')).toHaveCount(0);
    const rows = card.locator(".glim-field-row");
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0).locator('[data-fortress="open-leave"]')).toBeVisible();
    const others = rows.nth(1).getByRole("switch", { name: "Show the other apps of the fortress" });
    await expect(others).toHaveAttribute("data-fortress", "others");
    await expect(rows.nth(1)).toHaveAttribute("data-glim", "FortressSwitchRow");
    await expect(settings(page).locator(".glim-fortress-switch")).toHaveCount(0);
    // The switch's name weighs what the leave row's name weighs, as a row of the same card.
    const weight = (el: Locator) => el.evaluate((e) => getComputedStyle(e).fontWeight);
    expect(await weight(rows.nth(1).locator(".glim-fortress-switch-name"))).toBe(await weight(rows.nth(0).locator(".glim-field-row-label")));
    await others.click();
    await expect(settings(page).locator("[data-own-card]")).toHaveCount(0);
  });

  test("[fortress-qr-own] the code carries what the app gives it", async ({ page }) => {
    await open(page, "/components/fortress");
    await settings(page).getByRole("button", { name: "Show phrase" }).click();
    await dialog(page).getByLabel("Password of Alpha").fill("letmein");
    await page.keyboard.press("Enter");
    const qr = dialog(page).getByRole("img", { name: "The phrase as a QR code" });
    const shot = await qr.evaluate(async (svg) => {
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 256, 256);
      return [...ctx.getImageData(0, 0, 256, 256).data];
    });
    expect(jsQR(Uint8ClampedArray.from(shot), 256, 256)?.data).toBe(`${TWELVE}\nhttps://relay.example`);
  });

  test("[fortress-own-cards] the other apps stand in the app's own cards", async ({ page }) => {
    await open(page, "/components/fortress");
    await expect(settings(page).locator("[data-own-card]")).toHaveCount(4);
    await expect(settings(page).locator("[data-fortress-app]")).toHaveCount(0);
    await expect(settings(page).locator('[data-own-card="bravo"]')).toContainText("Bravo");
  });

  test("[fortress-change] what changing does, then the new words and who is left", async ({ page }) => {
    await open(page, "/components/fortress");
    await pairing(page).getByRole("button", { name: "Change" }).click();
    await expect(dialog(page)).toContainText("Apps that are away follow on their own over the next 30 days.");
    await dialog(page).getByRole("button", { name: "Change phrase" }).click();
    await expect(dialog(page).locator('[data-fortress="words"] li').first()).toHaveText("1lance");
    await expect(dialog(page)).toContainText("Still on the old phrase: Wanderer. They follow on their own once they're back.");
    await expect(dialog(page).locator(".glim-modal-foot .glim-btn")).toHaveText(["Close", "Copy"]);
    await dialog(page).getByRole("button", { name: "Close" }).click();
    await expect(dialog(page)).toHaveCount(0);
  });

  test("[fortress-remove] an instance goes only after the window asks", async ({ page }) => {
    await open(page, "/components/fortress");
    await inside(page).locator('[data-instance="pocket"]').getByRole("button", { name: "Remove" }).click();
    await expect(dialog(page)).toHaveAccessibleName("Remove Pocket?");
    await expect(dialog(page)).toContainText("Pocket loses its access right away. This can't be undone.");
    await expect(said(inside(page))).toHaveText("Nothing yet");
    await dialog(page).getByRole("button", { name: "Remove" }).click();
    await expect(dialog(page)).toHaveAccessibleName("Change the phrase now?");
    await expect(said(inside(page))).toHaveText("Removed pocket");
  });

  test("[fortress-remove-other] an app's own card removes through the fortress's window", async ({ page }) => {
    await open(page, "/components/fortress");
    await settings(page).locator('[data-own-card="delta"]').getByRole("button", { name: "Remove" }).click();
    await expect(dialog(page)).toHaveAccessibleName("Remove Delta on Atlas?");
    await dialog(page).getByRole("button", { name: "Remove" }).click();
    await expect(said(settings(page))).toHaveText("Removed d1");
  });

  test("[fortress-remove-other] another app's instance is removed from its row, named by app and device", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const bravo = inside(page).locator('[data-fortress-app="bravo"]');
    await expect(bravo.locator('.glim-instance-row [data-fortress="open-remove"]')).toHaveCount(3);
    await expect(inside(page).locator('[data-fortress-app="delta"] .glim-instance-acts .glim-btn')).toHaveText(["Open in Unraid", "Remove"]);
    await bravo.locator('[data-instance="b2"]').getByRole("button", { name: "Remove" }).click();
    await expect(dialog(page)).toHaveAccessibleName("Remove Bravo on Studio?");
    await dialog(page).getByRole("button", { name: "Remove" }).click();
    await expect(said(inside(page))).toHaveText("Removed b2");
  });

  test("[fortress-removed-offer] after a removal the window offers the new phrase, and Later keeps the old one", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    await inside(page).locator('[data-fortress-app="echo"]').getByRole("button", { name: "Remove" }).click();
    await dialog(page).getByRole("button", { name: "Remove" }).click();
    await expect(dialog(page)).toHaveAccessibleName("Change the phrase now?");
    await expect(dialog(page)).toContainText("Echo on Wanderer is out. New apps can join again once you change the phrase.");
    await expect(dialog(page).locator(".glim-modal-foot .glim-btn")).toHaveText(["Later", "Change phrase"]);
    await dialog(page).getByRole("button", { name: "Later" }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(said(inside(page))).toHaveText("Removed e1");

    await inside(page).locator('[data-instance="c2"]').getByRole("button", { name: "Remove" }).click();
    await dialog(page).getByRole("button", { name: "Remove" }).click();
    await dialog(page).getByRole("button", { name: "Change phrase" }).click();
    await expect(dialog(page)).toHaveAccessibleName("New phrase");
    await expect(dialog(page).locator('[data-fortress="words"] li').first()).toHaveText("1lance");
    await expect(said(inside(page))).toHaveText("Changed");
  });

  test("[fortress-removed-offer] the offer takes the focus on Change phrase, so Enter goes on from the keyboard", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    await inside(page).locator('[data-fortress-app="echo"]').getByRole("button", { name: "Remove" }).click();
    await page.keyboard.press("Enter");
    await expect(dialog(page)).toHaveAccessibleName("Change the phrase now?");
    await expect(dialog(page).getByRole("button", { name: "Change phrase" })).toBeFocused();
  });

  test("[fortress-removed-note] a removed instance stays named under the switch until the phrase changes", async ({ page }) => {
    await open(page, "/components/fortress");
    const note = inside(page).locator('[data-fortress="removed"]');
    await expect(note).toHaveCount(0);
    await showOthers(page);
    for (const app of ["echo", "delta"]) {
      await inside(page).locator(`[data-fortress-app="${app}"]`).getByRole("button", { name: "Remove" }).click();
      await dialog(page).getByRole("button", { name: "Remove" }).click();
      await dialog(page).getByRole("button", { name: "Later" }).click();
    }
    await expect(note).toContainText("Removed: Echo on Wanderer and Delta on Atlas. No new app can join until you change the phrase.");
    await others(page).click();
    await expect(note).toBeVisible();
    await note.getByRole("button", { name: "Change phrase" }).click();
    await expect(dialog(page)).toHaveAccessibleName("Change the phrase?");
    await dialog(page).getByRole("button", { name: "Change phrase" }).click();
    await dialog(page).getByRole("button", { name: "Close" }).click();
    await expect(note).toHaveCount(0);
  });

  test("[fortress-out] outside a fortress its card reads like an empty card, the why in its (i) and Enter phrase at its foot", async ({ page }) => {
    await open(page, "/components/fortress");
    const out = outside(page).locator('[data-fortress="out"]');
    await expect(out).toHaveAttribute("data-glim", "Card");
    await expect(out.locator('[data-glim="EmptyState"] .glim-empty-title')).toHaveText("Not in a fortress yet");
    await expect(out.locator('[data-glim="EmptyState"] .glim-empty-art svg [id^="empty-fortress-flag"]')).toBeAttached();
    await expect(out.locator('[data-glim="InfoBubble"]')).toHaveCount(1);
    await expect(out.locator("h3")).toHaveCount(0);
    const join = out.getByRole("button", { name: "Enter phrase" });
    await expect(join).not.toHaveClass(/glim-btn--accent|glim-btn--key/);
    const [card, button] = [(await out.boundingBox())!, (await join.boundingBox())!];
    expect(card.x + card.width - (button.x + button.width)).toBeLessThan(40);
    expect(card.y + card.height - (button.y + button.height)).toBeLessThan(40);
  });

  test("[fortress-removed-here] an app another member removed says so in its empty card", async ({ page }) => {
    await open(page, "/components/fortress");
    const out = stage(page, "FortressRemovedHere").locator('[data-fortress="out"]');
    await expect(out.locator(".glim-empty-title")).toHaveText("Removed from the fortress");
    await expect(out.locator('[data-glim="InfoBubble"]')).toHaveAttribute("aria-label", "Another app in the fortress removed Alpha. Once the phrase has changed, the new one gets you back in.");
    await expect(out.getByRole("button", { name: "Enter phrase" })).toBeVisible();
  });

  test("[fortress-leave] leaving says what ends and waits for Leave", async ({ page }) => {
    await open(page, "/components/fortress");
    await pairing(page).getByRole("button", { name: "Leave" }).click();
    await expect(dialog(page)).toContainText("The other apps won't see Alpha anymore, and every permission with Alpha ends. The pairing with Pocket ends too.");
    await dialog(page).getByRole("button", { name: "Cancel" }).click();
    await expect(said(pairing(page))).toHaveText("Nothing yet");
    await pairing(page).getByRole("button", { name: "Leave" }).click();
    await dialog(page).getByRole("button", { name: "Leave", exact: true }).click();
    await expect(said(pairing(page))).toHaveText("Left");
  });

  test("[fortress-permission] a switch asks the app, and a refusal shakes it back", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const jobs = inside(page).getByRole("switch", { name: "Bravo may start Charlie's jobs" });
    await expect(jobs).toHaveAttribute("aria-checked", "false");
    await jobs.focus();
    await page.keyboard.press("Space");
    await expect(jobs).toHaveAttribute("aria-checked", "true");
    await expect(said(inside(page))).toHaveText("success: Switched on: Bravo may start Charlie's jobs");
    await expect(inside(page).getByRole("button", { name: /Save|Apply|Done/ })).toHaveCount(0);
    const folder = inside(page).getByRole("switch", { name: "Echo may put files into a Charlie folder" });
    const frame = inside(page).locator('[data-permission="echo-charlie"] .glim-toggle');
    await countShakes(frame);
    await folder.click();
    await expect(frame).toHaveAttribute("data-shakes", "1");
    await expect(folder).toHaveAttribute("aria-checked", "true");
    await expect(said(inside(page))).toHaveText("fail: Echo is away");
  });

  test("[fortress-filter] With Alpha keeps the permissions Alpha gives or takes", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const rows = inside(page).locator(".glim-permission");
    await expect(rows).toHaveCount(5);
    await inside(page).getByRole("radio", { name: /With Alpha/ }).click();
    await expect(rows).toHaveCount(3);
  });

  test("[fortress-permission-elsewhere] a permission only the receiving app can switch on says where instead of showing a switch", async ({ page }) => {
    await open(page, "/components/fortress");
    await showOthers(page);
    const row = inside(page).locator('[data-permission="alpha-bravo-restore"]');
    await expect(row.locator(".glim-permission-elsewhere")).toHaveText("You can only switch this on in Bravo.");
    await expect(row.getByRole("switch")).toHaveCount(0);
    const [title, line] = [(await row.locator(".glim-permission-title").boundingBox())!, (await row.locator(".glim-permission-elsewhere").boundingBox())!];
    expect(line.x).toBeGreaterThan(title.x + title.width);
    await page.setViewportSize({ width: 390, height: 844 });
    const [words, below] = [(await row.locator(".glim-permission-text").boundingBox())!, (await row.locator(".glim-permission-elsewhere").boundingBox())!];
    expect(below.y).toBeGreaterThanOrEqual(words.y + words.height);
    expect(below.x).toBeCloseTo(words.x, 0);
  });

  test("[fortress-hue] each card its own position, its switch in the card's hue", async ({ page }) => {
    await open(page, "/components/fortress", { rainbow: "on" });
    await showOthers(page);
    const hues = await inside(page)
      .locator(".glim-instance, .glim-fortress-switch, .glim-panel")
      .evaluateAll((all) => all.map((e) => getComputedStyle(e).getPropertyValue("--item-hue").trim()));
    expect(hues).toHaveLength(8);
    expect(new Set(hues).size).toBeGreaterThan(5);
    const colourOf = (value: string) =>
      page.evaluate((c) => {
        const el = document.createElement("span");
        el.style.color = c;
        document.body.append(el);
        const v = getComputedStyle(el).color;
        el.remove();
        return v;
      }, value);
    const cardHue = await inside(page).locator(".glim-fortress-switch").evaluate((e) => getComputedStyle(e).getPropertyValue("--item-hue").trim());
    await page.mouse.move(0, 0);
    const hue = await colourOf(cardHue);
    await expect.poll(() => others(page).evaluate((t) => getComputedStyle(t).backgroundColor)).toBe(hue);
  });

  test("[fortress-hue] reactive rests grey until the pointer is in the card", async ({ page }) => {
    // Motion off, so the colour is read where it rests rather than mid-fade,
    // and the focus leaves the card, which would light it as the pointer does.
    await open(page, "/components/fortress", { rainbow: "reactive", motion: "off" });
    await others(page).click();
    await page.mouse.move(0, 0);
    const track = () => others(page).evaluate((t) => getComputedStyle(t).backgroundColor);
    await others(page).evaluate((t) => {
      (t as HTMLElement).blur();
      getComputedStyle(t).backgroundColor;
      return Promise.all(t.getAnimations({ subtree: true }).map((a) => a.finished));
    });
    const resting = await track();
    await inside(page).locator(".glim-fortress-switch .glim-fortress-sub").hover();
    await expect.poll(track).not.toBe(resting);
  });

  // Stone steps by their OKLCH lightness, since the browsers write the hue to
  // a different number of places.
  for (const [name, look, card, row, window] of [
    ["dark", { theme: "dark" }, /^oklch\(0\.235 /, /^oklch\(0\.29 /, /^oklch\(0\.235 /],
    ["light", { theme: "light" }, /^oklch\(0\.997 /, /^oklch\(0\.955 /, /^rgb\(255, 255, 255\)$/],
    ["OLED", { theme: "dark", oled: true }, /^oklch\(0\.22 /, /^oklch\(0\.28 /, /^oklch\(0\.22 /],
  ] as const) {
    test(`[fortress-modes] the cards and rows take the ${name} surfaces`, async ({ page }) => {
      await open(page, "/components/fortress", look);
      await showOthers(page);
      const ground = (sel: string) => inside(page).locator(sel).evaluate((e) => getComputedStyle(e).backgroundColor);
      expect(await ground('[data-fortress-app="charlie"]')).toMatch(card);
      expect(await ground('[data-instance="c1"]')).toMatch(row);
    });

    test(`[fortress-modes] the status window takes the ${name} surface`, async ({ page }) => {
      await open(page, "/components/fortress", look);
      await stage(page, "FortressStatus").locator('[data-hook="report"]').click();
      const win = page.getByRole("dialog");
      const surface = await win.evaluate((w) => getComputedStyle(w).backgroundColor);
      expect(surface).toMatch(window);
    });
  }

  test("[fortress-hue] an Open in a row takes its card's hue", async ({ page }) => {
    await open(page, "/components/fortress", { rainbow: "on" });
    const bravo = stage(page, "FortressOpen").locator('[data-fortress-app="bravo"]');
    const echo = stage(page, "FortressOpen").locator('[data-fortress-app="echo"]');
    const hue = (el: Locator) => el.evaluate((e) => getComputedStyle(e).getPropertyValue("--item-hue").trim());
    expect(await hue(bravo)).not.toBe(await hue(echo));
    expect(await hue(bravo.locator('[data-instance="b1"] [data-fortress="open"]'))).toBe(await hue(bravo));
  });
});

test.describe("The fortress without a framework", () => {
  noFramework();
  const card = (page: Page) => stage(page, "FortressVanilla");
  const PHRASE = "one two three four five six seven eight nine ten eleven twelve";

  async function join(page: Page) {
    await card(page).getByRole("button", { name: "Enter phrase" }).click();
    const win = page.getByRole("dialog", { name: "Join a fortress" });
    await win.getByRole("textbox", { name: "Word 1", exact: true }).fill(PHRASE);
    await win.getByRole("button", { name: "Join" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  }

  test("[fortress-vanilla-out] outside a fortress the card reads like an empty card, the why in its (i) and Enter phrase at its foot", async ({ page }) => {
    await open(page, "/components/fortress");
    const out = card(page).locator('[data-fortress="card"]');
    await expect(out.locator('[data-fortress="out"]')).toHaveText("Not in a fortress yet");
    await expect(out.locator('[data-fortress="out"] svg')).toHaveCount(1);
    await expect(out.locator(".glim-fc-h .glim-fc-info")).toHaveAttribute("aria-label", /^Join a fortress and your other instances/);
    const join = out.getByRole("button", { name: "Enter phrase" });
    await expect(join).not.toHaveClass(/glim-fc-key/);
    const [box, button] = [(await out.boundingBox())!, (await join.boundingBox())!];
    expect(box.x + box.width - (button.x + button.width)).toBeLessThan(40);
    expect(box.y + box.height - (button.y + button.height)).toBeLessThan(40);
  });

  test("[fortress-vanilla-look] the docs show the card in GlimStone's look: its heading inset like a card's, its buttons filled", async ({ page }) => {
    await open(page, "/components/fortress");
    const box = card(page).locator('[data-fortress="card"]');
    const inset = () => box.evaluate((c) => c.querySelector(".glim-fc-h")!.getBoundingClientRect().left - c.getBoundingClientRect().left);
    expect(await inset()).toBe(18);
    const join = box.getByRole("button", { name: "Enter phrase" });
    expect(await join.evaluate((b) => getComputedStyle(b).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
    await join.click();
    const win = page.getByRole("dialog", { name: "Join a fortress" });
    await win.getByRole("textbox", { name: "Word 1", exact: true }).fill("one two three four five six seven eight nine ten eleven twelve");
    await win.getByRole("button", { name: "Join" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
    await expect(box.locator('[data-fortress="membership"]')).toBeVisible();
    expect(await inset()).toBe(18);
  });

  test("[fortress-vanilla-step-out] an app in the fortress steps out on the second press and comes back with Rejoin", async ({ page }) => {
    await open(page, "/components/fortress");
    await join(page);
    const box = card(page).locator('[data-fortress="card"]');
    const row = box.locator('[data-fortress="membership"]');
    await expect(row.locator(".glim-fc-name")).toHaveText("Your fortress");
    await expect(row.locator(".glim-fc-badge")).toHaveText("In");
    await expect(row.locator(".glim-fc-info")).toHaveAttribute("aria-label", /^Alpha joined your fortress with the phrase\./);
    await expect(box.locator('[data-fortress="open-leave"]')).toHaveCount(0);
    const leave = row.locator('[data-fortress="stepOut"]');
    await leave.click();
    await expect(leave).toHaveText("Really leave?");
    await expect(row.locator(".glim-fc-badge")).toHaveText("In");
    await leave.click();
    await expect(row.locator(".glim-fc-badge")).toHaveText("Stepped out");
    await expect(box.locator('[data-fortress="others"]')).toHaveCount(0);
    await row.getByRole("button", { name: "Rejoin" }).click();
    await expect(row.locator(".glim-fc-badge")).toHaveText("In");
    await expect(row.locator('[data-fortress="stepOut"]')).toHaveText("Leave fortress");
  });

  test("[fortress-vanilla-step-out-wait] the step out button asks only for a while, and Escape takes the question back", async ({ page }) => {
    await page.clock.install();
    await open(page, "/components/fortress");
    await join(page);
    const leave = card(page).locator('[data-fortress="stepOut"]');
    await leave.click();
    await expect(leave).toHaveText("Really leave?");
    await page.clock.runFor(4100);
    await expect(leave).toHaveText("Leave fortress");
    await leave.click();
    await leave.press("Escape");
    await expect(leave).toHaveText("Leave fortress");
  });

  test("[fortress-vanilla-step-out-armed] the asking step out button turns red, in Unraid's look and the theme plugin's", async ({ page }) => {
    await open(page, "/components/fortress");
    await join(page);
    const leave = card(page).locator('[data-fortress="stepOut"]');
    const fill = () =>
      leave.evaluate((b) => {
        const probe = document.createElement("i");
        probe.style.color = getComputedStyle(b).getPropertyValue("--fc-err-fill");
        b.append(probe);
        const want = getComputedStyle(probe).color;
        probe.remove();
        return { bg: getComputedStyle(b).backgroundColor, want };
      });
    for (const themed of [false, true]) {
      await page.evaluate((on) => document.documentElement.classList.toggle("tt-popups-on", on), themed);
      const rest = await fill();
      expect(rest.bg).not.toBe(rest.want);
      await leave.click();
      const armed = await fill();
      expect(armed.bg).toBe(armed.want);
      await leave.press("Escape");
    }
  });

  test("[fortress-vanilla-join] a pasted phrase fills the fields and a wrong one is refused", async ({ page }) => {
    await open(page, "/components/fortress");
    await card(page).getByRole("button", { name: "Enter phrase" }).click();
    const win = page.getByRole("dialog", { name: "Join a fortress" });
    const go = win.getByRole("button", { name: "Join" });
    await expect(go).toBeDisabled();
    await win.getByRole("textbox", { name: "Word 1", exact: true }).fill(PHRASE.replace("one", "wrong"));
    await expect(win.getByRole("textbox", { name: "Word 12" })).toHaveValue("twelve");
    await go.click();
    await expect(win.getByRole("alert")).toHaveText("These words open no fortress. Check them and try again.");
  });

  test("[fortress-join-locked] the card without a framework says why a closed fortress turns a join away", async ({ page }) => {
    await open(page, "/components/fortress");
    await card(page).getByRole("button", { name: "Enter phrase" }).click();
    const win = page.getByRole("dialog", { name: "Join a fortress" });
    await win.getByRole("textbox", { name: "Word 1", exact: true }).fill(PHRASE.replace("one", "shut"));
    await win.getByRole("button", { name: "Join" }).click();
    await expect(win.getByRole("alert")).toHaveText("The fortress takes no new apps right now because a member was removed. You need the new phrase to get in.");
  });

  test("[fortress-vanilla-members] the other apps show as cards once the switch is on", async ({ page }) => {
    await open(page, "/components/fortress");
    await join(page);
    await expect(card(page).locator("[data-fortress-app]")).toHaveCount(0);
    await card(page).getByRole("switch").check();
    await expect(card(page).locator("[data-fortress-app]")).toHaveCount(2);
    const delta = card(page).locator('[data-fortress-app="delta"]');
    await expect(delta).toContainText("Unraid plugin");
    await expect(delta).toContainText("Via relay");
    await expect(card(page).locator('[data-fortress-app="bravo"] [data-fortress="open"]')).toHaveCount(0);
    await delta.getByRole("button", { name: "Open: Delta on Atlas" }).click();
    await expect(page.getByRole("dialog", { name: "Delta on Atlas" })).toContainText("Checking images");
  });

  test("[fortress-vanilla-strip] each other app's logo stands on a tile the card's whole height at its start", async ({ page }) => {
    await open(page, "/components/fortress");
    await join(page);
    await card(page).getByRole("switch").check();
    for (const id of ["bravo", "delta"]) {
      const app = card(page).locator(`[data-fortress-app="${id}"]`);
      const [c, tile] = [(await app.boundingBox())!, (await app.locator(".glim-fc-logo").boundingBox())!];
      expect(Math.abs(tile.x - c.x)).toBeLessThan(1);
      expect(Math.abs(tile.y - c.y)).toBeLessThan(1);
      expect(Math.abs(tile.height - c.height)).toBeLessThan(1);
    }
  });

  test("[fortress-vanilla-hint] a line of the app's own opens the window for the phrase", async ({ page }) => {
    await open(page, "/components/fortress");
    await join(page);
    const line = card(page).locator('[data-fortress="hint"]');
    await expect(line).toContainText("If the fortress has a new phrase, enter it here.");
    await line.getByRole("button", { name: "Enter phrase again" }).click();
    await expect(page.getByRole("dialog", { name: "Join a fortress" })).toBeVisible();
  });

  test("[fortress-vanilla-remove] a removed member is named until the phrase changes", async ({ page }) => {
    await open(page, "/components/fortress");
    await join(page);
    await card(page).getByRole("switch").check();
    await card(page).getByRole("button", { name: "Remove: Delta on Atlas" }).click();
    await page.getByRole("dialog", { name: "Remove Delta on Atlas?" }).getByRole("button", { name: "Remove" }).click();
    const done = page.getByRole("dialog", { name: "Change the phrase now?" });
    await expect(done).toContainText("You change the phrase in Bravo on Atlas.");
    await done.getByRole("button", { name: "Close" }).click();
    await expect(card(page).locator('[data-fortress="removed"]')).toContainText("Removed: Delta on Atlas.");
    await expect(card(page).locator('[data-fortress-app="delta"]')).toHaveCount(0);
  });
});

test.describe("StatusSummary", () => {
  const demo = (page: Page) => stage(page, "StatusSummaryBasic");
  const summary = (page: Page) => demo(page).locator(".glim-status-summary");

  test("[summary-needs] only the needs that count something stand under the sentence, each with its button", async ({ page }) => {
    await open(page, "/components/status-summary");
    await expect(summary(page).locator(".glim-status-summary-title")).toHaveText("Documents needs a look");
    const needs = summary(page).getByRole("listitem");
    await expect(needs).toHaveCount(2);
    await expect(needs.first().locator(".glim-status-summary-count")).toHaveText("2");
    await expect(needs.first().locator(".glim-status-summary-label")).toHaveText("conflicts wait for your decision");
    await expect(needs.first().getByRole("button", { name: "Resolve" })).toBeVisible();
    await expect(summary(page)).not.toContainText("anomalies");
  });

  test("[summary-run] a need's row and its button run its action once", async ({ page }) => {
    await open(page, "/components/status-summary");
    const need = summary(page).getByRole("listitem").first();
    await need.getByRole("button", { name: "Resolve" }).click();
    await expect(demo(page).locator("output")).toHaveText("Last choice: Resolve.");
    await summary(page).getByRole("listitem").nth(1).click({ position: { x: 80, y: 10 } });
    await expect(demo(page).locator("output")).toHaveText("Last choice: Show run.");
  });

  test("[summary-action] a quiet button at the end of the sentence leads to the whole", async ({ page }) => {
    await open(page, "/components/status-summary");
    const line = summary(page).locator(".glim-status-summary-line");
    const all = line.getByRole("button", { name: "All jobs" });
    const [outer, button] = [(await line.boundingBox())!, (await all.boundingBox())!];
    expect(button.x + button.width).toBeCloseTo(outer.x + outer.width, 0);
    await all.focus();
    await page.keyboard.press("Enter");
    await expect(demo(page).locator("output")).toHaveText("Last choice: All jobs.");
  });

  test("[summary-line] with nothing waiting the sentence stands alone", async ({ page }) => {
    await open(page, "/components/status-summary");
    await demo(page).getByRole("switch", { name: "All good" }).click();
    await expect(summary(page).locator(".glim-status-summary-title")).toHaveText("All is well");
    await expect(summary(page).getByRole("list")).toHaveCount(0);
    await expect(summary(page)).toHaveAttribute("data-tone", "ok");
  });

  test("[summary-shape] the corners of the tile behind the mark change with the shape", async ({ page }) => {
    await open(page, "/components/status-summary");
    const corner = async (shape: string) => {
      await page.evaluate((s) => localStorage.setItem("gs-docs-look", JSON.stringify({ shape: s })), shape);
      await page.reload();
      await expect(summary(page)).toBeVisible();
      return summary(page).locator(".glim-status-summary-mark").evaluate((e) => getComputedStyle(e).borderTopLeftRadius);
    };
    expect(await corner("square")).not.toBe(await corner("round"));
  });

  test("[summary-never-ok] a summary that says ok while something waits shows the warning", () => {
    const need = { count: 1, label: "conflict waits", action: { label: "Resolve", labelKey: null, onClick: () => {} } };
    expect(statusSummaryView("ok", [need]).tone).toBe("warn");
    expect(statusSummaryView("ok", [{ ...need, count: 0 }]).tone).toBe("ok");
  });
});

// Whether an element's fill is the colour a CSS expression gives in its place,
// compared through a probe beside it, so a hue or a theme applies to both.
function fills(el: Locator, css: string, side: "background-color" | "border-top-color" = "background-color") {
  return el.evaluate(
    (e, [css, side]) => {
      const probe = document.createElement("span");
      probe.style.cssText = `position: absolute; ${side}: ${css}; border-top-style: solid`;
      e.parentElement!.append(probe);
      const want = getComputedStyle(probe).getPropertyValue(side);
      probe.remove();
      return getComputedStyle(e).getPropertyValue(side) === want;
    },
    [css, side] as const,
  );
}

const LOOKS: Record<string, unknown>[] = [{ theme: "light" }, { theme: "dark" }, { theme: "dark", oled: true }];

const noSideScroll = (page: Page) => page.evaluate(() => document.scrollingElement!.scrollWidth <= document.scrollingElement!.clientWidth);

test.describe("StatusSummary with tiles", () => {
  const demo = (page: Page) => stage(page, "StatusSummaryTiles");
  const head = (page: Page) => demo(page).locator(".glim-status-summary");
  const tiles = (page: Page) => head(page).locator(".glim-status-tile");

  test("[summary-tiles] one card with the sentence and a tile for each need that counts something", async ({ page }) => {
    await open(page, "/components/status-summary");
    for (const look of LOOKS) {
      await relook(page, look);
      await expect(head(page)).toHaveClass(/glim-card/);
      await expect(tiles(page)).toHaveText(["1FailedShow", "3ConflictsResolve", "2AnomaliesReview"]);
      for (const [i, tone] of [[0, "fail"], [1, "warn"], [2, "info"]] as const) {
        const tile = tiles(page).nth(i);
        expect(await fills(tile, `var(--status-${tone}-bg)`), `${tone} ${JSON.stringify(look)}`).toBe(true);
        await expect(tile.locator(".glim-status-tile-figure")).toHaveCSS("font-size", "22px");
        await expect(tile.locator(".glim-status-tile-figure")).toHaveCSS("font-weight", "600");
        const ink = await tile.locator(".glim-status-tile-figure").evaluate((e) => getComputedStyle(e).color);
        await expect(tile.locator(".glim-status-tile-action")).toHaveCSS("color", ink);
        await expect(tile.locator(".glim-status-tile-action svg")).toHaveCount(1);
      }
    }
  });

  test("[summary-tiles-calm] with nothing waiting the calm tiles stand in the needs' place", async ({ page }) => {
    await open(page, "/components/status-summary");
    await demo(page).getByRole("switch", { name: "All good" }).click();
    await expect(head(page)).toHaveAttribute("data-tone", "ok");
    await expect(tiles(page)).toHaveText(["9Jobs in orderShow", "22:02Last runyesterday, no errors"]);
    expect(await fills(tiles(page).first(), "var(--status-ok-bg)")).toBe(true);
    expect(await fills(tiles(page).nth(1), "var(--status-neutral-bg)")).toBe(true);
    await expect(tiles(page).first()).toHaveJSProperty("tagName", "BUTTON");
    await expect(tiles(page).nth(1)).not.toHaveJSProperty("tagName", "BUTTON");
  });

  test("[summary-tiles-press] the whole tile runs its action once", async ({ page }) => {
    await open(page, "/components/status-summary");
    await tiles(page).nth(1).click({ position: { x: 12, y: 12 } });
    await expect(demo(page).locator("output")).toHaveText("Resolve pressed 1 time.");
  });

  test("[summary-tiles-place] beside the sentence from a 64rem window, under it below that and on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page, "/components/status-summary");
    const line = head(page).locator(".glim-status-summary-line");
    const [text, first] = [(await line.boundingBox())!, (await tiles(page).first().boundingBox())!];
    expect(first.x).toBeGreaterThan(text.x + text.width - 1);
    expect(Math.round(first.width)).toBe(168);
    // A card can be wider than the docs' column in an app without a sidebar, so this one is widened to 56rem.
    await page.setViewportSize({ width: 1000, height: 900 });
    await head(page).evaluate((card) => (card.style.width = "56rem"));
    await expect.poll(async () => (await tiles(page).first().boundingBox())!.y > (await line.boundingBox())!.y + 10).toBe(true);
    await head(page).evaluate((card) => (card.style.width = ""));
    await page.setViewportSize({ width: 390, height: 844 });
    const [below, card] = [(await tiles(page).first().boundingBox())!, (await head(page).boundingBox())!];
    expect(below.y).toBeGreaterThan((await line.boundingBox())!.y + 10);
    expect(below.x + below.width).toBeLessThanOrEqual(card.x + card.width);
    expect(await noSideScroll(page)).toBe(true);
  });

  test("[summary-tiles-ring] the head draws no ring of its own", async ({ page }) => {
    await open(page, "/components/status-summary");
    await expect(head(page).locator('[role="meter"], [role="progressbar"], .glim-meter, .glim-busy')).toHaveCount(0);
    await expect(head(page).locator(".glim-status-summary-mark")).toHaveCount(1);
  });
});

test.describe("RunStrip", () => {
  const demo = (page: Page) => stage(page, "RunStripBasic");
  const row = (page: Page, name: string) => demo(page).getByRole("group", { name, exact: true });
  const strip = (page: Page, name: string) => row(page, name).getByRole("img");
  const pills = (page: Page, name: string) => strip(page, name).locator(".glim-run-pill");

  test("[strip-ten] ten pills of 6 by 18px, the newest on the right in every language", async ({ page }) => {
    await open(page, "/components/run-strip");
    await expect(pills(page, "Old NAS")).toHaveCount(10);
    const box = (await pills(page, "Old NAS").first().boundingBox())!;
    expect([Math.round(box.width), Math.round(box.height)]).toEqual([6, 18]);
    const newestRight = async () => (await pills(page, "Old NAS").last().boundingBox())!.x > (await pills(page, "Old NAS").first().boundingBox())!.x;
    expect(await newestRight()).toBe(true);
    await expect(pills(page, "Old NAS").last()).toHaveAttribute("data-mark", "fail");
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    expect(await newestRight()).toBe(true);
  });

  test("[strip-colours] each run fills with its state's solid colour", async ({ page }) => {
    await open(page, "/components/run-strip");
    const solid = { ok: "ok", fail: "fail", warn: "warn", stopped: "neutral" };
    for (const look of LOOKS) {
      await relook(page, look);
      for (const [mark, hue] of Object.entries(solid)) {
        const pill = demo(page).locator(`.glim-run-strip .glim-run-pill[data-mark="${mark}"]`).first();
        expect(await fills(pill, `var(--status-${hue}-solid)`), `${mark} ${JSON.stringify(look)}`).toBe(true);
      }
    }
  });

  test("[strip-empty] the pills before the first run are a faint grey fill without a border", async ({ page }) => {
    await open(page, "/components/run-strip");
    for (const look of LOOKS) {
      await relook(page, look);
      const none = pills(page, "Camera import").and(page.locator('[data-mark="none"]'));
      await expect(none).toHaveCount(7);
      expect(await fills(none.first(), "color-mix(in srgb, var(--stone-text-muted) 16%, transparent)"), JSON.stringify(look)).toBe(true);
      await expect(none.first()).toHaveCSS("border-top-width", "0px");
    }
  });

  test("[strip-name] a screen reader hears one image that counts the runs", async ({ page }) => {
    await open(page, "/components/run-strip");
    await expect(strip(page, "Old NAS")).toHaveAttribute("aria-label", "the last ten runs, newest on the right: 8 worked, 2 failed");
    await expect(strip(page, "Scans")).toHaveAttribute("aria-label", "the last ten runs, newest on the right: 6 worked, 1 stopped");
  });

  test("[strip-legend] the legend names each colour and ends with the order", async ({ page }) => {
    await open(page, "/components/run-strip");
    const legend = demo(page).locator(".glim-run-legend");
    await expect(legend.locator(".glim-run-legend-item")).toHaveText(["worked", "failed", "with warnings", "stopped"]);
    const order = legend.locator(".glim-run-legend-order");
    await expect(order).toHaveText("the last ten runs, newest on the right");
    const [l, o] = [(await legend.boundingBox())!, (await order.boundingBox())!];
    expect(o.x + o.width).toBeCloseTo(l.x + l.width, 0);
  });

  test("[list-row-runs] the strip stands directly before More, 16px from it", async ({ page }) => {
    await open(page, "/components/run-strip");
    const end = row(page, "Documents").locator(".glim-list-row-end");
    await expect(end.locator("> *").first()).toHaveClass(/glim-list-row-runs/);
    const [s, more] = [(await strip(page, "Documents").boundingBox())!, (await end.getByRole("button", { name: "More" }).boundingBox())!];
    expect(Math.round(more.x - (s.x + s.width))).toBe(16);
  });

  test("[list-row-runs-phone] on a phone the strip steps aside", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/run-strip");
    await expect(strip(page, "Documents")).toBeHidden();
    await expect(row(page, "Documents").getByRole("button", { name: "More" })).toBeVisible();
    await expect(row(page, "Documents").getByRole("button", { name: "Run now" })).toBeVisible();
    expect(await noSideScroll(page)).toBe(true);
  });
});

test.describe("RunsBand", () => {
  const band = (page: Page) => stage(page, "RunsBandBasic").locator(".glim-runs-band");
  const columns = (page: Page) => band(page).locator(".glim-runs-band-day");
  const days = bandDays();
  const total = days.reduce((n, d) => n + d.runs, 0);

  test("[band-head] the window's runs, the failed ones and the last run, with a legend", async ({ page }) => {
    await open(page, "/components/runs-band");
    await expect(band(page).locator(".glim-runs-band-title")).toHaveText(`${total} runs in the last 30 days`);
    await expect(band(page).locator(".glim-runs-band-sub")).toHaveText(/^5 of them failed · last run yesterday at /);
    await expect(band(page).locator(".glim-runs-band-legend li")).toHaveText(["Ran", "Failed", "Today"]);
  });

  test("[band-columns] a column a day, the failures on top in red and the rest in the accent", async ({ page }) => {
    await open(page, "/components/runs-band");
    for (const look of [{ rainbow: "off", accent: "#22c55e" }, { rainbow: "on" }, { theme: "dark", oled: true }]) {
      await relook(page, look);
      await expect(columns(page)).toHaveCount(30);
      const broken = columns(page).nth(18);
      const [failed, fine] = [broken.locator(".glim-runs-band-failed"), broken.locator(".glim-runs-band-fine")];
      expect((await failed.boundingBox())!.y).toBeLessThan((await fine.boundingBox())!.y);
      expect(await fills(failed, "var(--status-fail-solid)"), JSON.stringify(look)).toBe(true);
      expect(await fills(fine, "var(--accent)"), JSON.stringify(look)).toBe(true);
      expect(Math.round((await fine.boundingBox())!.height + (await failed.boundingBox())!.height)).toBe(88);
      const idle = columns(page).nth(3).locator(".glim-runs-band-none");
      expect(Math.round((await idle.boundingBox())!.height)).toBe(3);
    }
  });

  test("[band-today] today's column stands in a frame and ends the dates", async ({ page }) => {
    await open(page, "/components/runs-band");
    const today = columns(page).last();
    await expect(today).toHaveAttribute("data-today", "");
    expect(await fills(today, "var(--accent)", "border-top-color")).toBe(true);
    expect(await fills(today, "var(--accent-soft)")).toBe(true);
    const label = band(page).locator(".glim-runs-band-label").last();
    await expect(label).toHaveText("Today");
    await expect(label).toHaveCSS("font-weight", "600");
    const [l, c] = [(await label.boundingBox())!, (await today.boundingBox())!];
    expect(l.x + l.width).toBeCloseTo(c.x + c.width, 0);
  });

  test("[band-dates] a date every seven days, none just before today", async ({ page }) => {
    await open(page, "/components/runs-band");
    await expect(band(page).locator(".glim-runs-band-label")).toHaveCount(5);
  });

  test("[band-tip] a column's tip names its day and its runs", async ({ page }) => {
    await open(page, "/components/runs-band");
    await expect(columns(page).last()).toHaveAttribute("data-tip", `Today, ${days[29]!.runs} runs`);
  });
});

test.describe("RunDays", () => {
  const demo = (page: Page) => stage(page, "RunDaysBasic");
  const list = (page: Page) => demo(page).locator(".glim-run-days");
  const day = (page: Page, i: number) => list(page).locator(".glim-run-day").nth(i);

  test("[days-groups] one list a day under its name and date, newest first", async ({ page }) => {
    await open(page, "/components/run-days");
    await expect(day(page, 0).locator(".glim-run-day-name")).toHaveText("Today");
    await expect(day(page, 0).locator(".glim-run-day-total")).toHaveText("10 runs");
    await expect(day(page, 1).locator(".glim-run-day-name")).toHaveText("Yesterday");
    await expect(day(page, 1).locator(".glim-run-day-total")).toHaveText("3 runs");
    await expect(day(page, 2).locator(".glim-run-day-name")).not.toHaveText(/Today|Yesterday/);
    await expect(day(page, 0).getByRole("heading", { level: 3 })).toHaveCount(1);
  });

  test("[days-row] a dot in the state's colour, the name, what it did, how long and when", async ({ page }) => {
    await open(page, "/components/run-days");
    const conflict = list(page).getByRole("button", { name: /Documents.*1 conflict/ });
    await expect(conflict.locator(".glim-run-row-summary")).toHaveText("3 copied· 1 conflict");
    expect(await fills(conflict.locator(".glim-run-row-dot"), "var(--status-warn-solid)")).toBe(true);
    const warn = conflict.locator(".glim-run-part--warn");
    await expect(warn).toHaveCSS("font-weight", "600");
    expect(await warn.evaluate((e) => getComputedStyle(e).color)).toBe(await page.evaluate(() => {
      const p = document.createElement("span");
      p.style.color = "var(--status-warn-text)";
      document.body.append(p);
      const c = getComputedStyle(p).color;
      p.remove();
      return c;
    }));
    const nas = list(page).getByRole("button", { name: /Old NAS/ });
    await expect(nas.locator(".glim-run-row-failure")).toHaveText(/did not answer/);
    expect(await fills(nas.locator(".glim-run-row-dot"), "var(--status-fail-solid)")).toBe(true);
    await expect(nas.locator(".glim-run-row-took")).toHaveText("30 s");
  });

  test("[days-fold] a busy day folds its quiet runs into one row that opens", async ({ page }) => {
    await open(page, "/components/run-days");
    const fold = day(page, 0).locator(".glim-run-fold");
    await expect(fold).toHaveText(/7 more runs without changes\s*Show/);
    await expect(fold).toHaveAttribute("aria-expanded", "false");
    await expect(day(page, 0).locator(".glim-run-row")).toHaveCount(3);
    await fold.focus();
    await page.keyboard.press("Enter");
    await expect(fold).toHaveAttribute("aria-expanded", "true");
    await expect(fold).toContainText("Hide");
    await expect(day(page, 0).locator(".glim-run-row")).toHaveCount(10);
  });

  test("[days-today] today stands first and says nothing has run yet", async ({ page }) => {
    await open(page, "/components/run-days");
    await demo(page).getByRole("switch", { name: "Nothing today" }).click();
    await expect(day(page, 0).locator(".glim-run-day-name")).toHaveText("Today");
    await expect(day(page, 0)).toContainText("Nothing has run today yet.");
    await expect(day(page, 1).locator(".glim-run-day-name")).toHaveText("Yesterday");
  });

  test("[days-open] a press on a run hands that run to onOpen once", async ({ page }) => {
    await open(page, "/components/run-days");
    await list(page).getByRole("button", { name: /Old NAS/ }).click();
    await expect(demo(page).locator("output")).toHaveText("Opened nas, 1 time.");
  });

  test("[days-badges] a running and a stopped run say so in a badge", async ({ page }) => {
    await open(page, "/components/run-days");
    await expect(list(page).getByRole("button", { name: /Photos/ }).locator(".glim-badge")).toHaveText("Running");
    await expect(list(page).getByRole("button", { name: /Photos/ }).locator(".glim-badge")).toHaveClass(/glim-live/);
    await expect(list(page).getByRole("button", { name: /Scans/ }).locator(".glim-badge")).toHaveText("Stopped");
  });

  test("[days-live-badge] a running badge keeps its words fully opaque and sends out rings in the accent", async ({ page }) => {
    await open(page, "/components/run-days");
    const running = list(page).getByRole("button", { name: /Photos/ }).locator(".glim-badge");
    expect(await running.evaluate((e) => getComputedStyle(e).animationName)).toBe("glim-live-ring");
    expect(await running.evaluate((e) => getComputedStyle(e).opacity)).toBe("1");
  });

  test("[days-phone] on a phone what a run did moves 2px under its name", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/run-days");
    const run = list(page).getByRole("button", { name: /Music mirror.*14 copied/ });
    const [name, summary] = [(await run.locator(".glim-run-row-name").boundingBox())!, (await run.locator(".glim-run-row-summary").boundingBox())!];
    expect(summary.y).toBeGreaterThan(name.y + name.height - 1);
    expect(await run.evaluate((r) => getComputedStyle(r).rowGap)).toBe("2px");
    expect(await noSideScroll(page)).toBe(true);
  });
});

test.describe("CryptoDonateDialog", () => {
  const card = (page: Page) => stage(page, "CryptoDonateDialogBasic").getByRole("dialog");

  async function scan(qr: Locator) {
    const shot = await qr.evaluate(async (svg) => {
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, 256, 256);
      return [...ctx.getImageData(0, 0, 256, 256).data];
    });
    return jsQR(Uint8ClampedArray.from(shot), 256, 256)?.data;
  }

  test("[crypto-qr] a camera reads the address of the chosen network", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    const qr = card(page).locator(".glim-give-qr");
    expect(await scan(qr)).toBe("bc1qexample7v9wq3k2m8xn4h5r6t0yz2a3s4d5f6g7");
    await card(page).getByRole("option", { name: "Lightning" }).click();
    expect(await scan(qr)).toBe("donate@example.org");
  });

  test("[crypto-mark] a coin with a mark of the core wears it above its ticker", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    const btc = card(page).getByRole("option", { name: "BTC, Bitcoin" });
    await expect(btc.locator('[data-glim="BrandMark"] svg')).toHaveCount(1);
    await expect(btc).toContainText("BTC");
    const sui = card(page).getByRole("option", { name: "SUI, Sui" });
    await expect(sui.locator('[data-glim="BrandMark"] svg')).toHaveCount(1);
    await expect(sui).toContainText("SUI");
  });

  test("[crypto-logo] the picked coin's mark leads the window on its own colour", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    const logo = card(page).locator(".glim-window-picture > .glim-window-logo");
    await expect(logo.locator("svg:visible")).toHaveCount(1);
    await expect(logo).toHaveCSS("background-color", hexToRgb("#f7931a"));
    await expectLogoBand(card(page));
    await card(page).getByRole("option", { name: "ETH, Ether" }).click();
    await expect(logo).toHaveCSS("background-color", hexToRgb("#627eea"));
    await expect(logo).toHaveCSS("color", hexToRgb("#ffffff"));
    await expect(logo.locator("svg:visible")).toHaveCount(1);
  });

  test("[crypto-title] the code follows the band, with the title left to a screen reader", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    const heading = card(page).locator(".glim-window-question");
    await expect(heading).not.toBeEmpty();
    await expect(card(page)).toHaveAccessibleName((await heading.textContent())!);
    expect((await heading.boundingBox())!.width).toBeLessThanOrEqual(1);
    const band = (await card(page).locator(".glim-window-picture").boundingBox())!;
    const well = (await card(page).locator(".glim-give-well").boundingBox())!;
    expect(well.y - band.y - band.height).toBeCloseTo(16, 0);
    await page.setViewportSize({ width: 1280, height: 440 });
    await expect(card(page).locator(".glim-window-picture")).toBeHidden();
    expect((await heading.boundingBox())!.width).toBeGreaterThan(40);
  });

  test("[window-no-ring] a window that holds the focus itself draws no ring around its card", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    await page.keyboard.press("Tab");
    await card(page).focus();
    await expect(card(page)).toBeFocused();
    expect(await card(page).evaluate((c) => c.matches(":focus-visible"))).toBe(true);
    await expect(card(page)).toHaveCSS("outline-style", "none");
  });

  test("[give-logo] the coffee and PayPal windows lead with the provider's logo and go straight to the payment", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    for (const [name, colour] of [["Buy Me a Coffee", "#ffdd00"], ["PayPal", "#ffffff"]] as const) {
      await stage(page, "GivingWindows").getByRole("button", { name }).click();
      const dialog = page.getByRole("dialog", { name, exact: true }).and(page.locator('[data-glim="CoffeeDialog"], [data-glim="PaypalDialog"]'));
      const logo = dialog.locator(".glim-window-picture > .glim-window-logo");
      await expect(logo.locator("svg")).toBeVisible();
      await expect(logo).toHaveCSS("background-color", hexToRgb(colour));
      await expectLogoBand(dialog);
      const heading = dialog.getByRole("heading", { name, exact: true });
      expect((await heading.boundingBox())!.width).toBeLessThanOrEqual(1);
      const band = (await dialog.locator(".glim-window-picture").boundingBox())!;
      const first = (await dialog.locator(".glim-give-body > *").first().boundingBox())!;
      expect(first.y - band.y - band.height).toBeCloseTo(16, 0);
      await page.setViewportSize({ width: 1280, height: 440 });
      await expect(logo).toBeHidden();
      expect((await heading.boundingBox())!.width).toBeGreaterThan(40);
      await page.setViewportSize({ width: 1280, height: 720 });
      await dialog.getByRole("button", { name: "Close" }).click();
      await expect(dialog).toHaveCount(0);
    }
  });

  test("[give-no-referrer] the coffee frame keeps the app's address to itself", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    await stage(page, "GivingWindows").getByRole("button", { name: "Buy Me a Coffee" }).click();
    await expect(page.locator('[data-glim="CoffeeDialog"] iframe')).toHaveJSProperty("referrerPolicy", "no-referrer");
  });

  test("[give-free] the free amount is the last segment and is typed right in it", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    await stage(page, "GivingWindows").getByRole("button", { name: "PayPal" }).click();
    const dialog = page.getByRole("dialog", { name: "PayPal", exact: true });
    const amounts = dialog.getByRole("tablist", { name: "Amount" }).getByRole("tab");
    const field = dialog.getByRole("textbox", { name: "Other amount" });
    await expect(amounts).toHaveText(["5 €", "10 €", "25 €", "50 €", "Other amount"]);
    await expect(field).toHaveCount(0);

    await amounts.last().click();
    await expect(field).toBeFocused();
    await expect(amounts.last()).toHaveAttribute("aria-selected", "true");
    const segment = (await amounts.last().boundingBox())!;
    const box = (await dialog.locator(".glim-give-free").boundingBox())!;
    for (const side of ["x", "y", "width", "height"] as const) expect(box[side], side).toBeCloseTo(segment[side], 0);

    await page.keyboard.type("12.5");
    await expect(field).toHaveValue("12.5");
    await expect(field).toHaveAttribute("aria-invalid", "false");
    await field.fill("ten");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await amounts.nth(1).click();
    await expect(field).toHaveCount(0);
    await expect(amounts.nth(1)).toHaveAttribute("aria-selected", "true");
  });

  test("[give-free-list] where the amounts are a dropdown the free amount gets a field below it", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page, "/components/crypto-donate-dialog");
    await stage(page, "GivingWindows").getByRole("button", { name: "PayPal" }).click();
    const dialog = page.getByRole("dialog", { name: "PayPal", exact: true });
    const list = dialog.getByRole("combobox", { name: "Amount" });
    await list.click();
    await page.getByRole("option", { name: "Other amount" }).click();
    const field = dialog.getByRole("textbox", { name: "Other amount" });
    await expect(list).toHaveAttribute("aria-expanded", "false");
    await expect(field).toBeFocused();
    const trigger = (await list.boundingBox())!;
    const box = (await dialog.locator(".glim-give-free").boundingBox())!;
    expect(box.y).toBeGreaterThan(trigger.y + trigger.height);
    expect(box.width).toBeCloseTo(trigger.width, 0);
  });

  test("[crypto-coin-own] a chosen coin fills with its own colour in every look", async ({ page }) => {
    const looks: Record<string, unknown>[] = [
      { rainbow: "on" },
      { rainbow: "reactive" },
      { rainbow: "off", accent: "#22c55e" },
      { rainbow: "off", theme: "dark", oled: true },
    ];
    await open(page, "/components/crypto-donate-dialog");
    for (const look of looks) {
      await relook(page, look);
      const btc = card(page).getByRole("option", { name: "BTC, Bitcoin" });
      await expect(btc, JSON.stringify(look)).toHaveCSS("background-color", hexToRgb("#f7931a"));
      await expect(btc.locator(".glim-give-ticker")).toHaveCSS("color", hexToRgb("#1a1a1a"));
      const eth = card(page).getByRole("option", { name: "ETH, Ether" });
      await eth.click();
      await page.mouse.move(0, 0);
      await expect(eth, JSON.stringify(look)).toHaveCSS("background-color", hexToRgb("#627eea"));
      await expect(eth.locator(".glim-give-ticker")).toHaveCSS("color", hexToRgb("#ffffff"));
    }
  });

  test("[crypto-coin-hover] every coin lights in its own colour under the pointer and keeps it once chosen", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    for (const [name, colour] of [["ETH, Ether", "#627eea"], ["USDT, Tether", "#26a17b"], ["SOL, Solana", "#9945ff"]] as const) {
      const coin = card(page).getByRole("option", { name });
      await coin.hover();
      await expect(coin, name).toHaveCSS("background-color", hexToRgb(colour));
      await coin.click();
      await expect(coin, name).toHaveCSS("background-color", hexToRgb(colour));
      await page.mouse.move(0, 0);
      await expect(coin, name).toHaveCSS("background-color", hexToRgb(colour));
    }
  });

  test("[crypto-fits] on a short window the code shrinks and the window needs no scrolling", async ({ page }) => {
    for (const height of [950, 860]) {
      await page.setViewportSize({ width: 1918, height });
      await open(page, "/components/crypto-donate-dialog");
      const body = card(page).locator(".glim-give-body");
      expect(await body.evaluate((b) => b.scrollHeight - b.clientHeight), `${height}px`).toBeLessThanOrEqual(1);
      expect(await scan(card(page).locator(".glim-give-qr"))).toBe("bc1qexample7v9wq3k2m8xn4h5r6t0yz2a3s4d5f6g7");
    }
  });

  test("[crypto-fits] at its full width it needs no scrolling either", async ({ page }) => {
    for (const height of [950, 860]) {
      await page.setViewportSize({ width: 1918, height });
      await open(page, "/components/crypto-donate-dialog");
      await stage(page, "CryptoDonateDialogBasic").locator(".glim-modal-backdrop").evaluate((b) => (b.parentElement!.style.width = "40rem"));
      const body = card(page).locator(".glim-give-body");
      expect(await body.evaluate((b) => b.scrollHeight - b.clientHeight), `${height}px`).toBeLessThanOrEqual(1);
    }
  });

  test("[crypto-window-short] in a space too short for it the crypto window keeps its band and its foot inside", async ({ page }) => {
    await open(page, "/components/crypto-donate-dialog");
    const backdrop = stage(page, "CryptoDonateDialogBasic").locator(".glim-modal-backdrop");
    await backdrop.evaluate((b) => (b.parentElement!.style.height = "520px"));
    const room = (await backdrop.boundingBox())!;
    const band = (await card(page).locator(".glim-window-picture").boundingBox())!;
    const window = (await card(page).boundingBox())!;
    expect(band.y).toBeGreaterThanOrEqual(room.y);
    expect(window.y + window.height).toBeLessThanOrEqual(room.y + room.height);
  });

  test("[crypto-coin-own] in a contrast theme the chosen coin stands apart from the others", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await open(page, "/components/crypto-donate-dialog");
    const fill = (name: string) => card(page).getByRole("option", { name }).evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(await fill("BTC, Bitcoin")).not.toBe(await fill("ETH, Ether"));
  });

  // Scoped to the chain row, since a coin's name such as "BTC, Bitcoin" holds a chain's.
  const network = (page: Page, name: string) => card(page).locator(".glim-give-networks").getByRole("option", { name });

  test("[crypto-network-own] the chosen network wears its coin's colour in every look", async ({ page }) => {
    const looks: Record<string, unknown>[] = [
      { rainbow: "on" },
      { rainbow: "reactive" },
      { rainbow: "off", accent: "#22c55e" },
      { rainbow: "off", theme: "light" },
      { rainbow: "off", theme: "dark", oled: true },
    ];
    await open(page, "/components/crypto-donate-dialog");
    for (const look of looks) {
      await relook(page, look);
      const at = JSON.stringify(look);
      await expect(network(page, "Bitcoin"), at).toHaveCSS("background-color", hexToRgb("#f7931a"));
      await expect(network(page, "Bitcoin"), at).toHaveCSS("color", hexToRgb("#1a1a1a"));
      await card(page).getByRole("option", { name: "USDT, Tether" }).click();
      await network(page, "Tron").click();
      await page.mouse.move(0, 0);
      await expect(network(page, "Tron"), at).toHaveCSS("background-color", hexToRgb("#26a17b"));
      await expect(network(page, "Tron"), at).toHaveCSS("color", hexToRgb("#ffffff"));
      await expect(network(page, "Ethereum"), at).not.toHaveCSS("background-color", hexToRgb("#26a17b"));
    }
  });

  test("[crypto-network-own] the chosen network takes its coin's hue, so it matches a coin that fills with the engine's colour", async ({ page }) => {
    const accent = (el: Locator) => el.evaluate((e) => getComputedStyle(e).getPropertyValue("--accent"));
    await open(page, "/components/crypto-donate-dialog");
    for (const rainbow of ["on", "reactive"]) {
      await relook(page, { rainbow });
      const usdt = card(page).getByRole("option", { name: "USDT, Tether" });
      await usdt.click();
      await network(page, "Tron").click();
      await page.mouse.move(0, 0);
      expect(await accent(network(page, "Tron")), rainbow).toBe(await accent(usdt));
    }
  });

  test("[crypto-network-own] in a contrast theme the chosen network takes the selection colours of its coin", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await open(page, "/components/crypto-donate-dialog");
    const fill = (el: Locator) => el.evaluate((e) => getComputedStyle(e).backgroundColor);
    const coin = await fill(card(page).getByRole("option", { name: "BTC, Bitcoin" }));
    expect(await fill(network(page, "Bitcoin"))).toBe(coin);
    expect(await fill(network(page, "Lightning"))).not.toBe(coin);
  });
});

test.describe("InstanceCard", () => {
  const demo = (page: Page) => stage(page, "InstanceCardApps");
  const card = (page: Page, id: string) => demo(page).locator(`[data-glim="InstanceCard"][data-instance="${id}"]`);
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const box = async (l: Locator) => (await l.boundingBox())!;

  test("[instance-logo] every card of an app wears the app's logo", async ({ page }) => {
    await open(page, "/components/instance-card");
    for (const id of ["tower", "laptop", "atlas", "cellar"]) {
      await expect(card(page, id).locator(".glim-instance-mark > svg")).toBeVisible();
      await expect(card(page, id).locator('[data-glim="KindGlyph"]')).toHaveCount(0);
    }
  });

  test("[instance-strip] the logo stands on a tile the card's whole height at its start, as a connected service's mark does", async ({ page }) => {
    await open(page, "/components/instance-card");
    for (const id of ["tower", "atlas"]) {
      const c = await box(card(page, id));
      const tile = await box(card(page, id).locator(".glim-instance-mark"));
      expect(Math.abs(tile.x - c.x)).toBeLessThan(1);
      expect(Math.abs(tile.y - c.y)).toBeLessThan(1);
      expect(Math.abs(tile.height - c.height)).toBeLessThan(1);
      const main = await box(card(page, id).locator(".glim-instance-main"));
      expect(main.x).toBeGreaterThanOrEqual(tile.x + tile.width - 1);
    }
    const rows = card(page, "atlas").locator(".glim-instance-body");
    if (await rows.count()) expect((await box(rows)).x).toBeGreaterThan((await box(card(page, "atlas").locator(".glim-instance-mark"))).x + 40);
  });

  // The tile's fill and the logo's ink, each beside the card's accent and the ink that reads on it.
  const tile = (page: Page, id: string) =>
    card(page, id).evaluate((c) => {
      const mark = c.querySelector(".glim-instance-mark")!;
      const probe = document.createElement("span");
      probe.style.cssText = "position: absolute; background-color: var(--accent); color: var(--accent-contrast)";
      c.append(probe);
      const want = { fill: getComputedStyle(probe).backgroundColor, ink: getComputedStyle(probe).color };
      probe.remove();
      return { got: { fill: getComputedStyle(mark).backgroundColor, ink: getComputedStyle(mark.querySelector("svg")!).color }, want };
    });

  test("[instance-tile] the tile is filled with the accent and the logo takes the ink that reads on it", async ({ page }) => {
    await open(page, "/components/instance-card");
    for (const look of [{ theme: "light" }, { theme: "dark" }, { theme: "dark", oled: true }, { theme: "dark", contrast: "more" }]) {
      for (const rainbow of ["off", "on", "reactive"]) {
        await relook(page, { ...look, rainbow });
        const at = JSON.stringify({ ...look, rainbow });
        await page.mouse.move(0, 0);
        const [tower, laptop] = [await tile(page, "tower"), await tile(page, "laptop")];
        expect(tower.got, at).toEqual(tower.want);
        expect(laptop.got, at).toEqual(laptop.want);
        if (rainbow === "on") expect(tower.got.fill, at).not.toBe(laptop.got.fill);
        else expect(tower.got.fill, at).toBe(laptop.got.fill);
        expect(await contrast(card(page, "tower").locator(".glim-instance-mark > svg")), at).toBeGreaterThanOrEqual(4.5);
        if (rainbow !== "reactive") continue;
        await card(page, "tower").hover();
        const lit = await tile(page, "tower");
        expect(lit.got, at).toEqual(lit.want);
        expect(lit.got.fill, at).not.toBe(tower.got.fill);
      }
    }
  });

  test("[instance-tile] in a contrast theme the logo still reads on its tile", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await open(page, "/components/instance-card");
    expect(await contrast(card(page, "tower").locator(".glim-instance-mark > svg"))).toBeGreaterThanOrEqual(4.5);
  });

  test("[instance-strip] a narrow card has a smaller tile, still as tall as the card", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/instance-card");
    const mark = card(page, "tower").locator(".glim-instance-mark");
    const [c, m, logo] = [await box(card(page, "tower")), await box(mark), await box(mark.locator("svg"))];
    expect(m.width).toBeCloseTo(72, 0);
    expect(logo.width).toBeCloseTo(40, 0);
    expect(Math.abs(m.height - c.height)).toBeLessThan(1);
    expect(Math.abs(logo.x + logo.width / 2 - (m.x + m.width / 2))).toBeLessThan(1);
  });

  // What the card, a pill and a quiet button on it are filled with, beside the tokens as they resolve there.
  const surface = (page: Page, id: string) =>
    card(page, id).evaluate((c) => {
      const add = (tag: string, className: string, css = "") => {
        const el = document.createElement(tag);
        el.className = className;
        el.style.cssText = `position: absolute; transition: none; ${css}`;
        c.append(el);
        return el;
      };
      const probes = {
        pill: add("span", "glim-pill"),
        quiet: add("button", "glim-btn glim-btn--subtle glim-btn-subtle"),
        surface2: add("span", "", "background-color: var(--stone-surface2)"),
        surface3: add("span", "", "background-color: var(--stone-surface3)"),
        nested: add("span", "", "border-radius: var(--radius-nested)"),
      };
      const fill = (el: Element) => getComputedStyle(el).backgroundColor;
      const s = getComputedStyle(c);
      const look = {
        ground: s.backgroundColor,
        shadow: s.boxShadow,
        radius: s.borderTopLeftRadius,
        nested: getComputedStyle(probes.nested).borderTopLeftRadius,
        pill: fill(probes.pill),
        quiet: fill(probes.quiet),
        surface2: fill(probes.surface2),
        surface3: fill(probes.surface3),
      };
      for (const el of Object.values(probes)) el.remove();
      return look;
    });

  test("[instance-panel] on a phone the cards of an app stand in one card whose badge names them and holds the (i)", async ({ page }) => {
    await open(page, "/components/instance-card");
    for (const [app, ids] of [["alpha", ["tower", "laptop"]], ["bravo", ["atlas", "cellar"]]] as const) {
      const panel = demo(page).locator(`[data-app="${app}"] .glim-panel`);
      await expect(panel).toHaveCount(1);
      await expect(panel.getByRole("heading", { level: 2 })).toContainText("Instances");
      await expect(panel.locator(".glim-panel-heading .glim-info-icon")).toHaveCount(1);
      await expect(panel.locator(".glim-instance .glim-info-icon")).toHaveCount(0);
      for (const id of ids) await expect(panel.locator(`[data-instance="${id}"]`)).toHaveCount(1);
    }
  });

  test("[instance-group] with cards an instance card is a group as a sub-card is, and what rests on it steps up", async ({ page }) => {
    await open(page, "/components/instance-card");
    for (const look of [{ theme: "light" }, { theme: "dark" }, { theme: "dark", oled: true }]) {
      await relook(page, look);
      const at = JSON.stringify(look);
      const s = await surface(page, "laptop");
      expect(s.ground, at).toBe(s.surface2);
      expect(s.radius, at).toBe(s.nested);
      expect(s.shadow, at).toBe("none");
      expect(s.pill, at).toBe(s.surface3);
      expect(s.quiet, at).toBe(s.surface3);
      expect(s.surface3, at).not.toBe(s.surface2);
      await expect(card(page, "tower").locator(".glim-badge--neutral"), at).toHaveCSS("background-color", s.surface3);
    }
  });

  test("[instance-flat] without cards an instance card draws no surface", async ({ page }) => {
    await open(page, "/components/instance-card", { layout: "flat" });
    const s = await surface(page, "laptop");
    expect(s.ground).toBe("rgba(0, 0, 0, 0)");
    expect(s.shadow).toBe("none");
  });

  test("[instance-eyebrow] the kind and the system, and the kind alone without a system", async ({ page }) => {
    await open(page, "/components/instance-card");
    await expect(card(page, "tower").locator(".glim-eyebrow")).toHaveText("Container · Unraid");
    await expect(card(page, "laptop").locator(".glim-eyebrow")).toHaveText("Desktop app");
  });

  test("[instance-foot] the note at the start of the foot and one Open at its end", async ({ page }) => {
    await open(page, "/components/instance-card");
    const foot = card(page, "tower").locator(".glim-instance-acts");
    await expect(foot.locator(".glim-instance-note")).toHaveText("Next run today, 18:00");
    await expect(foot.getByRole("button")).toHaveCount(1);
    await expect(foot.getByRole("button")).toHaveAccessibleName("Open");
    const note = await box(foot.locator(".glim-instance-note"));
    const open_ = await box(foot.getByRole("button"));
    const c = await box(card(page, "tower"));
    expect(note.x).toBeLessThan(open_.x);
    expect(Math.abs(note.y + note.height / 2 - (open_.y + open_.height / 2))).toBeLessThan(4);
    expect(c.x + c.width - (open_.x + open_.width)).toBeLessThan(40);
  });

  test("[instance-open] Open calls onOpen", async ({ page }) => {
    await open(page, "/components/instance-card");
    await card(page, "laptop").getByRole("button", { name: "Open" }).focus();
    await page.keyboard.press("Enter");
    await expect(said(page)).toHaveText("Opened Laptop");
  });

  test("[instance-grid] the cards of one app are as tall as the tallest, the foot at the bottom", async ({ page }) => {
    await page.setViewportSize({ width: 2029, height: 1100 });
    await open(page, "/components/instance-card");
    await card(page, "atlas").evaluate((c) => ((c.closest(".glim-instance-grid")!.parentElement as HTMLElement).style.width = "60rem"));
    const [atlas, cellar] = [await box(card(page, "atlas")), await box(card(page, "cellar"))];
    expect(Math.round(cellar.y)).toBe(Math.round(atlas.y));
    expect(Math.round(cellar.height)).toBe(Math.round(atlas.height));
    const foot = await box(card(page, "cellar").locator(".glim-instance-acts"));
    expect(cellar.y + cellar.height - (foot.y + foot.height)).toBeLessThan(32);
  });

  test("[instance-grid-column] where the grid has room for one column only, each card is as tall as what it holds", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1100 });
    await open(page, "/components/instance-card");
    await card(page, "atlas").evaluate((c) => ((c.closest(".glim-instance-grid")!.parentElement as HTMLElement).style.width = "40rem"));
    const [atlas, cellar] = [await box(card(page, "atlas")), await box(card(page, "cellar"))];
    expect(cellar.y).toBeGreaterThan(atlas.y + atlas.height);
    expect(Math.round(cellar.height)).toBeLessThan(Math.round(atlas.height));
  });

  test("[instance-width] a page takes as many cards side by side as fit at 24rem and fills them to its right edge", async ({ page }) => {
    await page.setViewportSize({ width: 2029, height: 1100 });
    await open(page, "/components/instance-card");
    const row = (px: number) =>
      page.evaluate((px) => {
        const grid = document.createElement("div");
        grid.className = "glim-instance-grid";
        grid.style.width = `${px}px`;
        for (let i = 0; i < 6; i++) grid.append(document.createElement("div"));
        document.querySelector("main")!.append(grid);
        const { right } = grid.getBoundingClientRect();
        const cards = [...grid.children].map((c) => c.getBoundingClientRect());
        const first = cards.filter((c) => c.top === cards[0]!.top);
        grid.remove();
        return { widths: first.map((c) => Math.round(c.width)), rest: Math.round(right - first.at(-1)!.right) };
      }, px);
    for (const [px, columns] of [[340, 1], [968, 2], [1400, 3]] as const) {
      const { widths, rest } = await row(px);
      expect(widths, `${px}px`).toHaveLength(columns);
      expect(Math.max(...widths) - Math.min(...widths), `${px}px`).toBeLessThanOrEqual(1);
      expect(rest, `${px}px`).toBe(0);
    }
  });

  test("[instance-figures] a figure keeps its own order in right-to-left text", async ({ page }) => {
    await open(page, "/components/instance-card");
    const starts = () =>
      card(page, "atlas").locator("dd").first().evaluate((dd) => {
        const text = document.createTreeWalker(dd, NodeFilter.SHOW_TEXT).nextNode()!;
        const x = (at: number) => {
          const range = document.createRange();
          range.setStart(text, at);
          range.setEnd(text, at + 1);
          return range.getBoundingClientRect().left;
        };
        return [text.textContent, x(0) < x(text.textContent!.length - 1)];
      });
    expect(await starts()).toEqual(["6 / 6", true]);
    await page.evaluate(() => Object.assign(document.documentElement, { dir: "rtl", lang: "ar" }));
    expect(await starts()).toEqual(["6 / 6", true]);
  });

  test("[instance-own-height] each app's grid keeps the height of its own tallest card", async ({ page }) => {
    await open(page, "/components/instance-card");
    const [tower, atlas] = [await box(card(page, "tower")), await box(card(page, "atlas"))];
    expect(atlas.height - tower.height).toBeGreaterThan(30);
    const content = await card(page, "tower").evaluate((el) => {
      const kids = [...el.querySelectorAll(":scope > :not(.glim-instance-top), .glim-instance-main")].map((k) => k.getBoundingClientRect());
      return Math.max(...kids.map((k) => k.bottom)) - el.getBoundingClientRect().top;
    });
    expect(tower.height - content).toBeLessThan(2);
  });
});

test.describe("InstanceCard and InstanceGroup in every state", () => {
  const demo = (page: Page) => stage(page, "InstanceGroupPlaces");
  const card = (page: Page, id: string) => demo(page).locator(`[data-instance="${id}"]`);
  const group = (page: Page) => demo(page).locator('[data-glim="InstanceGroup"]');
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const widen = (page: Page) => demo(page).getByRole("radio", { name: "Wide window" }).click();
  const box = async (l: Locator) => (await l.boundingBox())!;

  test("[instance-sparse] a card leaves out what the instance cannot tell", async ({ page }) => {
    await open(page, "/components/instance-card");
    const attic = card(page, "attic");
    await expect(attic.locator(".glim-instance-facts, .glim-instance-figures, .glim-instance-problem")).toHaveCount(0);
    await expect(attic.locator(".glim-eyebrow")).toHaveText("Container");
    await expect(attic.locator(".glim-badge")).toHaveText(["Direct", "Connected"]);
    const phone = card(page, "phone");
    await expect(phone.getByRole("button")).toHaveCount(0);
    await expect(phone.locator(".glim-instance-foot")).toHaveCount(0);
  });

  test("[instance-long-name] a long name wraps and nothing sticks out", async ({ page }) => {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 860 });
      await open(page, "/components/instance-card");
      const title = card(page, "attic").locator(".glim-instance-title");
      expect(await title.evaluate((t) => t.getClientRects().length > 0 && t.scrollWidth <= t.clientWidth + 1), `${width}`).toBe(true);
      expect((await box(title)).height, `${width}`).toBeGreaterThan((await box(card(page, "tower").locator(".glim-instance-title"))).height * 1.5);
      const [outer, inner] = [await box(card(page, "attic")), await box(title)];
      expect(inner.x + inner.width, `${width}`).toBeLessThanOrEqual(outer.x + outer.width + 0.5);
    }
  });

  test("[instance-problem] the problem stands in the fault colour, in three rows at most", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/instance-card");
    const line = card(page, "laptop").locator(".glim-instance-problem");
    const look = () =>
      line.evaluate((el) => {
        const probe = document.createElement("span");
        probe.style.color = "var(--status-fail-text)";
        el.parentElement!.append(probe);
        const want = getComputedStyle(probe).color;
        probe.remove();
        const s = getComputedStyle(el);
        return { fault: s.color === want, rows: Math.round(el.getBoundingClientRect().height / parseFloat(s.lineHeight)) };
      });
    expect((await look()).fault).toBe(true);
    await line.evaluate((el) => (el.textContent = "No answer from the device. ".repeat(20)));
    expect((await look()).rows).toBe(3);
  });

  test("[instance-whole] a press anywhere on the card opens it once, and so does Open", async ({ page }) => {
    await open(page, "/components/instance-card");
    await card(page, "laptop").locator(".glim-eyebrow").click();
    await expect(said(page)).toHaveText("Opened laptop");
    await card(page, "tower").getByRole("button").click();
    await expect(said(page)).toHaveText("Opened tower");
    await card(page, "phone").locator(".glim-eyebrow").click();
    await expect(said(page)).toHaveText("Opened tower");
  });

  test("[instance-lit] a lit card takes the hover ground and no ring", async ({ page }) => {
    await open(page, "/components/instance-card");
    const look = (id: string) => card(page, id).evaluate((c) => ({ ground: getComputedStyle(c).backgroundColor, outline: getComputedStyle(c).outlineStyle, shadow: getComputedStyle(c).boxShadow }));
    const rest = await look("tower");
    await demo(page).getByRole("button", { name: "Point at Tower" }).click();
    await expect.poll(async () => (await look("tower")).ground).not.toBe(rest.ground);
    expect(await look("tower")).toMatchObject({ outline: rest.outline, shadow: rest.shadow });
    expect((await look("laptop")).ground).toBe(rest.ground);
  });

  test("[instance-page] in a wide window each card stands alone", async ({ page }) => {
    await open(page, "/components/instance-card");
    await expect(group(page).locator(".glim-panel-heading .glim-info-icon")).toHaveCount(1);
    await widen(page);
    await expect(demo(page).locator(".glim-panel")).toHaveCount(0);
    await expect(group(page).locator("[data-instance]")).toHaveCount(4);
    const heading = group(page).getByRole("heading", { level: 2, name: "Instances" });
    await expect(heading).toHaveCount(1);
    expect((await box(heading)).width).toBeLessThanOrEqual(1);
    const looks = await card(page, "tower").evaluate((c) => {
      const probe = document.createElement("div");
      probe.className = "glim-card";
      document.querySelector("main")!.append(probe);
      const of = (el: Element) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderTopLeftRadius];
      const both = [of(c), of(probe)];
      probe.remove();
      return both;
    });
    expect(looks[0]).toEqual(looks[1]);
    const [tower, attic] = [await box(card(page, "tower")), await box(card(page, "attic"))];
    expect(tower.height).toBeCloseTo(attic.height, 0);
  });

  test("[instance-headed] on a page with several groups each title stands over its cards", async ({ page }) => {
    await open(page, "/components/instance-card");
    for (const [name, cards] of [["Instances", 2], ["Shared repositories", 1]] as const) {
      const region = stage(page, "InstanceGroupHeaded").getByRole("region", { name, exact: true });
      await expect(region.locator('[data-glim="InstanceCard"]')).toHaveCount(cards);
      const heading = region.getByRole("heading", { level: 2, name, exact: true });
      await expect(heading).toHaveCSS("font-size", "16px");
      await expect(heading).toHaveCSS("font-weight", "600");
      const words = await box(heading.getByText(name, { exact: true }));
      const first = await box(region.locator('[data-glim="InstanceCard"]').first());
      const icon = await box(region.locator(".glim-instance-heading .glim-info-icon"));
      expect(words.y + words.height).toBeLessThanOrEqual(first.y);
      expect(words.x).toBeCloseTo(first.x, 0);
      expect(icon.x - (words.x + words.width)).toBeLessThanOrEqual(12);
    }
  });
});

test.describe("ListCard", () => {
  const demo = (page: Page) => stage(page, "ListCardBasic");
  const card = (page: Page, title: string) => demo(page).locator('[data-glim="ListCard"]', { has: page.getByRole("heading", { name: title }) });
  const box = async (l: Locator) => (await l.boundingBox())!;

  test("[list-card-empty] an empty list shows a picture, its title and its buttons alone", async ({ page }) => {
    await open(page, "/components/list-card");
    const services = card(page, "Services");
    await expect(services.locator(".glim-empty")).toContainText("No services yet");
    await expect(services.locator(".glim-empty p")).toHaveCount(1);
    await expect(services.locator(".glim-empty-art > svg")).toHaveCSS("height", "160px");
    await expect(services.getByRole("button")).toHaveText(["Import", "Add"]);
    const folders = card(page, "Folders");
    await expect(folders.getByRole("textbox")).toHaveCount(1);
    for (let left = 3; left > 0; left--) {
      await expect(folders.locator('[data-glim="ListRow"]')).toHaveCount(left);
      await folders.getByRole("button", { name: "Remove" }).first().click();
    }
    await expect(folders.locator(".glim-empty")).toContainText("No folders yet");
    await expect(folders.getByRole("textbox")).toHaveCount(0);
    await expect(folders.getByRole("button", { name: "Add folder" })).toBeVisible();
  });

  test("[list-card-foot] the buttons of an empty card stand at its end, and across it on a phone", async ({ page }) => {
    const at = async () => {
      await open(page, "/components/list-card");
      const [outer, first, last] = [await box(card(page, "Services")), await box(card(page, "Services").getByRole("button").first()), await box(card(page, "Services").getByRole("button").last())];
      return { before: first.x - outer.x, after: outer.x + outer.width - last.x - last.width };
    };
    const wide = await at();
    expect(wide.after).toBeLessThan(40);
    expect(wide.before).toBeGreaterThan(wide.after * 3);
    await page.setViewportSize({ width: 390, height: 844 });
    const phone = await at();
    expect(Math.abs(phone.before - phone.after)).toBeLessThan(2);
  });

  test("[list-card-clear] no button of an empty card covers its picture or its title", async ({ page }) => {
    await page.setViewportSize({ width: 1620, height: 1000 });
    await open(page, "/components/list-card");
    const covered = (width: number, buttons: number) =>
      card(page, "Services").evaluate((c, [width, buttons]) => {
        c.style.width = `${width}px`;
        const all = [...c.querySelectorAll<HTMLElement>("button")];
        for (const [i, b] of all.entries()) b.style.display = i < buttons! ? "" : "none";
        const shown = all.slice(0, buttons).map((b) => b.getBoundingClientRect());
        return [...c.querySelectorAll(".glim-empty p, .glim-empty-art")].filter((p) => {
          const range = document.createRange();
          range.selectNodeContents(p);
          return [...range.getClientRects()].some((t) => shown.some((b) => t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top));
        }).length;
      }, [width, buttons] as const);
    for (const width of [640, 768, 900, 1200]) {
      for (const buttons of [1, 2]) expect(await covered(width, buttons), `${width}px, ${buttons} buttons`).toBe(0);
    }
  });

  test("[list-card-add] Add asks in a window, and the new entry turns up as a row", async ({ page }) => {
    await open(page, "/components/list-card");
    const add = card(page, "Folders").getByRole("button", { name: "Add folder" });
    await add.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Add folder" });
    await expect(dialog).toBeVisible();
    await expect(card(page, "Folders").getByRole("textbox", { name: "Name", includeHidden: true })).toHaveCount(0);
    await expect(dialog.getByRole("switch")).toHaveCount(1);
    await expect(dialog.getByRole("button", { name: "Browse" })).toBeVisible();
    await dialog.getByRole("textbox", { name: "Name" }).fill("music");
    await dialog.getByRole("button", { name: "Add" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(card(page, "Folders").locator('[data-glim="ListRow"]')).toHaveCount(4);
    await expect(card(page, "Folders").locator('[data-glim="ListRow"]').last()).toContainText("music");
  });

  test("[list-card-no-match] a search without a match keeps its field and offers no button", async ({ page }) => {
    await open(page, "/components/list-card");
    const folders = card(page, "Folders");
    await folders.getByRole("textbox").fill("zzz");
    await expect(folders.locator(".glim-empty")).toContainText("No folder matches");
    await expect(folders.locator(".glim-empty-art > svg")).toBeVisible();
    await expect(folders.getByRole("textbox")).toBeFocused();
    await expect(folders.locator(".glim-empty-foot")).toHaveCount(0);
    await folders.getByRole("textbox").fill("photo");
    await expect(folders.locator('[data-glim="ListRow"]')).toHaveCount(1);
  });

  test("[list-card-long] a long name is cut short and the value stays inside", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/list-card");
    const row = card(page, "Folders").locator('[data-glim="ListRow"]').last();
    const [outer, value] = [await box(row), await box(row.getByText("2.4 GB"))];
    expect(value.x + value.width).toBeLessThanOrEqual(outer.x + outer.width);
    const name = row.getByText("projects-from-the-old-laptop");
    expect(await name.evaluate((n) => n.scrollWidth > n.clientWidth && getComputedStyle(n).textOverflow === "ellipsis")).toBe(true);
  });
});

test.describe("PageHead", () => {
  const heads = (page: Page) => stage(page, "PageHeadPhone").locator('[data-glim="PageHead"]');
  const said = (page: Page) => stage(page, "PageHeadPhone").locator('[data-hook="said"]');
  const box = async (l: Locator) => (await l.boundingBox())!;

  test("[page-head-bare] no button in the head has a ground", async ({ page }) => {
    await open(page, "/components/page-head");
    for (const button of await heads(page).locator(".glim-icon-btn").all()) {
      const ground = () => button.evaluate((b) => [getComputedStyle(b).backgroundColor, getComputedStyle(b).boxShadow]);
      expect(await ground()).toEqual(["rgba(0, 0, 0, 0)", "none"]);
      await button.hover();
      await button.evaluate((b) => Promise.all(b.getAnimations().map((a) => a.finished)));
      expect(await ground()).toEqual(["rgba(0, 0, 0, 0)", "none"]);
    }
  });

  test("[page-head-target] each button is 48px around a 24px glyph that lines up with the edge", async ({ page }) => {
    await open(page, "/components/page-head");
    for (const button of await heads(page).locator(".glim-icon-btn").all()) {
      const [b, g] = [await box(button), await box(button.locator("svg").first())];
      expect([b.width, b.height, g.width, g.height].map(Math.round)).toEqual([48, 48, 24, 24]);
    }
    const head = await box(heads(page).first());
    const gear = await box(heads(page).first().locator(".glim-icon-btn svg").last());
    expect(gear.x + gear.width).toBeCloseTo(head.x + head.width, 0);
    const back = await box(heads(page).nth(1).locator(".glim-icon-btn svg").first());
    expect(back.x).toBeCloseTo((await box(heads(page).nth(1))).x, 0);
  });

  test("[page-head-order] the tools stand before the gear", async ({ page }) => {
    await open(page, "/components/page-head");
    const buttons = heads(page).first().getByRole("button");
    await expect(buttons).toHaveCount(3);
    for (const [i, name] of ["Search", "What's new", "Settings"].entries()) await expect(buttons.nth(i)).toHaveAccessibleName(name);
    await expect(buttons.last()).toHaveAttribute("data-new-way", "settings");
    await buttons.last().click();
    await expect(said(page)).toHaveText("Settings");
  });

  test("[page-head-back] the back button takes the logo's place", async ({ page }) => {
    await open(page, "/components/page-head");
    await expect(heads(page).first().locator(".glim-page-head-mark")).toBeVisible();
    await expect(heads(page).nth(1).locator(".glim-page-head-mark")).toHaveCount(0);
    const back = heads(page).nth(1).getByRole("button", { name: "Back" });
    expect((await box(back)).x).toBeLessThan((await box(heads(page).nth(1).getByRole("heading"))).x);
    await back.focus();
    await page.keyboard.press("Enter");
    await expect(said(page)).toHaveText("Back");
    const scale = () => heads(page).nth(1).locator(".glim-icon-btn > svg").evaluateAll((all) => all.map((s) => getComputedStyle(s).scale));
    expect(await scale()).toEqual(["none", "none"]);
    // The site's build turns :dir() into a list of right-to-left languages, so the head takes one along.
    await heads(page).nth(1).evaluate((h) => Object.assign(h, { dir: "rtl", lang: "ar" }));
    expect(await scale()).toEqual(["-1 1", "none"]);
  });

  test("[page-head-title] a long title wraps and every button stays in the head", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, "/components/page-head");
    const head = heads(page).nth(1);
    const title = head.getByRole("heading", { level: 1 });
    expect(await title.evaluate((t) => t.scrollWidth <= t.clientWidth)).toBe(true);
    expect((await box(title)).height).toBeGreaterThanOrEqual(2 * 28);
    for (const h of await heads(page).all()) {
      const outer = await box(h);
      for (const button of await h.locator(".glim-icon-btn svg, .glim-info-icon").all()) {
        const b = await box(button);
        expect(b.x).toBeGreaterThanOrEqual(outer.x - 1);
        expect(b.x + b.width).toBeLessThanOrEqual(outer.x + outer.width + 1);
      }
    }
  });

  test("[page-head-line] the line stands under the title and can warn or name a fault", async ({ page }) => {
    await open(page, "/components/page-head");
    for (const theme of ["light", "dark"]) {
      await relook(page, { theme });
      const colors = [await heads(page).first().locator(".glim-page-head-line").evaluate((l) => getComputedStyle(l).color)];
      const line = heads(page).nth(1).locator(".glim-page-head-line");
      for (const tone of ["warn", "fail"]) {
        await line.evaluate((l, t) => l.setAttribute("data-tone", t), tone);
        colors.push(await line.evaluate((l) => getComputedStyle(l).color));
        expect(await contrast(line), `${theme} ${tone}`).toBeGreaterThanOrEqual(4.5);
      }
      expect(new Set(colors).size, theme).toBe(3);
    }
    const head = heads(page).nth(1);
    const title = await box(head.getByRole("heading"));
    expect((await box(head.locator(".glim-page-head-line"))).y).toBeGreaterThanOrEqual(title.y + title.height - 1);
  });

  test("[page-head-sidebar] beside a sidebar a heading for a screen reader is all that is left", async ({ page }) => {
    await open(page, "/components/page-head");
    const slot = stage(page, "PageHeadPhone").locator('[data-head="sidebar"]');
    await expect(slot.locator('[data-glim="PageHead"]')).toHaveRole("heading");
    expect((await box(slot.locator('[data-glim="PageHead"]'))).width).toBeLessThanOrEqual(1);
    await expect(slot.getByRole("button")).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(slot.getByRole("button", { name: "Settings" })).toBeVisible();
  });
});

test.describe("SidebarCard", () => {
  const part = (page: Page, name: string) => stage(page, "SidebarCardPages").locator(`[data-page="${name}"]`);
  const switchCard = (page: Page, name: string) => part(page, name).locator('[data-glim="SidebarCard"]');
  const said = (page: Page) => stage(page, "SidebarCardPages").locator('[data-hook="said"]');

  test("[sidebar-card-on] a page in the sidebar is a row with Open and does not follow", async ({ page }) => {
    await open(page, "/components/sidebar-card");
    await expect(switchCard(page, "folders").getByRole("switch").first()).toBeChecked();
    await expect(part(page, "folders").locator(".glim-panel")).toHaveCount(1);
    await switchCard(page, "folders").getByRole("button", { name: "Open" }).click();
    await expect(said(page)).toHaveText("Opened Folders");
  });

  test("[sidebar-card-off] switched off, the page follows below the card", async ({ page }) => {
    await open(page, "/components/sidebar-card");
    await switchCard(page, "folders").getByRole("switch").first().focus();
    await page.keyboard.press("Space");
    await expect(switchCard(page, "folders").getByRole("switch").first()).not.toBeChecked();
    await expect(switchCard(page, "folders").getByRole("button", { name: "Open" })).toHaveCount(0);
    await expect(part(page, "folders").locator(".glim-panel")).toHaveCount(2);
    await expect(part(page, "folders").locator(".glim-panel").last().locator('[data-glim="ListRow"]')).toHaveCount(3);
  });

  test("[sidebar-card-rows] a row of the app's own stays either way", async ({ page }) => {
    await open(page, "/components/sidebar-card");
    const own = switchCard(page, "folders").locator(".glim-field-row", { hasText: "Show sizes" });
    await expect(own).toHaveCount(1);
    await expect(switchCard(page, "folders").locator(".glim-field-row")).toHaveCount(3);
    await switchCard(page, "folders").getByRole("switch").first().click();
    await expect(own).toHaveCount(1);
    await expect(switchCard(page, "folders").locator(".glim-field-row")).toHaveCount(2);
  });

  test("[sidebar-card-alone] with nothing beside it the switch is the only row", async ({ page }) => {
    await open(page, "/components/sidebar-card");
    await expect(switchCard(page, "instances").locator(".glim-field-row")).toHaveCount(1);
    await switchCard(page, "instances").getByRole("switch").click();
    await expect(switchCard(page, "instances").locator(".glim-field-row")).toHaveCount(2);
    await switchCard(page, "instances").getByRole("button", { name: "Open" }).click();
    await expect(said(page)).toHaveText("Opened Instances");
  });

  test("[sidebar-card-narrow] a window without the sidebar shows the page alone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, "/components/sidebar-card");
    await expect(stage(page, "SidebarCardPages").getByRole("switch")).toHaveCount(0);
    for (const name of ["folders", "instances"]) await expect(part(page, name).locator(".glim-panel")).toHaveCount(1);
  });
});

test.describe("RoleToggle", () => {
  const demo = (page: Page) => stage(page, "InstanceCardApps");
  const role = (page: Page, name: string) => demo(page).locator(`[data-glim="RoleToggle"][data-role="${name}"]`).getByRole("button");
  const said = (page: Page) => demo(page).locator('[data-hook="said"]');
  const accent = (el: Locator) =>
    el.evaluate((b) => {
      const probe = document.createElement("span");
      probe.style.cssText = "position: absolute; background-color: var(--accent)";
      b.append(probe);
      const want = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return getComputedStyle(b).backgroundColor === want;
    });

  test("[role-state] on is filled in the card's accent, off is quiet and says Off", async ({ page }) => {
    await open(page, "/components/instance-card");
    await expect(role(page, "receiver")).toHaveAttribute("aria-pressed", "true");
    await expect(role(page, "receiver")).toContainText("Receiver");
    await expect(role(page, "receiver")).toContainText("for Cellar");
    expect(await accent(role(page, "receiver"))).toBe(true);
    await expect(role(page, "fetcher")).toHaveAttribute("aria-pressed", "false");
    await expect(role(page, "fetcher")).toContainText("Off");
    expect(await accent(role(page, "fetcher"))).toBe(false);
  });

  test("[role-on] a role that is off asks the app to turn it on", async ({ page }) => {
    await open(page, "/components/instance-card");
    await role(page, "fetcher").focus();
    await page.keyboard.press("Space");
    await expect(said(page)).toHaveText("Asked Cellar for Fetcher");
    await expect(role(page, "fetcher")).toContainText("Waiting for Cellar");
    await expect(role(page, "fetcher")).toHaveAttribute("aria-pressed", "true");
  });

  test("[role-arm] the first press on a role that is on asks, in the warning hue and to a screen reader", async ({ page }) => {
    await open(page, "/components/instance-card");
    await role(page, "keeper").focus();
    await page.keyboard.press("Enter");
    await expect(role(page, "keeper")).toContainText("Really switch off?");
    await expect(role(page, "keeper")).toHaveAttribute("data-armed", "");
    await expect(demo(page).locator('[data-role="keeper"] [role="status"]')).toHaveText("Really switch off? Press again to switch it off.");
    await expect(said(page)).toHaveText("Nothing yet");
  });

  test("[role-off] the second press switches it off", async ({ page }) => {
    await open(page, "/components/instance-card");
    await role(page, "keeper").click();
    await role(page, "keeper").click();
    await expect(said(page)).toHaveText("Key keeper off");
    await expect(role(page, "keeper")).toHaveAttribute("aria-pressed", "false");
    await expect(role(page, "keeper")).toContainText("Off");
  });

  test("[role-escape] Escape lets it rest", async ({ page }) => {
    await open(page, "/components/instance-card");
    await role(page, "keeper").click();
    await page.keyboard.press("Escape");
    await expect(role(page, "keeper")).not.toHaveAttribute("data-armed");
    await expect(role(page, "keeper")).toContainText("for Cellar");
    await expect(said(page)).toHaveText("Nothing yet");
  });

  test("[role-away] a press elsewhere lets it rest", async ({ page }) => {
    await open(page, "/components/instance-card");
    await role(page, "keeper").click();
    await page.locator("main h1").first().click();
    await expect(role(page, "keeper")).not.toHaveAttribute("data-armed");
    await expect(said(page)).toHaveText("Nothing yet");
  });

  test("[role-wrap] on a narrow card the toggles wrap and stay inside", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 860 });
    await open(page, "/components/instance-card");
    const row = demo(page).locator(".glim-role-toggles");
    const tops = await row.locator('[data-glim="RoleToggle"]').evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size);
    expect(tops).toBeGreaterThan(1);
    const c = (await demo(page).locator('[data-instance="atlas"]').boundingBox())!;
    for (const b of await row.locator('[data-glim="RoleToggle"]').all()) {
      const r = (await b.boundingBox())!;
      expect(r.x + r.width).toBeLessThanOrEqual(c.x + c.width);
    }
  });
});
