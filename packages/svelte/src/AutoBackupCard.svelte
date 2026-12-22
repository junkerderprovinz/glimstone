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
    children?: Snippet;
  }
</script>

<script lang="ts">
  import { backupCount, backupCredentialsRow, backupGuard, backupKept, backupPasswordRow, backupShackle, backupSlots, backupStatusLine, dayUnit, withApp, AUTO_BACKUP_CARD_KEYS } from "@glimstone/core";
  import Button from "./Button.svelte";
  import Card from "./Card.svelte";
  import ConfirmButton from "./ConfirmButton.svelte";
  import InfoBubble from "./InfoBubble.svelte";
  import NumberField from "./NumberField.svelte";
  import PasswordField from "./PasswordField.svelte";
  import PathField from "./PathField.svelte";
  import TextField from "./TextField.svelte";
  import TimePicker from "./TimePicker.svelte";
  import Toggle from "./Toggle.svelte";

  // The settings card "Automatic backups" ("The automatic backups card" in the
  // design language): a status band with the switch and the copies kept, the
  // schedule in three tiles, the folder, and a band that says what locks the
  // copies. The app keeps all of it and hands in the calls, so the card names
  // no app or route.
  let {
    value = $bindable(),
    onChange,
    locked = false,
    onPassword,
    sealed = true,
    credentials = false,
    onCredentials,
    latest = null,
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
  }: AutoBackupCardProps = $props();

  const keys = $derived<AutoBackupCardLabelKeys>({ ...AUTO_BACKUP_CARD_KEYS, ...labelKeys });
  let typed = $state("");
  let busy = $state(false);
  let refused = $state<string | undefined>();
  // A count stays as typed while it is no count yet, so the field can be emptied and typed again.
  let days = $state<number | null | undefined>();
  let keep = $state<number | null | undefined>();
  const row = $derived(backupPasswordRow(locked, typed, busy));
  const lockedBy = $derived({ locked, passwordCall: !!onPassword, sealed });
  const carry = $derived(backupCredentialsRow(credentials, lockedBy, text));
  const guard = $derived(backupGuard(lockedBy, onCredentials ? carry.checked : undefined, text, app));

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

{#snippet tile(label: string, hint: string | undefined, control: Snippet)}
  <div class="glim-backup-tile">
    <span class="glim-backup-tile-label">{label}{#if hint}<InfoBubble tip={hint} />{/if}</span>
    <div>{@render control()}</div>
  </div>
{/snippet}

{#snippet everyDays()}
  <NumberField
    aria-label={text.everyDays}
    unit={dayUnit(value.everyDays, lang)}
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
{/snippet}

{#snippet at()}
  <TimePicker label={text.at} value={value.at ?? null} onChange={(next) => next && set({ at: next })} text={text.timePicker} />
{/snippet}

{#snippet keepCount()}
  <NumberField
    aria-label={text.keep}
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
{/snippet}

<Card data-glim="AutoBackupCard" title={text.title} hint={withApp(text.hint, app)} {hueIndex}>
  <div class="glim-backup-status">
    <Toggle checked={value.on} onChange={(on) => set({ on })} label={text.on} hideLabel />
    <div class="glim-backup-status-text">
      <p class="glim-backup-state">{value.on ? text.running : text.stopped}</p>
      <p class="glim-backup-line">{backupStatusLine(value, latest, text, lang)}</p>
    </div>
    {#if stored !== undefined}
      <div class="glim-backup-bar">
        <span class="glim-backup-slots" aria-hidden="true">
          {#each backupSlots(stored, value.keep, value.on) as slot, i (i)}
            <span class="glim-backup-slot" data-slot={slot}></span>
          {/each}
        </span>
        <span class="glim-backup-kept">{backupKept(stored, value.keep, text)}</span>
      </div>
    {/if}
  </div>

  {#each failures as line (line)}
    <p class="glim-backup-said" role="alert">{line}</p>
  {/each}

  {#if value.on}
    <div class="glim-backup-tiles">
      {@render tile(text.everyDaysShort, withApp(text.everyDaysHint, app), everyDays)}
      {#if value.at !== undefined}
        {@render tile(text.atShort, withApp(text.atHint, app), at)}
      {/if}
      {@render tile(text.keepShort, text.keepHint, keepCount)}
    </div>

    <div class="glim-backup-folder">
      <span class="glim-backup-folder-label">{text.folderShort}<InfoBubble tip={withApp(text.folderHint, app)} /></span>
      <span class="glim-backup-folder-field">
        {#if pickFolder}
          <PathField label={text.folder} value={value.folder} onChange={(folder) => set({ folder })} pick={pickFolder} placeholder={folderPlaceholder} text={{ pick: text.pick }} error={folderError} compact />
        {:else}
          <TextField aria-label={text.folder} value={value.folder} oninput={(e) => set({ folder: e.currentTarget.value })} placeholder={folderPlaceholder} mono spellcheck={false} error={folderError} />
        {/if}
      </span>
    </div>
  {/if}

  <div class={guard.tone === "warn" ? "glim-backup-guard glim-backup-guard--warn" : "glim-backup-guard"}>
    <svg class="glim-backup-lock" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d={backupShackle(lockedBy)} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
      <rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor" />
    </svg>
    <div class="glim-backup-guard-text">
      <p class="glim-backup-guard-title">{guard.title}</p>
      {#if guard.line}
        <p class="glim-backup-guard-line">{guard.line}</p>
      {/if}
    </div>
    {#if onCredentials}
      <span class="glim-backup-carry">
        {text.credentialsShort}
        <Toggle checked={carry.checked} refused={carry.refused && withApp(carry.refused, app)} onChange={(on) => onCredentials(on)} label={text.credentials} hideLabel />
      </span>
    {/if}
    {#if onPassword}
      {#if locked}
        <ConfirmButton label={text.passwordRemove} labelKey={keys.remove} verb="remove" text={text.confirmButton} disabled={!row.canRemove} onConfirm={() => lock("")} />
      {:else}
        <span class="glim-backup-password">
          <PasswordField bind:value={typed} autocomplete="new-password" aria-label={text.password} text={text.passwordField} error={refused} />
          <Button label={text.passwordSave} labelKey={keys.save} {busy} disabled={!row.canSave} onClick={() => lock(typed)} />
        </span>
      {/if}
    {/if}
  </div>

  {#if children}
    <div class="glim-backup-more">{@render children()}</div>
  {/if}
</Card>
