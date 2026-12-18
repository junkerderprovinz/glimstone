import { createMemo, createSignal, For, mergeProps, onMount, Show, type JSX } from "solid-js";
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
  type FolderPlace,
  type FolderSource,
} from "@glimstone/core";
import { BusyRing } from "./BusyRing.tsx";
import { Button } from "./Button.tsx";
import { GlyphField } from "./GlyphField.tsx";
import { IconAdd, IconBack, IconCheck, IconClose, IconFolder, IconForward, IconResetArrow, IconSearch } from "./glyphs.tsx";
import { IconButton } from "./IconButton.tsx";
import { BrandMark, ReadmeButton } from "./ReadmeButton.tsx";
import { Toggle } from "./Toggle.tsx";
import { Window } from "./Window.tsx";

// The folder window ("The folder window" in design-language.md): a folder that
// really exists, walked to instead of typed, where a typo would only show up
// later as a job that copied nothing. The app lists the folders through
// browse; the window keeps where it stands, and Use this folder hands the
// open folder to onPick. The caller closes it then.

export type { FolderEntry, FolderListing, FolderWindowText } from "@glimstone/core";

export type FolderWindowPlace = FolderPlace<JSX.Element>;

export type FolderWindowSource = FolderSource<JSX.Element>;

export interface FolderWindowProps extends FolderWindowSource {
  /** Where the window begins. A path it cannot list opens the top of the tree. */
  path?: string;
  onPick: (path: string) => void;
  /** Called for every way out: Cancel, Escape and a press beside the window. */
  onClose: () => void;
}

export function FolderWindow(props: FolderWindowProps) {
  const merged = mergeProps({ path: "", places: [] }, props);
  const hue = pickerHue();
  const [at, setAt] = createSignal<FolderListing | null>(null);
  // The folder being read, named in the band before it answers, so the one
  // just left never passes for it.
  const [opening, setOpening] = createSignal<string | null>(merged.path);
  const [query, setQuery] = createSignal("");
  const [error, setError] = createSignal("");
  // The path whose place did not answer, to be asked for again.
  const [silent, setSilent] = createSignal("");
  // null while the name row is closed.
  const [naming, setNaming] = createSignal<string | null>(null);
  let search: HTMLInputElement | undefined;
  let list!: HTMLUListElement;
  let newRow: HTMLButtonElement | undefined;
  // Only the folder asked for last may answer, however late the others come in.
  let ticket = 0;

  async function go(path: string, fallback = false, hidden = props.showHidden ?? false) {
    const mine = ++ticket;
    setOpening(path);
    setError("");
    const answer = await folderOpen(props.browse, path, hidden, fallback);
    if (mine !== ticket) return;
    setOpening(null);
    setSilent(answer.silent);
    if (!answer.listing) return setError(answer.error);
    // A filter typed for one folder rarely fits the next.
    if (answer.listing.path !== at()?.path) setQuery("");
    setAt(answer.listing);
  }
  onMount(() => void go(merged.path, true));

  async function create() {
    const name = naming();
    const open = at();
    if (!open || !props.makeFolder || name === null || name.trim() === "") return;
    const made = await folderMade(props.makeFolder, open.path, name);
    if (made.error) return setError(made.error);
    setNaming(null);
    await go(made.path);
  }

  function giveUpName() {
    setNaming(null);
    requestAnimationFrame(() => newRow?.focus());
  }

  function flipHidden(next: boolean) {
    props.onShowHiddenChange?.(next);
    // The top holds no hidden folders, so only an open folder is listed again.
    const open = at()?.path;
    if (open) void go(open, false, next);
  }

  const used = (e: KeyboardEvent, handled: boolean) => {
    if (!handled) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const rowKey = (e: KeyboardEvent & { currentTarget: HTMLButtonElement }) => used(e, folderRowKey(e.key, e.currentTarget, list, search ?? null));

  const busy = () => opening() !== null;
  const here = () => opening() ?? at()?.path ?? "";
  const crumbs = createMemo(() => folderCrumbs(here(), busy() ? "" : at()?.shown, merged.places));
  const listed = () => {
    const open = at();
    return open ? folderMatches(open.entries, query()) : [];
  };

  return (
    <Window
      data-glim="FolderWindow"
      title={props.title ?? props.text.title}
      class={["glim-folder-window", hue && "glim-hue"].filter(Boolean).join(" ")}
      style={hue ?? undefined}
      text={{ cancel: props.text.cancel, close: props.text.close }}
      start={props.showHidden !== undefined && <Toggle checked={props.showHidden} label={props.text.hidden} onChange={flipHidden} />}
      actions={[
        {
          label: props.text.choose,
          labelKey: "apply",
          glyph: <IconCheck />,
          primary: true,
          disabled: busy() || !at()?.path,
          onClick: () => {
            const open = at()?.path;
            if (open) props.onPick(open);
            return false;
          },
        },
      ]}
      onClose={props.onClose}
    >
      <div class="glim-folder-band">
        <span class="glim-folder-mark">
          <IconFolder />
        </span>
        <span class="glim-folder-band-label">{props.text.selected}</span>
        <Show when={crumbs().length > 0} fallback={<span class="glim-folder-top">{props.text.places}</span>}>
          <span class="glim-folder-path" title={folderCrumbsText(crumbs())} dir="ltr">
            <For each={crumbs()}>
              {(c, i) => (
                <span>
                  <Show when={c.before}>
                    <span class="glim-folder-sep">{c.before}</span>
                  </Show>
                  <Show
                    when={i() < crumbs().length - 1}
                    fallback={<span class="glim-folder-crumb--here">{c.label}</span>}
                  >
                    <button type="button" class="glim-folder-crumb" disabled={busy()} onClick={() => void go(c.path)}>
                      {c.label}
                    </button>
                  </Show>
                </span>
              )}
            </For>
          </span>
        </Show>
      </div>

      <Show when={error()}>
        <p class="glim-folder-error" role="alert">
          {error()}
        </p>
      </Show>

      <Show when={silent() && !busy()}>
        <div class="glim-folder-silent" role="alert">
          <p>{folderNoAnswerLine(props.text, silent(), merged.places)}</p>
          <Button label={props.text.retry} labelKey="retry" glyph={<IconResetArrow />} onClick={() => void go(silent())} />
        </div>
      </Show>

      {/* Drives and remotes cannot be walked to, so they stand as tiles and open like any folder. */}
      <Show when={merged.places.length > 0}>
        <ul class="glim-provider-pick" aria-label={props.text.places}>
          <For each={merged.places}>
            {(p) => (
              <li style={pickTileStyle(p.mark) as JSX.CSSProperties | undefined}>
                <ReadmeButton
                  brand="house"
                  parts={[{ name: p.label, sub: p.sub, onClick: () => (p.whole ? props.onPick(p.path) : void go(p.path)) }]}
                  mark={isTileMark(p.mark) ? <BrandMark svg={p.mark.svg} hover={p.mark.hover} /> : (p.mark as JSX.Element)}
                  markClass={pickMarkClass(p.mark)}
                />
              </li>
            )}
          </For>
        </ul>
      </Show>

      <GlyphField
        ref={(el) => (search = el)}
        class="glim-folder-search"
        glyph={<IconSearch />}
        type="search"
        label={props.text.search}
        placeholder={props.text.search}
        spellcheck={false}
        autocomplete="off"
        value={query()}
        onInput={(e) => setQuery(e.currentTarget.value)}
        onKeyDown={(e) => used(e, folderSearchKey(e.key, query(), list, () => setQuery("")))}
        after={
          <Show when={query()}>
            <IconButton
              tip={props.text.clear}
              glyph={<IconClose />}
              onClick={() => {
                setQuery("");
                search?.focus();
              }}
            />
          </Show>
        }
      />
      <ul ref={list} class="glim-well glim-folder-list">
        <Show when={at()?.path}>
          <li>
            <button type="button" class="glim-folder-row glim-folder-row--up" onKeyDown={rowKey} onClick={() => void go(at()?.parent ?? "")}>
              <IconBack />
              {props.text.up}
            </button>
          </li>
        </Show>
        <Show
          when={!busy()}
          fallback={
            <li class="glim-folder-note">
              <BusyRing size="small" delay={0} />
              {props.text.loading}
            </li>
          }
        >
          <Show
            when={listed().length > 0}
            fallback={
              <Show when={at()?.path || query()}>
                <li class="glim-folder-note">{query() && at()?.entries.length ? props.text.none : props.text.empty}</li>
              </Show>
            }
          >
            <For each={listed()}>
              {(e) => (
                <li>
                  <button type="button" class="glim-folder-row" onKeyDown={rowKey} onClick={() => void go(e.path)}>
                    <span class="glim-folder-mark">
                      <IconFolder />
                    </span>
                    <span class="glim-folder-name">{e.name}</span>
                    <span class="glim-folder-chevron" aria-hidden="true">
                      <IconForward />
                    </span>
                  </button>
                </li>
              )}
            </For>
          </Show>
        </Show>
        <Show when={props.makeFolder && at()?.path && !busy() && naming() === null}>
          <li>
            <button ref={newRow} type="button" class="glim-folder-row glim-folder-row--new" onKeyDown={rowKey} onClick={() => setNaming("")}>
              <IconAdd />
              {props.text.newFolder}
            </button>
          </li>
        </Show>
        <Show when={naming() !== null}>
          <li class="glim-folder-naming">
            <input
              ref={(el) => queueMicrotask(() => el.focus())}
              class="glim-input glim-input--mono"
              aria-label={props.text.newFolder}
              placeholder={props.text.newFolder}
              spellcheck={false}
              autocomplete="off"
              value={naming() ?? ""}
              onInput={(e) => setNaming(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void create();
                // Escape gives up the name, not the whole window.
                else if (e.key === "Escape") giveUpName();
                else return;
                used(e, true);
              }}
            />
            <Button label={props.text.create} labelKey="add" glyph={<IconAdd />} disabled={(naming() ?? "").trim() === "" || busy()} onClick={() => void create()} />
            <Button label={props.text.cancel} labelKey="common.cancel" glyph={<IconClose />} onClick={giveUpName} />
          </li>
        </Show>
      </ul>
    </Window>
  );
}
