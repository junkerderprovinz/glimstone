import { mergeProps } from "solid-js";
import { InfoMark } from "./InfoMark.tsx";
import { useTipBubble } from "./useTipBubble.tsx";

// A neutral (i) icon beside a label that reveals a short help text on hover and
// keyboard focus. Explanations live here rather than as a permanent grey
// paragraph under the control. The icon never takes the accent colour, which
// means "active"; the bubble itself comes from useTipBubble.
//
// `onAccent` is for an icon inside a filled accent badge such as a card heading:
// it inherits the badge's --accent-contrast ink and drops the idle opacity, which
// has less margin on a busy fill.
export function InfoBubble(props: { tip: string; onAccent?: boolean }) {
  const merged = mergeProps({ onAccent: false }, props);
  const tooltip = useTipBubble(() => merged.tip, undefined, { kind: "info" });

  return (
    <>
      {/* Inside a <label>, a click on a span is forwarded to the label's field,
          which takes focus and closes the bubble at once. stopPropagation does
          not stop the native forwarding; preventDefault does, and the span
          keeps the focus it took on mousedown. */}
      <span
        data-glim="InfoBubble"
        ref={tooltip.ref}
        role="img"
        aria-label={merged.tip}
        aria-describedby={tooltip.describedBy()}
        tabIndex={0}
        {...tooltip.handlers}
        onClick={(e) => e.preventDefault()}
        class={merged.onAccent ? "glim-info-icon glim-info-icon--on-accent" : "glim-info-icon"}
      >
        <InfoMark />
      </span>
      {tooltip.bubble}
    </>
  );
}
