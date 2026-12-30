<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from "vue";
import { SIGN_IN_SCENE_TEXT, SIGN_IN_SCENES, hueChoiceStep, paintSceneTiles, signInScene, type SignInMark, type SignInScene, type SignInSceneText } from "@glimstone/core";

// The sign-in screens as tiles to pick from ("The sign-in screens" in the
// design language), each a small picture made of the app's own logo. v-model
// holds the chosen one.
const props = withDefaults(
  defineProps<{
    /** The mark the app hands to its SignInCard. */
    mark: SignInMark;
    text?: SignInSceneText;
  }>(),
  { text: () => SIGN_IN_SCENE_TEXT },
);
const model = defineModel<SignInScene | undefined>();

const row = shallowRef<HTMLElement | null>(null);
const checked = computed(() => signInScene(model.value));

let stop = () => {};
function paint() {
  stop();
  stop = paintSceneTiles(row.value!, props.mark);
}
onMounted(paint);
watch(() => props.mark, paint);
onBeforeUnmount(() => stop());

function step(e: KeyboardEvent, at: number) {
  const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl";
  const next = hueChoiceStep(e.key, at, SIGN_IN_SCENES.length, rtl);
  if (next === undefined) return;
  e.preventDefault();
  model.value = SIGN_IN_SCENES[next]!;
  row.value?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
}
</script>

<template>
  <div ref="row" data-glim="SignInSceneChoice" role="radiogroup" :aria-label="text.label" class="glim-scene-choice">
    <button
      v-for="(scene, at) in SIGN_IN_SCENES"
      :key="scene"
      type="button"
      role="radio"
      :aria-checked="scene === checked"
      :tabindex="scene === checked ? 0 : -1"
      class="glim-scene-tile"
      @click="model = scene"
      @keydown="step($event, at)"
    >
      <canvas :data-scene="scene" aria-hidden="true" />
      <span>{{ text[scene] }}</span>
    </button>
  </div>
</template>
