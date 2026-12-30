<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { SelectorItem } from "./Selector.svelte";

  export interface WindowTabsProps<V extends string = string> {
    items: SelectorItem<V>[];
    /** The strip's name for a screen reader, such as "Server settings". */
    label: string;
    /** Bound with `bind:value`. */
    value: V;
    onChange?: (value: V) => void;
    /** What the open tab holds. */
    children?: Snippet;
  }
</script>

<script lang="ts" generics="V extends string">
  import Selector from "./Selector.svelte";

  // Splits what a window holds over a strip of tabs, the strip on top and the
  // open tab's fields under it. The open tab keeps a least height, so the
  // window stays put when a short tab follows a long one. What a tab is about
  // goes into the window's own `hint`, which changes with it.
  let { items, label, value = $bindable(), onChange, children }: WindowTabsProps<V> = $props();
  const panel = $props.id();
</script>

<div data-glim="WindowTabs" class="glim-window-tabs">
  <Selector {items} {label} bind:value {onChange} equalWidth hueOffset={0} panelId={panel} />
  <div id={panel} role="tabpanel" aria-label={items.find((it) => it.id === value)?.label} class="glim-window-tab">{@render children?.()}</div>
</div>
