<script lang="ts">
  import type { Snippet } from "svelte";
  import InfoBubble from "./InfoBubble.svelte";

  // The head of a window that asks: the picture on its band, the question under
  // it with its (i), and one quieter line. A picture that stands for the title
  // (`named`) leaves the heading to screen readers and the (i) to the line.
  let { id, subId, picture, named, title, drawn, sub, hint }: { id: string; subId?: string; picture: Snippet; named?: boolean; title: string; drawn?: Snippet; sub?: string; hint?: string } = $props();
</script>

<div class="glim-window-picture" aria-hidden="true">{@render picture()}</div>
<div class="glim-window-ask">
  <div class="glim-window-question-row">
    <h2 {id} class={["glim-window-question", named && "glim-window-question--drawn"]}>{#if drawn}{@render drawn()}{:else}{title}{/if}</h2>
    {#if hint && !named}<InfoBubble tip={hint} />{/if}
  </div>
  {#if sub}<p id={subId} class="glim-window-sub">{sub}{#if hint && named}<span class="glim-window-sub-hint"><InfoBubble tip={hint} /></span>{/if}</p>{/if}
</div>
