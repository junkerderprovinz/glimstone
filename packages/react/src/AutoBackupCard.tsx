import { useState, type ReactNode } from "react";
import {
  backupCount,
  backupCredentialsRow,
  backupGuard,
  backupKept,
  backupPasswordRow,
  backupShackle,
  backupSlots,
  backupStatusLine,
  dayUnit,
  withApp,
  AUTO_BACKUP_CARD_KEYS,
  type AutoBackupCardLabelKeys,
  type AutoBackupCardText,
  type AutoBackupSettings,
} from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { ConfirmButton } from "./ConfirmButton.tsx";
import { InfoBubble } from "./InfoBubble.tsx";
import { NumberField } from "./NumberField.tsx";
import { PasswordField } from "./PasswordField.tsx";
import { PathField } from "./PathField.tsx";
import { TextField } from "./TextField.tsx";
import { TimePicker } from "./TimePicker.tsx";
import { Toggle } from "./Toggle.tsx";

export type { AutoBackupCardLabelKeys, AutoBackupCardText, AutoBackupSettings } from "@glimstone/core";

// The settings card "Automatic backups" ("The automatic backups card" in the
// design language): a status band with the switch and the copies kept, the
// schedule in three tiles, the folder, and a band that says what locks the
// copies. The app keeps all of it and hands in the calls, so the card names no
// app or route.

export interface AutoBackupCardProps {
  /** The schedule as the app stores it. */
  value: AutoBackupSettings;
  /** Called with the whole schedule after each change. */
  onChange: (next: AutoBackupSettings) => void;
  /** Whether a backup password is set. The password itself never comes back. */
  locked?: boolean;
  /** Sets the password, or removes it when handed an empty one. A rejection's message stands under the field. Left out, the band says how the app locks the copies (`sealed`). */
  onPassword?: (password: string) => Promise<unknown>;
  /** Without onPassword: whether the app locks the copies with its own key. False says they are not locked and warns about the folder. */
  sealed?: boolean;
  /** Whether backups and exports carry the stored credentials. They only go in locked, so the switch waits for a backup password or the app's key. */
  credentials?: boolean;
  /** Turns the credentials on or off. Left out, the card has no such switch. */
  onCredentials?: (on: boolean) => void;
  /** When the newest copy was made, or nothing yet. */
  latest?: Date | null;
  /** How many copies the folder holds, for the bar in the status band. Left out, the band has no bar. */
  stored?: number;
  /** The card's words, `componentText(lang).autoBackupCard` or the app's own. */
  text: AutoBackupCardText;
  /** The app's name, for the sentences that say it. */
  app: string;
  /** The interface language, which words the times in the status band. */
  lang: string;
  /** Asks the app for a folder. Without it the folder is typed. */
  pickFolder?: (current: string) => string | null | undefined | Promise<string | null | undefined>;
  /** The folder the copies go to while the field is empty. */
  folderPlaceholder?: string;
  /** Why the folder cannot stand, in the app's words, as a line under the field until it is fixed. */
  folderError?: string;
  /** Why the last backups went wrong, in the app's words, each a line under the status band. */
  failures?: readonly string[];
  /** The card's rainbow position. */
  hueIndex?: number;
  labelKeys?: Partial<AutoBackupCardLabelKeys>;
  /** Buttons of the app's own, such as Export and Import, alone at the card's end. */
  children?: ReactNode;
}

function Lock({ shackle }: { shackle: string }) {
  return (
    <svg className="glim-backup-lock" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d={shackle} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor" />
    </svg>
  );
}

function Tile({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="glim-backup-tile">
      <span className="glim-backup-tile-label">
        {label}
        {hint && <InfoBubble tip={hint} />}
      </span>
      <div>{children}</div>
    </div>
  );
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
  stored,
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
  const lockedBy = { locked, passwordCall: !!onPassword, sealed };
  const carry = backupCredentialsRow(credentials, lockedBy, text);
  const guard = backupGuard(lockedBy, onCredentials ? carry.checked : undefined, text, app);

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
      <div className="glim-backup-status">
        <Toggle checked={value.on} onChange={(on) => set({ on })} label={text.on} hideLabel />
        <div className="glim-backup-status-text">
          <p className="glim-backup-state">{value.on ? text.running : text.stopped}</p>
          <p className="glim-backup-line">{backupStatusLine(value, latest, text, lang)}</p>
        </div>
        {stored !== undefined && (
          <div className="glim-backup-bar">
            <span className="glim-backup-slots" aria-hidden="true">
              {backupSlots(stored, value.keep, value.on).map((slot, i) => (
                <span key={i} className="glim-backup-slot" data-slot={slot} />
              ))}
            </span>
            <span className="glim-backup-kept">{backupKept(stored, value.keep, text)}</span>
          </div>
        )}
      </div>

      {failures.map((line) => (
        <p key={line} className="glim-backup-said" role="alert">
          {line}
        </p>
      ))}

      {value.on && (
        <>
          <div className="glim-backup-tiles">
            <Tile label={text.everyDaysShort} hint={withApp(text.everyDaysHint, app)}>
              <NumberField
                aria-label={text.everyDays}
                unit={dayUnit(value.everyDays, lang)}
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
            </Tile>
            {value.at !== undefined && (
              <Tile label={text.atShort} hint={withApp(text.atHint, app)}>
                <TimePicker label={text.at} value={value.at} onChange={(at) => at && set({ at })} text={text.timePicker} />
              </Tile>
            )}
            <Tile label={text.keepShort} hint={text.keepHint}>
              <NumberField
                aria-label={text.keep}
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
            </Tile>
          </div>

          <div className="glim-backup-folder">
            <span className="glim-backup-folder-label">
              {text.folderShort}
              <InfoBubble tip={withApp(text.folderHint, app)} />
            </span>
            <span className="glim-backup-folder-field">
              {pickFolder ? (
                <PathField label={text.folder} value={value.folder} onChange={(folder) => set({ folder })} pick={pickFolder} placeholder={folderPlaceholder} text={{ pick: text.pick }} error={folderError} compact />
              ) : (
                <TextField aria-label={text.folder} value={value.folder} onChange={(e) => set({ folder: e.currentTarget.value })} placeholder={folderPlaceholder} mono spellCheck={false} error={folderError} />
              )}
            </span>
          </div>
        </>
      )}

      <div className={guard.tone === "warn" ? "glim-backup-guard glim-backup-guard--warn" : "glim-backup-guard"}>
        <Lock shackle={backupShackle(lockedBy)} />
        <div className="glim-backup-guard-text">
          <p className="glim-backup-guard-title">{guard.title}</p>
          {guard.line && <p className="glim-backup-guard-line">{guard.line}</p>}
        </div>
        {onCredentials && (
          <span className="glim-backup-carry">
            {text.credentialsShort}
            <Toggle checked={carry.checked} refused={carry.refused && withApp(carry.refused, app)} onChange={onCredentials} label={text.credentials} hideLabel />
          </span>
        )}
        {onPassword &&
          (locked ? (
            <ConfirmButton label={text.passwordRemove} labelKey={keys.remove} verb="remove" text={text.confirmButton} disabled={!row.canRemove} onConfirm={() => lock("")} />
          ) : (
            <span className="glim-backup-password">
              <PasswordField
                value={typed}
                onChange={(e) => setTyped(e.currentTarget.value)}
                autoComplete="new-password"
                aria-label={text.password}
                text={text.passwordField}
                error={refused}
              />
              <Button label={text.passwordSave} labelKey={keys.save} busy={busy} disabled={!row.canSave} onClick={() => lock(typed)} />
            </span>
          ))}
      </div>

      {children && <div className="glim-backup-more">{children}</div>}
    </Card>
  );
}
