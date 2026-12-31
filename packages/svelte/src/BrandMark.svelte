<script lang="ts" module>
  export interface BrandMarkProps {
    svg: string;
    /** The drawing a lit tile shows instead. */
    hover?: string;
  }
</script>

<script lang="ts">
  import { scopeSvgIds } from "@glimstone/core";

  // A vendor mark kept as its own markup, from appMarks.ts.
  let { svg, hover }: BrandMarkProps = $props();
  const id = $props.id();
  const rest = $derived(scopeSvgIds(svg, `${id}r`));
</script>

{#if hover}
  <span data-glim="BrandMark" class="glim-brand-svg" aria-hidden="true"
    ><span class="glim-mark-rest">{@html rest}</span><span class="glim-mark-hover">{@html scopeSvgIds(hover, `${id}h`)}</span></span
  >
{:else}
  <span data-glim="BrandMark" class="glim-brand-svg" aria-hidden="true">{@html rest}</span>
{/if}
