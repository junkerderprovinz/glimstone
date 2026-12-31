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
  import { SIGN_IN_SCENE_TEXT, SIGN_IN_SCENES, paintSceneTiles, selectRootClass, selectTriggerClass, signInScene, signInSceneBeside, signInSceneStep } from "@glimstone/core";
  import { IconBack, IconExpand, IconForward } from "./glyphs.js";
  import IconButton from "./IconButton.svelte";
  import Popover from "./Popover.svelte";

  // Lets somebody pick the sign-in screen ("The sign-in screens" in the design
  // language): a dropdown field that opens on the picture of the chosen one, made
  // of the app's own logo, with an arrow to either side. It stands in a FieldRow
  // named by its words.
  let { value, onChange, mark, text = SIGN_IN_SCENE_TEXT, class: className }: SignInSceneChoiceProps = $props();

  let field = $state<HTMLButtonElement | null>(null);
  let picture = $state<HTMLElement | null>(null);
  let open = $state(false);
  // The browser closes the picture on the press, before the click that must not open it again.
  let wasOpen = false;
  const chosen = $derived(signInScene(value));
  const before = $derived(signInSceneBeside(chosen, -1));
  const after = $derived(signInSceneBeside(chosen, 1));

  $effect(() => {
    if (picture) return paintSceneTiles(picture, mark);
  });

  function step(e: KeyboardEvent & { currentTarget: HTMLElement }) {
    const next = signInSceneStep(e.key, chosen, e.currentTarget);
    if (!next) return;
    e.preventDefault();
    onChange(next);
  }
</script>

<div data-glim="SignInSceneChoice" class={[selectRootClass("steady"), className].filter(Boolean).join(" ")}>
  <div>
    <button
      bind:this={field}
      type="button"
      class={selectTriggerClass("field", false)}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={`${text.label}: ${text[chosen]}`}
      onpointerdown={() => (wasOpen = open)}
      onclick={() => {
        open = !open && !wasOpen;
        wasOpen = false;
      }}
    >
      <span class="glim-select-value">
        {#each SIGN_IN_SCENES as scene (scene)}
          <span class={scene === chosen ? undefined : "glim-select-ghost"}>{text[scene]}</span>
        {/each}
      </span>
      <span class="glim-select-indicator" data-state={open ? "open" : "closed"}><IconExpand /></span>
    </button>
  </div>
  <Popover {open} anchor={field} label={text.label} onClose={() => (open = false)}>
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="glim-scene-pick" onkeydown={step}>
      <div bind:this={picture} class="glim-scene-picture">
        {#each SIGN_IN_SCENES as scene (scene)}
          <canvas data-scene={scene} data-shown={scene === chosen || undefined} aria-hidden="true"></canvas>
        {/each}
      </div>
      <div class="glim-scene-foot">
        <IconButton tip={text[before]} onclick={() => onChange(before)}>
          {#snippet glyph()}<IconBack />{/snippet}
        </IconButton>
        <span class="glim-scene-name">
          <span aria-live="polite">{text[chosen]}</span>
          <span class="glim-scene-marks" aria-hidden="true">
            {#each SIGN_IN_SCENES as scene (scene)}
              <span data-shown={scene === chosen || undefined}></span>
            {/each}
          </span>
        </span>
        <IconButton tip={text[after]} onclick={() => onChange(after)}>
          {#snippet glyph()}<IconForward />{/snippet}
        </IconButton>
      </div>
    </div>
  </Popover>
</div>
