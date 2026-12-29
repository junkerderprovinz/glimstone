import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

// The start page and every docs page, read from App.tsx so a new page is
// checked without being listed here too.
const paths = ["/", ...[...readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8").matchAll(/\{ path: "([^"]+)"/g)].map((m) => m[1])];

for (const theme of ["dark", "light"]) {
  for (const path of paths) {
    test(`${path} in the ${theme} theme has no axe violation`, async ({ page }) => {
      // The start page fades its text in, and axe reads a line caught halfway as too faint.
      const look = path === "/" ? { theme, motion: "off" } : { theme };
      await page.addInitScript((l) => localStorage.setItem("gs-docs-look", JSON.stringify(l)), look);
      await page.goto(`/#${path}?fw=react`);
      await page.locator("main h1").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      // A selector's thumb springs to its segment's width once the font lands and
      // overshoots under the next label for a moment, so axe waits for it to rest.
      // What runs in rounds, such as a picture, goes on for minutes.
      await page.evaluate(() =>
        Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations === 1).map((a) => a.finished.catch(() => {}))),
      );
      // The calibration page's left side is an app prototype's own markup, kept
      // to compare against, not GlimStone's.
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .exclude('.cal-stage[data-side="prototype"]')
        .analyze();
      const found = violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`);
      expect(found).toEqual([]);
    });
  }
}
