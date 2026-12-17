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
    children?: Snippet;
    /** The heading over the app's own rows, which then stand as a group of their own, such as "File" over export and import. */
    moreTitle?: string;
  }
</script>

<script lang="ts">
  import { backupCount, backupCredentialsRow, backupKeyRow, backupPasswordRow, latestBackup, withApp, AUTO_BACKUP_CARD_KEYS } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import ConfirmButton from "./ConfirmButton.svelte";
  import FieldRow from "./FieldRow.svelte";
  import FieldRowGroup from "./FieldRowGroup.svelte";
  import NumberField from "./NumberField.svelte";
  import PasswordField from "./PasswordField.svelte";
  import PathField from "./PathField.svelte";
  import Pill from "./Pill.svelte";
  import SubCard from "./SubCard.svelte";
  import TextField from "./TextField.svelte";
  import TimePicker from "./TimePicker.svelte";
  import Toggle from "./Toggle.svelte";

  // The settings card "Automatic backups" ("The automatic backups card" in the
  // design language), in titled groups: the plan with its switch, the folder,
  // and what locks the copies. Each row ends in one action at most. The app
  // keeps all of it and hands in the calls, so the card names no app or route.
  let {
    value = $bindable(),
    onChange,
    locked = false,
    onPassword,
    sealed = true,
    credentials = false,
    onCredentials,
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
    moreTitle,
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
  const carry = $derived(backupCredentialsRow(credentials, { locked, passwordCall: !!onPassword, sealed }, text));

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

{#snippet field()}
  <PasswordField bind:value={typed} autocomplete="new-password" text={text.passwordField} error={refused} />
{/snippet}

<Card data-glim="AutoBackupCard" title={text.title} hint={withApp(text.hint, app)} {hueIndex}>
  <SubCard title={text.groupPlan}>
    <FieldRowGroup>
      <FieldRow label={text.on}>
        <Toggle checked={value.on} onChange={(on) => set({ on })} />
      </FieldRow>
      <FieldRow label={text.latest} value={latestBackup(latest, text, lang)} />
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
      {/if}
    </FieldRowGroup>
  </SubCard>
  {#if value.on}
    <SubCard title={text.groupPlace}>
      <FieldRowGroup>
        <FieldRow label={text.folder} hint={withApp(text.folderHint, app)}>
          {#if pickFolder}
            <PathField value={value.folder} onChange={(folder) => set({ folder })} pick={pickFolder} placeholder={folderPlaceholder} text={{ pick: text.pick }} error={folderError} />
          {:else}
            <TextField value={value.folder} oninput={(e) => set({ folder: e.currentTarget.value })} placeholder={folderPlaceholder} mono spellcheck={false} error={folderError} />
          {/if}
        </FieldRow>
      </FieldRowGroup>
    </SubCard>
  {/if}
  <SubCard title={text.groupProtect}>
    <FieldRowGroup>
      {#if !onPassword}
        <FieldRow label={text.password} hint={keyRow.hint} value={keyRow.value} tone={keyRow.tone} />
      {:else if locked}
        <FieldRow label={text.password} hint={text.passwordHint}>
          <span class="glim-backup-password">
            <Pill>{text.passwordKept}</Pill>
            <ConfirmButton label={text.passwordRemove} labelKey={keys.remove} verb="remove" text={text.confirmButton} disabled={!row.canRemove} onConfirm={() => lock("")} />
          </span>
        </FieldRow>
        <FieldRow label={text.passwordNew}>
          <span class="glim-backup-password">
            {@render field()}
            <Button label={text.passwordReplace} labelKey={keys.replace} {busy} disabled={!row.canSave} onClick={() => lock(typed)} />
          </span>
        </FieldRow>
      {:else}
        <FieldRow label={text.password} hint={text.passwordHint}>
          <span class="glim-backup-password">
            {@render field()}
            <Button label={text.passwordSave} labelKey={keys.save} {busy} disabled={!row.canSave} onClick={() => lock(typed)} />
          </span>
        </FieldRow>
      {/if}
      {#if onCredentials}
        <FieldRow label={text.credentials} hint={text.credentialsHint}>
          <Toggle checked={carry.checked} refused={carry.refused && withApp(carry.refused, app)} onChange={(on) => onCredentials(on)} />
        </FieldRow>
      {/if}
    </FieldRowGroup>
  </SubCard>
  {#each failures as line (line)}
    <p class="glim-backup-said" role="alert">{line}</p>
  {/each}
  {#if moreTitle && children}
    <SubCard title={moreTitle}>{@render children()}</SubCard>
  {:else}
    {@render children?.()}
  {/if}
</Card>
