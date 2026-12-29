<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { EncryptionCardLabelKeys, EncryptionCardText, EncryptionCodesAnswer, EncryptionKey, ToastSeverity } from "@glimstone/core";

  export type { EncryptionCardLabelKeys, EncryptionCardText, EncryptionCodesAnswer, EncryptionKey } from "@glimstone/core";

  export interface EncryptionCardProps {
    /** How the app's key is kept, as the app read it. */
    encryption: EncryptionKey;
    /** Whether a password is set, which tells one nobody has signed in with yet from none at all. */
    passwordSet?: boolean;
    /** Nobody is signed in, since the sign-in is turned off, so the card asks for the current password before new codes. */
    signedOff?: boolean;
    /**
     * Makes new recovery codes and hands them over, or null when nothing was made and the app has said why.
     * While the sign-in is off it gets the password and may answer "wrongPassword" or "throttled". A rejection's message goes to `notify`.
     */
    onNewCodes: (password?: string) => Promise<EncryptionCodesAnswer>;
    /** Saves the codes as a file in place of the browser's download, for a desktop window that asks where. */
    onDownload?: (name: string, content: string) => void;
    /** Puts what was copied, or why no codes were made, into the app's toasts. */
    notify?: (message: string, severity: ToastSeverity) => void;
    /** The card's words, `componentText(lang).encryptionCard` or the app's own. */
    text: EncryptionCardText;
    /** The app's name, for the sentences that say it and the file of codes. */
    app: string;
    /** A code also stands in for the password or the phone at sign-in, so the row and the window say so. `SignInTile` takes the same option. */
    oneSetOfCodes?: boolean;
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
  import { createEncryptionCardFlow, encryptionBand, encryptionCodesLeft, encryptionCodesWords, encryptionPasswordError, ENCRYPTION_CARD_KEYS, showTileRefusal, watchButtonRowFit, withApp } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import ConfirmButton from "./ConfirmButton.svelte";
  import FieldRow from "./FieldRow.svelte";
  import FieldRowGroup from "./FieldRowGroup.svelte";
  import GuardLock from "./GuardLock.svelte";
  import PasswordField from "./PasswordField.svelte";
  import Pill from "./Pill.svelte";
  import { IconCancel } from "./glyphs.js";
  import Window from "./Window.svelte";

  // The settings card "Encryption" ("The encryption card" in the design
  // language): a band that says whether what the app keeps is encrypted, and
  // the recovery codes with the window that shows new ones once.
  let { encryption, passwordSet = false, signedOff = false, oneSetOfCodes = false, onNewCodes, onDownload, notify, text, app, hueIndex, labelKeys, picture, children }: EncryptionCardProps = $props();

  const flow = createEncryptionCardFlow(() => ({ text, app, signedOff, onNewCodes, onDownload, notify }));
  let s = $state.raw(flow.state());
  onDestroy(flow.subscribe(() => (s = flow.state())));
  const refusals = $derived(s.refusal?.count);
  $effect(() => {
    void refusals;
    return untrack(() => showTileRefusal(s.refusal));
  });
  const keys = $derived<EncryptionCardLabelKeys>({ ...ENCRYPTION_CARD_KEYS, ...labelKeys });
  const codes = $derived(encryptionCodesWords(text, oneSetOfCodes));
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
          <FieldRow label={text.codes} hint={codes.hint}>
            <Pill class="glim-num">{encryptionCodesLeft(encryption.codes, text)}</Pill>
            {#if !s.asking && encryption.codes > 0}
              <ConfirmButton
                label={text.codesAgain}
                labelKey={keys.again}
                verb="overwrite"
                text={text.confirmButton}
                busy={s.busy}
                data-signin-tile="encryption-codes"
                onConfirm={() => void flow.make()}
              />
            {:else if !s.asking}
              <Button label={text.codesNew} labelKey={keys.create} busy={s.busy} data-signin-tile="encryption-codes" onClick={() => void flow.make()} />
            {/if}
          </FieldRow>
        {/if}
        {#if s.asking}
          <FieldRow label={text.current}>
            <PasswordField
              autocomplete="current-password"
              value={s.password}
              text={text.passwordField}
              error={encryptionPasswordError(s, text)}
              oninput={(e) => flow.setPassword(e.currentTarget.value)}
              onkeydown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                void flow.make();
              }}
            />
          </FieldRow>
          <div {@attach watchButtonRowFit} class="glim-signin-tile-foot">
            <Button label={text.cancel} labelKey="common.cancel" glyph={IconCancel} onClick={flow.cancel} />
            <Button
              label={text.codesNew}
              labelKey={keys.create}
              tone="accent"
              busy={s.busy}
              disabled={s.password === "" && !s.busy}
              data-signin-tile="encryption-codes"
              onClick={() => void flow.make()}
            />
          </div>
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
        <p class="glim-signin-tile-text">{codes.text}</p>
        <ul class="glim-signin-tile-codes glim-signin-tile-codes--long">
          {#each s.codes as code (code)}<li>{code}</li>{/each}
        </ul>
      </div>
    </Window>
  {/if}
</Card>
