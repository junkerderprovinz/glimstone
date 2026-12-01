import type { ReactNode } from "react";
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
export function Notice({
  tone = "neutral",
  children,
  action,
  onDismiss,
  text,
}: {
  /** The state hue it lies on (rule 4). */
  tone?: NoticeTone;
  /** What it says, a sentence or two, already translated. A node lets a caller mark up a path or a link inside it. */
  children: ReactNode;
  /** One button for what somebody can do about it, such as opening the setting it is about. */
  action?: ReactNode;
  /** Draws the cross that dismisses the notice, and runs when it is pressed. */
  onDismiss?: () => void;
  /** The cross's name, `componentText(lang).notice` for the app's language. */
  text?: Partial<NoticeText>;
}) {
  const words = { ...NOTICE_TEXT, ...text };
  return (
    <div ref={leaveInPlace} data-glim="Notice" className={`glim-notice glim-notice--${tone}`}>
      <p className="glim-notice-text">{children}</p>
      {action ? <div className="glim-notice-action">{action}</div> : null}
      {onDismiss ? (
        <button type="button" onClick={onDismiss} aria-label={words.dismiss} className="glim-btn-bare glim-notice-dismiss">
          <MarkSvg mark={MARKS.dismiss} />
        </button>
      ) : null}
    </div>
  );
}
