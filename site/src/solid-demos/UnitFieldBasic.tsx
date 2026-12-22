import { createSignal } from "solid-js";
import { FieldRow, UnitField } from "@glimstone/solid";
import { limitError, timeUnits, type TimeUnit } from "../unitData";

// A time limit that starts at five minutes and turns more than seven days down,
// and a pause the app has fixed.
export default function UnitFieldBasic() {
  const [amount, setAmount] = createSignal(5);
  const [unit, setUnit] = createSignal<TimeUnit>("minute");
  return (
    <div class="rate-field-demo">
      <FieldRow label="Time limit">
        <UnitField value={amount()} onChange={setAmount} unit={unit()} onUnitChange={setUnit} units={timeUnits(amount())} unitLabel="Unit" error={limitError(amount(), unit())} />
      </FieldRow>
      <p class="rate-field-said">
        {amount()} {unit()}
      </p>
      <FieldRow label="Pause between tries">
        <UnitField value={30} onChange={() => {}} unit="second" onUnitChange={() => {}} units={timeUnits(30)} unitLabel="Unit" disabled />
      </FieldRow>
    </div>
  );
}
