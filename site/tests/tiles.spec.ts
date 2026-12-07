import { expect, test, type Page } from "@playwright/test";
import { open } from "./page";

// A lit brand tile on OLED. The stylesheet draws it without a framework, so one project runs it.
test.beforeEach(({}, info) => test.skip(info.project.metadata.fw !== "react", "framework-free"));

// A brand is a tile class of the core, or a colour for a mark that brings its own, as an X would.
async function litEdge(page: Page, brand: string) {
  await page.evaluate((brand) => {
    const tile = document.createElement("button");
    tile.className = brand.startsWith("#") ? "glim-brand-tile" : `glim-brand-tile glim-tile-${brand}`;
    tile.style.cssText = "position: fixed; inset-block-start: 40%; inset-inline-start: 40%; padding: 12px; z-index: 2147483647;";
    if (brand.startsWith("#")) tile.style.setProperty("--tile", brand);
    tile.dataset.probe = brand;
    tile.textContent = brand;
    document.body.append(tile);
  }, brand);
  const tile = page.locator(`[data-probe="${brand}"]`);
  await tile.hover();
  const edge = await tile.evaluate((e) => getComputedStyle(e).boxShadow);
  await tile.evaluate((e) => e.remove());
  return edge;
}

// A ring the tile does not wear still computes, as a colour with no alpha, in rgba or oklch.
const ringed = (shadow: string) => shadow !== "none" && !/rgba\(\d+, \d+, \d+, 0\)|\/ 0\)/.test(shadow);

test("on OLED only a near-black brand tile wears the light ring under the pointer", async ({ page }) => {
  await open(page, "/components/card", { theme: "dark", oled: true });
  for (const brand of ["github", "#000000"]) expect(ringed(await litEdge(page, brand)), brand).toBe(true);
  for (const brand of ["paypal", "bitcoin", "coffee", "apple", "zip", "#5865f2"]) expect(ringed(await litEdge(page, brand)), brand).toBe(false);
});

test("off OLED no lit brand tile wears a ring", async ({ page }) => {
  await open(page, "/components/card", { theme: "dark" });
  for (const brand of ["github", "paypal"]) expect(ringed(await litEdge(page, brand)), brand).toBe(false);
});
