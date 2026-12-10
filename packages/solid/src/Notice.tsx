import { children, mergeProps, onCleanup, Show, type JSX } from "solid-js";
import { leaveInPlace, MARKS, NOTICE_TEXT, type NoticeText, type NoticeTone } from "@glimstone/core";
import { MarkSvg } from "./glyphs.tsx";

export type { NoticeText, NoticeTone } from "@glimstone/core";

// A sentence inside a card on the soft wash of a state hue, such as "No
// sign-in password is set", with one button under it at most. See "Notices"
// in the design language.
//
// With onDismiss its first line ends in a cross. The app takes the notice away
// when the cross is pressed, and useDismissed keeps it away on the device.
// Taken away, it folds and what stood under it moves up.
export function Notice(props: {
  /** The state hue it lies on (rule 4). */
  tone?: NoticeTone;
  /** What it says, a sentence or two, already translated. An element lets a caller mark up a path or a link inside it. */
  children: JSX.Element;
  /** One button for what somebody can do about it, such as opening the setting it is about. */
  action?: JSX.Element;
  /** Draws the cross that dismisses the notice, and runs when it is pressed. */
  onDismiss?: () => void;
  /** The cross's name, `componentText(lang).notice` for the app's language. */
  text?: Partial<NoticeText>;
}) {
  const merged = mergeProps({ tone: "neutral" } as const, props);
  const action = children(() => merged.action);
  const words = () => ({ ...NOTICE_TEXT, ...merged.text });
  return (
    <div ref={(el) => onCleanup(leaveInPlace(el))} data-glim="Notice" class={`glim-notice glim-notice--${merged.tone}`}>
      <p class="glim-notice-text">{merged.children}</p>
      <Show when={action()}>
        <div class="glim-notice-action">{action()}</div>
      </Show>
      <Show when={merged.onDismiss}>
        <button type="button" onClick={() => merged.onDismiss?.()} aria-label={words().dismiss} class="glim-btn-bare glim-notice-dismiss">
          <MarkSvg mark={MARKS.dismiss} />
        </button>
      </Show>
    </div>
  );
}
