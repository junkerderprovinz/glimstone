<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useAttrs, useId, watch } from "vue";
import { attachNumberSteppers, fieldErrorView, rateShown, rateStep, rateTyped, rateUnitText, syncNumberSteppers, type RateFieldText, type RateUnit, type SpeedUnit } from "@glimstone/core";
import Button from "./Button.vue";
import FieldErrorLine from "./FieldErrorLine.vue";
import { useFieldName } from "./fieldName";

// A speed limit with its unit inside the field ("The rate field" in the
// design language), bound with v-model in whole KB/s, 0 for none. The
// steppers climb from KB/s into MB/s and back, typing counts in the unit
// shown, and an empty field is no limit. Inside a FieldRow the row names it.
defineOptions({ inheritAttrs: false });
const props = defineProps<{
  /** What the field counts in: "bytes" climbs from KB/s into MB/s, "bits" stays in Mbit/s. The value is KB/s either way. Default "bytes". */
  speed?: SpeedUnit;
  /** A limit that changes with the time of day, in the app's own form such as rclone's "08:00,8M 23:00,off". The field shows it as it stands and offers one limit in its place. */
  timetable?: string;
  /** Drops the timetable for one limit. */
  onPlain?: () => void;
  /** The units and the empty field's words, `componentText(lang).rateField` or the app's own. */
  text: RateFieldText;
  /** Why the limit cannot stand, as a line under the field until it is fixed. */
  error?: string;
  disabled?: boolean;
}>();
const model = defineModel<number>({ required: true });
const attrs = useAttrs();
const name = useFieldName(() => attrs["aria-label"] as string | undefined);
const id = useId();
// The unit is part of what the field says, so a screen reader hears it after the amount.
const unitId = `${id}-unit`;
const err = computed(() => fieldErrorView(props.error, id, unitId));
const input = shallowRef<HTMLInputElement | null>(null);
// What is typed stays as typed, in the unit it was typed in, until the field is left.
const draft = ref<{ amount: string; unit: RateUnit } | null>(null);
const shown = computed(() => draft.value ?? rateShown(model.value, props.speed));

watch(
  () => props.speed,
  () => (draft.value = null),
);

let detach: (() => void) | undefined;
watch(
  input,
  (el) => {
    detach?.();
    detach = el
      ? attachNumberSteppers(el, {
          stepper: {
            step(direction) {
              draft.value = null;
              model.value = rateStep(model.value, direction, props.speed);
            },
            can: (direction) => direction > 0 || model.value > 0,
          },
        })
      : undefined;
  },
  { flush: "post" },
);
onBeforeUnmount(() => detach?.());

watch(
  [model, () => props.disabled],
  () => {
    if (input.value) syncNumberSteppers(input.value);
  },
  { flush: "post" },
);

function onInput(e: Event) {
  const amount = (e.target as HTMLInputElement).value;
  const unit = shown.value.unit;
  draft.value = { amount, unit };
  const kb = rateTyped(amount, unit);
  if (kb !== null) model.value = kb;
}
</script>

<template>
  <span v-if="timetable !== undefined" data-glim="RateField" class="glim-rate glim-rate--timetable">
    <span class="glim-rate-timetable">
      <span class="glim-rate-timetable-said">{{ text.timetable }}</span>
      <code dir="ltr">{{ timetable }}</code>
    </span>
    <Button v-if="onPlain" :label="text.plain" label-key="edit" :disabled="disabled" @click="onPlain()" />
  </span>
  <template v-else>
    <span data-glim="RateField" class="glim-rate">
      <span class="glim-num-wrap">
        <input
          :id="id"
          ref="input"
          type="number"
          min="0"
          step="any"
          inputmode="decimal"
          :aria-label="name"
          :aria-invalid="err.invalid"
          :aria-describedby="err.describedBy"
          :disabled="disabled"
          :placeholder="text.none"
          :value="shown.amount"
          class="glim-num-input glim-num-field glim-num"
          @input="onInput"
          @blur="draft = null"
        />
        <span :id="unitId" class="glim-num-unit">{{ rateUnitText(shown.unit, text) }}</span>
      </span>
    </span>
    <FieldErrorLine :id="err.errorId" :error="error" />
  </template>
</template>
