import { mergeProps, splitProps, type JSX } from "solid-js";
import { kindGlyphSvg, type InstanceKind } from "@glimstone/core";

export type { InstanceKind } from "@glimstone/core";

// The glyph of a kind of instance, as an instance card and a pairing bar show
// it in place of the app's logo. A word beside it names the kind, so a screen
// reader skips the glyph. The other props of a <span> go to its box.

export interface KindGlyphProps extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children" | "class"> {
  /** Where the instance runs, `instanceKindOf(word)` for the word an app reports. */
  kind: InstanceKind;
  /** The glyph's side in px. */
  size?: number;
  class?: string;
}

export function KindGlyph(props: KindGlyphProps) {
  const merged = mergeProps({ size: 22 }, props);
  const [own, rest] = splitProps(merged, ["kind", "size", "class"]);
  return (
    <span
      data-glim="KindGlyph"
      data-kind={own.kind}
      aria-hidden="true"
      {...rest}
      class={["glim-kind-glyph", own.class].filter(Boolean).join(" ")}
      innerHTML={kindGlyphSvg(own.kind, own.size)}
    />
  );
}
