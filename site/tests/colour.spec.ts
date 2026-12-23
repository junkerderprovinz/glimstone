import { expect, test, type Page } from "@playwright/test";

// The colour engine's stylesheet side, which the core's unit tests cannot see.
// It does not depend on a framework, so only one project runs it.
test.beforeEach(({}, info) => test.skip(info.project.metadata.fw !== "react", "framework-free"));

async function open(page: Page, look: object) {
  await page.addInitScript((l) => localStorage.setItem("gs-docs-look", JSON.stringify(l)), look);
  await page.goto("/#/engines/colour");
  await page.locator("main h1").waitFor();
}

const token = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

// The colour a token paints as a background on the page, its light-dark() resolved.
const paint = (page: Page, name: string) =>
  page.evaluate((n) => {
    const el = document.createElement("div");
    el.style.background = `var(${n})`;
    document.body.append(el);
    const c = getComputedStyle(el).backgroundColor;
    el.remove();
    return c;
  }, name);

const ground = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

// The OKLCH lightness of a stone colour. The browsers write the hue to a
// different number of places, so the step is what a test compares.
const step = (colour: string) => Number(colour.match(/^oklch\(([\d.]+) /)?.[1]);

test("OLED puts a chosen dark theme on black and keeps the card a visible step off it", async ({ page }) => {
  await open(page, { theme: "dark", oled: true });
  expect(await ground(page)).toBe("rgb(0, 0, 0)");
  expect(step(await paint(page, "--stone-surface"))).toBe(0.22);
  expect(step(await paint(page, "--stone-text"))).toBe(0.95);
});

test("OLED follows the system's dark when no theme is chosen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await open(page, { theme: "system", oled: true });
  expect(await ground(page)).toBe("rgb(0, 0, 0)");
});

test("OLED leaves the light theme alone, chosen or from the system", async ({ page }) => {
  await open(page, { theme: "light", oled: true });
  expect(step(await ground(page))).toBe(0.975);
  await page.emulateMedia({ colorScheme: "light" });
  await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
  expect(step(await ground(page))).toBe(0.975);
});

test("without OLED the dark ground stays the stone's near-black", async ({ page }) => {
  await open(page, { theme: "dark", oled: false });
  expect(step(await ground(page))).toBe(0.175);
});

test("a pale accent's text moves onto the light ramp's ink step and keeps its hue", async ({ page }) => {
  await open(page, { theme: "light", accent: "#FFFF00" });
  const ink = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--accent-ink)";
    document.body.append(probe);
    return getComputedStyle(probe).color;
  });
  const [l, a, b] = ink.match(/^oklab\(([\d.-]+) ([\d.-]+) ([\d.-]+)\)$/)!.slice(1).map(Number);
  expect(l).toBeCloseTo(0.5, 3);
  // Yellow sits at about 110 degrees in OKLab.
  expect((Math.atan2(b, a) * 180) / Math.PI).toBeCloseTo(110, 0);
});

test("a preset keeps the stylesheet's own ink", async ({ page }) => {
  await open(page, { theme: "light", accent: "#FCC419" });
  expect(await token(page, "--accent-ink-light")).toBe("");
});

test("Chromium is no source for the system colour, so the wand swatch stays away", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium only");
  await open(page, {});
  await expect(page.getByRole("radio", { name: "Blue" }).first()).toBeVisible();
  await expect(page.getByRole("radio", { name: "System colour" })).toHaveCount(0);
});

test("Firefox hands over the system colour, so the wand swatch shows", async ({ page, browserName }) => {
  test.skip(browserName !== "firefox", "Firefox only");
  await open(page, {});
  await expect(page.getByRole("radio", { name: "System colour" }).first()).toBeVisible();
});

test("the OLED switch sits under the theme selector and turns OLED on", async ({ page }) => {
  await open(page, { theme: "dark" });
  await page.getByRole("switch", { name: "OLED" }).first().click();
  expect(await ground(page)).toBe("rgb(0, 0, 0)");
});

// The shadow a fresh element of the class casts under the current look.
const shadowOf = (page: Page, cls: string) =>
  page.evaluate((c) => {
    const el = document.createElement("div");
    el.className = c;
    document.body.append(el);
    const shadow = getComputedStyle(el).boxShadow;
    el.remove();
    return shadow;
  }, cls);

test("OLED draws no ring round a card", async ({ page }) => {
  await open(page, { theme: "dark", oled: true });
  // The raised step's contact line is black, which vanishes on black; a lighter
  // line would read as a frame.
  expect(await shadowOf(page, "glim-card")).not.toMatch(/rgba?\((?!0, 0, 0)[^)]*\) 0px 0px 0px 1px/);
});

test("under OLED a bubble keeps the dark look's shadow, which lifts it off a card", async ({ page }) => {
  await open(page, { theme: "dark", oled: false });
  const dark = await shadowOf(page, "glim-bubble");
  await page.evaluate(() => document.documentElement.setAttribute("data-oled", ""));
  expect(await shadowOf(page, "glim-bubble")).toBe(dark);
});

// The colour a fresh element paints when its text colour reads `value`.
const painted = (page: Page, value: string) =>
  page.evaluate((v) => {
    const el = document.createElement("span");
    el.style.color = v;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, value);

test("the focus ring is the accent ink, opaque, and follows a picked accent", async ({ page }) => {
  await open(page, { theme: "light", accent: "#1D99F3" });
  const ring = await painted(page, "var(--focus-ring)");
  expect(ring).toBe(await painted(page, "var(--accent-ink)"));
  // Blue on the light ramp's ink step, with no alpha of its own.
  expect(ring).toMatch(/^oklab\(0\.5 -[\d.]+ -[\d.]+\)$/);
});

test("a pale accent's focus ring takes the darkened ink on the light theme", async ({ page }) => {
  await open(page, { theme: "light", accent: "#FFFF00" });
  const ring = await painted(page, "var(--focus-ring)");
  expect(ring).toBe(await painted(page, "var(--accent-ink)"));
  expect(ring).not.toMatch(/rgba|\//);
  expect(ring).toMatch(/^oklab\(0\.5 /);
});

// A field with the keys inside an item that wears `hue`, as a list row does.
const focusedIn = (page: Page, item: string, hue: string) =>
  page.evaluate(
    ([item, hue]) => {
      document.body.insertAdjacentHTML("beforeend", `<div class="${item}" style="--item-hue: ${hue}"><i style="background: var(--field-focus)"></i></div>`);
      const box = document.body.lastElementChild!;
      const c = getComputedStyle(box.firstElementChild!).backgroundColor;
      box.remove();
      return c;
    },
    [item, hue],
  );
const wash = (colour: string) => colour.match(/[\d.]+/g)!.map(Number);

test("on light a focused field takes a wash of the hue its item wears", async ({ page }) => {
  await open(page, { theme: "light", rainbow: "on" });
  const own = wash(await paint(page, "--field-focus"));
  const blue = wash(await focusedIn(page, "glim-hue", "#339AF0"));
  expect(blue[3]).toBeCloseTo(0.14, 2);
  expect(blue).not.toEqual(own);
  await page.evaluate(() => document.documentElement.removeAttribute("data-rainbow"));
  expect(wash(await focusedIn(page, "glim-hue-own", "#339AF0"))).toEqual(blue);
  expect(wash(await focusedIn(page, "glim-hue", "#339AF0"))).toEqual(own);
});

test("while reactive mode rests a focused field on light still shows", async ({ page }) => {
  await open(page, { theme: "light", rainbow: "reactive" });
  expect(wash(await focusedIn(page, "glim-hue", "#339AF0"))[3]).toBeCloseTo(0.14, 2);
});

test("on dark a focused field keeps its brightest step in every hue", async ({ page }) => {
  await open(page, { theme: "dark", rainbow: "on" });
  expect(await focusedIn(page, "glim-hue", "#339AF0")).toBe("rgba(255, 255, 255, 0.13)");
});

for (const [theme, grey] of [["dark", 0.8], ["light", 0.43]] as const) {
  test(`a field's placeholder reads the placeholder token on the ${theme} theme`, async ({ page }) => {
    await open(page, { theme });
    const placeholder = await page.evaluate(() => {
      const input = document.createElement("input");
      input.className = "glim-input";
      input.placeholder = "Name";
      document.body.append(input);
      const c = getComputedStyle(input, "::placeholder").color;
      input.remove();
      return c;
    });
    expect(step(placeholder)).toBe(grey);
  });
}

for (const [system, chosen, expected] of [
  ["light", "dark", 0.175],
  ["dark", "light", 0.975],
] as const) {
  test(`a chosen ${chosen} theme wins over the system's ${system}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: system });
    await open(page, { theme: chosen });
    expect(step(await ground(page))).toBe(expected);
  });
}

test("a subtree can pin the other theme", async ({ page }) => {
  await open(page, { theme: "dark" });
  const pinned = await page.evaluate(() => {
    const el = document.createElement("div");
    el.dataset.theme = "light";
    el.style.background = "var(--stone-ground)";
    document.body.append(el);
    const c = getComputedStyle(el).backgroundColor;
    el.remove();
    return c;
  });
  expect(step(pinned)).toBe(0.975);
});
