import { useState, type ReactNode } from "react";
import {
  backupCount,
  backupCredentialsRow,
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
import { ConfirmButton } from "./ConfirmButton.tsx";
import { FieldRow } from "./FieldRow.tsx";
import { FieldRowGroup } from "./FieldRowGroup.tsx";
import { NumberField } from "./NumberField.tsx";
import { PasswordField } from "./PasswordField.tsx";
import { PathField } from "./PathField.tsx";
import { Pill } from "./Pill.tsx";
import { SubCard } from "./SubCard.tsx";
import { TextField } from "./TextField.tsx";
import { TimePicker } from "./TimePicker.tsx";
import { Toggle } from "./Toggle.tsx";

export type { AutoBackupCardLabelKeys, AutoBackupCardText, AutoBackupSettings } from "@glimstone/core";

// The settings card "Automatic backups" ("The automatic backups card" in the
// design language), in titled groups: the plan with its switch, the folder,
// and what locks the copies. Each row ends in one action at most. The app
// keeps all of it and hands in the calls, so the card names no app or route.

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
  /** Whether backups and exports carry the stored credentials. They only go in locked, so the switch waits for a backup password or the app's key. */
  credentials?: boolean;
  /** Turns the credentials on or off. Left out, the card has no such switch. */
  onCredentials?: (on: boolean) => void;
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
  /** The heading over the app's own rows, which then stand as a group of their own, such as "File" over export and import. */
  moreTitle?: string;
}

export function AutoBackupCard({
  value,
  onChange,
  locked = false,
  onPassword,
  sealed = true,
  credentials = false,
  onCredentials,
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
  moreTitle,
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
  const carry = backupCredentialsRow(credentials, { locked, passwordCall: !!onPassword, sealed }, text);

  function lock(password: string) {
    setBusy(true);
    setRefused(undefined);
    onPassword!(password).then(
      () => setTyped(""),
      (e: unknown) => setRefused(e instanceof Error ? e.message : String(e)),
    ).finally(() => setBusy(false));
  }

  const field = (
    <PasswordField
      value={typed}
      onChange={(e) => setTyped(e.currentTarget.value)}
      autoComplete="new-password"
      text={text.passwordField}
      error={refused}
    />
  );

  return (
    <Card data-glim="AutoBackupCard" title={text.title} hint={withApp(text.hint, app)} hueIndex={hueIndex}>
      <SubCard title={text.groupPlan}>
        <FieldRowGroup>
          <FieldRow label={text.on}>
            <Toggle checked={value.on} onChange={(on) => set({ on })} />
          </FieldRow>
          <FieldRow label={text.latest} value={latestBackup(latest, text, lang)} />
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
            </>
          )}
        </FieldRowGroup>
      </SubCard>
      {value.on && (
        <SubCard title={text.groupPlace}>
          <FieldRowGroup>
            <FieldRow label={text.folder} hint={withApp(text.folderHint, app)}>
              {pickFolder ? (
                <PathField value={value.folder} onChange={(folder) => set({ folder })} pick={pickFolder} placeholder={folderPlaceholder} text={{ pick: text.pick }} error={folderError} />
              ) : (
                <TextField value={value.folder} onChange={(e) => set({ folder: e.currentTarget.value })} placeholder={folderPlaceholder} mono spellCheck={false} error={folderError} />
              )}
            </FieldRow>
          </FieldRowGroup>
        </SubCard>
      )}
      <SubCard title={text.groupProtect}>
        <FieldRowGroup>
          {!onPassword ? (
            <FieldRow label={text.password} hint={keyRow.hint} value={keyRow.value} tone={keyRow.tone} />
          ) : locked ? (
            <>
              <FieldRow label={text.password} hint={text.passwordHint}>
                <span className="glim-backup-password">
                  <Pill>{text.passwordKept}</Pill>
                  <ConfirmButton label={text.passwordRemove} labelKey={keys.remove} verb="remove" text={text.confirmButton} disabled={!row.canRemove} onConfirm={() => lock("")} />
                </span>
              </FieldRow>
              <FieldRow label={text.passwordNew}>
                <span className="glim-backup-password">
                  {field}
                  <Button label={text.passwordReplace} labelKey={keys.replace} busy={busy} disabled={!row.canSave} onClick={() => lock(typed)} />
                </span>
              </FieldRow>
            </>
          ) : (
            <FieldRow label={text.password} hint={text.passwordHint}>
              <span className="glim-backup-password">
                {field}
                <Button label={text.passwordSave} labelKey={keys.save} busy={busy} disabled={!row.canSave} onClick={() => lock(typed)} />
              </span>
            </FieldRow>
          )}
          {onCredentials && (
            <FieldRow label={text.credentials} hint={text.credentialsHint}>
              <Toggle checked={carry.checked} refused={carry.refused && withApp(carry.refused, app)} onChange={onCredentials} />
            </FieldRow>
          )}
        </FieldRowGroup>
      </SubCard>
      {failures.map((line) => (
        <p key={line} className="glim-backup-said" role="alert">
          {line}
        </p>
      ))}
      {moreTitle ? <SubCard title={moreTitle}>{children}</SubCard> : children}
    </Card>
  );
}
