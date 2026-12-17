<script setup lang="ts">
import { computed, ref, shallowRef, watch, watchEffect, type Component } from "vue";
import { ROLE_TOGGLE_TEXT, roleLine, rolePress, watchArmed, type RoleState, type RoleToggleText } from "@glimstone/core";

// A role one instance fills for another, as a small toggle on its card. A role
// that is off asks the app to turn it on, since that takes the app's own setup.
// One that is on or waiting asks "Really switch off?" first and switches off
// on the second press. Several of them stand in a glim-role-toggles row.
const props = withDefaults(
  defineProps<{
    /** The role's name, such as "Receiver". */
    label: string;
    glyph?: Component;
    state: RoleState;
    /** The app's short line for a role that is on or waiting, such as "for Kellerbox" or "Waiting for Kellerbox". */
    line?: string;
    /** Off, the question and the screen reader line, in the app's language; componentText(lang).roleToggle. */
    text?: RoleToggleText;
  }>(),
  { text: () => ROLE_TOGGLE_TEXT },
);

/** `turnOn` when a role that is off is pressed, `turnOff` on the second press of one that is on or waiting. */
const emit = defineEmits<{ turnOn: []; turnOff: [] }>();

const armed = ref(false);
const root = shallowRef<HTMLSpanElement | null>(null);
const shownLine = computed(() => roleLine(props.text, props.state, armed.value, props.line));

watchEffect((onCleanup) => {
  if (!armed.value || !root.value) return;
  onCleanup(watchArmed(root.value, () => (armed.value = false)));
});
watch(
  () => props.state,
  () => (armed.value = false),
);

function press() {
  const next = rolePress(props.state, armed.value);
  armed.value = next.armed;
  if (next.turnOn) emit("turnOn");
  if (next.turnOff) emit("turnOff");
}
</script>

<template>
  <span ref="root" data-glim="RoleToggle" class="glim-role-toggle-wrap">
    <button type="button" class="glim-role-toggle" :data-state="state" :data-armed="armed ? '' : undefined" :aria-pressed="state !== 'off'" @click="press">
      <span v-if="glyph" class="glim-role-toggle-glyph" aria-hidden="true"><component :is="glyph" /></span>
      <span class="glim-role-toggle-text">
        <span class="glim-role-toggle-name">{{ label }}</span>
        <span class="glim-role-toggle-line">{{ shownLine }}</span>
      </span>
    </button>
    <span role="status" class="glim-sr-only">{{ armed ? `${text.question} ${text.armed}` : "" }}</span>
  </span>
</template>
