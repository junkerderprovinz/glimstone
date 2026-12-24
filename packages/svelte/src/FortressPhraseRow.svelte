<script lang="ts" module>
  import type { ChangeAnswer, FortressLabelKeys, FortressText, PhraseAnswer } from "@glimstone/core";

  export interface FortressPhraseRowProps {
    text: FortressText;
    lang: string;
    app: { id: string; name: string };
    /** `password` is set where `phrasePassword` asks for it first. Without it there is no Show phrase. */
    onShowPhrase?: (password?: string) => Promise<PhraseAnswer>;
    /** Asks for the app's password before the phrase shows. */
    phrasePassword?: boolean;
    /** What the QR code beside the words carries, the words alone without it. */
    phraseQr?: (words: string[]) => string;
    /** Without it there is no way to change the phrase here, for an app that cannot keep a new one. */
    onChangePhrase?: () => Promise<ChangeAnswer>;
    /** The devices that move to the new phrase. */
    pairedWith?: string[];
    labelKeys?: Partial<FortressLabelKeys>;
  }
</script>

<script lang="ts">
  import { createFortressFlow, watchButtonRowFit } from "@glimstone/core";
  import Button from "./Button.svelte";
  import FieldRow from "./FieldRow.svelte";
  import FortressWindow from "./FortressWindow.svelte";
  import { LABEL_KEYS } from "./fortressParts.js";

  // The row with Show phrase and Change, each behind its window. An app puts it
  // on the card where its phrase lives, so the fortress card keeps leaving.
  let { text, lang, app, onShowPhrase, phrasePassword, phraseQr, onChangePhrase, pairedWith, labelKeys }: FortressPhraseRowProps = $props();

  const flow = createFortressFlow(() => ({ onShowPhrase, onChangePhrase, phrasePassword, failed: text.failed }));
  let s = $state.raw(flow.state());
  $effect(() => flow.subscribe(() => (s = flow.state())));
  const keys = $derived({ ...LABEL_KEYS, ...labelKeys });
</script>

{#if onShowPhrase || onChangePhrase}
  <FieldRow data-glim="FortressPhraseRow" label={text.phraseTitle} hint={onChangePhrase && text.changePhraseAbout}>
    <div {@attach watchButtonRowFit} class="glim-button-row">
      {#if onShowPhrase}
        <Button label={text.showPhrase} labelKey={keys.showPhrase} busy={s.busy === "show"} onClick={() => void flow.openPhrase()} data-fortress="show" />
      {/if}
      {#if onChangePhrase}
        <Button label={text.change} labelKey={keys.changePhrase} onClick={flow.openChange} data-fortress="open-change" />
      {/if}
    </div>
  </FieldRow>
  {#if s.window}
    <FortressWindow {flow} flowState={s} {text} {lang} {app} {pairedWith} {phraseQr} {keys} />
  {/if}
{/if}
