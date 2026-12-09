<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { AutoBackupCardLabelKeys, AutoBackupCardText, AutoBackupSettings } from "@glimstone/core";

  export type { AutoBackupCardLabelKeys, AutoBackupCardText, AutoBackupSettings } from "@glimstone/core";

  export interface AutoBackupCardProps {
    /** The schedule as the app stores it, bound with `bind:value`. */
    value: AutoBackupSettings;
    /** Called with the whole schedule after each change. */
    onChange?: (next: AutoBackupSettings) => void;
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
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { backupCount, backupKeyRow, backupPasswordRow, latestBackup, withApp, AUTO_BACKUP_CARD_KEYS } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import FieldRow from "./FieldRow.svelte";
  import NumberField from "./NumberField.svelte";
  import PasswordField from "./PasswordField.svelte";
  import PathField from "./PathField.svelte";
  import Pill from "./Pill.svelte";
  import TextField from "./TextField.svelte";
  import TimePicker from "./TimePicker.svelte";
  import Toggle from "./Toggle.svelte";

  // The settings card "Automatic backups" ("The automatic backups card" in the
  // design language): the switch, the schedule, the folder and the password
  // that locks the copies. The app keeps all of it and hands in the calls, so
  // the card names no app or route.
  let {
    value = $bindable(),
    onChange,
    locked = false,
    onPassword,
    sealed = true,
    latest = null,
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
  }: AutoBackupCardProps = $props();

  const keys = $derived<AutoBackupCardLabelKeys>({ ...AUTO_BACKUP_CARD_KEYS, ...labelKeys });
  let typed = $state("");
  let busy = $state(false);
  let refused = $state<string | undefined>();
  // A count stays as typed while it is no count yet, so the field can be emptied and typed again.
  let days = $state<number | null | undefined>();
  let keep = $state<number | null | undefined>();
  const row = $derived(backupPasswordRow(locked, typed, busy));
  const keyRow = $derived(backupKeyRow(sealed, text, app));

  function set(part: Partial<AutoBackupSettings>) {
    value = { ...value, ...part };
    onChange?.(value);
  }
  function count(input: HTMLInputElement, max: number): { n: number | null; held: number | null | undefined } {
    const n = backupCount(input.value, max);
    return { n, held: n !== null ? undefined : input.value === "" ? null : input.valueAsNumber };
  }
  function lock(password: string) {
    busy = true;
    refused = undefined;
    onPassword!(password)
      .then(
        () => (typed = ""),
        (e: unknown) => (refused = e instanceof Error ? e.message : String(e)),
      )
      .finally(() => (busy = false));
  }
</script>

<Card data-glim="AutoBackupCard" title={text.title} hint={withApp(text.hint, app)} {hueIndex}>
  <FieldRow label={text.on}>
    <span class="glim-backup-latest">
      {text.latest}
      <Pill class="glim-num">{latestBackup(latest, text, lang)}</Pill>
    </span>
    <Toggle checked={value.on} onChange={(on) => set({ on })} label={text.on} hideLabel />
  </FieldRow>
  {#if value.on}
    <FieldRow label={text.everyDays} hint={withApp(text.everyDaysHint, app)}>
      <NumberField
        min={1}
        max={365}
        value={days === undefined ? value.everyDays : days}
        onChange={(e) => {
          const { n, held } = count(e.currentTarget, 365);
          days = held;
          if (n !== null) set({ everyDays: n });
        }}
        onblur={() => (days = undefined)}
      />
    </FieldRow>
    {#if value.at !== undefined}
      <FieldRow label={text.at} hint={withApp(text.atHint, app)}>
        <TimePicker value={value.at} onChange={(at) => at && set({ at })} text={text.timePicker} />
      </FieldRow>
    {/if}
    <FieldRow label={text.keep} hint={text.keepHint}>
      <NumberField
        min={1}
        max={1000}
        value={keep === undefined ? value.keep : keep}
        onChange={(e) => {
          const { n, held } = count(e.currentTarget, 1000);
          keep = held;
          if (n !== null) set({ keep: n });
        }}
        onblur={() => (keep = undefined)}
      />
    </FieldRow>
    <FieldRow label={text.folder} hint={withApp(text.folderHint, app)}>
      {#if pickFolder}
        <PathField value={value.folder} onChange={(folder) => set({ folder })} pick={pickFolder} placeholder={folderPlaceholder} text={{ pick: text.pick }} error={folderError} />
      {:else}
        <TextField value={value.folder} oninput={(e) => set({ folder: e.currentTarget.value })} placeholder={folderPlaceholder} mono spellcheck={false} error={folderError} />
      {/if}
    </FieldRow>
    {#if onPassword}
      <FieldRow label={text.password} hint={text.passwordHint}>
        <span class="glim-backup-password">
          <PasswordField bind:value={typed} autocomplete="new-password" placeholder={locked ? text.passwordKept : undefined} text={text.passwordField} error={refused} />
          <Button
            label={row.action === "replace" ? text.passwordReplace : text.passwordSave}
            labelKey={row.action === "replace" ? keys.replace : keys.save}
            {busy}
            disabled={!row.canSave}
            onClick={() => lock(typed)}
          />
          {#if locked}
            <Button label={text.passwordRemove} labelKey={keys.remove} disabled={!row.canRemove} onClick={() => lock("")} />
          {/if}
        </span>
      </FieldRow>
    {:else}
      <FieldRow label={text.password} hint={keyRow.hint} value={keyRow.value} tone={keyRow.tone} />
    {/if}
  {/if}
  {#each failures as line (line)}
    <p class="glim-backup-said" role="alert">{line}</p>
  {/each}
  {@render children?.()}
</Card>
