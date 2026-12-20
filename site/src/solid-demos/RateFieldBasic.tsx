import { createSignal } from "solid-js";
import { componentText } from "@glimstone/core";
import { FieldRow, RateField } from "@glimstone/solid";
import { RATE_START, RATE_TIMETABLE, rcloneRate } from "../rateData";

// A transfer limit that starts at 750 kB/s, and one that changes with the time
// of day, the way rclone writes it, until it is set to one limit.
export default function RateFieldBasic() {
  const text = componentText("en").rateField;
  const [limit, setLimit] = createSignal(RATE_START);
  const [timetable, setTimetable] = createSignal<string | undefined>(RATE_TIMETABLE);
  const [night, setNight] = createSignal(0);
  return (
    <div class="rate-field-demo">
      <FieldRow label="Bandwidth limit">
        <RateField value={limit()} onChange={setLimit} text={text} />
      </FieldRow>
      <p class="rate-field-said">rclone: {rcloneRate(limit())}</p>
      <FieldRow label="Night limit">
        <RateField value={night()} onChange={setNight} timetable={timetable()} onPlain={() => setTimetable(undefined)} text={text} />
      </FieldRow>
    </div>
  );
}
