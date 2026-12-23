<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { EncryptionCardLabelKeys, EncryptionCardText, EncryptionKey, ToastSeverity } from "@glimstone/core";

  export type { EncryptionCardLabelKeys, EncryptionCardText, EncryptionKey } from "@glimstone/core";

  export interface EncryptionCardProps {
    /** How the app's key is kept, as the app read it. */
    encryption: EncryptionKey;
    /** Whether a password is set, which tells one nobody has signed in with yet from none at all. */
    passwordSet?: boolean;
    /** Nobody is signed in, since the sign-in is turned off, so new codes wait for it. */
    signedOff?: boolean;
    /** Makes new recovery codes and hands them over, or null when nothing was made and the app has said why. A rejection's message goes to `notify`. */
    onNewCodes: () => Promise<readonly string[] | null>;
    /** Saves the codes as a file in place of the browser's download, for a desktop window that asks where. */
    onDownload?: (name: string, content: string) => void;
    /** Puts what was copied, or why no codes were made, into the app's toasts. */
    notify?: (message: string, severity: ToastSeverity) => void;
    /** The card's words, `componentText(lang).encryptionCard` or the app's own. */
    text: EncryptionCardText;
    /** The app's name, for the sentences that say it and the file of codes. */
    app: string;
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<EncryptionCardLabelKeys>;
    /** A picture of the app's own that explains the card, above everything else. */
    picture?: Snippet;
    /** Rows of the app's own on the same subject, such as the encryption of its backups. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { onDestroy, untrack } from "svelte";
  import { createEncryptionCardFlow, encryptionBand, encryptionCodesLeft, ENCRYPTION_CARD_KEYS, showTileRefusal, withApp } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import ConfirmButton from "./ConfirmButton.svelte";
  import FieldRow from "./FieldRow.svelte";
  import FieldRowGroup from "./FieldRowGroup.svelte";
  import GuardLock from "./GuardLock.svelte";
  import Pill from "./Pill.svelte";
  import Window from "./Window.svelte";

  // The settings card "Encryption" ("The encryption card" in the design
  // language): a band that says whether what the app keeps is encrypted, and
  // the recovery codes with the window that shows new ones once.
  let { encryption, passwordSet = false, signedOff = false, onNewCodes, onDownload, notify, text, app, hueIndex, labelKeys, picture, children }: EncryptionCardProps = $props();

  const flow = createEncryptionCardFlow(() => ({ text, app, onNewCodes, onDownload, notify }));
  let s = $state.raw(flow.state());
  onDestroy(flow.subscribe(() => (s = flow.state())));
  const refusals = $derived(s.refusal?.count);
  $effect(() => {
    void refusals;
    return untrack(() => showTileRefusal(s.refusal));
  });
  const keys = $derived<EncryptionCardLabelKeys>({ ...ENCRYPTION_CARD_KEYS, ...labelKeys });
  const band = $derived(encryptionBand(encryption, passwordSet, text, app));
</script>

<Card data-glim="EncryptionCard" title={text.title} hint={withApp(text.hint, app)} {hueIndex} data-signin-card="encryption">
  <div class="glim-signin-tile-body">
    {@render picture?.()}
    <div class={band.tone === "warn" ? "glim-backup-guard glim-backup-guard--warn" : "glim-backup-guard"}>
      <GuardLock shackle={band.shackle} />
      <div class="glim-backup-guard-text">
        <p class="glim-backup-guard-title">{band.title}</p>
        <p class="glim-backup-guard-line">{band.line}</p>
      </div>
    </div>
    {#if encryption.sealed || children}
      <FieldRowGroup>
        {#if encryption.sealed}
          <FieldRow label={text.codes} hint={text.codesHint}>
            <Pill class="glim-num">{encryptionCodesLeft(encryption.codes, text)}</Pill>
            {#if encryption.codes > 0}
              <ConfirmButton
                label={text.codesAgain}
                labelKey={keys.again}
                verb="overwrite"
                text={text.confirmButton}
                busy={s.busy}
                disabled={signedOff}
                title={signedOff ? text.codesSignIn : undefined}
                data-signin-tile="encryption-codes"
                onConfirm={() => void flow.make()}
              />
            {:else}
              <Button
                label={text.codesNew}
                labelKey={keys.create}
                busy={s.busy}
                disabled={signedOff}
                title={signedOff ? text.codesSignIn : undefined}
                data-signin-tile="encryption-codes"
                onClick={() => void flow.make()}
              />
            {/if}
          </FieldRow>
        {/if}
        {@render children?.()}
      </FieldRowGroup>
    {/if}
  </div>
  {#if s.codes}
    <Window
      title={text.codes}
      text={{ cancel: text.saved, close: text.saved }}
      closeOnBackdrop={false}
      onClose={flow.close}
      actions={[
        { label: text.copy, labelKey: keys.copy, onClick: () => (void flow.copy(), false) },
        { label: text.download, labelKey: keys.download, onClick: () => (flow.download(), false) },
        { label: text.saved, labelKey: keys.saved, primary: true, wayOut: true },
      ]}
    >
      <div class="glim-signin-tile-body">
        <p class="glim-signin-tile-text">{text.codesText}</p>
        <ul class="glim-signin-tile-codes glim-signin-tile-codes--long">
          {#each s.codes as code (code)}<li>{code}</li>{/each}
        </ul>
      </div>
    </Window>
  {/if}
</Card>
