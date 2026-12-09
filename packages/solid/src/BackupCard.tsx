import { createSignal, mergeProps, Show, type JSX } from "solid-js";
import {
  backupExportReady,
  backupFileName,
  fill,
  isBackupPasswordError,
  readBackupFile,
  saveBackupFile,
  withApp,
  BACKUP_CARD_KEYS,
  type BackupCardLabelKeys,
  type BackupCardText,
  type BackupFile,
} from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { PasswordField } from "./PasswordField.tsx";
import { Window } from "./Window.tsx";

export type { BackupCardLabelKeys, BackupCardText, BackupFile } from "@glimstone/core";

// The settings card "Settings backup" ("The settings backup card" in the
// design language): Export writes every setting to one file, with a password
// if one is typed, and Import puts such a file back after a question. The app
// builds and reads the file, so the card names no route.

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
  children?: JSX.Element;
}

type Asked = { file: BackupFile; locked: boolean; wrong: boolean };

export function BackupCard(props: BackupCardProps) {
  const merged = mergeProps({ accept: ".json,application/json" }, props);
  const keys = (): BackupCardLabelKeys => ({ ...BACKUP_CARD_KEYS, ...merged.labelKeys });
  let input: HTMLInputElement | undefined;
  const [exporting, setExporting] = createSignal(false);
  const [asked, setAsked] = createSignal<Asked | null>(null);
  const [password, setPassword] = createSignal("");
  const [confirmed, setConfirmed] = createSignal(false);
  const [busy, setBusy] = createSignal<"export" | "import" | null>(null);
  // A new object for each failure, so the message remounts and shakes again.
  const [failed, setFailed] = createSignal<{ message: string } | null>(null);

  function fail(e: unknown) {
    setFailed({ message: e instanceof Error ? e.message : String(e) });
  }

  function ask(next: Asked | null) {
    setPassword("");
    setAsked(next);
  }

  function runExport(key: string) {
    setBusy("export");
    setFailed(null);
    merged
      .onExport(key)
      .then((data) => {
        if (data) saveBackupFile(merged.fileName ?? backupFileName(merged.app), data);
      }, fail)
      .finally(() => setBusy(null));
  }

  function runImport(file: BackupFile, key: string) {
    setBusy("import");
    setFailed(null);
    merged
      .onImport(file, key)
      .then(undefined, (e: unknown) => {
        // Nothing was replaced, so the window comes back for the password.
        if (isBackupPasswordError(e)) ask({ file, locked: true, wrong: key !== "" });
        else fail(e);
      })
      .finally(() => setBusy(null));
  }

  return (
    <Card data-glim="BackupCard" title={merged.text.title} hint={withApp(merged.text.hint, merged.app)} hueIndex={merged.hueIndex}>
      {/* Neutral: the one filled accent on a page belongs to its main action. */}
      <div class="glim-backup-actions">
        <Button
          label={merged.text.export}
          labelKey={keys().export}
          busy={busy() === "export"}
          disabled={busy() !== null}
          onClick={() => {
            setPassword("");
            setConfirmed(false);
            setExporting(true);
          }}
        />
        <Button label={merged.text.import} labelKey={keys().import} busy={busy() === "import"} disabled={busy() !== null} onClick={() => input?.click()} />
        <input
          ref={input}
          type="file"
          accept={merged.accept}
          hidden
          onChange={(e) => {
            void readBackupFile(e.currentTarget).then((file) => {
              if (file) ask({ file, locked: merged.locked?.(file) ?? false, wrong: false });
            });
          }}
        />
      </div>
      <Show when={failed()} keyed>
        {(f) => (
          <p class="glim-backup-said glim-shake" role="alert">
            {f.message}
          </p>
        )}
      </Show>
      {merged.children}

      <Show when={exporting()}>
        <Window
          title={merged.text.export}
          size="small"
          closeOnBackdrop={false}
          text={{ cancel: merged.text.cancel, close: merged.text.cancel }}
          onClose={() => setExporting(false)}
          actions={[
            {
              label: merged.text.export,
              labelKey: keys().export,
              primary: true,
              disabled: !backupExportReady(password(), confirmed()),
              onClick: () => runExport(password()),
            },
          ]}
        >
          <p class="glim-modal-question">{merged.text.exportAsk}</p>
          <p class="glim-modal-text">{merged.text.exportHint}</p>
          <FieldRow label={merged.text.password}>
            <PasswordField
              value={password()}
              autocomplete="new-password"
              text={merged.text.passwordField}
              confirm
              onConfirmedChange={setConfirmed}
              onInput={(e) => setPassword(e.currentTarget.value)}
            />
          </FieldRow>
        </Window>
      </Show>

      <Show when={asked()}>
        {(now) => (
          <Window
            title={merged.text.import}
            size="small"
            closeOnBackdrop={!now().locked}
            text={{ cancel: merged.text.cancel, close: merged.text.cancel }}
            onClose={() => ask(null)}
            actions={[
              {
                label: merged.text.import,
                labelKey: keys().import,
                primary: true,
                disabled: now().locked && password() === "",
                onClick: () => runImport(now().file, password()),
              },
            ]}
          >
            <p class="glim-modal-question">{fill(merged.text.importAsk, { file: now().file.name })}</p>
            <Show when={now().locked}>
              <FieldRow label={merged.text.password}>
                <PasswordField
                  value={password()}
                  autocomplete="current-password"
                  text={merged.text.passwordField}
                  note={merged.text.locked}
                  error={now().wrong ? merged.text.wrongPassword : undefined}
                  onInput={(e) => {
                    setPassword(e.currentTarget.value);
                    if (now().wrong) setAsked({ ...now(), wrong: false });
                  }}
                />
              </FieldRow>
            </Show>
          </Window>
        )}
      </Show>
    </Card>
  );
}
