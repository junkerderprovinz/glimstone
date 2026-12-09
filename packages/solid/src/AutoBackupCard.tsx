import { createSignal, For, mergeProps, Show, type JSX } from "solid-js";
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
  children?: JSX.Element;
}

export function AutoBackupCard(props: AutoBackupCardProps) {
  const merged = mergeProps({ failures: [], locked: false, sealed: true }, props);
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
      <FieldRow label={merged.text.on}>
        <span class="glim-backup-latest">
          {merged.text.latest}
          <Pill class="glim-num">{latestBackup(merged.latest, merged.text, merged.lang)}</Pill>
        </span>
        <Toggle checked={merged.value.on} onChange={(on) => set({ on })} label={merged.text.on} hideLabel />
      </FieldRow>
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
        <Show
          when={merged.onPassword}
          fallback={<FieldRow label={merged.text.password} hint={keyRow().hint} value={keyRow().value} tone={keyRow().tone} />}
        >
          <FieldRow label={merged.text.password} hint={merged.text.passwordHint}>
            <span class="glim-backup-password">
              <PasswordField
                value={typed()}
                onInput={(e) => setTyped(e.currentTarget.value)}
                autocomplete="new-password"
                placeholder={merged.locked ? merged.text.passwordKept : undefined}
                text={merged.text.passwordField}
                error={refused()}
              />
              <Button
                label={row().action === "replace" ? merged.text.passwordReplace : merged.text.passwordSave}
                labelKey={row().action === "replace" ? keys().replace : keys().save}
                busy={busy()}
                disabled={!row().canSave}
                onClick={() => lock(typed())}
              />
              <Show when={merged.locked}>
                <Button label={merged.text.passwordRemove} labelKey={keys().remove} disabled={!row().canRemove} onClick={() => lock("")} />
              </Show>
            </span>
          </FieldRow>
        </Show>
      </Show>
      <For each={merged.failures}>
        {(line) => (
          <p class="glim-backup-said" role="alert">
            {line}
          </p>
        )}
      </For>
      {merged.children}
    </Card>
  );
}
