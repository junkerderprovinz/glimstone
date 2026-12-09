// The ColorPicker component for a page without a framework, such as a browser
// extension's popup or a plugin page: the same elements and classes as the
// React, Vue, Solid and Svelte ColorPicker around the core's widget, so the
// stylesheet draws it alike and the contracts hold for it too.

import { takePageHue } from "./appearance.ts";
import { buttonView } from "./button.ts";
import { COLOR_NAMES_DE, nearestColorName, type ColorName } from "./colorNames.ts";
import {
  canPickFromScreen,
  COLOR_PICKER_TEXT,
  colorPicker,
  floatColorPicker,
  normalizeHex,
  pickFromScreen,
  rainbowSwatches,
  type ColorPickerPanelText,
} from "./colorPicker.ts";
import { getLabelMode, subscribeLabelMode } from "./controls.ts";
import { MARKS, type Mark } from "./marks.ts";
import { markNode } from "./svgNode.ts";

export interface ColorPickerOptions {
  /** The colour the picker starts from, as `#rrggbb`. */
  value: string;
  /** Apply or Enter, with the colour and the name it proposes. */
  onApply: (hex: string, name: string | null) => void;
  /** Every step of a drag, a key, a ready colour or a valid hex, for a live preview. */
  onInput?: (hex: string) => void;
  /** Escape or a click beside a floating picker, which closes it with nothing applied. */
  onCancel?: () => void;
  /** Called when a floating picker closes, however it closes. */
  onClose?: () => void;
  /** The control that opened the picker. With it the picker floats beside it
   *  and closes on Escape, on a click beside it and after Apply. */
  anchor?: HTMLElement | null;
  /** The names a colour is matched against, nearest in OKLab. `false` shows none. */
  names?: readonly ColorName[] | false;
  /** The ready colours under the hue bar, as `#rrggbb`. The page's rainbow unless given, and `false` shows none. */
  swatches?: string[] | false;
  /** The words. */
  text?: Partial<ColorPickerPanelText>;
  className?: string;
}

export interface MountedColorPicker {
  el: HTMLDivElement;
  /** Moves the picker to a colour without calling onInput. */
  setValue: (hex: string) => void;
  /** The colour as `#rrggbb`. */
  getValue: () => string;
  /** Moves the focus to the square. */
  focus: () => void;
  /** Takes the picker off the page without calling a callback. */
  destroy: () => void;
}

function svg(mark: Mark): SVGSVGElement {
  const el = markNode(mark);
  el.classList.add("glim-mark");
  return el;
}

/**
 * Puts the colour picker into `host`. A floating one, with `anchor`, wants
 * `document.body` or the open dialog as its host, so nothing around it clips it.
 */
export function mountColorPicker(host: HTMLElement, options: ColorPickerOptions): MountedColorPicker {
  const { anchor, names = COLOR_NAMES_DE } = options;
  const list = names === false ? null : names;
  const words = { ...COLOR_PICKER_TEXT, ...options.text };
  let draft = normalizeHex(options.value) ?? "#000000";

  const panel = document.createElement("div");
  panel.dataset.glim = "ColorPicker";
  panel.className = ["glim-picker-panel", anchor && "glim-picker-panel--float", options.className].filter(Boolean).join(" ");

  const widget = colorPicker(draft, (next) => take(next, false), { text: words });
  const room = document.createElement("div");
  room.style.display = "contents";
  room.append(widget.el);
  panel.append(room);

  const presets: HTMLButtonElement[] = [];
  const ready = options.swatches === false ? [] : (options.swatches ?? rainbowSwatches()).flatMap((c) => normalizeHex(c) ?? []);
  if (ready.length > 0) {
    const group = document.createElement("div");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", words.swatches);
    group.className = "glim-picker-swatches";
    for (const colour of ready) {
      const preset = document.createElement("button");
      preset.type = "button";
      preset.className = "glim-picker-preset";
      preset.setAttribute("aria-label", colour);
      preset.style.setProperty("--glim-preset", colour);
      preset.addEventListener("click", () => take(colour, true));
      presets.push(preset);
      group.append(preset);
    }
    panel.append(group);
  }

  const foot = document.createElement("div");
  foot.className = "glim-picker-foot";
  const preview = document.createElement("span");
  preview.className = "glim-picker-swatch";
  preview.setAttribute("aria-hidden", "true");
  foot.append(preview);
  const nameEl = list && document.createElement("span");
  if (nameEl) {
    nameEl.className = "glim-picker-name";
    foot.append(nameEl);
  }
  const field = document.createElement("input");
  field.className = "glim-picker-hex";
  field.maxLength = 7;
  field.spellcheck = false;
  field.setAttribute("aria-label", words.hex);
  field.addEventListener("input", () => {
    const typed = normalizeHex(field.value);
    if (!typed) return;
    draft = typed;
    widget.setValue(typed);
    show(true);
    options.onInput?.(typed);
  });
  foot.append(field);
  if (canPickFromScreen()) {
    const dropper = document.createElement("button");
    dropper.type = "button";
    dropper.dataset.glim = "IconButton";
    dropper.className = "glim-btn-bare glim-icon-btn";
    dropper.setAttribute("aria-label", words.eyedropper);
    dropper.dataset.tip = words.eyedropper;
    dropper.append(svg(MARKS.eyedropper));
    const reach = () => takePageHue(dropper);
    dropper.addEventListener("pointerenter", reach);
    dropper.addEventListener("focus", reach);
    dropper.addEventListener("click", async () => {
      const picked = await pickFromScreen();
      if (picked) take(picked, true);
    });
    foot.append(dropper);
  }
  panel.append(foot);

  const actions = document.createElement("div");
  actions.className = "glim-picker-actions";
  const apply = document.createElement("button");
  apply.type = "button";
  apply.dataset.glim = "Button";
  apply.addEventListener("click", applyColour);
  apply.addEventListener("pointerenter", () => applyView().pageHue && takePageHue(apply));
  apply.addEventListener("focus", () => applyView().pageHue && takePageHue(apply));
  actions.append(apply);
  panel.append(actions);

  function applyView() {
    return buttonView({ mode: getLabelMode("buttons"), label: words.apply, hasGlyph: true, tone: "accent", variant: "default", disabled: false, keepLabel: false });
  }
  function drawApply(): void {
    const view = applyView();
    apply.className = view.className;
    apply.removeAttribute("style");
    for (const [key, value] of Object.entries(view.style ?? {})) apply.style.setProperty(key, value);
    if (view.tip) apply.dataset.tip = view.tip;
    else delete apply.dataset.tip;
    const name = document.createElement("span");
    name.className = view.labelClass;
    name.textContent = words.apply;
    if (view.showGlyph) {
      const glyph = document.createElement("span");
      glyph.className = "glim-btn-glyph";
      glyph.append(svg(MARKS.check));
      apply.replaceChildren(glyph, name);
    } else apply.replaceChildren(name);
  }
  drawApply();
  const unsubscribe = subscribeLabelMode(drawApply);

  function show(fromField: boolean): void {
    panel.style.setProperty("--glim-picker-colour", draft);
    if (!fromField) field.value = draft;
    if (nameEl && list) nameEl.textContent = nearestColorName(draft, list) ?? "";
    for (const preset of presets) preset.setAttribute("aria-pressed", String(preset.getAttribute("aria-label") === draft));
  }
  function take(next: string, moveWidget: boolean): void {
    draft = next;
    if (moveWidget) widget.setValue(next);
    show(false);
    options.onInput?.(next);
  }
  show(false);

  panel.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      applyColour();
    }
  });

  let unfloat: (() => void) | undefined;
  let gone = false;
  function destroy(): void {
    if (gone) return;
    gone = true;
    unfloat?.();
    unsubscribe();
    panel.remove();
  }
  function applyColour(): void {
    options.onApply(draft, list && nearestColorName(draft, list));
    if (!anchor) return;
    anchor.focus();
    destroy();
    options.onClose?.();
  }

  host.append(panel);
  if (anchor) {
    unfloat = floatColorPicker(panel, anchor, () => {
      destroy();
      options.onCancel?.();
      options.onClose?.();
    });
    widget.focus();
  }

  return {
    el: panel,
    setValue: (hex) => {
      const next = normalizeHex(hex);
      if (!next) return;
      draft = next;
      widget.setValue(next);
      show(false);
    },
    getValue: () => draft,
    focus: widget.focus,
    destroy,
  };
}
