import { useState } from "react";
import { FieldRow, FieldRowGroup, NumberField, UnitField } from "@glimstone/react";
import { limitError, timeUnits, type TimeUnit } from "../unitData";

// A job's limits in a group, where the plain number is as wide as the durations.
export default function UnitFieldGroup() {
  const [amount, setAmount] = useState(8);
  const [unit, setUnit] = useState<TimeUnit>("hour");
  const [pause, setPause] = useState(30);
  const [pauseUnit, setPauseUnit] = useState<TimeUnit>("second");
  return (
    <div className="rate-field-demo">
      <FieldRowGroup>
        <FieldRow label="Time limit">
          <UnitField value={amount} onChange={setAmount} unit={unit} onUnitChange={setUnit} units={timeUnits(amount)} unitLabel="Unit" error={limitError(amount, unit)} />
        </FieldRow>
        <FieldRow label="Tries">
          <NumberField min={1} max={9} defaultValue={3} />
        </FieldRow>
        <FieldRow label="Pause between tries">
          <UnitField value={pause} onChange={setPause} unit={pauseUnit} onUnitChange={setPauseUnit} units={timeUnits(pause)} unitLabel="Unit" />
        </FieldRow>
      </FieldRowGroup>
    </div>
  );
}
