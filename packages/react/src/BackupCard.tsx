import { useRef, useState, type ReactNode } from "react";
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
  children?: ReactNode;
}

type Asked = { file: BackupFile; locked: boolean; wrong: boolean };

export function BackupCard({ text, app, onExport, onImport, locked, fileName, accept = ".json,application/json", hueIndex, labelKeys, children }: BackupCardProps) {
  const keys: BackupCardLabelKeys = { ...BACKUP_CARD_KEYS, ...labelKeys };
  const input = useRef<HTMLInputElement>(null);
  const [exporting, setExporting] = useState(false);
  const [asked, setAsked] = useState<Asked | null>(null);
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState<"export" | "import" | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  // Keys the message, so each failure remounts it and shakes again.
  const [failures, setFailures] = useState(0);

  function fail(e: unknown) {
    setFailed(e instanceof Error ? e.message : String(e));
    setFailures((n) => n + 1);
  }

  function ask(next: Asked | null) {
    setPassword("");
    setAsked(next);
  }

  function runExport(key: string) {
    setBusy("export");
    setFailed(null);
    onExport(key)
      .then((data) => {
        if (data) saveBackupFile(fileName ?? backupFileName(app), data);
      }, fail)
      .finally(() => setBusy(null));
  }

  function runImport(file: BackupFile, key: string) {
    setBusy("import");
    setFailed(null);
    onImport(file, key)
      .then(undefined, (e: unknown) => {
        // Nothing was replaced, so the window comes back for the password.
        if (isBackupPasswordError(e)) ask({ file, locked: true, wrong: key !== "" });
        else fail(e);
      })
      .finally(() => setBusy(null));
  }

  return (
    <Card data-glim="BackupCard" title={text.title} hint={withApp(text.hint, app)} hueIndex={hueIndex}>
      {/* Neutral: the one filled accent on a page belongs to its main action. */}
      <div className="glim-backup-actions">
        <Button
          label={text.export}
          labelKey={keys.export}
          busy={busy === "export"}
          disabled={busy !== null}
          onClick={() => {
            setPassword("");
            setConfirmed(false);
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
              if (file) ask({ file, locked: locked?.(file) ?? false, wrong: false });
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
              disabled: !backupExportReady(password, confirmed),
              onClick: () => runExport(password),
            },
          ]}
        >
          <p className="glim-modal-question">{text.exportAsk}</p>
          <p className="glim-modal-text">{text.exportHint}</p>
          <FieldRow label={text.password}>
            <PasswordField
              value={password}
              autoComplete="new-password"
              text={text.passwordField}
              confirm
              onConfirmedChange={setConfirmed}
              onChange={(e) => setPassword(e.currentTarget.value)}
            />
          </FieldRow>
        </Window>
      )}

      {asked && (
        <Window
          title={text.import}
          size="small"
          closeOnBackdrop={!asked.locked}
          text={{ cancel: text.cancel, close: text.cancel }}
          onClose={() => ask(null)}
          actions={[
            {
              label: text.import,
              labelKey: keys.import,
              primary: true,
              disabled: asked.locked && password === "",
              onClick: () => runImport(asked.file, password),
            },
          ]}
        >
          <p className="glim-modal-question">{fill(text.importAsk, { file: asked.file.name })}</p>
          {asked.locked && (
            <FieldRow label={text.password}>
              <PasswordField
                value={password}
                autoComplete="current-password"
                text={text.passwordField}
                note={text.locked}
                error={asked.wrong ? text.wrongPassword : undefined}
                onChange={(e) => {
                  setPassword(e.currentTarget.value);
                  if (asked.wrong) setAsked({ ...asked, wrong: false });
                }}
              />
            </FieldRow>
          )}
        </Window>
      )}
    </Card>
  );
}
