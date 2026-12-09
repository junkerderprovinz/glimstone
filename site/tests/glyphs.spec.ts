import { expect, test } from "@playwright/test";
import glyphs from "../../packages/core/glyphs.json" with { type: "json" };

// glyphs.md, rule 2: the ink written beside a glyph is what the browser
// measures, so a redrawn path that changes its size shows up here.
test.beforeEach(({}, info) => test.skip(info.project.metadata.fw !== "react", "framework-free"));

test("the ink recorded for the drawn glyphs is what the browser measures", async ({ page }) => {
  await page.goto("/");
  for (const name of ["IconServer", "IconLaptop", "IconDesktop", "IconNote", "IconNvme"]) {
    const g = glyphs.find((x) => x.name === name)!;
    const box = await page.evaluate((svg) => {
      const host = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      host.innerHTML = svg;
      document.body.append(host);
      const b = (host.firstElementChild as SVGGraphicsElement).getBBox();
      host.remove();
      return [b.x, b.y, b.width, b.height];
    }, g.svg);
    box.forEach((v, i) => expect(v, `${name} ink ${i}`).toBeCloseTo(g.ink[i], 2));
  }
});

test("data-glyphs=\"line\" swaps every glyph that has a line drawing for it", async ({ page }) => {
  await page.goto("/#/components/button?fw=react");
  await page.locator("main h1").first().waitFor();
  const shown = () =>
    page.evaluate(() => {
      const seen = (sel: string) => [...document.querySelectorAll(sel)].filter((el) => getComputedStyle(el).display !== "none").length;
      return { filled: seen("main .glim-glyph-filled"), line: seen("main .glim-glyph-line") };
    });
  const filled = await shown();
  expect(filled.filled).toBeGreaterThan(0);
  expect(filled.line).toBe(0);
  await page.evaluate(() => document.documentElement.setAttribute("data-glyphs", "line"));
  expect(await shown()).toEqual({ filled: 0, line: filled.filled });
});
