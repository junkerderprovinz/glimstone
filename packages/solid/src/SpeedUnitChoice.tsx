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

export function SpeedUnitChoice(props: SpeedUnitChoiceProps) {
  return (
    <FieldRow data-glim="SpeedUnitChoice" label={props.text.label} hint={props.text.info}>
      <Selector inline activation="manual" value={props.value} onChange={props.onChange} items={speedUnitItems(props.text)} />
    </FieldRow>
  );
}
