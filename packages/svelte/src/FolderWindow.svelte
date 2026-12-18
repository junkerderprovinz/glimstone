<script lang="ts" module>
  import type { Snippet } from "svelte";
  import type { FolderPlace, FolderSource } from "@glimstone/core";

  export type { FolderEntry, FolderListing, FolderWindowText } from "@glimstone/core";

  export type FolderWindowPlace = FolderPlace<Snippet>;

  export type FolderWindowSource = FolderSource<Snippet>;

  export interface FolderWindowProps extends FolderWindowSource {
    /** Where the window begins. A path it cannot list opens the top of the tree. */
    path?: string;
    onPick: (path: string) => void;
    /** Called for every way out: Cancel, Escape and a press beside the window. */
    onClose: () => void;
  }
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import {
    folderCrumbs,
    folderCrumbsText,
    folderMade,
    folderMatches,
    folderNoAnswerLine,
    folderOpen,
    folderRowKey,
    folderSearchKey,
    isTileMark,
    pickerHue,
    pickMarkClass,
    pickTileStyle,
    type FolderListing,
  } from "@glimstone/core";
  import BrandMark from "./BrandMark.svelte";
  import BusyRing from "./BusyRing.svelte";
  import Button from "./Button.svelte";
  import GlyphField from "./GlyphField.svelte";
  import { IconAdd, IconBack, IconCheck, IconClose, IconFolder, IconForward, IconResetArrow, IconSearch } from "./glyphs.js";
  import IconButton from "./IconButton.svelte";
  import ReadmeButton from "./ReadmeButton.svelte";
  import { css } from "./style.js";
  import Toggle from "./Toggle.svelte";
  import Window from "./Window.svelte";

  // The folder window ("The folder window" in design-language.md): a folder that
  // really exists, walked to instead of typed, where a typo would only show up
  // later as a job that copied nothing. The app lists the folders through
  // browse; the window keeps where it stands, and Use this folder hands the
  // open folder to onPick. The caller closes it then.
  let {
    path: start = "",
    browse,
    makeFolder,
    places = [],
    showHidden,
    onShowHiddenChange,
    title,
    text,
    onPick,
    onClose,
  }: FolderWindowProps = $props();

  const hue = pickerHue();
  let at = $state.raw<FolderListing | null>(null);
  // The folder being read, named in the band before it answers, so the one
  // just left never passes for it.
  // svelte-ignore state_referenced_locally
  let opening = $state<string | null>(start);
  let query = $state("");
  let error = $state("");
  // The path whose place did not answer, to be asked for again.
  let silent = $state("");
  // null while the name row is closed.
  let naming = $state<string | null>(null);
  let search: HTMLInputElement | null = $state(null);
  let list: HTMLUListElement | undefined = $state();
  let newRow: HTMLButtonElement | undefined = $state();
  // Only the folder asked for last may answer, however late the others come in.
  let ticket = 0;

  async function go(path: string, fallback = false, hidden = showHidden ?? false) {
    const mine = ++ticket;
    opening = path;
    error = "";
    const answer = await folderOpen(browse, path, hidden, fallback);
    if (mine !== ticket) return;
    opening = null;
    silent = answer.silent;
    if (!answer.listing) {
      error = answer.error;
      return;
    }
    // A filter typed for one folder rarely fits the next.
    if (answer.listing.path !== at?.path) query = "";
    at = answer.listing;
  }
  // Once, from the path it opened with.
  onMount(() => void go(start, true));

  async function create() {
    if (!at || !makeFolder || naming === null || naming.trim() === "") return;
    const made = await folderMade(makeFolder, at.path, naming);
    if (made.error) {
      error = made.error;
      return;
    }
    naming = null;
    await go(made.path);
  }

  function giveUpName() {
    naming = null;
    requestAnimationFrame(() => newRow?.focus());
  }

  function flipHidden(next: boolean) {
    onShowHiddenChange?.(next);
    // The top holds no hidden folders, so only an open folder is listed again.
    if (at?.path) void go(at.path, false, next);
  }

  function used(e: KeyboardEvent, handled: boolean) {
    if (!handled) return;
    e.preventDefault();
    e.stopPropagation();
  }
  const rowKey = (e: KeyboardEvent) => used(e, folderRowKey(e.key, e.currentTarget as Element, list!, search));
  function nameKey(e: KeyboardEvent) {
    if (e.key === "Enter") void create();
    // Escape gives up the name, not the whole window.
    else if (e.key === "Escape") giveUpName();
    else return;
    used(e, true);
  }
  // The name row takes the place of New folder, so its field asks for the focus as it comes.
  const focus = (el: HTMLElement) => el.focus();

  const busy = $derived(opening !== null);
  const here = $derived(opening ?? at?.path ?? "");
  const crumbs = $derived(folderCrumbs(here, busy ? "" : at?.shown, places));
  const listed = $derived(at ? folderMatches(at.entries, query) : []);
</script>

{#snippet hiddenSwitch()}
  <Toggle checked={showHidden ?? false} label={text.hidden} onChange={flipHidden} />
{/snippet}

{#snippet clearButton()}
  <IconButton
    tip={text.clear}
    glyph={IconClose}
    onclick={() => {
      query = "";
      search?.focus();
    }}
  />
{/snippet}

<Window
  data-glim="FolderWindow"
  title={title ?? text.title}
  class={["glim-folder-window", hue && "glim-hue"].filter(Boolean).join(" ")}
  style={css(hue ?? undefined)}
  text={{ cancel: text.cancel, close: text.close }}
  start={showHidden !== undefined ? hiddenSwitch : undefined}
  actions={[
    {
      label: text.choose,
      labelKey: "apply",
      glyph: IconCheck,
      primary: true,
      disabled: busy || !at?.path,
      onClick: () => {
        if (at?.path) onPick(at.path);
        return false;
      },
    },
  ]}
  {onClose}
>
  <div class="glim-folder-band">
    <span class="glim-folder-mark">{@render IconFolder()}</span>
    <span class="glim-folder-band-label">{text.selected}</span>
    {#if crumbs.length === 0}
      <span class="glim-folder-top">{text.places}</span>
    {:else}
      <span class="glim-folder-path" title={folderCrumbsText(crumbs)} dir="ltr">
        {#each crumbs as c, i (c.path)}
          <span
            >{#if c.before}<span class="glim-folder-sep">{c.before}</span>{/if}{#if i === crumbs.length - 1}<span class="glim-folder-crumb--here"
                >{c.label}</span
              >{:else}<button type="button" class="glim-folder-crumb" disabled={busy} onclick={() => go(c.path)}>{c.label}</button>{/if}</span
          >
        {/each}
      </span>
    {/if}
  </div>

  {#if error}
    <p class="glim-folder-error" role="alert">{error}</p>
  {/if}

  {#if silent && !busy}
    <div class="glim-folder-silent" role="alert">
      <p>{folderNoAnswerLine(text, silent, places)}</p>
      <Button label={text.retry} labelKey="retry" glyph={IconResetArrow} onClick={() => void go(silent)} />
    </div>
  {/if}

  <!-- Drives and remotes cannot be walked to, so they stand as tiles and open like any folder. -->
  {#if places.length > 0}
    <ul class="glim-provider-pick" aria-label={text.places}>
      {#each places as p (p.path)}
        {#snippet brand()}{#if isTileMark(p.mark)}<BrandMark svg={p.mark.svg} hover={p.mark.hover} />{/if}{/snippet}
        <li style={css(pickTileStyle(p.mark))}>
          <ReadmeButton
            brand="house"
            parts={[{ name: p.label, sub: p.sub, onClick: () => (p.whole ? onPick(p.path) : void go(p.path)) }]}
            mark={isTileMark(p.mark) ? brand : (p.mark as Snippet | undefined)}
            markClass={pickMarkClass(p.mark)}
          />
        </li>
      {/each}
    </ul>
  {/if}

  <GlyphField
    bind:ref={search}
    bind:value={query}
    class="glim-folder-search"
    glyph={IconSearch}
    type="search"
    label={text.search}
    placeholder={text.search}
    spellcheck="false"
    autocomplete="off"
    onkeydown={(e) => used(e, folderSearchKey(e.key, query, list ?? null, () => (query = "")))}
    after={query ? clearButton : undefined}
  />
  <ul bind:this={list} class="glim-well glim-folder-list">
    {#if at?.path}
      <li>
        <button type="button" class="glim-folder-row glim-folder-row--up" onkeydown={rowKey} onclick={() => go(at?.parent ?? "")}>
          {@render IconBack()}{text.up}
        </button>
      </li>
    {/if}
    {#if busy}
      <li class="glim-folder-note"><BusyRing size="small" delay={0} />{text.loading}</li>
    {:else if listed.length === 0}
      {#if at?.path || query}
        <li class="glim-folder-note">{query && at?.entries.length ? text.none : text.empty}</li>
      {/if}
    {:else}
      {#each listed as e (e.path)}
        <li>
          <button type="button" class="glim-folder-row" onkeydown={rowKey} onclick={() => go(e.path)}>
            <span class="glim-folder-mark">{@render IconFolder()}</span>
            <span class="glim-folder-name">{e.name}</span>
            <span class="glim-folder-chevron" aria-hidden="true">{@render IconForward()}</span>
          </button>
        </li>
      {/each}
    {/if}
    {#if makeFolder && at?.path && !busy && naming === null}
      <li>
        <button bind:this={newRow} type="button" class="glim-folder-row glim-folder-row--new" onkeydown={rowKey} onclick={() => (naming = "")}>
          {@render IconAdd()}{text.newFolder}
        </button>
      </li>
    {/if}
    {#if naming !== null}
      <li class="glim-folder-naming">
        <input
          use:focus
          bind:value={naming}
          class="glim-input glim-input--mono"
          aria-label={text.newFolder}
          placeholder={text.newFolder}
          spellcheck="false"
          autocomplete="off"
          onkeydown={nameKey}
        />
        <Button label={text.create} labelKey="add" glyph={IconAdd} disabled={naming.trim() === "" || busy} onClick={() => void create()} />
        <Button label={text.cancel} labelKey="common.cancel" glyph={IconClose} onClick={giveUpName} />
      </li>
    {/if}
  </ul>
</Window>
