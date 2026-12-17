import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { ROLE_TOGGLE_TEXT, roleLine, rolePress, watchArmed, type RoleState, type RoleToggleText } from "@glimstone/core";

export type { RoleState } from "@glimstone/core";

// A role one instance fills for another, as a small toggle on its card. A role
// that is off asks the app to turn it on, since that takes the app's own setup.
// One that is on or waiting asks "Really switch off?" first and switches off
// on the second press. Several of them stand in a glim-role-toggles row.

export interface RoleToggleProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The role's name, such as "Receiver". */
  label: string;
  glyph?: ReactNode;
  state: RoleState;
  /** The app's short line for a role that is on or waiting, such as "for Kellerbox" or "Waiting for Kellerbox". */
  line?: string;
  /** Called when a role that is off is pressed. Where only the other instance can turn it on, the app says so instead. */
  onTurnOn?: () => void;
  /** Called on the second press of a role that is on or waiting. */
  onTurnOff: () => void;
  /** Off, the question and the screen reader line, in the app's language; componentText(lang).roleToggle. */
  text?: RoleToggleText;
}

export function RoleToggle({ label, glyph, state, line, onTurnOn, onTurnOff, text = ROLE_TOGGLE_TEXT, className, ...rest }: RoleToggleProps) {
  const [armed, setArmed] = useState(false);
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!armed || !root.current) return;
    return watchArmed(root.current, () => setArmed(false));
  }, [armed]);
  useEffect(() => setArmed(false), [state]);

  function press() {
    const next = rolePress(state, armed);
    setArmed(next.armed);
    if (next.turnOn) onTurnOn?.();
    if (next.turnOff) onTurnOff();
  }

  return (
    <span ref={root} data-glim="RoleToggle" {...rest} className={["glim-role-toggle-wrap", className].filter(Boolean).join(" ")}>
      <button type="button" className="glim-role-toggle" data-state={state} data-armed={armed ? "" : undefined} aria-pressed={state !== "off"} onClick={press}>
        {glyph && (
          <span className="glim-role-toggle-glyph" aria-hidden="true">
            {glyph}
          </span>
        )}
        <span className="glim-role-toggle-text">
          <span className="glim-role-toggle-name">{label}</span>
          <span className="glim-role-toggle-line">{roleLine(text, state, armed, line)}</span>
        </span>
      </button>
      <span role="status" className="glim-sr-only">
        {armed ? `${text.question} ${text.armed}` : ""}
      </span>
    </span>
  );
}
