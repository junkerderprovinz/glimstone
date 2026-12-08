import { useState } from "react";
import {
  RAINBOW,
  DENSITIES,
  LAYOUTS,
  componentText,
  MOTION_LEVELS,
  SHAPES,
  TONE_STRENGTHS,
  LABEL_MODES,
  oledRefusal,
  type Density,
  type Layout,
  type LabelMode,
  type SelectorSize,
  type ToneStrength,
} from "@glimstone/core";
import { AccentChoice, Button, ColorPicker, Selector, Toggle, ToneChoice } from "@glimstone/react";
import { Glyph } from "./glyph";
import { DENSITY_GLYPHS } from "./glyphData";
import { setLook, useLook, type Theme } from "./look";

// Each control draws the control alone. In the look panel a FieldRow around it
// gives it its name; on an engine page it stands in a bar and names itself.
// The selectors save a setting, so they choose as a radio group does.
type Named = { label?: string; size?: SelectorSize };

const LABEL_NAMES: Record<LabelMode, string> = { text: "Text", textGlyph: "Both", glyph: "Glyph", reactive: "Reactive" };
const LABEL_GLYPHS: Record<LabelMode, string> = {
  text: "IconLabelText",
  textGlyph: "IconLabelTextGlyph",
  glyph: "IconLabelGlyph",
  reactive: "IconLabelReactive",
};
const DENSITY_NAMES: Record<Density, string> = { compact: "Compact", normal: "Normal", airy: "Airy" };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function ThemePicker({ label, size }: Named) {
  const { theme } = useLook();
  return (
    <Selector<"one", Theme>
      label={label}
      size={size}
      activation="manual"
      value={theme}
      onChange={(theme) => setLook({ theme })}
      items={[
        { id: "dark", label: "Dark", glyph: <Glyph name="IconMoon" /> },
        { id: "light", label: "Light", glyph: <Glyph name="IconSun" /> },
        { id: "system", label: "System", glyph: <Glyph name="IconThemeSystem" /> },
      ]}
    />
  );
}

export function OledControl({ label }: Named) {
  const { theme, oled } = useLook();
  return <Toggle label={label} checked={oled} onChange={(oled) => setLook({ oled })} refused={oledRefusal(theme)} />;
}

export function ThemeControl() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
      <ThemePicker label="Theme" />
      <OledControl label="OLED" />
    </div>
  );
}

export function ShapeControl({ label, size }: Named) {
  const { shape } = useLook();
  return (
    <Selector
      label={label}
      size={size}
      activation="manual"
      value={shape}
      onChange={(shape) => setLook({ shape })}
      items={SHAPES.map((s) => ({ id: s, label: cap(s), glyph: <Glyph name={`IconCorner${cap(s)}`} /> }))}
    />
  );
}

export function MotionControl({ label, size }: Named) {
  const { motion } = useLook();
  return (
    <Selector
      label={label}
      size={size}
      activation="manual"
      value={motion}
      onChange={(motion) => setLook({ motion })}
      items={MOTION_LEVELS.map((m) => ({ id: m, label: cap(m), glyph: <Glyph name={`IconMotion${cap(m)}`} /> }))}
    />
  );
}

const LAYOUT_GLYPHS: Record<Layout, string> = { cards: "IconLayoutCards", flat: "IconLayoutFlat" };
const LAYOUT_WORDS = componentText("en").layout;

export function LayoutControl({ label, size }: Named) {
  const { layout } = useLook();
  return (
    <Selector
      label={label}
      size={size}
      activation="manual"
      value={layout}
      onChange={(layout) => setLook({ layout })}
      items={LAYOUTS.map((l) => ({ id: l, label: LAYOUT_WORDS[l], glyph: <Glyph name={LAYOUT_GLYPHS[l]} /> }))}
    />
  );
}

export function DensityControl({ label, size }: Named) {
  const { density } = useLook();
  return (
    <Selector
      label={label}
      size={size}
      activation="manual"
      value={density}
      onChange={(density) => setLook({ density })}
      items={DENSITIES.map((d) => ({ id: d, label: DENSITY_NAMES[d], glyph: <Glyph name={DENSITY_GLYPHS[d]} /> }))}
    />
  );
}

export function LabelControl({ label, size }: Named) {
  const { labels } = useLook();
  return (
    <Selector
      label={label}
      size={size}
      activation="manual"
      value={labels}
      onChange={(labels) => setLook({ labels })}
      items={LABEL_MODES.map((m) => ({ id: m, label: LABEL_NAMES[m], glyph: <Glyph name={LABEL_GLYPHS[m]} /> }))}
    />
  );
}

export function ContrastControl({ label }: Named) {
  const { contrast } = useLook();
  return <Toggle label={label} checked={contrast === "more"} onChange={(more) => setLook({ contrast: more ? "more" : "system" })} />;
}

export function RainbowControl({ label }: Named) {
  const { rainbow } = useLook();
  return <Toggle label={label} checked={rainbow !== "off"} onChange={(on) => setLook({ rainbow: on ? "on" : "off" })} />;
}

export function ReactiveControl({ label }: Named) {
  const { rainbow } = useLook();
  return (
    <Toggle
      label={label}
      checked={rainbow === "reactive"}
      onChange={(reactive) => setLook({ rainbow: reactive ? "reactive" : "on" })}
      refused={rainbow === "off" ? "Only with the rainbow on." : undefined}
    />
  );
}

export function RotateControl({ label }: Named) {
  const { rotate } = useLook();
  // Turning rotation on draws a fresh offset, so the switch does something
  // visible instead of putting back the offset the palette already had.
  return (
    <Toggle
      label={label}
      checked={rotate}
      onChange={(on) => setLook({ rotate: on, seed: on ? 1 + Math.floor(Math.random() * (RAINBOW.length - 1)) : 0 })}
    />
  );
}

/** The rainbow's eight colours by position. Every swatch opens the picker, since all eight are in force at once. */
export function PaletteControl() {
  const { palette } = useLook();
  const [editing, setEditing] = useState<{ index: number; anchor: HTMLElement } | null>(null);
  const isDefault = palette.every((hex, i) => hex.toLowerCase() === RAINBOW[i].toLowerCase());
  const set = (index: number, hex: string) => setLook({ palette: palette.map((h, i) => (i === index ? hex : h)) });
  return (
    <div className="look-swatches" role="group" aria-label="Palette">
      {palette.map((hex, i) => (
        <button
          key={i}
          type="button"
          className="swatch"
          data-position={i}
          aria-label={`Palette colour ${i + 1}, ${hex.toUpperCase()}`}
          title={`Palette colour ${i + 1}, ${hex.toUpperCase()}`}
          aria-haspopup="dialog"
          style={{ background: hex }}
          onClick={(e) => setEditing(editing?.index === i ? null : { index: i, anchor: e.currentTarget })}
        />
      ))}
      <Button
        label="Reset palette"
        labelKey="reset"
        tone="subtle"
        title="Back to the eight colours of the rainbow."
        disabled={isDefault}
        data-look="reset-palette"
        onClick={() => setLook({ palette: RAINBOW })}
      />
      {editing && (
        <ColorPicker
          value={palette[editing.index]}
          anchor={editing.anchor}
          names={false}
          onInput={(hex) => set(editing.index, hex)}
          onApply={(hex) => set(editing.index, hex)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

/** The accent row, dimmed and inert while the rainbow owns the colours. */
const TONE_WORDS = componentText("en").tone;
const TONE_GLYPHS: Record<ToneStrength, string> = { neutral: "IconToneNeutral", soft: "IconToneSoft", strong: "IconToneStrong" };

export function ToneControl() {
  const { tone } = useLook();
  return (
    <div className="look-swatches">
      <ToneChoice label={TONE_WORDS.label} value={tone || undefined} onChange={(next) => setLook({ tone: next ?? "" })} />
    </div>
  );
}

export function ToneStrengthControl({ label, size }: Named) {
  const { toneStrength } = useLook();
  return (
    <Selector
      label={label}
      size={size}
      activation="manual"
      value={toneStrength}
      onChange={(toneStrength) => setLook({ toneStrength })}
      items={TONE_STRENGTHS.map((s) => ({ id: s, label: TONE_WORDS[s], glyph: <Glyph name={TONE_GLYPHS[s]} /> }))}
    />
  );
}

export function AccentControl() {
  const { accent, rainbow } = useLook();
  const off = rainbow !== "off";
  return (
    <div className="look-swatches" style={{ opacity: off ? 0.5 : 1, pointerEvents: off ? "none" : "auto" }}>
      <AccentChoice label="Accent" value={accent} onChange={(next) => setLook({ accent: next })} />
    </div>
  );
}
