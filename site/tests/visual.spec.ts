import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

// The first demo of every component page, pictured in each theme, in the two
// other shapes and right to left, and compared against the committed baseline.
// The baselines are rendered in Microsoft's Playwright image, so the run is
// skipped anywhere else: site/playwright-linux.sh runs it there, in CI too,
// and --update-snapshots renders them again.

const pages = [...readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8").matchAll(/\{ path: "\/components\/([^"]+)"/g)].map((m) => m[1]);

const looks: Record<string, { look: Record<string, unknown>; dir?: "rtl" }> = {
  dark: { look: { theme: "dark" } },
  light: { look: { theme: "light" } },
  oled: { look: { theme: "dark", oled: true } },
  soft: { look: { theme: "dark", shape: "soft" } },
  square: { look: { theme: "dark", shape: "square" } },
  rtl: { look: { theme: "dark" }, dir: "rtl" },
};

test.beforeEach(() => test.skip(!process.env.GS_PLAYWRIGHT_IMAGE, "the baselines are renderings of the Playwright image"));

for (const name of pages) {
  test.describe(name, () => {
    for (const [variant, { look, dir }] of Object.entries(looks)) {
      test(`${name} ${variant}`, async ({ page }) => {
        // Demos of runs and backups count from now, so a picture taken another day would differ.
        await page.clock.setFixedTime(new Date("2026-12-18T10:30:00"));
        await page.addInitScript((l) => localStorage.setItem("gs-docs-look", JSON.stringify({ motion: "off", ...l })), look);
        await page.goto(`/#/components/${name}?fw=react`);
        await page.locator("main h1").first().waitFor();
        // The site's build turns :dir() into a list of right-to-left languages, so the page takes one along.
        if (dir) {
          await page.evaluate((d) => Object.assign(document.documentElement, { dir: d, lang: "ar" }), dir);
          // A switch that is on slides its knob to the other end, so the picture waits for it to land.
          await page.evaluate(() => (document.body.offsetWidth, Promise.all(document.getAnimations().map((a) => a.finished))));
        }
        await page.evaluate(() => document.fonts.ready);
        const stage = page.locator("[data-demo]").first();
        await stage.scrollIntoViewIfNeeded();
        await expect(stage).toHaveScreenshot(`${name}-${variant}.png`);
      });
    }
  });
}
