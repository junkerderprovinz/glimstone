<script lang="ts" module>
  import type { SavedSpacePart, SavedSpaceText } from "@glimstone/core";

  export type { SavedSpacePart, SavedSpaceText } from "@glimstone/core";

  export interface SavedSpaceProps {
    /** Those that share the space, each with the bytes it would take for itself. */
    parts: readonly SavedSpacePart[];
    /** The bytes they take together. */
    together: number;
    /** The sentence, from `componentText(lang).savedSpace`. */
    text?: SavedSpaceText;
  }
</script>

<script lang="ts">
  import { savedSpaceView } from "@glimstone/core";

  // What several save by lying together, such as the servers that share one
  // backup store: a bar with what each would take for itself, end to end, and
  // under it what they take as one, with the room that stays free hatched. The
  // bars repeat the sentence and the list, so a screen reader skips them.
  let { parts, together, text }: SavedSpaceProps = $props();
  const view = $derived(savedSpaceView(parts, together, text));
</script>

<figure data-glim="SavedSpace" class="glim-saved-space">
  <div aria-hidden="true" class="glim-saved-bars">
    <div class="glim-saved-apart">
      {#each view.parts as p (p.name)}<span style:width={p.width}></span>{/each}
    </div>
    <div class="glim-saved-together"><span style:width={view.together}></span></div>
  </div>
  <figcaption>
    <p>{view.sentence}</p>
    <ul class="glim-saved-legend">
      {#each view.parts as p (p.name)}
        <li><span>{p.name}</span> <span class="glim-num">{p.size}</span></li>
      {/each}
    </ul>
  </figcaption>
</figure>
