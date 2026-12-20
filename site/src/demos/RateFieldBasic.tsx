import { useState } from "react";
import { componentText } from "@glimstone/core";
import { FieldRow, RateField } from "@glimstone/react";
import { RATE_START, RATE_TIMETABLE, rcloneRate } from "../rateData";

// A transfer limit that starts at 750 kB/s, and one that changes with the time
// of day, the way rclone writes it, until it is set to one limit.
export default function RateFieldBasic() {
  const text = componentText("en").rateField;
  const [limit, setLimit] = useState(RATE_START);
  const [timetable, setTimetable] = useState<string | undefined>(RATE_TIMETABLE);
  const [night, setNight] = useState(0);
  return (
    <div className="rate-field-demo">
      <FieldRow label="Bandwidth limit">
        <RateField value={limit} onChange={setLimit} text={text} />
      </FieldRow>
      <p className="rate-field-said">rclone: {rcloneRate(limit)}</p>
      <FieldRow label="Night limit">
        <RateField value={night} onChange={setNight} timetable={timetable} onPlain={() => setTimetable(undefined)} text={text} />
      </FieldRow>
    </div>
  );
}
