import { createSignal } from "solid-js";
import { FieldRow, FieldRowGroup, NumberField, UnitField } from "@glimstone/solid";
import { limitError, timeUnits, type TimeUnit } from "../unitData";

// A job's limits in a group, where the plain number is as wide as the durations.
export default function UnitFieldGroup() {
  const [amount, setAmount] = createSignal(8);
  const [unit, setUnit] = createSignal<TimeUnit>("hour");
  const [pause, setPause] = createSignal(30);
  const [pauseUnit, setPauseUnit] = createSignal<TimeUnit>("second");
  return (
    <div class="rate-field-demo">
      <FieldRowGroup>
        <FieldRow label="Time limit">
          <UnitField value={amount()} onChange={setAmount} unit={unit()} onUnitChange={setUnit} units={timeUnits(amount())} unitLabel="Unit" error={limitError(amount(), unit())} />
        </FieldRow>
        <FieldRow label="Tries">
          <NumberField min={1} max={9} value={3} />
        </FieldRow>
        <FieldRow label="Pause between tries">
          <UnitField value={pause()} onChange={setPause} unit={pauseUnit()} onUnitChange={setPauseUnit} units={timeUnits(pause())} unitLabel="Unit" />
        </FieldRow>
      </FieldRowGroup>
    </div>
  );
}
