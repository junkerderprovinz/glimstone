import { expect, test, type Page } from "@playwright/test";
import { open, stage } from "./page";

// The rows of Pagination, Steps and Tour, each named after its contract row.

// The colour a custom property resolves to where the element stands.
const resolved = (el: import("@playwright/test").Locator, property: string) =>
  el.evaluate((node, p) => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = `var(${p})`;
    node.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return colour;
  }, property);

test.describe("Pagination", () => {
  const nav = (page: Page) => stage(page, "PaginationList").getByRole("navigation", { name: "Pages" });
  const pageButton = (page: Page, n: number) => nav(page).getByRole("button", { name: `Page ${n} of 20`, exact: true });
  const caption = (page: Page) => stage(page, "PaginationList").locator("span.glim-num", { hasText: "Backups" });

  test("[pagination-nav] a navigation named by its label, the page in force marked current", async ({ page }) => {
    await open(page, "/components/pagination");
    await expect(pageButton(page, 1)).toHaveAttribute("aria-current", "page");
    await expect(pageButton(page, 20)).toBeVisible();
  });

  test("[pagination-press] a page or a step pressed takes the list there", async ({ page }) => {
    await open(page, "/components/pagination");
    await pageButton(page, 2).click();
    await expect(caption(page)).toHaveText("Backups 11 to 20 of 195");
    await nav(page).getByRole("button", { name: "Next page" }).click();
    await expect(pageButton(page, 3)).toHaveAttribute("aria-current", "page");
    await pageButton(page, 20).click();
    await expect(caption(page)).toHaveText("Backups 191 to 195 of 195");
  });

  test("[pagination-keys] Tab reaches each page and Enter takes it", async ({ page }) => {
    await open(page, "/components/pagination");
    await pageButton(page, 2).focus();
    await page.keyboard.press("Tab");
    await expect(pageButton(page, 3)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(pageButton(page, 3)).toHaveAttribute("aria-current", "page");
  });

  test("[pagination-ends] at the first or the last page the step that goes nowhere is disabled", async ({ page }) => {
    await open(page, "/components/pagination");
    await expect(nav(page).getByRole("button", { name: "Previous page" })).toBeDisabled();
    await pageButton(page, 20).click();
    await expect(nav(page).getByRole("button", { name: "Next page" })).toBeDisabled();
    await expect(nav(page).getByRole("button", { name: "Previous page" })).toBeEnabled();
  });

  test("[pagination-gaps] the first and the last page stay, with a gap for the pages between", async ({ page }) => {
    await open(page, "/components/pagination");
    await pageButton(page, 5).click();
    await pageButton(page, 6).click();
    await pageButton(page, 7).click();
    await expect(pageButton(page, 7)).toHaveAttribute("aria-current", "page");
    await expect(nav(page).locator(".glim-page-gap")).toHaveCount(2);
    await expect(pageButton(page, 1)).toBeVisible();
    await expect(pageButton(page, 20)).toBeVisible();
  });

  test("[pagination-short] in a box too narrow for its pages the steps stand as glyphs around the page in force", async ({ page }) => {
    await open(page, "/components/pagination");
    const row = nav(page);
    await row.evaluate((el) => (el.parentElement!.style.width = "399px"));
    await expect(row).toHaveAttribute("data-short", "");
    expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().width <= 399)).toBe(true);
    await expect(pageButton(page, 1)).toBeHidden();
    await expect(row.locator(".glim-page-status")).toContainText("1 / 20");
    const next = row.getByRole("button", { name: "Next page" });
    const box = (await next.boundingBox())!;
    expect(box.width).toBe(box.height);
    await next.hover();
    await expect(page.locator(".glim-bubble")).toHaveText("Next page");
    await next.click();
    await expect(row.locator(".glim-page-status")).toContainText("2 / 20");
    await expect(caption(page)).toHaveText("Backups 11 to 20 of 195");
    await row.evaluate((el) => (el.parentElement!.style.width = ""));
    await expect(row).not.toHaveAttribute("data-short");
    await expect(pageButton(page, 2)).toHaveAttribute("aria-current", "page");
  });

  test("[pagination-accent] the page in force is filled with the accent", async ({ page }) => {
    await open(page, "/components/pagination");
    const fill = await pageButton(page, 1).evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(fill).toBe(await resolved(nav(page), "--accent"));
    const rest = await pageButton(page, 2).evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(rest).toBe(await resolved(nav(page), "--stone-surface2"));
  });

  test("[pagination-languages] in Arabic every component reads right to left, and the app's own word wins", async ({ page }) => {
    // A right-to-left app sets the direction on the page, where the components read
    // it as they mount, so the page is drawn again once it is set.
    await open(page, "/components/pagination");
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    await page.evaluate(() => (location.hash = "#/components/steps?fw=" + new URLSearchParams(location.hash.split("?")[1]).get("fw")));
    await page.locator("main h1").first().waitFor();
    await page.goBack();
    await page.locator('[data-demo="PaginationArabic"]').first().waitFor();
    const demo = stage(page, "PaginationArabic");
    const nav = demo.getByRole("navigation", { name: "الصفحات" });
    // The demo's column is narrower than the Arabic row, so the row stands in its short form.
    await expect(nav).toHaveAttribute("data-short", "");
    await expect(nav.locator(".glim-page-status")).toContainText("الصفحة 1 من 20");
    const back = await nav.getByRole("button", { name: "الصفحة السابقة" }).boundingBox();
    const next = await nav.getByRole("button", { name: "الصفحة التالية" }).boundingBox();
    expect(back!.x).toBeGreaterThan(next!.x);
    await expect(demo.getByRole("button", { name: "إزالة صور" })).toBeVisible();
    await expect(demo.getByRole("button", { name: "التالي", exact: true })).toBeVisible();
    const steps = demo.getByRole("tab");
    expect((await steps.nth(0).boundingBox())!.x).toBeGreaterThan((await steps.nth(2).boundingBox())!.x);
    await demo.getByRole("button", { name: "التالي", exact: true }).click();
    await demo.getByRole("button", { name: "التالي", exact: true }).click();
    await expect(demo.getByRole("button", { name: "حفظ" })).toBeVisible();
    // Words kept for a screen reader alone are clipped to a pixel.
    const spill = await demo.evaluate((root) => [...root.querySelectorAll<HTMLElement>("*:not(.glim-sr-only)")].filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === "hidden").length);
    expect(spill).toBe(0);
  });

  test("[pagination-forced] in a contrast theme every page has an edge and the one in force the selection colours", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await open(page, "/components/pagination");
    const look = (n: number) => pageButton(page, n).evaluate((el) => ({ border: getComputedStyle(el).borderTopStyle, background: getComputedStyle(el).backgroundColor }));
    const highlight = await nav(page).evaluate((el) => {
      const probe = document.createElement("span");
      probe.style.cssText = "forced-color-adjust: none; background-color: Highlight";
      el.append(probe);
      const colour = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return colour;
    });
    expect((await look(2)).border).toBe("solid");
    expect((await look(1)).background).toBe(highlight);
  });
});

test.describe("Steps", () => {
  const tab = (page: Page, name: string) => stage(page, "StepsStorage").getByRole("tab", { name, exact: true });
  const button = (page: Page, name: string) => stage(page, "StepsStorage").getByRole("button", { name, exact: true });
  const panel = (page: Page) => stage(page, "StepsStorage").getByRole("tabpanel");

  test("[steps-tabs] the row is a list of tabs, the step in force selected and current", async ({ page }) => {
    await open(page, "/components/steps");
    await expect(stage(page, "StepsStorage").getByRole("tablist")).toBeVisible();
    await expect(tab(page, "Kind")).toHaveAttribute("aria-selected", "true");
    await expect(tab(page, "Kind")).toHaveAttribute("aria-current", "step");
    await expect(panel(page)).toHaveText("Pick where the backups go: a folder, a server or a cloud.");
  });

  test("[steps-next] Next and Back move a step, and Back is disabled on the first", async ({ page }) => {
    await open(page, "/components/steps");
    await expect(button(page, "Back")).toBeDisabled();
    await button(page, "Next").click();
    await expect(tab(page, "Address")).toHaveAttribute("aria-selected", "true");
    await button(page, "Back").click();
    await expect(tab(page, "Kind")).toHaveAttribute("aria-selected", "true");
  });

  test("[steps-finish] on the last step Next is Finish, which hands the task over", async ({ page }) => {
    await open(page, "/components/steps");
    await button(page, "Next").click();
    await button(page, "Next").click();
    await expect(button(page, "Next")).toHaveCount(0);
    await button(page, "Finish").click();
    await expect(stage(page, "StepsStorage").getByText("Storage location added")).toBeVisible();
  });

  test("[steps-done] a finished step carries a tick, the one in force the accent", async ({ page }) => {
    await open(page, "/components/steps");
    await button(page, "Next").click();
    const first = stage(page, "StepsStorage").locator(".glim-steps-indicator").first();
    await expect(first).toHaveAttribute("data-complete", "");
    await expect(first.locator("svg")).toHaveCount(1);
    const current = stage(page, "StepsStorage").locator(".glim-steps-indicator[data-current]");
    await expect(current).toHaveText("2");
  });

  test("[steps-connector] the connector fills behind a step that is done", async ({ page }) => {
    await open(page, "/components/steps", { motion: "off" });
    const separators = stage(page, "StepsStorage").locator(".glim-steps-separator");
    const filled = () => separators.evaluateAll((all) => all.map((s) => getComputedStyle(s).backgroundSize.split(",")[0]!.trim()));
    expect(await filled()).toEqual(["0% 100%", "0% 100%"]);
    await button(page, "Next").click();
    await expect.poll(filled).toEqual(["100% 100%", "0% 100%"]);
    const ahead = stage(page, "StepsStorage").locator(".glim-steps-indicator").last();
    expect(await ahead.evaluate((i) => getComputedStyle(i).backgroundColor)).toBe("rgba(0, 0, 0, 0)");
  });

  test("[steps-arrows] the arrows, Home and End move the focus along the row, Enter goes there", async ({ page }) => {
    await open(page, "/components/steps");
    await tab(page, "Kind").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "Address")).toBeFocused();
    await page.keyboard.press("End");
    await expect(tab(page, "Check")).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "Kind")).toBeFocused();
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await expect(tab(page, "Check")).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Home");
    await expect(tab(page, "Kind")).toBeFocused();
  });

  test("[steps-one-stop] the row is one stop for Tab, on the step in force", async ({ page }) => {
    await open(page, "/components/steps");
    await button(page, "Next").click();
    const stops = await stage(page, "StepsStorage").getByRole("tab").evaluateAll((tabs) => tabs.map((t) => t.getAttribute("tabindex")));
    expect(stops).toEqual(["-1", "0", "-1"]);
  });
});

test.describe("Tour", () => {
  const start = (page: Page) => stage(page, "TourFirstStart").getByRole("button", { name: "Start the tour" });
  const step = (page: Page) => page.getByRole("dialog");

  async function begin(page: Page) {
    await open(page, "/components/tour");
    await start(page).click();
    await expect(step(page)).toBeVisible();
  }

  test("[tour-dialog] a step is a dialog named by its title and described by its text", async ({ page }) => {
    await begin(page);
    await expect(step(page)).toHaveAccessibleName("Add a backup");
    await expect(step(page)).toHaveAccessibleDescription(/Everything starts here/);
    await expect(step(page).locator(".glim-tour-progress")).toHaveText("1 of 3");
  });

  test("[tour-next] Next and Back walk the steps, and the last one closes the tour", async ({ page }) => {
    await begin(page);
    await step(page).getByRole("button", { name: "Next" }).click();
    await expect(step(page)).toHaveAccessibleName("Find a file");
    await step(page).getByRole("button", { name: "Back" }).click();
    await expect(step(page)).toHaveAccessibleName("Add a backup");
    await step(page).getByRole("button", { name: "Next" }).click();
    await step(page).getByRole("button", { name: "Next" }).click();
    await expect(step(page)).toHaveAccessibleName("That is all");
    await step(page).getByRole("button", { name: "Close" }).click();
    await expect(step(page)).toHaveCount(0);
  });

  test("[tour-escape] Escape ends the tour and gives the focus back", async ({ page }) => {
    await begin(page);
    await page.keyboard.press("Escape");
    await expect(step(page)).toHaveCount(0);
    await expect(start(page)).toBeFocused();
  });

  test("[tour-spotlight] the part a step points at stays clear and takes the accent's ring", async ({ page }) => {
    await begin(page);
    const spot = page.locator(".glim-tour-spotlight");
    await expect(spot).toBeVisible();
    const target = await stage(page, "TourFirstStart").getByRole("button", { name: "Add" }).locator("..").boundingBox();
    const box = await spot.boundingBox();
    expect(Math.abs(box!.x - target!.x)).toBeLessThan(12);
    await expect(page.locator(".glim-tour-backdrop")).toBeVisible();
  });

  test("[tour-dots] the place in the tour is a row of dots, the current one drawn long", async ({ page }) => {
    await begin(page);
    const dots = step(page).locator(".glim-tour-dot");
    await expect(dots).toHaveCount(3);
    const widths = () => dots.evaluateAll((all) => all.map((d) => Math.round(d.getBoundingClientRect().width)));
    await expect.poll(widths).toEqual([16, 6, 6]);
    await step(page).getByRole("button", { name: "Next" }).click();
    await expect.poll(widths).toEqual([6, 16, 6]);
    await expect(step(page).locator(".glim-tour-progress")).toHaveText("2 of 3");
  });
  test("[tour-skip] Skip stands first in the foot of every step but the last, and ends the tour", async ({ page }) => {
    await begin(page);
    const first = step(page).locator(".glim-tour-foot > *").first();
    await expect(first).toHaveAccessibleName("Skip");
    await expect(first).not.toHaveClass(/glim-btn--accent/);
    await step(page).getByRole("button", { name: "Next" }).click();
    await step(page).getByRole("button", { name: "Next" }).click();
    await expect(step(page).getByRole("button", { name: "Skip" })).toHaveCount(0);
    await step(page).getByRole("button", { name: "Back" }).click();
    await step(page).getByRole("button", { name: "Skip" }).click();
    await expect(step(page)).toHaveCount(0);
  });

  test("[tour-action] a step's own action stands quiet before Back and keeps the tour on the step", async ({ page }) => {
    await begin(page);
    await expect(step(page).getByRole("button", { name: "Try it" })).toHaveCount(0);
    await step(page).getByRole("button", { name: "Next" }).click();
    const action = step(page).getByRole("button", { name: "Try it" });
    await expect(action).not.toHaveClass(/glim-btn--accent/);
    const back = step(page).getByRole("button", { name: "Back" });
    expect((await action.boundingBox())!.x).toBeLessThan((await back.boundingBox())!.x);
    await action.click();
    await expect(stage(page, "TourFirstStart").getByRole("note")).toHaveText("Searching every backup.");
    await expect(step(page)).toHaveAccessibleName("Find a file");
  });

  test("[tour-through] the part a step points at takes the press and the tour stays", async ({ page }) => {
    await begin(page);
    await stage(page, "TourFirstStart").getByRole("button", { name: "Add" }).click();
    await expect(stage(page, "TourFirstStart").getByRole("note")).toHaveText("The add form opens.");
    await expect(step(page)).toHaveAccessibleName("Add a backup");
  });

  test("[tour-room] a part near the window's edge comes to the middle, and one with room stays", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 700 });
    await open(page, "/components/tour");
    await start(page).evaluate((b) => (b.parentElement!.style.cssText = "display: flex; flex-direction: column; gap: 900px"));
    await start(page).click();
    const spot = page.locator(".glim-tour-spotlight");
    // The page keeps the room under its fixed bar free, and the middle is that of what is left.
    const bar = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
    const ring = async () => {
      const b = (await spot.boundingBox())!;
      return { top: Math.round(b.y - bar), bottom: Math.round(700 - b.y - b.height) };
    };
    for (const name of ["Add a backup", "Find a file"]) {
      await expect(step(page)).toHaveAccessibleName(name);
      await expect.poll(async () => Math.abs((await ring()).top - (await ring()).bottom), name).toBeLessThan(4);
      if (name === "Add a backup") await step(page).getByRole("button", { name: "Next" }).click();
    }
    await page.keyboard.press("Escape");
    await expect(step(page)).toHaveCount(0);

    await start(page).evaluate((b) => {
      b.parentElement!.style.gap = "120px";
      b.parentElement!.scrollIntoView({ block: "start" });
      window.scrollBy(0, -100);
    });
    const before = await page.evaluate(() => scrollY);
    await start(page).evaluate((b) => (b as HTMLElement).click());
    await expect(step(page)).toHaveAccessibleName("Add a backup");
    await expect.poll(async () => (await ring()).top).toBeGreaterThan(80);
    expect(await page.evaluate(() => scrollY)).toBe(before);
  });

  test("[tour-step] onStep reports each step the tour walks to", async ({ page }) => {
    await begin(page);
    await expect(stage(page, "TourFirstStart").getByRole("note")).toHaveText("Step 1 is open.");
    await step(page).getByRole("button", { name: "Next" }).click();
    await expect(stage(page, "TourFirstStart").getByRole("note")).toHaveText("Step 2 is open.");
  });

  // Skip, the step's action, Back and Next in the languages where they run longest.
  const WORDS = {
    German: ["Überspringen", "Öffnen", "Zurück", "Weiter"],
    Greek: ["Παράλειψη", "Άνοιγμα", "Πίσω", "Επόμενο"],
    Lithuanian: ["Praleisti", "Atidaryti", "Atgal", "Toliau"],
  };
  for (const [language, words] of Object.entries(WORDS)) {
    for (const size of ["100%", "200%"]) {
      test(`[tour-foot] on a phone every button stands whole in the window, in ${language} at ${size}`, async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 800 });
        await begin(page);
        await step(page).getByRole("button", { name: "Next" }).click();
        await expect(step(page)).toHaveAccessibleName("Find a file");
        const cut = await step(page).evaluate(
          (tour, { words, size }) => {
            document.documentElement.style.fontSize = size;
            const labels = [...tour.querySelectorAll<HTMLElement>(".glim-tour-foot .glim-btn-label")];
            labels.forEach((label, i) => (label.textContent = words[i]!));
            const own = tour.getBoundingClientRect();
            const pad = parseFloat(getComputedStyle(tour).paddingLeft);
            const box = (label: HTMLElement) => label.closest("button")!.getBoundingClientRect();
            const whole = (label: HTMLElement) => {
              const b = box(label);
              const inside = b.left >= own.left + pad - 1 && b.right <= own.right - pad + 1;
              const apart = labels.every((other) => other === label || box(other).left >= b.right || box(other).right <= b.left || box(other).top >= b.bottom || box(other).bottom <= b.top);
              return inside && apart && label.scrollWidth <= label.clientWidth;
            };
            return { count: labels.length, cut: labels.filter((l) => !whole(l)).map((l) => l.textContent) };
          },
          { words, size },
        );
        expect(cut).toEqual({ count: 4, cut: [] });
      });
    }
  }

  test("[tour-spotlight] on a phone the window of a step stands clear of both edges", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await begin(page);
    const edges = async () => {
      const box = (await step(page).boundingBox())!;
      return Math.min(box.x, 360 - box.x - box.width);
    };
    for (const next of [true, true, false]) {
      await expect.poll(edges).toBeGreaterThanOrEqual(8);
      if (next) await step(page).getByRole("button", { name: "Next" }).click();
    }
  });

  test("[tour-foot] on a phone the dots stand over two lines of two, Skip first and Next last", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await begin(page);
    await step(page).getByRole("button", { name: "Next" }).click();
    await expect(step(page).getByRole("button", { name: "Back" })).toBeVisible();
    // One reading for all of them, since the window still glides to its target.
    const { dots, text, skip, back, next } = await step(page).evaluate((own) => {
      const box = (el: Element) => el.getBoundingClientRect().toJSON() as DOMRect;
      const button = (name: string) => box([...own.querySelectorAll("button")].find((b) => b.textContent?.trim() === name)!);
      return {
        dots: box(own.querySelector(".glim-tour-progress")!),
        text: box(own.querySelector(".glim-tour-text")!),
        skip: button("Skip"),
        back: button("Back"),
        next: button("Next"),
      };
    });
    expect(dots.bottom).toBeLessThan(skip.top);
    expect(dots.left).toBeCloseTo(skip.left, 0);
    expect(back.top).toBeGreaterThanOrEqual(skip.bottom);
    expect(back.left).toBeCloseTo(skip.left, 0);
    expect(next.top).toBeCloseTo(back.top, 0);
    expect(next.width).toBeCloseTo(back.width, 0);
    expect(next.right).toBeCloseTo(text.right, 0);
  });
});
