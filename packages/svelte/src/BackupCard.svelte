<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { BackupCardLabelKeys, BackupCardText, BackupFile } from "@glimstone/core";

  export type { BackupCardLabelKeys, BackupCardText, BackupFile } from "@glimstone/core";

  export interface BackupCardProps {
    /** The card's words, `componentText(lang).backupCard` or the app's own. */
    text: BackupCardText;
    /** The app's name, for the hint and the saved file's name. */
    app: string;
    /** Builds the file, locked with the password unless it is empty. A string or a Blob is saved as a download, and nothing back means the app saved it itself. A rejection's message stands under the buttons. */
    onExport: (password: string) => Promise<string | Blob | void>;
    /** Puts the picked file in place of the settings. A BackupPasswordError asks for the password again, and any other rejection's message stands under the buttons. */
    onImport: (file: BackupFile, password: string) => Promise<unknown>;
    /** Whether a picked file is locked with a password, so the import window asks for it at once. */
    locked?: (file: BackupFile) => boolean;
    /** The saved file's name, the app's name and the day where left out. */
    fileName?: string;
    /** The kinds of file Import offers, as on an <input type="file">. */
    accept?: string;
    /** The card's rainbow position. */
    hueIndex?: number;
    labelKeys?: Partial<BackupCardLabelKeys>;
    /** Rows of the app's own under the buttons. */
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { backupExportReady, backupFileName, fill, isBackupPasswordError, readBackupFile, saveBackupFile, withApp, BACKUP_CARD_KEYS } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import FieldRow from "./FieldRow.svelte";
  import PasswordField from "./PasswordField.svelte";
  import Window from "./Window.svelte";

  // The settings card "Settings backup" ("The settings backup card" in the
  // design language): Export writes every setting to one file, with a password
  // if one is typed, and Import puts such a file back after a question. The app
  // builds and reads the file, so the card names no route.
  let { text, app, onExport, onImport, locked, fileName, accept = ".json,application/json", hueIndex, labelKeys, children }: BackupCardProps = $props();

  type Asked = { file: BackupFile; locked: boolean; wrong: boolean };

  const keys = $derived<BackupCardLabelKeys>({ ...BACKUP_CARD_KEYS, ...labelKeys });
  let input = $state<HTMLInputElement | null>(null);
  let exporting = $state(false);
  let asked = $state<Asked | null>(null);
  let password = $state("");
  let confirmed = $state(false);
  let busy = $state<"export" | "import" | null>(null);
  let failed = $state<string | null>(null);
  // Keys the message, so each failure remounts it and shakes again.
  let failures = $state(0);

  function fail(e: unknown) {
    failed = e instanceof Error ? e.message : String(e);
    failures++;
  }

  function ask(next: Asked | null) {
    password = "";
    asked = next;
  }

  function openExport() {
    password = "";
    confirmed = false;
    exporting = true;
  }

  function runExport(key: string) {
    busy = "export";
    failed = null;
    onExport(key)
      .then((data) => {
        if (data) saveBackupFile(fileName ?? backupFileName(app), data);
      }, fail)
      .finally(() => (busy = null));
  }

  function runImport(file: BackupFile, key: string) {
    busy = "import";
    failed = null;
    onImport(file, key)
      .then(undefined, (e: unknown) => {
        // Nothing was replaced, so the window comes back for the password.
        if (isBackupPasswordError(e)) ask({ file, locked: true, wrong: key !== "" });
        else fail(e);
      })
      .finally(() => (busy = null));
  }

  function picked(e: Event & { currentTarget: HTMLInputElement }) {
    void readBackupFile(e.currentTarget).then((file) => {
      if (file) ask({ file, locked: locked?.(file) ?? false, wrong: false });
    });
  }
</script>

<Card data-glim="BackupCard" title={text.title} hint={withApp(text.hint, app)} {hueIndex}>
  <!-- Neutral: the one filled accent on a page belongs to its main action. -->
  <div class="glim-backup-actions">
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
          disabled: !backupExportReady(password, confirmed),
          onClick: () => runExport(password),
        },
      ]}
    >
      <p class="glim-modal-question">{text.exportAsk}</p>
      <p class="glim-modal-text">{text.exportHint}</p>
      <FieldRow label={text.password}>
        <PasswordField bind:value={password} autocomplete="new-password" text={text.passwordField} confirm onConfirmedChange={(c) => (confirmed = c)} />
      </FieldRow>
    </Window>
  {/if}

  {#if asked}
    {@const now = asked}
    <Window
      title={text.import}
      size="small"
      closeOnBackdrop={!now.locked}
      text={{ cancel: text.cancel, close: text.cancel }}
      onClose={() => ask(null)}
      actions={[
        {
          label: text.import,
          labelKey: keys.import,
          primary: true,
          disabled: now.locked && password === "",
          onClick: () => runImport(now.file, password),
        },
      ]}
    >
      <p class="glim-modal-question">{fill(text.importAsk, { file: now.file.name })}</p>
      {#if now.locked}
        <FieldRow label={text.password}>
          <PasswordField
            bind:value={password}
            autocomplete="current-password"
            text={text.passwordField}
            note={text.locked}
            error={now.wrong ? text.wrongPassword : undefined}
            oninput={() => {
              if (now.wrong) asked = { ...now, wrong: false };
            }}
          />
        </FieldRow>
      {/if}
    </Window>
  {/if}
</Card>
