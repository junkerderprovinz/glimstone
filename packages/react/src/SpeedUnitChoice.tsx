import { speedUnitItems, type SpeedUnit, type SpeedUnitText } from "@glimstone/core";
import { FieldRow } from "./FieldRow.tsx";
import { Selector } from "./Selector.tsx";

export type { SpeedUnitText } from "@glimstone/core";

// The row of an app's Look page, under the language, that picks what speeds
// are shown in ("The speed unit" in the design language). The app keeps the
// choice and hands it to formatRate and to every RateField.

export interface SpeedUnitChoiceProps {
  value: SpeedUnit;
  onChange: (speed: SpeedUnit) => void;
  /** `componentText(lang).speedUnit`, or the app's own words. */
  text: SpeedUnitText;
}

export function SpeedUnitChoice({ value, onChange, text }: SpeedUnitChoiceProps) {
  return (
    <FieldRow data-glim="SpeedUnitChoice" label={text.label} hint={text.info}>
      <Selector inline activation="manual" value={value} onChange={onChange} items={speedUnitItems(text)} />
    </FieldRow>
  );
}
