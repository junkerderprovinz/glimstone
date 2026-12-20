<script setup lang="ts">
import { computed, useId } from "vue";
import {
  conflictSize,
  conflictView,
  fill,
  CONFLICT_SIDES_KEYS,
  type ConflictSide,
  type ConflictSidesLabelKeys,
  type ConflictSidesText,
  type ConflictVersion,
} from "@glimstone/core";
import Badge from "./Badge.vue";
import Button from "./Button.vue";

// The two versions of a file in conflict ("The conflict sides" in the design
// language): each side's values with its own Keep, the newer side lit, what
// differs marked, and Keep both files centred under the two. The app names the
// file above it and carries out the choice, which it hears as `keep`.
const props = withDefaults(
  defineProps<{
    left: ConflictVersion;
    right: ConflictVersion;
    /** While the app carries out a choice: the buttons spin and take no press. */
    busy?: boolean;
    /** While another choice is under way elsewhere, so two cannot race. */
    disabled?: boolean;
    /** The words, `componentText(lang).conflictSides` or the app's own. */
    text: ConflictSidesText;
    /** The interface language, which writes the sizes and the dates. */
    lang: string;
    labelKeys?: Partial<ConflictSidesLabelKeys>;
  }>(),
  { busy: false, disabled: false },
);
const emit = defineEmits<{ keep: [keep: ConflictSide | "both"] }>();

const id = useId();
const keys = computed<ConflictSidesLabelKeys>(() => ({ ...CONFLICT_SIDES_KEYS, ...props.labelKeys }));
const view = computed(() => conflictView(props.left, props.right));
const dated = computed(() => new Intl.DateTimeFormat(props.lang, { dateStyle: "full", timeStyle: "short" }));
const sides = computed(() => (["left", "right"] as const).map((side) => ({ side, v: props[side], name: props.text[side] })));
</script>

<template>
  <div data-glim="ConflictSides" class="glim-conflict">
    <div class="glim-conflict-sides">
      <section
        v-for="{ side, v, name } in sides"
        :key="side"
        :data-side="side"
        :aria-labelledby="`${id}-${side}`"
        :class="view.newer === side ? 'glim-conflict-side glim-conflict-side--newer' : 'glim-conflict-side'"
      >
        <div class="glim-conflict-holds">
          <div class="glim-conflict-head">
            <span :id="`${id}-${side}`" class="glim-eyebrow">{{ name }}</span>
            <div v-if="v.place || view.newer === side" class="glim-conflict-place-row">
              <span v-if="v.place" dir="ltr" class="glim-conflict-place">{{ v.place }}</span>
              <Badge v-if="view.newer === side" tone="ok">{{ text.newer }}</Badge>
            </div>
          </div>
          <dl class="glim-conflict-values">
            <dt>{{ text.size }}</dt>
            <dd>
              <mark v-if="view.differs.size" class="glim-conflict-differs"><span class="glim-num">{{ conflictSize(v, text, lang).text }}</span></mark>
              <span v-else :class="conflictSize(v, text, lang).known ? 'glim-num' : 'glim-conflict-unknown'">{{ conflictSize(v, text, lang).text }}</span>
            </dd>
            <dt>{{ text.changed }}</dt>
            <dd>
              <mark v-if="view.differs.changed" class="glim-conflict-differs">{{ dated.format(v.modified) }}</mark>
              <template v-else>{{ dated.format(v.modified) }}</template>
            </dd>
            <dt>{{ text.namedNow }}</dt>
            <dd dir="ltr" class="glim-conflict-name">{{ v.name }}</dd>
          </dl>
        </div>
        <Button
          :label="text.keep"
          :label-key="keys[side]"
          :title="fill(text.keepSide, { side: v.place ?? name })"
          :tone="view.newer === side ? 'accent' : 'neutral'"
          :busy="busy"
          :disabled="busy || disabled"
          class="glim-conflict-keep"
          @click="emit('keep', side)"
        />
      </section>
    </div>
    <div class="glim-conflict-both">
      <span class="glim-conflict-trash">{{ text.otherToTrash }}</span>
      <Button :label="text.keepBoth" :label-key="keys.both" :busy="busy" :disabled="busy || disabled" @click="emit('keep', 'both')" />
    </div>
  </div>
</template>
