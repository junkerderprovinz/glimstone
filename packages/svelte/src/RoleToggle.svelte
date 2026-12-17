<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import type { RoleState, RoleToggleText } from "@glimstone/core";

  export type { RoleState } from "@glimstone/core";

  export interface RoleToggleProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "class"> {
    /** The role's name, such as "Receiver". */
    label: string;
    glyph?: Snippet;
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
</script>

<script lang="ts">
  import { ROLE_TOGGLE_TEXT, roleLine, rolePress, watchArmed } from "@glimstone/core";

  // A role one instance fills for another, as a small toggle on its card. A role
  // that is off asks the app to turn it on, since that takes the app's own setup.
  // One that is on or waiting asks "Really switch off?" first and switches off
  // on the second press. Several of them stand in a glim-role-toggles row.
  let { label, glyph, state: current, line, onTurnOn, onTurnOff, text = ROLE_TOGGLE_TEXT, class: className, ...rest }: RoleToggleProps = $props();

  let armed = $state(false);
  let root: HTMLSpanElement;

  $effect(() => {
    if (!armed) return;
    return watchArmed(root, () => (armed = false));
  });
  // A new state from the app ends the question.
  $effect.pre(() => {
    void current;
    armed = false;
  });

  function press() {
    const next = rolePress(current, armed);
    armed = next.armed;
    if (next.turnOn) onTurnOn?.();
    if (next.turnOff) onTurnOff();
  }
</script>

<span bind:this={root} data-glim="RoleToggle" {...rest} class={["glim-role-toggle-wrap", className].filter(Boolean).join(" ")}>
  <button type="button" class="glim-role-toggle" data-state={current} data-armed={armed ? "" : undefined} aria-pressed={current !== "off"} onclick={press}>
    {#if glyph}<span class="glim-role-toggle-glyph" aria-hidden="true">{@render glyph()}</span>{/if}
    <span class="glim-role-toggle-text">
      <span class="glim-role-toggle-name">{label}</span>
      <span class="glim-role-toggle-line">{roleLine(text, current, armed, line)}</span>
    </span>
  </button>
  <span role="status" class="glim-sr-only">{armed ? `${text.question} ${text.armed}` : ""}</span>
</span>
