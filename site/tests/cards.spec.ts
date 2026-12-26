import { expect, test, type Page } from "@playwright/test";
import { contrast, open, stage } from "./page";

// The layout setting: its engine on the docs site, and both of its looks held
// to the contrast and the contrast-theme rules in both themes. The stylesheet
// draws both looks without a framework, so one project runs it.
test.beforeEach(({}, info) => test.skip(info.project.metadata.fw !== "react", "framework-free"));

const LAYOUTS = ["cards", "flat"] as const;
const THEMES = { dark: { theme: "dark" }, light: { theme: "light" }, OLED: { theme: "dark", oled: true } };

async function edges(page: Page, selector: string) {
  return page.locator(selector).first().evaluate((e) => {
    const s = getComputedStyle(e);
    return s.borderTopStyle === "none" || s.borderTopWidth === "0px" ? "none" : s.borderTopColor;
  });
}

test("the layout is with cards until the Look panel's Layout says otherwise, and the choice survives a reload", async ({ page }) => {
  await open(page, "/engines/layout");
  expect(await page.evaluate(() => document.documentElement.dataset.layout)).toBe("cards");
  await page.getByRole("radio", { name: "Without cards" }).first().click();
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.layout)).toBe("flat");
  await page.reload();
  await page.locator("main h1").first().waitFor();
  expect(await page.evaluate(() => document.documentElement.dataset.layout)).toBe("flat");
  await expect(page.locator('[data-demo="SubCardBasic"] .glim-subcard').first()).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator('[data-demo="SubCardBasic"] .glim-panel').first()).toHaveCSS("box-shadow", "none");
});

for (const layout of LAYOUTS) {
  for (const [theme, look] of Object.entries(THEMES)) {
    test(`every word of a sub-card and the settings navigation keeps 4.5:1, ${layout}, ${theme}`, async ({ page }) => {
      await open(page, "/components/sub-card", { layout, ...look });
      const sub = stage(page, "SubCardBasic").getByRole("region", { name: "Retention", exact: true });
      expect(await contrast(sub.getByRole("heading", { name: "Retention" }).locator("span").first())).toBeGreaterThanOrEqual(4.5);
      expect(await contrast(sub.locator("label > span").first())).toBeGreaterThanOrEqual(4.5);
      const copy = stage(page, "SubCardBasic").getByRole("button", { name: "Copy command" });
      expect(await contrast(copy)).toBeGreaterThanOrEqual(4.5);
      // A quiet button stands off whatever it rests on, the ground included when no card is drawn.
      expect(await contrast(copy, true)).toBeGreaterThanOrEqual(1.08);
      await open(page, "/components/settings-nav", { layout, ...look });
      const nav = stage(page, "SettingsNavBasic").getByRole("navigation", { name: "Settings" });
      for (const name of ["Look", "Safety net", "Info"]) {
        expect(await contrast(nav.getByRole("link", { name, exact: true }).locator("span").first()), name).toBeGreaterThanOrEqual(4.5);
      }
    });

    test(`in a contrast theme every surface and tile of the layout has an edge and a sub-card title stays plain text, ${layout}, ${theme}`, async ({ page }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await open(page, "/components/sub-card", { layout, ...look });
      const sub = await edges(page, '[data-demo="SubCardBasic"] .glim-subcard');
      const title = await edges(page, '[data-demo="SubCardBasic"] .glim-subcard-title');
      const card = await edges(page, '[data-demo="SubCardBasic"] .glim-panel');
      if (layout === "cards") {
        expect(sub).not.toBe("none");
        expect(card).not.toBe("none");
      } else {
        expect(sub).toBe("none");
        expect(card).toBe("none");
      }
      expect(title).toBe("none");
      await open(page, "/components/settings-nav", { layout, ...look });
      const nav = stage(page, "SettingsNavBasic").getByRole("navigation", { name: "Settings" });
      const chosen = await nav.getByRole("link", { name: "General", exact: true }).evaluate((e) => getComputedStyle(e).backgroundColor);
      const rest = await nav.getByRole("link", { name: "Look", exact: true }).evaluate((e) => getComputedStyle(e).backgroundColor);
      expect(chosen).not.toBe(rest);
      if (layout === "cards") expect(await edges(page, '[data-demo="SettingsNavBasic"] .glim-settings-tile')).not.toBe("none");
    });
  }
}

for (const [theme, look] of Object.entries(THEMES)) {
  test(`a sub-card stands off a window as far as it stands off a card, ${theme}`, async ({ page }) => {
    await open(page, "/components/sub-card", look);
    const lift = (host: string) =>
      page.evaluate((host) => {
        const outer = document.createElement("div");
        outer.className = host;
        outer.dataset.probe = host;
        outer.innerHTML = '<section class="glim-subcard"><p>Probe</p></section>';
        document.body.append(outer);
      }, host);
    await lift("glim-card");
    await lift("glim-modal-card");
    const onCard = await contrast(page.locator('[data-probe="glim-card"] .glim-subcard'), true);
    const onWindow = await contrast(page.locator('[data-probe="glim-modal-card"] .glim-subcard'), true);
    expect(onWindow, `card ${onCard.toFixed(3)}, window ${onWindow.toFixed(3)}`).toBeGreaterThanOrEqual(onCard * 0.95);
  });
}
