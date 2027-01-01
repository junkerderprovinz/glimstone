import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// An app that moves from one framework to another keeps its look only if every
// component draws the same elements with the same classes, attributes and
// inline styles. Each demo page shows the twins side by side, so their trees are
// compared there, with what each framework writes its own way taken out: the
// generated ids, the value React mirrors into a controlled field's attribute,
// an empty class, and where text nodes split. A selector strip takes its
// colour from its place among the page's strips, so a twin standing beside
// another is one place further on and its strip colour is left out too. A
// scroll area measures its content once the layout is there, at a moment each
// framework schedules differently, so the sizes, offsets and overflowing sides
// its engine writes are left out as well, and so is the room a settings list
// measures below its top, since each twin stands at its own height. The logo of
// a sign-in screen follows its form as the fonts arrive, so its place is left
// out too. A twin that starts a moment later draws and times itself later as
// well, so a page is compared again until its twins agree or time runs out.

const pages = [...readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8").matchAll(/path: "(\/components\/[^"]+)"/g)].map((m) => m[1]!);

test("[twins-markup] every demo draws the same markup in React, Vue, Solid and Svelte", async ({ page }, info) => {
  test.skip(info.project.metadata.fw !== "react", "The React runs compare all four");
  test.setTimeout(pages.length * 6_000);
  // A demo with the time of day would differ where the minute turns between two twins.
  await page.clock.setFixedTime(new Date("2026-12-18T10:30:00"));
  const differ: string[] = [];
  for (const path of pages) {
    await page.goto(`/#${path}`);
    await page.locator("main h1").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const compare = () =>
      page.evaluate((path) => {
        const ids = /_r_[0-9a-z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:|\bv[0-9a-zA-Z]+-\d+\b|\bcl-\d+\b|\bc\d+\b/g;
        const dropped = /^(id|for|name|value|aria-labelledby|aria-describedby|aria-controls|aria-activedescendant|data-uid|data-controls)$/;
        const measuredAttr = /^data-(overflow-[xy]|at-\w+|state)$/;
        const measuredStyle = /^(transform|--thumb-|--corner-|--scroll-area-)/;
        const placed = /^--glim-settings-room$/;
        const followed = /^(left|top|width|height)$/;
        const shape = (el: Element, depth: number): string[] => {
          const measured = !!el.closest('[data-scope="scroll-area"]');
          const attrs = [...el.attributes]
            .filter((a) => !dropped.test(a.name) && !a.name.startsWith("data-v-") && !(a.name === "class" && a.value.trim() === ""))
            .filter((a) => !(measured && measuredAttr.test(a.name)))
            .map((a) => {
              if (a.name === "class") return `class=${[...el.classList].sort().join(".")}`;
              if (a.name === "style") {
                const style = (el as HTMLElement).style;
                const strip = el.getAttribute("data-glim") === "Selector";
                const logo = el.classList.contains("glim-signin-scene-logo");
                const props = [...style].filter((p) => !(strip && p.startsWith("--item-hue")) && !(measured && measuredStyle.test(p)) && !(logo && followed.test(p)) && !placed.test(p)).sort();
                return `style=${props.map((p) => `${p}:${style.getPropertyValue(p)}`).join(";")}`;
              }
              // React writes a true data attribute as "true", Vue as a bare attribute.
              const value = a.name.startsWith("data-") && a.value === "true" ? "" : a.value;
              return `${a.name}=${value.replace(ids, "ID")}`;
            })
            .sort();
          const text = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join("").replace(/\s+/g, "");
          return [`${"  ".repeat(depth)}<${el.tagName.toLowerCase()} ${attrs.join(" ")}>${text}`, ...[...el.children].flatMap((c) => shape(c, depth + 1))];
        };
        const out: string[] = [];
        for (const react of document.querySelectorAll('[data-framework="react"]')) {
          const demo = react.getAttribute("data-demo")!;
          const a = [...react.children].flatMap((c) => shape(c, 0));
          for (const [framework, name] of [["vue", "Vue"], ["solid", "Solid"], ["svelte", "Svelte"]]) {
            // The other demos are mounted inside an island of their own.
            const island = document.querySelector(`[data-framework="${framework}"][data-demo="${demo}"]`)?.firstElementChild;
            if (!island) continue;
            const b = [...island.children].flatMap((c) => shape(c, 0));
            const at = a.findIndex((line, i) => line !== b[i]);
            if (at >= 0 || a.length !== b.length) {
              const i = at >= 0 ? at : Math.min(a.length, b.length);
              out.push(`${path} ${demo}:\n  React  ${a[i]?.trim() ?? "nothing"}\n  ${name!.padEnd(6)} ${b[i]?.trim() ?? "nothing"}`);
            }
          }
        }
        return out;
      }, path);
    const until = Date.now() + 4_000;
    let found = await compare();
    while (found.length > 0 && Date.now() < until) {
      await page.waitForTimeout(200);
      found = await compare();
    }
    differ.push(...found);
  }
  expect(differ).toEqual([]);
});
