import { createSignal, For, mergeProps, Show, type JSX } from "solid-js";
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
  children?: JSX.Element;
  /** The heading over the app's own rows, which then stand as a group of their own, such as "File" over export and import. */
  moreTitle?: string;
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
  const set = (part: Partial<AutoBackupSettings>) => merged.onChange({ ...merged.value, ...part });
  const row = () => backupPasswordRow(merged.locked, typed(), busy());
  const keyRow = () => backupKeyRow(merged.sealed, merged.text, merged.app);
  const carry = () => backupCredentialsRow(merged.credentials, { locked: merged.locked, passwordCall: !!merged.onPassword, sealed: merged.sealed }, merged.text);
  const field = () => (
    <PasswordField
      value={typed()}
      onInput={(e) => setTyped(e.currentTarget.value)}
      autocomplete="new-password"
      text={merged.text.passwordField}
      error={refused()}
    />
  );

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
      <SubCard title={merged.text.groupPlan}>
        <FieldRowGroup>
          <FieldRow label={merged.text.on}>
            <Toggle checked={merged.value.on} onChange={(on) => set({ on })} />
          </FieldRow>
          <FieldRow label={merged.text.latest} value={latestBackup(merged.latest, merged.text, merged.lang)} />
          <Show when={merged.value.on}>
            <FieldRow label={merged.text.everyDays} hint={withApp(merged.text.everyDaysHint, merged.app)}>
              <NumberField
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
            </FieldRow>
            <Show when={merged.value.at}>
              {(at) => (
                <FieldRow label={merged.text.at} hint={withApp(merged.text.atHint, merged.app)}>
                  <TimePicker value={at()} onChange={(next) => next && set({ at: next })} text={merged.text.timePicker} />
                </FieldRow>
              )}
            </Show>
            <FieldRow label={merged.text.keep} hint={merged.text.keepHint}>
              <NumberField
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
            </FieldRow>
          </Show>
        </FieldRowGroup>
      </SubCard>
      <Show when={merged.value.on}>
        <SubCard title={merged.text.groupPlace}>
          <FieldRowGroup>
            <FieldRow label={merged.text.folder} hint={withApp(merged.text.folderHint, merged.app)}>
              <Show
                when={merged.pickFolder}
                fallback={
                  <TextField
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
                  <PathField value={merged.value.folder} onChange={(folder) => set({ folder })} pick={pick()} placeholder={merged.folderPlaceholder} text={{ pick: merged.text.pick }} error={merged.folderError} />
                )}
              </Show>
            </FieldRow>
          </FieldRowGroup>
        </SubCard>
      </Show>
      <SubCard title={merged.text.groupProtect}>
        <FieldRowGroup>
          <Show
            when={merged.onPassword}
            fallback={<FieldRow label={merged.text.password} hint={keyRow().hint} value={keyRow().value} tone={keyRow().tone} />}
          >
            <Show
              when={merged.locked}
              fallback={
                <FieldRow label={merged.text.password} hint={merged.text.passwordHint}>
                  <span class="glim-backup-password">
                    {field()}
                    <Button label={merged.text.passwordSave} labelKey={keys().save} busy={busy()} disabled={!row().canSave} onClick={() => lock(typed())} />
                  </span>
                </FieldRow>
              }
            >
              <FieldRow label={merged.text.password} hint={merged.text.passwordHint}>
                <span class="glim-backup-password">
                  <Pill>{merged.text.passwordKept}</Pill>
                  <ConfirmButton label={merged.text.passwordRemove} labelKey={keys().remove} verb="remove" text={merged.text.confirmButton} disabled={!row().canRemove} onConfirm={() => lock("")} />
                </span>
              </FieldRow>
              <FieldRow label={merged.text.passwordNew}>
                <span class="glim-backup-password">
                  {field()}
                  <Button label={merged.text.passwordReplace} labelKey={keys().replace} busy={busy()} disabled={!row().canSave} onClick={() => lock(typed())} />
                </span>
              </FieldRow>
            </Show>
          </Show>
          <Show when={merged.onCredentials}>
            {(toggle) => (
              <FieldRow label={merged.text.credentials} hint={merged.text.credentialsHint}>
                <Toggle checked={carry().checked} refused={carry().refused && withApp(carry().refused!, merged.app)} onChange={(on) => toggle()(on)} />
              </FieldRow>
            )}
          </Show>
        </FieldRowGroup>
      </SubCard>
      <For each={merged.failures}>
        {(line) => (
          <p class="glim-backup-said" role="alert">
            {line}
          </p>
        )}
      </For>
      <Show when={merged.moreTitle} fallback={merged.children}>
        {(title) => <SubCard title={title()}>{merged.children}</SubCard>}
      </Show>
    </Card>
  );
}
