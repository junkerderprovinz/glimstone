<script lang="ts" module>
  import type { HTMLAttributes } from "svelte/elements";
  import type { InstanceKind } from "@glimstone/core";

  export type { InstanceKind } from "@glimstone/core";

  export interface KindGlyphProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "class"> {
    /** Where the instance runs, `instanceKindOf(word)` for the word an app reports. */
    kind: InstanceKind;
    /** The glyph's side in px. */
    size?: number;
    class?: string;
  }
</script>

<script lang="ts">
  import { kindGlyphSvg } from "@glimstone/core";

  // The glyph of a kind of instance, as an instance card and a pairing bar show
  // it in place of the app's logo. A word beside it names the kind, so a screen
  // reader skips the glyph. The other props of a <span> go to its box.
  let { kind, size = 22, class: className, ...rest }: KindGlyphProps = $props();
</script>

<span data-glim="KindGlyph" data-kind={kind} aria-hidden="true" {...rest} class={["glim-kind-glyph", className].filter(Boolean).join(" ")}>{@html kindGlyphSvg(kind, size)}</span>
