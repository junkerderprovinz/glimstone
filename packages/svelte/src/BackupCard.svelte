<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { BackupCardLabelKeys, BackupCardText, BackupExportOptions, BackupFile, BackupLock } from "@glimstone/core";

  export type { BackupCardLabelKeys, BackupCardText, BackupExportOptions, BackupFile, BackupLock, BackupSecretText } from "@glimstone/core";

  export interface BackupCardProps {
    /** The card's words, `componentText(lang).backupCard` or the app's own. */
    text: BackupCardText;
    /** The app's name, for the hint and the saved file's name. */
    app: string;
    /** Builds the file, locked with the password unless it is empty, or sealed with the app's key. A string or a Blob is saved as a download, and nothing back means the app saved it itself. A rejection's message stands under the buttons. */
    onExport: (password: string, options: BackupExportOptions) => Promise<string | Blob | void>;
    /** Puts the picked file in place of the settings. A BackupPasswordError asks for the password again, and any other rejection's message stands under the buttons. */
    onImport: (file: BackupFile, password: string) => Promise<unknown>;
    /** Whether a picked file is locked, so the import window asks at once: true for a password, or the words of the secret it asks for instead, such as another instance's key. */
    locked?: (file: BackupFile) => BackupLock;
    /** Reads the picked file with the secret typed and answers what it holds, a line each. The window shows the lines and imports only on a confirmation. A BackupPasswordError asks for the secret again. */
    check?: (file: BackupFile, password: string) => Promise<readonly string[]>;
    /** Offers to seal the export with the app's key in place of a password. */
    sealable?: boolean;
    /** The saved file's name, the app's name and the day where left out. */
    fileName?: string;
    /** The kinds of file Import offers, as on an <input type="file">, such as ".json,.zip,.sealed". */
    accept?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<BackupCardLabelKeys>;
    /** Rows of the app's own under the buttons. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import {
  backupExtension,
  backupFileName,
  backupImportQuestion,
  backupSecret,
  isBackupPasswordError,
  readBackupFile,
  saveBackupFile,
  withApp,
  BACKUP_CARD_KEYS,
  watchButtonRowFit,
  type BackupAsked,
  type BackupSecretText,
} from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import FieldRow from "./FieldRow.svelte";
  import PasswordField from "./PasswordField.svelte";
  import Toggle from "./Toggle.svelte";
  import Window from "./Window.svelte";

  // The settings card "Settings backup" ("The settings backup card" in the
  // design language): Export writes every setting to one file, with a password
  // if one is typed or sealed with the app's key, and Import puts such a file
  // back after a question. The app builds, reads and checks the file, so the
  // card names no route.
  let {
    text,
    app,
    onExport,
    onImport,
    locked,
    check,
    sealable = false,
    fileName,
    accept = ".json,application/json",
    hueIndex,
    labelKeys,
    children,
  }: BackupCardProps = $props();

  const keys = $derived<BackupCardLabelKeys>({ ...BACKUP_CARD_KEYS, ...labelKeys });
  let input = $state<HTMLInputElement | null>(null);
  let exporting = $state(false);
  let asked = $state<BackupAsked | null>(null);
  let password = $state("");
  let confirmed = $state(false);
  let sealed = $state(false);
  let busy = $state<"export" | "import" | null>(null);
  let failed = $state<string | null>(null);
  // Keys the message, so each failure remounts it and shakes again.
  let failures = $state(0);

  function fail(e: unknown) {
    failed = e instanceof Error ? e.message : String(e);
    failures++;
  }

  function ask(next: BackupAsked | null) {
    password = "";
    asked = next;
  }

  function openExport() {
    password = "";
    confirmed = false;
    sealed = false;
    exporting = true;
  }

  function runExport(key: string, seal: boolean) {
    busy = "export";
    failed = null;
    onExport(key, { sealed: seal })
      .then((data) => {
        if (data) saveBackupFile(fileName ?? backupFileName(app, undefined, backupExtension(data, seal)), data);
      }, fail)
      .finally(() => (busy = null));
  }

  // Nothing was replaced on a refusal, so the window comes back for the secret.
  function refused(e: unknown, file: BackupFile, secret: BackupSecretText | null, key: string) {
    if (isBackupPasswordError(e)) ask({ file, secret: secret ?? backupSecret(true, text), wrong: key !== "", key: "" });
    else fail(e);
  }

  function run(file: BackupFile, secret: BackupSecretText | null, key: string, report: readonly string[] | undefined) {
    busy = "import";
    failed = null;
    const step = check && !report ? check(file, key).then((lines) => ask({ file, secret, wrong: false, report: lines, key })) : onImport(file, key);
    step.then(undefined, (e: unknown) => refused(e, file, secret, key)).finally(() => (busy = null));
  }

  function picked(e: Event & { currentTarget: HTMLInputElement }) {
    void readBackupFile(e.currentTarget).then((file) => {
      if (!file) return;
      const secret = backupSecret(locked?.(file), text);
      if (check && !secret) run(file, null, "", undefined);
      else ask({ file, secret, wrong: false, key: "" });
    });
  }
</script>

<Card data-glim="BackupCard" title={text.title} hint={withApp(text.hint, app)} {hueIndex}>
  <!-- Neutral: the one filled accent on a page belongs to its main action. -->
  <div {@attach watchButtonRowFit} class="glim-backup-actions">
    <Button label={text.export} labelKey={keys.export} busy={busy === "export"} disabled={busy !== null} onClick={openExport} />
    <Button label={text.import} labelKey={keys.import} busy={busy === "import"} disabled={busy !== null} onClick={() => input?.click()} />
    <input bind:this={input} type="file" {accept} hidden onchange={picked} />
  </div>
  {#if failed}
    {#key failures}
      <p class="glim-backup-said glim-shake" role="alert">{failed}</p>
    {/key}
  {/if}
  {@render children?.()}

  {#if exporting}
    <Window
      title={text.export}
      size="small"
      closeOnBackdrop={false}
      text={{ cancel: text.cancel, close: text.cancel }}
      onClose={() => (exporting = false)}
      actions={[
        {
          label: text.export,
          labelKey: keys.export,
          primary: true,
          disabled: !sealed && !confirmed,
          onClick: () => runExport(sealed ? "" : password, sealed),
        },
      ]}
    >
      <p class="glim-modal-question">{text.exportAsk}</p>
      {#if sealable}
        <FieldRow label={withApp(text.seal, app)} hint={withApp(text.sealHint, app)}>
          <Toggle bind:checked={sealed} label={withApp(text.seal, app)} hideLabel />
        </FieldRow>
      {/if}
      {#if !sealed}
        <p class="glim-modal-text">{text.exportHint}</p>
        <form
          onsubmit={(e) => {
            e.preventDefault();
            runExport(password, false);
            exporting = false;
          }}
        >
          <!-- svelte-ignore a11y_consider_explicit_label -->
          <button type="submit" hidden disabled={!confirmed}></button>
          <FieldRow label={text.password}>
            <PasswordField bind:value={password} autocomplete="new-password" text={text.passwordField} confirm optional onConfirmedChange={(c) => (confirmed = c)} />
          </FieldRow>
        </form>
      {/if}
    </Window>
  {/if}

  {#if asked}
    {@const now = asked}
    {@const question = backupImportQuestion(now, text, check !== undefined)}
    <Window
      title={text.import}
      size="small"
      closeOnBackdrop={!now.secret}
      text={{ cancel: text.cancel, close: text.cancel }}
      onClose={() => ask(null)}
      actions={[
        {
          label: text.import,
          labelKey: keys.import,
          primary: true,
          disabled: !now.report && now.secret !== null && password === "",
          onClick: () => run(now.file, now.secret, now.report ? now.key : password, now.report),
        },
      ]}
    >
      {#if question}
        <p class="glim-modal-question">{question}</p>
      {/if}
      {#if now.report}
        <ul class="glim-backup-report">
          {#each now.report as line, i (i)}
            <li>{line}</li>
          {/each}
        </ul>
      {:else if now.secret}
        <form
          onsubmit={(e) => {
            e.preventDefault();
            run(now.file, now.secret, password, undefined);
            ask(null);
          }}
        >
          <!-- svelte-ignore a11y_consider_explicit_label -->
          <button type="submit" hidden disabled={password === ""}></button>
          <FieldRow label={now.secret.label}>
            <PasswordField
              bind:value={password}
              autocomplete="current-password"
              text={text.passwordField}
              note={now.secret.note}
              error={now.wrong ? now.secret.wrong : undefined}
              oninput={() => {
                if (now.wrong) asked = { ...now, wrong: false };
              }}
            />
          </FieldRow>
        </form>
      {/if}
    </Window>
  {/if}
</Card>
