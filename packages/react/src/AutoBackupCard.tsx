import { useState, type ReactNode } from "react";
import {
  backupCount,
  backupKeyRow,
  backupPasswordRow,
  latestBackup,
  withApp,
  AUTO_BACKUP_CARD_KEYS,
  type AutoBackupCardLabelKeys,
  type AutoBackupCardText,
  type AutoBackupSettings,
} from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { NumberField } from "./NumberField.tsx";
import { PasswordField } from "./PasswordField.tsx";
import { PathField } from "./PathField.tsx";
import { Pill } from "./Pill.tsx";
import { TextField } from "./TextField.tsx";
import { TimePicker } from "./TimePicker.tsx";
import { Toggle } from "./Toggle.tsx";

export type { AutoBackupCardLabelKeys, AutoBackupCardText, AutoBackupSettings } from "@glimstone/core";

// The settings card "Automatic backups" ("The automatic backups card" in the
// design language): the switch, the schedule, the folder and the password
// that locks the copies. The app keeps all of it and hands in the calls, so
// the card names no app or route.

export interface AutoBackupCardProps {
  /** The schedule as the app stores it. */
  value: AutoBackupSettings;
  /** Called with the whole schedule after each change. */
  onChange: (next: AutoBackupSettings) => void;
  /** Whether a backup password is set. The password itself never comes back. */
  locked?: boolean;
  /** Sets the password, or removes it when handed an empty one. A rejection's message stands under the field. Left out, the row says how the app locks the copies (`sealed`). */
  onPassword?: (password: string) => Promise<unknown>;
  /** Without onPassword: whether the app locks the copies with its own key. False says they are not locked and warns about the folder. */
  sealed?: boolean;
  /** When the newest copy was made, or nothing yet. */
  latest?: Date | null;
  /** The card's words, `componentText(lang).autoBackupCard` or the app's own. */
  text: AutoBackupCardText;
  /** The app's name, for the sentences that say it. */
  app: string;
  /** The interface language, which words the time of the latest copy. */
  lang: string;
  /** Asks the app for a folder. Without it the folder is typed. */
  pickFolder?: (current: string) => string | null | undefined | Promise<string | null | undefined>;
  /** The folder the copies go to while the field is empty. */
  folderPlaceholder?: string;
  /** Why the folder cannot stand, in the app's words, as a line under the field until it is fixed. */
  folderError?: string;
  /** Why the last backups went wrong, in the app's words, each a line under the card's rows. */
  failures?: readonly string[];
  /** The card's rainbow position. */
  hueIndex?: number;
  labelKeys?: Partial<AutoBackupCardLabelKeys>;
  /** Rows of the app's own after the card's, such as a backup made by hand. */
  children?: ReactNode;
}

export function AutoBackupCard({
  value,
  onChange,
  locked = false,
  onPassword,
  sealed = true,
  latest,
  text,
  app,
  lang,
  pickFolder,
  folderPlaceholder,
  folderError,
  failures = [],
  hueIndex,
  labelKeys,
  children,
}: AutoBackupCardProps) {
  const keys: AutoBackupCardLabelKeys = { ...AUTO_BACKUP_CARD_KEYS, ...labelKeys };
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | undefined>();
  // A count stays as typed while it is no count yet, so the field can be emptied and typed again.
  const [days, setDays] = useState<string | null>(null);
  const [keep, setKeep] = useState<string | null>(null);
  const set = (part: Partial<AutoBackupSettings>) => onChange({ ...value, ...part });
  const row = backupPasswordRow(locked, typed, busy);
  const keyRow = backupKeyRow(sealed, text, app);

  function lock(password: string) {
    setBusy(true);
    setRefused(undefined);
    onPassword!(password).then(
      () => setTyped(""),
      (e: unknown) => setRefused(e instanceof Error ? e.message : String(e)),
    ).finally(() => setBusy(false));
  }

  return (
    <Card data-glim="AutoBackupCard" title={text.title} hint={withApp(text.hint, app)} hueIndex={hueIndex}>
      <FieldRow label={text.on}>
        <span className="glim-backup-latest">
          {text.latest}
          <Pill className="glim-num">{latestBackup(latest, text, lang)}</Pill>
        </span>
        <Toggle checked={value.on} onChange={(on) => set({ on })} label={text.on} hideLabel />
      </FieldRow>
      {value.on && (
        <>
          <FieldRow label={text.everyDays} hint={withApp(text.everyDaysHint, app)}>
            <NumberField
              min={1}
              max={365}
              value={days ?? String(value.everyDays)}
              onChange={(e) => {
                const n = backupCount(e.currentTarget.value, 365);
                setDays(n === null ? e.currentTarget.value : null);
                if (n !== null) set({ everyDays: n });
              }}
              onBlur={() => setDays(null)}
            />
          </FieldRow>
          {value.at !== undefined && (
            <FieldRow label={text.at} hint={withApp(text.atHint, app)}>
              <TimePicker value={value.at} onChange={(at) => at && set({ at })} text={text.timePicker} />
            </FieldRow>
          )}
          <FieldRow label={text.keep} hint={text.keepHint}>
            <NumberField
              min={1}
              max={1000}
              value={keep ?? String(value.keep)}
              onChange={(e) => {
                const n = backupCount(e.currentTarget.value, 1000);
                setKeep(n === null ? e.currentTarget.value : null);
                if (n !== null) set({ keep: n });
              }}
              onBlur={() => setKeep(null)}
            />
          </FieldRow>
          <FieldRow label={text.folder} hint={withApp(text.folderHint, app)}>
            {pickFolder ? (
              <PathField value={value.folder} onChange={(folder) => set({ folder })} pick={pickFolder} placeholder={folderPlaceholder} text={{ pick: text.pick }} error={folderError} />
            ) : (
              <TextField value={value.folder} onChange={(e) => set({ folder: e.currentTarget.value })} placeholder={folderPlaceholder} mono spellCheck={false} error={folderError} />
            )}
          </FieldRow>
          {onPassword ? (
            <FieldRow label={text.password} hint={text.passwordHint}>
              <span className="glim-backup-password">
                <PasswordField
                  value={typed}
                  onChange={(e) => setTyped(e.currentTarget.value)}
                  autoComplete="new-password"
                  placeholder={locked ? text.passwordKept : undefined}
                  text={text.passwordField}
                  error={refused}
                />
                <Button
                  label={row.action === "replace" ? text.passwordReplace : text.passwordSave}
                  labelKey={row.action === "replace" ? keys.replace : keys.save}
                  busy={busy}
                  disabled={!row.canSave}
                  onClick={() => lock(typed)}
                />
                {locked && <Button label={text.passwordRemove} labelKey={keys.remove} disabled={!row.canRemove} onClick={() => lock("")} />}
              </span>
            </FieldRow>
          ) : (
            <FieldRow label={text.password} hint={keyRow.hint} value={keyRow.value} tone={keyRow.tone} />
          )}
        </>
      )}
      {failures.map((line) => (
        <p key={line} className="glim-backup-said" role="alert">
          {line}
        </p>
      ))}
      {children}
    </Card>
  );
}
