<script lang="ts" module>
  import type { SignInMark, SignInScene, SignInSceneText } from "@glimstone/core";

  export type { SignInSceneText } from "@glimstone/core";

  export interface SignInSceneChoiceProps {
    value?: SignInScene;
    onChange: (next: SignInScene) => void;
    /** The mark the app hands to its SignInCard. */
    mark: SignInMark;
    text?: SignInSceneText;
    class?: string;
  }
</script>

<script lang="ts">
  import { SIGN_IN_SCENE_TEXT, SIGN_IN_SCENES, hueChoiceStep, paintSceneTiles, signInScene } from "@glimstone/core";

  // The sign-in screens as tiles to pick from ("The sign-in screens" in the
  // design language), each a small picture made of the app's own logo.
  let { value, onChange, mark, text = SIGN_IN_SCENE_TEXT, class: className }: SignInSceneChoiceProps = $props();

  let row: HTMLDivElement;
  const checked = $derived(signInScene(value));
  $effect(() => paintSceneTiles(row, mark));

  function step(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, at: number) {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const next = hueChoiceStep(e.key, at, SIGN_IN_SCENES.length, rtl);
    if (next === undefined) return;
    e.preventDefault();
    onChange(SIGN_IN_SCENES[next]!);
    row.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }
</script>

<div bind:this={row} data-glim="SignInSceneChoice" role="radiogroup" aria-label={text.label} class={["glim-scene-choice", className].filter(Boolean).join(" ")}>
  {#each SIGN_IN_SCENES as scene, at (scene)}
    <button
      type="button"
      role="radio"
      aria-checked={scene === checked}
      tabindex={scene === checked ? 0 : -1}
      class="glim-scene-tile"
      onclick={() => onChange(scene)}
      onkeydown={(e) => step(e, at)}
    >
      <canvas data-scene={scene} aria-hidden="true"></canvas>
      <span>{text[scene]}</span>
    </button>
  {/each}
</div>
