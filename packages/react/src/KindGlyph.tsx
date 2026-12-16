import type { HTMLAttributes } from "react";
import { kindGlyphSvg, type InstanceKind } from "@glimstone/core";

export type { InstanceKind } from "@glimstone/core";

// The glyph of a kind of instance, as an instance card and a pairing bar show
// it in place of the app's logo. A word beside it names the kind, so a screen
// reader skips the glyph. The other props of a <span> go to its box.

export interface KindGlyphProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Where the instance runs, `instanceKindOf(word)` for the word an app reports. */
  kind: InstanceKind;
  /** The glyph's side in px. */
  size?: number;
}

export function KindGlyph({ kind, size = 22, className, ...rest }: KindGlyphProps) {
  return (
    <span
      data-glim="KindGlyph"
      data-kind={kind}
      aria-hidden="true"
      {...rest}
      className={["glim-kind-glyph", className].filter(Boolean).join(" ")}
      dangerouslySetInnerHTML={{ __html: kindGlyphSvg(kind, size) }}
    />
  );
}
