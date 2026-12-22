<script setup lang="ts" generic="U extends string">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useAttrs, useId, watch } from "vue";
import { attachNumberSteppers, fieldErrorView, syncNumberSteppers, unitAmount, type UnitChoice } from "@glimstone/core";
import FieldErrorLine from "./FieldErrorLine.vue";
import { useFieldName } from "./fieldName";
import Select from "./Select.vue";

// A whole number with the unit it counts in chosen inside the field ("The unit
// field" in the design language), for a duration such as "5 minutes", bound
// with v-model and v-model:unit. Inside a FieldRow the row names it.
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    /** The units to pick from, the smallest first. */
    units: readonly UnitChoice<U>[];
    /** The picker's name for a screen reader, such as "Unit". */
    unitLabel: string;
    min?: number;
    max?: number;
    /** Why the value cannot stand, as a line under the field until it is fixed. */
    error?: string;
    disabled?: boolean;
  }>(),
  { min: 0, disabled: false },
);
/** Set to each whole number in range. An emptied field is 0 where 0 is allowed. */
const model = defineModel<number>({ required: true });
/** The unit picked. The number stays, so 5 seconds become 5 minutes. */
const unit = defineModel<U>("unit", { required: true });
const attrs = useAttrs();
const name = useFieldName(() => attrs["aria-label"] as string | undefined);
const id = useId();
// A reference to the picker would give its name, Unit, and not the unit picked.
const unitId = `${id}-unit`;
const err = computed(() => fieldErrorView(props.error, id, unitId));
const input = shallowRef<HTMLInputElement | null>(null);
const draft = ref<string | null>(null);

let detach: (() => void) | undefined;
onMounted(() => (detach = attachNumberSteppers(input.value!)));
onBeforeUnmount(() => detach?.());
// A value the app sets fires no input event, so the arrows look again.
watch([model, draft, () => props.min, () => props.max, () => props.disabled], () => syncNumberSteppers(input.value!), { flush: "post" });

function onInput(e: Event) {
  const el = e.target as HTMLInputElement;
  const n = unitAmount(el, props.min, props.max);
  draft.value = n === null || el.value === "" ? el.value : null;
  if (n !== null) model.value = n;
}
</script>

<template>
  <span data-glim="UnitField" class="glim-num-wrap glim-unit-field">
    <input
      :id="id"
      ref="input"
      type="number"
      inputmode="numeric"
      :min="min"
      :max="max"
      :aria-label="name"
      :aria-invalid="err.invalid"
      :aria-describedby="err.describedBy"
      :disabled="disabled"
      :value="draft ?? String(model)"
      class="glim-num-input glim-num-field glim-num"
      @input="onInput"
      @blur="draft = null"
    />
    <Select v-model="unit" size="inset" width="steady" :label="unitLabel" hide-label :options="[...units]" :disabled="disabled" />
    <span :id="unitId" hidden>{{ units.find((u) => u.value === unit)?.label }}</span>
  </span>
  <FieldErrorLine :id="err.errorId" :error="error" />
</template>
