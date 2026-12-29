<script setup lang="ts">
import { computed, onMounted, shallowRef, type Component } from "vue";
import { leavingRef, splitQuestion, watchButtonRowFit, type ConfirmAsk, type WindowSize } from "@glimstone/core";
import Badge from "./Badge.vue";
import Button from "./Button.vue";
import ConfirmButton from "./ConfirmButton.vue";
import { IconCancel, IconClose } from "./glyphs";
import WindowLead from "./WindowLead.vue";

// The confirm surface for a destructive action (rule 15). It holds no state;
// useConfirm gives it the portal, Escape, the Tab trap and focus back to the
// control that asked. A switch or two the answer needs go in the `extra` slot,
// or the files it is about in a window of `size` large.
// A `picture` slot draws what is about to happen on a band, and the question
// then leads under it in place of the title.
const props = withDefaults(defineProps<{
  title: string;
  message: string;
  /** The words of the action being confirmed, so the answer repeats "Delete"
   *  rather than a bare "Confirm". */
  confirmLabel: string;
  /** Translation key behind confirmLabel, so the confirm button shows its glyph. */
  confirmLabelKey?: string;
  confirmGlyph?: Component;
  cancelLabel: string;
  /** A close button in the head, for a window that is more than a question. */
  closeLabel?: string;
  /** Makes Confirm ask once more before it answers, as a ConfirmButton does. */
  confirmAsk?: ConfirmAsk;
  /** How wide the card is: `small` (400px) for a question, `large` (720px) for one with a list under it. A picture sets the width of its own. */
  size?: WindowSize;
  /** While what was confirmed runs: Confirm shows the busy ring and Cancel waits. */
  busy?: boolean;
}>(), { size: "small" });
const emit = defineEmits<{ confirm: []; cancel: [] }>();
const split = computed(() => splitQuestion(props.message));
const leave = leavingRef();
const fitRow = leavingRef(watchButtonRowFit);
const card = shallowRef<HTMLDivElement | null>(null);
// Focus lands on Cancel, the answer that changes nothing.
const cancel = shallowRef<{ el: HTMLButtonElement | null } | null>(null);
onMounted(() => cancel.value?.el?.focus());
defineExpose({ card });
</script>

<template>
  <div :ref="leave" class="glim-modal-backdrop" @click.self="emit('cancel')">
    <div
      data-glim="ConfirmDialog"
      :data-glim-title="title"
      ref="card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirmdialog-title"
      :aria-describedby="$slots.picture && !split.detail ? undefined : 'confirmdialog-message'"
      :class="['glim-modal-card', $slots.picture ? 'glim-window glim-window--picture' : `glim-window--${size}`]"
    >
      <template v-if="$slots.picture">
        <WindowLead id="confirmdialog-title" sub-id="confirmdialog-message" :title="split.question" :sub="split.detail">
          <template #picture><slot name="picture" /></template>
        </WindowLead>
        <div v-if="$slots.extra" class="glim-modal-body glim-window-body"><slot name="extra" /></div>
      </template>
      <template v-else>
        <div class="glim-modal-head">
          <h2 id="confirmdialog-title" class="glim-modal-title">
            <Badge tone="heading" size="heading" wrap>{{ title }}</Badge>
          </h2>
          <Button
            v-if="closeLabel !== undefined"
            :label="closeLabel"
            label-key="common.close"
            :glyph="IconClose"
            class="glim-modal-close"
            @click="emit('cancel')"
          />
        </div>
        <div class="glim-modal-body">
          <div id="confirmdialog-message">
            <p class="glim-modal-question">{{ split.question }}</p>
            <p v-if="split.detail" class="glim-modal-text">{{ split.detail }}</p>
          </div>
          <div v-if="$slots.extra" class="glim-modal-extra"><slot name="extra" /></div>
        </div>
      </template>
      <div class="glim-modal-foot">
        <div :ref="fitRow" class="glim-window-actions">
          <Button ref="cancel" :label="cancelLabel" label-key="common.cancel" :glyph="IconCancel" :disabled="busy" @click="emit('cancel')" />
          <ConfirmButton
            v-if="confirmAsk"
            :label="confirmLabel"
            :label-key="confirmLabelKey ?? null"
            :glyph="confirmGlyph"
            tone="accent"
            :verb="confirmAsk.verb"
            :question="confirmAsk.question"
            :text="confirmAsk.text"
            :on-arm="confirmAsk.onArm"
            :busy="busy"
            @confirm="emit('confirm')"
          />
          <!-- Not red ("Destructive and confirmable actions"): the dialog's
               sentence is the warning, and neither button is recommended. -->
          <Button v-else :label="confirmLabel" :label-key="confirmLabelKey ?? null" :glyph="confirmGlyph" :busy="busy" @click="emit('confirm')" />
        </div>
      </div>
    </div>
  </div>
</template>
