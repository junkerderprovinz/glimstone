import { children, createSignal, For, Index, mergeProps, Show, type JSX } from "solid-js";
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
  children?: JSX.Element;
}

function Lock(props: { shackle: string }) {
  return (
    <svg class="glim-backup-lock" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d={props.shackle} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
      <rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor" />
    </svg>
  );
}

function Tile(props: { label: string; hint?: string; children: JSX.Element }) {
  return (
    <div class="glim-backup-tile">
      <span class="glim-backup-tile-label">
        {props.label}
        <Show when={props.hint}>{(hint) => <InfoBubble tip={hint()} />}</Show>
      </span>
      <div>{props.children}</div>
    </div>
  );
}

export function AutoBackupCard(props: AutoBackupCardProps) {
  const merged = mergeProps({ failures: [], locked: false, sealed: true, credentials: false }, props);
  const keys = (): AutoBackupCardLabelKeys => ({ ...AUTO_BACKUP_CARD_KEYS, ...merged.labelKeys });
  const [typed, setTyped] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [refused, setRefused] = createSignal<string | undefined>();
  // A count stays as typed while it is no count yet, so the field can be emptied and typed again.
  const [days, setDays] = createSignal<string | null>(null);
  const [keep, setKeep] = createSignal<string | null>(null);
  const more = children(() => merged.children);
  const set = (part: Partial<AutoBackupSettings>) => merged.onChange({ ...merged.value, ...part });
  const row = () => backupPasswordRow(merged.locked, typed(), busy());
  const lockedBy = () => ({ locked: merged.locked, passwordCall: !!merged.onPassword, sealed: merged.sealed });
  const carry = () => backupCredentialsRow(merged.credentials, lockedBy(), merged.text);
  const guard = () => backupGuard(lockedBy(), merged.onCredentials ? carry().checked : undefined, merged.text, merged.app);

  function lock(password: string) {
    setBusy(true);
    setRefused(undefined);
    merged
      .onPassword!(password)
      .then(
        () => setTyped(""),
        (e: unknown) => setRefused(e instanceof Error ? e.message : String(e)),
      )
      .finally(() => setBusy(false));
  }

  return (
    <Card data-glim="AutoBackupCard" title={merged.text.title} hint={withApp(merged.text.hint, merged.app)} hueIndex={merged.hueIndex}>
      <div class="glim-backup-status">
        <Toggle checked={merged.value.on} onChange={(on) => set({ on })} label={merged.text.on} hideLabel />
        <div class="glim-backup-status-text">
          <p class="glim-backup-state">{merged.value.on ? merged.text.running : merged.text.stopped}</p>
          <p class="glim-backup-line">{backupStatusLine(merged.value, merged.latest, merged.text, merged.lang)}</p>
        </div>
        <Show when={merged.stored !== undefined}>
          <div class="glim-backup-bar">
            <span class="glim-backup-slots" aria-hidden="true">
              <Index each={backupSlots(merged.stored!, merged.value.keep, merged.value.on)}>{(slot) => <span class="glim-backup-slot" data-slot={slot()} />}</Index>
            </span>
            <span class="glim-backup-kept">{backupKept(merged.stored!, merged.value.keep, merged.text)}</span>
          </div>
        </Show>
      </div>

      <For each={merged.failures}>
        {(line) => (
          <p class="glim-backup-said" role="alert">
            {line}
          </p>
        )}
      </For>

      <Show when={merged.value.on}>
        <div class="glim-backup-tiles">
          <Tile label={merged.text.everyDaysShort} hint={withApp(merged.text.everyDaysHint, merged.app)}>
            <NumberField
              aria-label={merged.text.everyDays}
              unit={dayUnit(merged.value.everyDays, merged.lang)}
              min={1}
              max={365}
              value={days() ?? String(merged.value.everyDays)}
              onChange={(e) => {
                const n = backupCount(e.currentTarget.value, 365);
                setDays(n === null ? e.currentTarget.value : null);
                if (n !== null) set({ everyDays: n });
              }}
              onBlur={() => setDays(null)}
            />
          </Tile>
          <Show when={merged.value.at}>
            {(at) => (
              <Tile label={merged.text.atShort} hint={withApp(merged.text.atHint, merged.app)}>
                <TimePicker label={merged.text.at} value={at()} onChange={(next) => next && set({ at: next })} text={merged.text.timePicker} />
              </Tile>
            )}
          </Show>
          <Tile label={merged.text.keepShort} hint={merged.text.keepHint}>
            <NumberField
              aria-label={merged.text.keep}
              min={1}
              max={1000}
              value={keep() ?? String(merged.value.keep)}
              onChange={(e) => {
                const n = backupCount(e.currentTarget.value, 1000);
                setKeep(n === null ? e.currentTarget.value : null);
                if (n !== null) set({ keep: n });
              }}
              onBlur={() => setKeep(null)}
            />
          </Tile>
        </div>

        <div class="glim-backup-folder">
          <span class="glim-backup-folder-label">
            {merged.text.folderShort}
            <InfoBubble tip={withApp(merged.text.folderHint, merged.app)} />
          </span>
          <span class="glim-backup-folder-field">
            <Show
              when={merged.pickFolder}
              fallback={
                <TextField
                  aria-label={merged.text.folder}
                  value={merged.value.folder}
                  onInput={(e) => set({ folder: e.currentTarget.value })}
                  placeholder={merged.folderPlaceholder}
                  mono
                  spellcheck={false}
                  error={merged.folderError}
                />
              }
            >
              {(pick) => (
                <PathField
                  label={merged.text.folder}
                  value={merged.value.folder}
                  onChange={(folder) => set({ folder })}
                  pick={pick()}
                  placeholder={merged.folderPlaceholder}
                  text={{ pick: merged.text.pick }}
                  error={merged.folderError}
                  compact
                />
              )}
            </Show>
          </span>
        </div>
      </Show>

      <div class={guard().tone === "warn" ? "glim-backup-guard glim-backup-guard--warn" : "glim-backup-guard"}>
        <Lock shackle={backupShackle(lockedBy())} />
        <div class="glim-backup-guard-text">
          <p class="glim-backup-guard-title">{guard().title}</p>
          <Show when={guard().line}>
            <p class="glim-backup-guard-line">{guard().line}</p>
          </Show>
        </div>
        <Show when={merged.onCredentials}>
          {(toggle) => (
            <span class="glim-backup-carry">
              {merged.text.credentialsShort}
              <Toggle
                checked={carry().checked}
                refused={carry().refused && withApp(carry().refused!, merged.app)}
                onChange={(on) => toggle()(on)}
                label={merged.text.credentials}
                hideLabel
              />
            </span>
          )}
        </Show>
        <Show when={merged.onPassword}>
          <Show
            when={merged.locked}
            fallback={
              <span class="glim-backup-password">
                <PasswordField
                  value={typed()}
                  onInput={(e) => setTyped(e.currentTarget.value)}
                  autocomplete="new-password"
                  aria-label={merged.text.password}
                  text={merged.text.passwordField}
                  error={refused()}
                />
                <Button label={merged.text.passwordSave} labelKey={keys().save} busy={busy()} disabled={!row().canSave} onClick={() => lock(typed())} />
              </span>
            }
          >
            <ConfirmButton label={merged.text.passwordRemove} labelKey={keys().remove} verb="remove" text={merged.text.confirmButton} disabled={!row().canRemove} onConfirm={() => lock("")} />
          </Show>
        </Show>
      </div>

      <Show when={more()}>
        <div class="glim-backup-more">{more()}</div>
      </Show>
    </Card>
  );
}
