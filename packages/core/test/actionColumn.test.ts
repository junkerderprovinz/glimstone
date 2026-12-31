import { test } from "node:test";
import assert from "node:assert/strict";
import { placeColumn } from "../src/actionColumn.ts";
import { scopeSvgIds } from "../src/svgNode.ts";

const page = { left: 0, right: 1200, top: 0, bottom: 800 };

test("a column over the button in the bottom corner shares its edge", () => {
  assert.deepEqual(placeColumn({ left: 1040, right: 1184, top: 740, bottom: 784 }, page), { side: "right", below: false, x: 16, y: 16 });
});

test("a column hangs down from a button at the top and from the left edge of one on the left", () => {
  assert.deepEqual(placeColumn({ left: 24, right: 124, top: 60, bottom: 92 }, page), { side: "left", below: true, x: 24, y: 60 });
});

test("a page under a window bar is measured from its own top", () => {
  assert.deepEqual(placeColumn({ left: 1040, right: 1184, top: 60, bottom: 92 }, { ...page, top: 40 }), { side: "right", below: true, x: 16, y: 20 });
});

test("a column without a button keeps to the bottom corner at the page's end", () => {
  assert.equal(placeColumn(null, page).side, "right");
  assert.equal(placeColumn(null, page, true).side, "left");
});

test("every id of a drawing and what points at it get the scope", () => {
  const svg = '<svg><linearGradient id="a"/><use href="#a"/><path fill="url(#a)" data-id="a"/></svg>';
  assert.equal(scopeSvgIds(svg, ":r1:"), '<svg><linearGradient id="r1-a"/><use href="#r1-a"/><path fill="url(#r1-a)" data-id="a"/></svg>');
});
