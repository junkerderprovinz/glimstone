import { createSignal, For, mergeProps, onCleanup, onMount, Show, type JSX } from "solid-js";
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
  type BackupCardLabelKeys,
  type BackupCardText,
  type BackupExportOptions,
  type BackupFile,
  type BackupLock,
  type BackupSecretText,
} from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { PasswordField } from "./PasswordField.tsx";
import { Toggle } from "./Toggle.tsx";
import { Window } from "./Window.tsx";

export type { BackupCardLabelKeys, BackupCardText, BackupExportOptions, BackupFile, BackupLock, BackupSecretText } from "@glimstone/core";

// The settings card "Settings backup" ("The settings backup card" in the
// design language): Export writes every setting to one file, with a password
// if one is typed or sealed with the app's key, and Import puts such a file
// back after a question. The app builds, reads and checks the file, so the
// card names no route.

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
  children?: JSX.Element;
}

export function BackupCard(props: BackupCardProps) {
  const merged = mergeProps({ accept: ".json,application/json" }, props);
  const keys = (): BackupCardLabelKeys => ({ ...BACKUP_CARD_KEYS, ...merged.labelKeys });
  let input: HTMLInputElement | undefined;
  const [exporting, setExporting] = createSignal(false);
  const [asked, setAsked] = createSignal<BackupAsked | null>(null);
  const [password, setPassword] = createSignal("");
  const [confirmed, setConfirmed] = createSignal(false);
  const [sealed, setSealed] = createSignal(false);
  const [busy, setBusy] = createSignal<"export" | "import" | null>(null);
  // A new object for each failure, so the message remounts and shakes again.
  const [failed, setFailed] = createSignal<{ message: string } | null>(null);

  function fail(e: unknown) {
    setFailed({ message: e instanceof Error ? e.message : String(e) });
  }

  function ask(next: BackupAsked | null) {
    setPassword("");
    setAsked(next);
  }

  function runExport(key: string, seal: boolean) {
    setBusy("export");
    setFailed(null);
    merged
      .onExport(key, { sealed: seal })
      .then((data) => {
        if (data) saveBackupFile(merged.fileName ?? backupFileName(merged.app, undefined, backupExtension(data, seal)), data);
      }, fail)
      .finally(() => setBusy(null));
  }

  // Nothing was replaced on a refusal, so the window comes back for the secret.
  function refused(e: unknown, file: BackupFile, secret: BackupSecretText | null, key: string) {
    if (isBackupPasswordError(e)) ask({ file, secret: secret ?? backupSecret(true, merged.text), wrong: key !== "", key: "" });
    else fail(e);
  }

  function run(file: BackupFile, secret: BackupSecretText | null, key: string, report: readonly string[] | undefined) {
    setBusy("import");
    setFailed(null);
    const check = merged.check;
    const step = check && !report ? check(file, key).then((lines) => ask({ file, secret, wrong: false, report: lines, key })) : merged.onImport(file, key);
    step.then(undefined, (e: unknown) => refused(e, file, secret, key)).finally(() => setBusy(null));
  }

  function picked(file: BackupFile) {
    const secret = backupSecret(merged.locked?.(file), merged.text);
    if (merged.check && !secret) run(file, null, "", undefined);
    else ask({ file, secret, wrong: false, key: "" });
  }

  return (
    <Card data-glim="BackupCard" title={merged.text.title} hint={withApp(merged.text.hint, merged.app)} hueIndex={merged.hueIndex}>
      {/* Neutral: the one filled accent on a page belongs to its main action. */}
      <div ref={(el) => onMount(() => onCleanup(watchButtonRowFit(el)))} class="glim-backup-actions">
        <Button
          label={merged.text.export}
          labelKey={keys().export}
          busy={busy() === "export"}
          disabled={busy() !== null}
          onClick={() => {
            setPassword("");
            setConfirmed(false);
            setSealed(false);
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
              if (file) picked(file);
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
              disabled: !sealed() && !confirmed(),
              onClick: () => runExport(sealed() ? "" : password(), sealed()),
            },
          ]}
        >
          <p class="glim-modal-question">{merged.text.exportAsk}</p>
          <Show when={merged.sealable}>
            <FieldRow label={withApp(merged.text.seal, merged.app)} hint={withApp(merged.text.sealHint, merged.app)}>
              <Toggle checked={sealed()} onChange={setSealed} label={withApp(merged.text.seal, merged.app)} hideLabel />
            </FieldRow>
          </Show>
          <Show when={!sealed()}>
            <p class="glim-modal-text">{merged.text.exportHint}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runExport(password(), false);
                setExporting(false);
              }}
            >
              <button type="submit" hidden disabled={!confirmed()} />
              <FieldRow label={merged.text.password}>
                <PasswordField
                  value={password()}
                  autocomplete="new-password"
                  text={merged.text.passwordField}
                  confirm
                  optional
                  onConfirmedChange={setConfirmed}
                  onInput={(e) => setPassword(e.currentTarget.value)}
                />
              </FieldRow>
            </form>
          </Show>
        </Window>
      </Show>

      <Show when={asked()}>
        {(now) => (
          <Window
            title={merged.text.import}
            size="small"
            closeOnBackdrop={!now().secret}
            text={{ cancel: merged.text.cancel, close: merged.text.cancel }}
            onClose={() => ask(null)}
            actions={[
              {
                label: merged.text.import,
                labelKey: keys().import,
                primary: true,
                disabled: !now().report && now().secret !== null && password() === "",
                onClick: () => run(now().file, now().secret, now().report ? now().key : password(), now().report),
              },
            ]}
          >
            <Show when={backupImportQuestion(now(), merged.text, merged.check !== undefined)}>
              {(question) => <p class="glim-modal-question">{question()}</p>}
            </Show>
            <Show
              when={now().report}
              fallback={
                <Show when={now().secret}>
                  {(secret) => (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        run(now().file, secret(), password(), undefined);
                        ask(null);
                      }}
                    >
                      <button type="submit" hidden disabled={password() === ""} />
                      <FieldRow label={secret().label}>
                        <PasswordField
                          value={password()}
                          autocomplete="current-password"
                          text={merged.text.passwordField}
                          note={secret().note}
                          error={now().wrong ? secret().wrong : undefined}
                          onInput={(e) => {
                            setPassword(e.currentTarget.value);
                            if (now().wrong) setAsked({ ...now(), wrong: false });
                          }}
                        />
                      </FieldRow>
                    </form>
                  )}
                </Show>
              }
            >
              {(report) => (
                <ul class="glim-backup-report">
                  <For each={report()}>{(line) => <li>{line}</li>}</For>
                </ul>
              )}
            </Show>
          </Window>
        )}
      </Show>
    </Card>
  );
}
