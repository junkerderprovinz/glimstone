import { useId, useMemo } from "react";
import * as slider from "@zag-js/slider";
import { normalizeProps, useMachine } from "@zag-js/react";
import { sliderWidest } from "@glimstone/core";
import { useFieldName } from "./fieldName.ts";

// A value on a range, for numbers people adjust rather than type. The value
// stands beside the label in words ("30 days"), and the same words are what a
// screen reader hears, through `format`. Inside a FieldRow the row names it and
// draws the words.

export interface SliderProps {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  /** How the value reads, on screen and to a screen reader. */
  format: (value: number) => string;
  disabled?: boolean;
}

export function Slider({ label, value, onChange, min, max, step = 1, format, disabled }: SliderProps) {
  const name = useFieldName(label);
  const service = useMachine(slider.machine, {
    id: useId(),
    value: [value],
    min,
    max,
    step,
    disabled,
    onValueChange: (d) => onChange(d.value[0]!),
    getAriaValueText: (d) => format(d.value),
  });
  const api = slider.connect(service, normalizeProps);
  const widest = useMemo(() => sliderWidest(min, max, step, format), [min, max, step, format]);

  return (
    <div data-glim="Slider" {...api.getRootProps()} className="glim-slider">
      <div className="glim-slider-head">
        <label {...api.getLabelProps()} className={label === undefined ? "glim-sr-only" : "glim-field-label"}>
          {name}
        </label>
        <span className="glim-slider-value-box">
          <output {...api.getValueTextProps()} className="glim-slider-value">
            {format(api.value[0]!)}
          </output>
          {widest.map((words) => (
            <span key={words} className="glim-slider-value-room" aria-hidden="true">
              {words}
            </span>
          ))}
        </span>
      </div>
      <div {...api.getControlProps()} className="glim-slider-control">
        <div {...api.getTrackProps()} className="glim-slider-track">
          <div {...api.getRangeProps()} className="glim-slider-range" />
        </div>
        {api.value.map((_, index) => (
          <div key={index} {...api.getThumbProps({ index })} className="glim-slider-thumb">
            <span className="glim-slider-bubble" aria-hidden="true">
              {format(api.value[index]!)}
            </span>
            <input {...api.getHiddenInputProps({ index })} />
          </div>
        ))}
      </div>
    </div>
  );
}
