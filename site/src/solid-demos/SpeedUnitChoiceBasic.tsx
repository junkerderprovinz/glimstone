import { createSignal } from "solid-js";
import { componentText, formatFileSize, formatRate } from "@glimstone/core";
import { FieldRow, RateField, SpeedUnitChoice, type SpeedUnit } from "@glimstone/solid";
import { SPEED_FILE, SPEED_LIMIT, SPEED_NOW } from "../speedData";

// The choice over a running download: its speed and its limit follow, and the
// size of the file stays in bytes.
export default function SpeedUnitChoiceBasic() {
  const text = componentText("en");
  const [speed, setSpeed] = createSignal<SpeedUnit>("bytes");
  const [limit, setLimit] = createSignal(SPEED_LIMIT);
  return (
    <div class="rate-field-demo">
      <SpeedUnitChoice value={speed()} onChange={setSpeed} text={text.speedUnit} />
      <FieldRow label="Bandwidth limit">
        <RateField value={limit()} onChange={setLimit} speed={speed()} text={text.rateField} />
      </FieldRow>
      <FieldRow label="Download" value={formatRate(SPEED_NOW, "en", speed())} />
      <FieldRow label="File" value={formatFileSize(SPEED_FILE, "en")} />
    </div>
  );
}
