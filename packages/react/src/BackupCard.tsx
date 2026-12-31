import { useRef, useState, type ReactNode } from "react";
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
  children?: ReactNode;
}

export function BackupCard({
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
}: BackupCardProps) {
  const keys: BackupCardLabelKeys = { ...BACKUP_CARD_KEYS, ...labelKeys };
  const input = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);
  const [asked, setAsked] = useState<BackupAsked | null>(null);
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [busy, setBusy] = useState<"export" | "import" | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  // Keys the message, so each failure remounts it and shakes again.
  const [failures, setFailures] = useState(0);
  const question = asked && backupImportQuestion(asked, text, check !== undefined);

  function fail(e: unknown) {
    setFailed(e instanceof Error ? e.message : String(e));
    setFailures((n) => n + 1);
  }

  function ask(next: BackupAsked | null) {
    setPassword("");
    setAsked(next);
  }

  function runExport(key: string, seal: boolean) {
    setBusy("export");
    setFailed(null);
    onExport(key, { sealed: seal })
      .then((data) => {
        if (data) saveBackupFile(fileName ?? backupFileName(app, undefined, backupExtension(data, seal)), data);
      }, fail)
      .finally(() => setBusy(null));
  }

  // Nothing was replaced on a refusal, so the window comes back for the secret.
  function refused(e: unknown, file: BackupFile, secret: BackupSecretText | null, key: string) {
    if (isBackupPasswordError(e)) ask({ file, secret: secret ?? backupSecret(true, text), wrong: key !== "", key: "" });
    else fail(e);
  }

  function run(file: BackupFile, secret: BackupSecretText | null, key: string, report: readonly string[] | undefined) {
    setBusy("import");
    setFailed(null);
    const step = check && !report ? check(file, key).then((lines) => ask({ file, secret, wrong: false, report: lines, key })) : onImport(file, key);
    step.then(undefined, (e: unknown) => refused(e, file, secret, key)).finally(() => setBusy(null));
  }

  function picked(file: BackupFile) {
    const secret = backupSecret(locked?.(file), text);
    if (check && !secret) run(file, null, "", undefined);
    else ask({ file, secret, wrong: false, key: "" });
  }

  return (
    <Card data-glim="BackupCard" title={text.title} hint={withApp(text.hint, app)} hueIndex={hueIndex}>
      {/* Neutral: the one filled accent on a page belongs to its main action. */}
      <div ref={watchButtonRowFit} className="glim-backup-actions">
        <Button
          label={text.export}
          labelKey={keys.export}
          busy={busy === "export"}
          disabled={busy !== null}
          onClick={() => {
            setPassword("");
            setConfirmed(false);
            setSealed(false);
            setExporting(true);
          }}
        />
        <Button label={text.import} labelKey={keys.import} busy={busy === "import"} disabled={busy !== null} onClick={() => input.current?.click()} />
        <input
          ref={input}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => {
            void readBackupFile(e.currentTarget).then((file) => {
              if (file) picked(file);
            });
          }}
        />
      </div>
      {failed && (
        <p key={failures} className="glim-backup-said glim-shake" role="alert">
          {failed}
        </p>
      )}
      {children}

      {exporting && (
        <Window
          title={text.export}
          size="small"
          closeOnBackdrop={false}
          text={{ cancel: text.cancel, close: text.cancel }}
          onClose={() => setExporting(false)}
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
          <p className="glim-modal-question">{text.exportAsk}</p>
          {sealable && (
            <FieldRow label={withApp(text.seal, app)} hint={withApp(text.sealHint, app)}>
              <Toggle checked={sealed} onChange={setSealed} label={withApp(text.seal, app)} hideLabel />
            </FieldRow>
          )}
          {!sealed && (
            <>
              <p className="glim-modal-text">{text.exportHint}</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runExport(password, false);
                  setExporting(false);
                }}
              >
                <button type="submit" hidden disabled={!confirmed} />
                <FieldRow label={text.password}>
                  <PasswordField
                    value={password}
                    autoComplete="new-password"
                    text={text.passwordField}
                    confirm
                    optional
                    onConfirmedChange={setConfirmed}
                    onChange={(e) => setPassword(e.currentTarget.value)}
                  />
                </FieldRow>
              </form>
            </>
          )}
        </Window>
      )}

      {asked && (
        <Window
          title={text.import}
          size="small"
          closeOnBackdrop={!asked.secret}
          text={{ cancel: text.cancel, close: text.cancel }}
          onClose={() => ask(null)}
          actions={[
            {
              label: text.import,
              labelKey: keys.import,
              primary: true,
              disabled: !asked.report && asked.secret !== null && password === "",
              onClick: () => run(asked.file, asked.secret, asked.report ? asked.key : password, asked.report),
            },
          ]}
        >
          {question && <p className="glim-modal-question">{question}</p>}
          {asked.report ? (
            <ul className="glim-backup-report">
              {asked.report.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          ) : asked.secret && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(asked.file, asked.secret, password, undefined);
                ask(null);
              }}
            >
              <button type="submit" hidden disabled={password === ""} />
              <FieldRow label={asked.secret.label}>
                <PasswordField
                  value={password}
                  autoComplete="current-password"
                  text={text.passwordField}
                  note={asked.secret.note}
                  error={asked.wrong ? asked.secret.wrong : undefined}
                  onChange={(e) => {
                    setPassword(e.currentTarget.value);
                    if (asked.wrong) setAsked({ ...asked, wrong: false });
                  }}
                />
              </FieldRow>
            </form>
          )}
        </Window>
      )}
    </Card>
  );
}
