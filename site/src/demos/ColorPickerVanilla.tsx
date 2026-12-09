import { useEffect, useRef } from "react";
import { mountColorPicker } from "@glimstone/core";

// Only this frame is React; the swatch, its line and the picker are plain DOM code.
export default function ColorPickerVanilla() {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const row = box.current!;
    row.innerHTML = `<button type="button" class="demo-swatch" aria-label="Label colour, no framework"></button>
      <span data-applied></span> <output data-event></output>`;
    const swatch = row.querySelector("button")!;
    const applied = row.querySelector<HTMLElement>("[data-applied]")!;
    const said = row.querySelector("output")!;
    let colour = { hex: "#1b6b73", name: "Petrol" as string | null };
    const show = () => {
      swatch.style.backgroundColor = colour.hex;
      applied.textContent = `${colour.name} ${colour.hex}`;
    };
    show();
    let picker: { destroy: () => void } | null = null;
    swatch.addEventListener("click", () => {
      if (picker) {
        picker.destroy();
        picker = null;
        return;
      }
      picker = mountColorPicker(document.body, {
        value: colour.hex,
        anchor: swatch,
        onInput: (hex) => (said.textContent = `Preview ${hex}`),
        onApply: (hex, name) => {
          colour = { hex, name };
          said.textContent = "Applied";
          show();
        },
        onCancel: () => (said.textContent = "Cancelled"),
        onClose: () => (picker = null),
      });
    });
    return () => picker?.destroy();
  }, []);
  return <span ref={box} className="demo-swatch-row" />;
}
