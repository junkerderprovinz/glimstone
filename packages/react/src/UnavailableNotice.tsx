import type { ReactNode } from "react";
import { leaveInPlace, MARKS, NOTICE_TEXT, type NoticeText } from "@glimstone/core";
import { MarkSvg } from "./glyphs.tsx";

// What a card shows in place of a control when the environment forbids what the
// control would do, such as a passkey on a bare IP address or an untrusted
// certificate, where WebAuthn refuses the exchange. See "The second way in
// (second factor and passkey)" in the design language.
//
// Every string is a prop and arrives translated; a server's verdict travels as a
// boolean, never as the sentence shown here. It is a paragraph rather than an
// info bubble because there is no control to hang a bubble off. It is a Notice
// on the warn wash with a title, and dismisses the same way.
export function UnavailableNotice({
  title,
  reason,
  action,
  onDismiss,
  text,
}: {
  /** One line saying what is unavailable. Already translated. */
  title: string;
  /**
   * Why, and ideally what would change it. Already translated. A node lets a
   * caller mark up a hostname or a path inside it.
   */
  reason: ReactNode;
  /**
   * A control for what somebody can do from here, such as opening the setting
   * that fixes the cause. Never the control that was refused.
   */
  action?: ReactNode;
  /** Draws the cross that dismisses the notice, and runs when it is pressed. */
  onDismiss?: () => void;
  /** The cross's name, `componentText(lang).notice` for the app's language. */
  text?: Partial<NoticeText>;
}) {
  const words = { ...NOTICE_TEXT, ...text };
  return (
    <div ref={leaveInPlace} data-glim="UnavailableNotice" data-glim-title={title} className="glim-notice">
      <p className="glim-notice-title">{title}</p>
      <p className="glim-notice-reason">{reason}</p>
      {action ? <div className="glim-notice-action">{action}</div> : null}
      {onDismiss ? (
        <button type="button" onClick={onDismiss} aria-label={words.dismiss} className="glim-btn-bare glim-notice-dismiss">
          <MarkSvg mark={MARKS.dismiss} />
        </button>
      ) : null}
    </div>
  );
}
