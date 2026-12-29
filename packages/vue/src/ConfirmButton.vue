<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useAttrs, watch, watchEffect, watchPostEffect, type Component } from "vue";
import { CONFIRM_BUTTON_TEXT, confirmLabel, confirmName, pressConfirm, watchArmed, type ButtonSize, type ButtonVariant, type ConfirmButtonText, type ConfirmPhase, type ConfirmTone, type ConfirmVerb } from "@glimstone/core";
import Button from "./Button.vue";

// A button for an action that cannot be undone. The first press arms it and
// its words turn into the question, the second press does it. It falls back
// by itself after a few seconds, on Escape, and when focus or a press goes
// elsewhere, so a stray click never deletes anything. An action that returns a
// promise keeps the question on it, with the busy ring, until it settles.
// Attributes such as aria-label and data-* go on the button, not on the box
// around it.
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    /** The verb at rest, such as "Delete". */
    label: string;
    /** The translation key behind `label`, which picks the glyph; see Button. */
    labelKey: string | null;
    /** Which question the armed button asks. */
    verb?: ConfirmVerb;
    /** A question of the caller's own, such as "Really remove the location?", in place of the verb's. */
    question?: string;
    /** The questions and the screen reader line, in the app's language; componentText(lang).confirmButton. */
    text?: ConfirmButtonText;
    glyph?: Component;
    /** How it looks at rest; "accent" only for a window's main button. */
    tone?: ConfirmTone;
    variant?: ButtonVariant;
    size?: ButtonSize;
    disabled?: boolean;
    busy?: boolean;
    compact?: boolean;
    /** Turns compact while the window is narrower than this many pixels. The question shows its words there too. */
    compactBelow?: number;
    /** Extra explanation, or why it is unavailable; see Button. */
    title?: string;
    /** @deprecated Every ConfirmButton rests as wide as its own words and grows to ask. */
    fit?: boolean;
    /** `@arm` hears true when the button starts to ask and false once it rests again, so the app can say beside it what the second press does. */
    onArm?: (armed: boolean) => void;
    /** `@confirm`, on the second press. A prop, since an event would not hand back the promise that keeps the question up. */
    onConfirm?: () => unknown;
  }>(),
  { verb: "delete", text: () => CONFIRM_BUTTON_TEXT, tone: "neutral", disabled: false, busy: false, compact: false },
);

const phase = ref<ConfirmPhase>("rest");
const armed = computed(() => phase.value !== "rest");
const root = shallowRef<HTMLSpanElement | null>(null);
const asked = computed(() => confirmLabel(props.text, props.verb, props.question));
const attrs = useAttrs();
const name = computed(() => confirmName(armed.value, asked.value, attrs["aria-label"] as string | undefined));

watch(armed, (on) => props.onArm?.(on));
onBeforeUnmount(() => {
  if (armed.value) props.onArm?.(false);
});
watchEffect((onCleanup) => {
  if (phase.value !== "asking" || !root.value) return;
  if (props.disabled) phase.value = "rest";
  else onCleanup(watchArmed(root.value, () => (phase.value = "rest")));
});
watchPostEffect(() => {
  if (phase.value === "done" && !props.busy) phase.value = "rest";
});

const press = () => pressConfirm(phase.value, () => props.onConfirm?.(), (next) => (phase.value = next), root.value);
</script>

<template>
  <span ref="root" data-glim="ConfirmButton" class="glim-confirm-button-wrap">
    <!-- Asking, it takes the accent tone: the surface tones tint their glyph on hover, which would vanish into the red. -->
    <Button
      v-bind="$attrs"
      :aria-label="name"
      :label="armed ? asked : label"
      :label-key="labelKey"
      :glyph="glyph"
      :tone="armed ? 'accent' : tone"
      :variant="variant"
      :size="size"
      :disabled="disabled"
      :title="title"
      :busy="busy || phase === 'running'"
      :compact="compact && !armed"
      :compact-below="armed ? undefined : compactBelow"
      :keep-label="armed"
      :class="['glim-confirm-button', armed && 'glim-confirm-button--armed']"
      @click="press"
    />
    <span role="status" class="glim-sr-only">{{ phase === "asking" ? `${asked} ${text.armed}` : "" }}</span>
  </span>
</template>
