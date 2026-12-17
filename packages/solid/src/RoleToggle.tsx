import { createEffect, createSignal, mergeProps, on, onCleanup, Show, splitProps, type JSX } from "solid-js";
import { ROLE_TOGGLE_TEXT, roleLine, rolePress, watchArmed, type RoleState, type RoleToggleText } from "@glimstone/core";

export type { RoleState } from "@glimstone/core";

// A role one instance fills for another, as a small toggle on its card. A role
// that is off asks the app to turn it on, since that takes the app's own setup.
// One that is on or waiting asks "Really switch off?" first and switches off
// on the second press. Several of them stand in a glim-role-toggles row.

export interface RoleToggleProps extends Omit<JSX.HTMLAttributes<HTMLSpanElement>, "children" | "class"> {
  /** The role's name, such as "Receiver". */
  label: string;
  glyph?: JSX.Element;
  state: RoleState;
  /** The app's short line for a role that is on or waiting, such as "for Kellerbox" or "Waiting for Kellerbox". */
  line?: string;
  /** Called when a role that is off is pressed. Where only the other instance can turn it on, the app says so instead. */
  onTurnOn?: () => void;
  /** Called on the second press of a role that is on or waiting. */
  onTurnOff: () => void;
  /** Off, the question and the screen reader line, in the app's language; componentText(lang).roleToggle. */
  text?: RoleToggleText;
  class?: string;
}

export function RoleToggle(props: RoleToggleProps) {
  const merged = mergeProps({ text: ROLE_TOGGLE_TEXT }, props);
  const [own, rest] = splitProps(merged, ["label", "glyph", "state", "line", "onTurnOn", "onTurnOff", "text", "class"]);
  const [armed, setArmed] = createSignal(false);
  let root!: HTMLSpanElement;

  createEffect(() => {
    if (!armed()) return;
    onCleanup(watchArmed(root, () => setArmed(false)));
  });
  createEffect(on(() => own.state, () => setArmed(false), { defer: true }));

  function press() {
    const next = rolePress(own.state, armed());
    setArmed(next.armed);
    if (next.turnOn) own.onTurnOn?.();
    if (next.turnOff) own.onTurnOff();
  }

  return (
    <span ref={root} data-glim="RoleToggle" {...rest} class={["glim-role-toggle-wrap", own.class].filter(Boolean).join(" ")}>
      <button type="button" class="glim-role-toggle" data-state={own.state} data-armed={armed() ? "" : undefined} aria-pressed={own.state !== "off"} onClick={press}>
        <Show when={own.glyph}>
          <span class="glim-role-toggle-glyph" aria-hidden="true">
            {own.glyph}
          </span>
        </Show>
        <span class="glim-role-toggle-text">
          <span class="glim-role-toggle-name">{own.label}</span>
          <span class="glim-role-toggle-line">{roleLine(own.text, own.state, armed(), own.line)}</span>
        </span>
      </button>
      <span role="status" class="glim-sr-only">
        {armed() ? `${own.text.question} ${own.text.armed}` : ""}
      </span>
    </span>
  );
}
