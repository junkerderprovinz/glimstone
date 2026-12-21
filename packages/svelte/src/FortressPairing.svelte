<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { ChangeAnswer, FortressAnswer, FortressLabelKeys, FortressText, PhraseAnswer } from "@glimstone/core";

  export interface FortressPairingProps {
    text: FortressText;
    lang: string;
    app: { id: string; name: string };
    /** Leaves for good, behind a window. An app that pairing put in the fortress passes `onStepOut` and `onRejoin` instead. */
    onLeave?: () => Promise<FortressAnswer>;
    /** Steps out and keeps the place, asking on the button's second press. */
    onStepOut?: () => Promise<FortressAnswer>;
    onRejoin?: () => Promise<FortressAnswer>;
    steppedOut?: boolean;
    /** `password` is set where `phrasePassword` asks for it first. Without it there is no Show phrase here. */
    onShowPhrase?: (password?: string) => Promise<PhraseAnswer>;
    /** Asks for the app's password before the phrase shows. */
    phrasePassword?: boolean;
    /** What the QR code beside the words carries, the words alone without it. */
    phraseQr?: (words: string[]) => string;
    /** Without it there is no way to change the phrase here, for an app that cannot keep a new one. */
    onChangePhrase?: () => Promise<ChangeAnswer>;
    /** The devices whose pairing ends with leaving. */
    pairedWith?: string[];
    /** A sentence of the app's own for the leave window, such as what stays as it is. */
    leaveNote?: string;
    labelKeys?: Partial<FortressLabelKeys>;
    hueIndex?: number;
    /** Rows of the app's own above the phrase, such as the name the instance goes by. */
    children?: Snippet;
    /** Rows of the app's own below leaving, such as the switch for the other apps. */
    after?: Snippet;
  }
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import { createFortressFlow, fill, shake } from "@glimstone/core";
  import Badge from "./Badge.svelte";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import ConfirmButton from "./ConfirmButton.svelte";
  import FieldRow from "./FieldRow.svelte";
  import FortressPhraseRow from "./FortressPhraseRow.svelte";
  import FortressWindow from "./FortressWindow.svelte";
  import { LABEL_KEYS } from "./fortressParts.js";

  // The fortress card in the app's pairing settings: whether the app is in, with
  // stepping out and back, or leaving behind a window that says what it does,
  // and the rows an app adds. Without a phrase card of its own, the card also
  // holds Show phrase and Change.
  let {
    text,
    lang,
    app,
    onLeave,
    onStepOut,
    onRejoin,
    steppedOut,
    onShowPhrase,
    phrasePassword,
    phraseQr,
    onChangePhrase,
    pairedWith,
    leaveNote,
    labelKeys,
    hueIndex,
    children,
    after,
  }: FortressPairingProps = $props();

  const flow = createFortressFlow(() => ({ onLeave, onStepOut, onRejoin, failed: text.failed }));
  let s = $state.raw(flow.state());
  $effect(() => flow.subscribe(() => (s = flow.state())));
  const keys = $derived({ ...LABEL_KEYS, ...labelKeys });

  let root = $state<HTMLElement>();
  const refusal = $derived(s.refusal);
  // Shakes the button the app refused outside a window, whose window would shake it otherwise.
  $effect(() => {
    if (!refusal) return;
    const button = untrack(() => !s.window && root?.querySelector<HTMLElement>(`[data-fortress="${refusal.button}"]`));
    if (button) return shake(button);
  });
</script>

<Card data-glim="FortressPairing" title={text.pairing} {hueIndex}>
  {@render children?.()}
  {#if !steppedOut}
    <FortressPhraseRow {text} {lang} {app} {onShowPhrase} {phrasePassword} {phraseQr} {onChangePhrase} {pairedWith} {labelKeys} />
  {/if}
  {#if onStepOut || onRejoin}
    <div bind:this={root} class="glim-fortress-membership">
      <FieldRow label={text.yourFortress} hint={fill(text.byDefault, { app: app.name })}>
        <Badge tone={steppedOut ? "neutral" : "ok"}>{steppedOut ? text.steppedOut : text.inFortress}</Badge>
        {#if steppedOut}
          {#if onRejoin}
            <Button label={text.rejoin} labelKey={keys.rejoin} busy={s.busy === "rejoin"} onClick={() => void flow.rejoin()} data-fortress="rejoin" />
          {/if}
        {:else if onStepOut}
          <ConfirmButton
            label={text.leave}
            labelKey={keys.leave}
            question={text.stepOutAsk}
            busy={s.busy === "stepOut"}
            onConfirm={() => void flow.stepOut()}
            data-fortress="stepOut"
          />
        {/if}
      </FieldRow>
      {#if !s.window && s.error}
        <p class="glim-fortress-error" role="alert">{s.error}</p>
      {/if}
    </div>
  {:else}
    <FieldRow label={text.leaveRow} hint={fill(text.leaveAbout, { app: app.name })}>
      <Button label={text.leaveConfirm} labelKey={keys.leave} onClick={flow.openLeave} data-fortress="open-leave" />
    </FieldRow>
  {/if}
  {@render after?.()}
  {#if s.window}
    <FortressWindow {flow} flowState={s} {text} {lang} {app} {pairedWith} {leaveNote} {phraseQr} {keys} />
  {/if}
</Card>
