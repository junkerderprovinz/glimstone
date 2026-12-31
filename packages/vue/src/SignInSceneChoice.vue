<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from "vue";
import { SIGN_IN_SCENE_TEXT, SIGN_IN_SCENES, paintSceneTiles, selectRootClass, selectTriggerClass, signInScene, signInSceneBeside, signInSceneStep, type SignInMark, type SignInScene, type SignInSceneText } from "@glimstone/core";
import { IconBack, IconExpand, IconForward } from "./glyphs";
import IconButton from "./IconButton.vue";
import Popover from "./Popover.vue";

// Lets somebody pick the sign-in screen ("The sign-in screens" in the design
// language): a dropdown field that opens on the picture of the chosen one, made
// of the app's own logo, with an arrow to either side. It stands in a FieldRow
// named by its words. v-model holds the chosen screen.
const props = withDefaults(
  defineProps<{
    /** The mark the app hands to its SignInCard. */
    mark: SignInMark;
    text?: SignInSceneText;
  }>(),
  { text: () => SIGN_IN_SCENE_TEXT },
);
const model = defineModel<SignInScene | undefined>();

const field = shallowRef<HTMLElement | null>(null);
const picture = shallowRef<HTMLElement | null>(null);
const open = shallowRef(false);
const chosen = computed(() => signInScene(model.value));
const before = computed(() => signInSceneBeside(chosen.value, -1));
const after = computed(() => signInSceneBeside(chosen.value, 1));

// The browser closes the picture on the press, before the click that must not open it again.
let wasOpen = false;
function press() {
  open.value = !open.value && !wasOpen;
  wasOpen = false;
}

let stop: (() => void) | undefined;
watch(
  [picture, () => props.mark],
  ([box, mark]) => {
    stop?.();
    stop = box ? paintSceneTiles(box, mark) : undefined;
  },
  { flush: "post" },
);
onBeforeUnmount(() => stop?.());

function step(e: KeyboardEvent) {
  const next = signInSceneStep(e.key, chosen.value, e.currentTarget as Element);
  if (!next) return;
  e.preventDefault();
  model.value = next;
}
</script>

<template>
  <div data-glim="SignInSceneChoice" :class="selectRootClass('steady')">
    <div>
      <button
        ref="field"
        type="button"
        :class="selectTriggerClass('field', false)"
        aria-haspopup="dialog"
        :aria-expanded="open"
        :aria-label="`${text.label}: ${text[chosen]}`"
        @pointerdown="wasOpen = open"
        @click="press"
      >
        <span class="glim-select-value">
          <span v-for="scene in SIGN_IN_SCENES" :key="scene" :class="{ 'glim-select-ghost': scene !== chosen }">{{ text[scene] }}</span>
        </span>
        <span class="glim-select-indicator" :data-state="open ? 'open' : 'closed'"><IconExpand /></span>
      </button>
    </div>
    <Popover :open="open" :anchor="field" :label="text.label" @close="open = false">
      <div class="glim-scene-pick" @keydown="step">
        <div ref="picture" class="glim-scene-picture">
          <canvas v-for="scene in SIGN_IN_SCENES" :key="scene" :data-scene="scene" :data-shown="scene === chosen || undefined" aria-hidden="true" />
        </div>
        <div class="glim-scene-foot">
          <IconButton :tip="text[before]" :glyph="IconBack" @click="model = before" />
          <span class="glim-scene-name">
            <span aria-live="polite">{{ text[chosen] }}</span>
            <span class="glim-scene-marks" aria-hidden="true">
              <span v-for="scene in SIGN_IN_SCENES" :key="scene" :data-shown="scene === chosen || undefined" />
            </span>
          </span>
          <IconButton :tip="text[after]" :glyph="IconForward" @click="model = after" />
        </div>
      </div>
    </Popover>
  </div>
</template>
