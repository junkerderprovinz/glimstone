import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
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

export type FolderWindowPlace = FolderPlace<ReactNode>;

export type FolderWindowSource = FolderSource<ReactNode>;

export interface FolderWindowProps extends FolderWindowSource {
  /** Where the window begins. A path it cannot list opens the top of the tree. */
  path?: string;
  onPick: (path: string) => void;
  /** Called for every way out: Cancel, Escape and a press beside the window. */
  onClose: () => void;
}

export function FolderWindow({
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
}: FolderWindowProps) {
  const [hue] = useState(pickerHue);
  const [at, setAt] = useState<FolderListing | null>(null);
  // The folder being read, named in the band before it answers, so the one
  // just left never passes for it.
  const [opening, setOpening] = useState<string | null>(start);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  // The path whose place did not answer, to be asked for again.
  const [silent, setSilent] = useState("");
  // null while the name row is closed.
  const [naming, setNaming] = useState<string | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const newRow = useRef<HTMLButtonElement>(null);
  // Only the folder asked for last may answer, however late the others come in.
  const ticket = useRef(0);

  async function go(path: string, fallback = false, hidden = showHidden ?? false) {
    const mine = ++ticket.current;
    setOpening(path);
    setError("");
    const { listing, error: why, silent: quiet } = await folderOpen(browse, path, hidden, fallback);
    if (mine !== ticket.current) return;
    setOpening(null);
    setSilent(quiet);
    if (!listing) return setError(why);
    // A filter typed for one folder rarely fits the next.
    if (listing.path !== at?.path) setQuery("");
    setAt(listing);
  }

  // Once, from the path it opened with: browse is the app's and may be a new function every render.
  useLayoutEffect(() => void go(start, true), []);

  async function create() {
    if (!at || !makeFolder || naming === null || naming.trim() === "") return;
    const made = await folderMade(makeFolder, at.path, naming);
    if (made.error) return setError(made.error);
    setNaming(null);
    await go(made.path);
  }

  function giveUpName() {
    setNaming(null);
    requestAnimationFrame(() => newRow.current?.focus());
  }

  function flipHidden(next: boolean) {
    onShowHiddenChange?.(next);
    // The top holds no hidden folders, so only an open folder is listed again.
    if (at?.path) void go(at.path, false, next);
  }

  const used = (e: KeyboardEvent, handled: boolean) => {
    if (!handled) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const rowKey = (e: KeyboardEvent<HTMLButtonElement>) => used(e, folderRowKey(e.key, e.currentTarget, list.current!, search.current));

  const busy = opening !== null;
  const here = opening ?? at?.path ?? "";
  const crumbs = folderCrumbs(here, busy ? "" : at?.shown, places);
  const listed = at ? folderMatches(at.entries, query) : [];

  return (
    <Window
      data-glim="FolderWindow"
      title={title ?? text.title}
      className={["glim-folder-window", hue && "glim-hue"].filter(Boolean).join(" ")}
      style={hue ?? undefined}
      text={{ cancel: text.cancel, close: text.close }}
      start={showHidden !== undefined && <Toggle checked={showHidden} label={text.hidden} onChange={flipHidden} />}
      actions={[
        {
          label: text.choose,
          labelKey: "apply",
          glyph: <IconCheck />,
          primary: true,
          disabled: busy || !at?.path,
          onClick: () => {
            if (at?.path) onPick(at.path);
            return false;
          },
        },
      ]}
      onClose={onClose}
    >
      <div className="glim-folder-band">
        <span className="glim-folder-mark">
          <IconFolder />
        </span>
        <span className="glim-folder-band-label">{text.selected}</span>
        {crumbs.length === 0 ? (
          <span className="glim-folder-top">{text.places}</span>
        ) : (
          <span className="glim-folder-path" title={folderCrumbsText(crumbs)} dir="ltr">
            {crumbs.map((c, i) => (
              <span key={c.path}>
                {c.before && <span className="glim-folder-sep">{c.before}</span>}
                {i === crumbs.length - 1 ? (
                  <span className="glim-folder-crumb--here">{c.label}</span>
                ) : (
                  <button type="button" className="glim-folder-crumb" disabled={busy} onClick={() => void go(c.path)}>
                    {c.label}
                  </button>
                )}
              </span>
            ))}
          </span>
        )}
      </div>

      {error && (
        <p className="glim-folder-error" role="alert">
          {error}
        </p>
      )}

      {silent && !busy && (
        <div className="glim-folder-silent" role="alert">
          <p>{folderNoAnswerLine(text, silent, places)}</p>
          <Button label={text.retry} labelKey="retry" glyph={<IconResetArrow />} onClick={() => void go(silent)} />
        </div>
      )}

      {/* Drives and remotes cannot be walked to, so they stand as tiles and open like any folder. */}
      {places.length > 0 && (
        <ul className="glim-provider-pick" aria-label={text.places}>
          {places.map((p) => (
            <li key={p.path} style={pickTileStyle(p.mark) as CSSProperties | undefined}>
              <ReadmeButton
                brand="house"
                parts={[{ name: p.label, sub: p.sub, onClick: () => (p.whole ? onPick(p.path) : void go(p.path)) }]}
                mark={isTileMark(p.mark) ? <BrandMark svg={p.mark.svg} hover={p.mark.hover} /> : p.mark}
                markClass={pickMarkClass(p.mark)}
              />
            </li>
          ))}
        </ul>
      )}

      <GlyphField
        ref={search}
        className="glim-folder-search"
        glyph={<IconSearch />}
        type="search"
        label={text.search}
        placeholder={text.search}
        spellCheck={false}
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => used(e, folderSearchKey(e.key, query, list.current, () => setQuery("")))}
        after={
          query && (
            <IconButton
              tip={text.clear}
              glyph={<IconClose />}
              onClick={() => {
                setQuery("");
                search.current?.focus();
              }}
            />
          )
        }
      />
      <ul ref={list} className="glim-well glim-folder-list">
        {at?.path && (
          <li>
            <button type="button" className="glim-folder-row glim-folder-row--up" onKeyDown={rowKey} onClick={() => void go(at.parent ?? "")}>
              <IconBack />
              {text.up}
            </button>
          </li>
        )}
        {busy ? (
          <li className="glim-folder-note">
            <BusyRing size="small" delay={0} />
            {text.loading}
          </li>
        ) : listed.length === 0 ? (
          (at?.path || query) && <li className="glim-folder-note">{query && at?.entries.length ? text.none : text.empty}</li>
        ) : (
          listed.map((e) => (
            <li key={e.path}>
              <button type="button" className="glim-folder-row" onKeyDown={rowKey} onClick={() => void go(e.path)}>
                <span className="glim-folder-mark">
                  <IconFolder />
                </span>
                <span className="glim-folder-name">{e.name}</span>
                <span className="glim-folder-chevron" aria-hidden="true">
                  <IconForward />
                </span>
              </button>
            </li>
          ))
        )}
        {makeFolder && at?.path && !busy && naming === null && (
          <li>
            <button ref={newRow} type="button" className="glim-folder-row glim-folder-row--new" onKeyDown={rowKey} onClick={() => setNaming("")}>
              <IconAdd />
              {text.newFolder}
            </button>
          </li>
        )}
        {naming !== null && (
          <li className="glim-folder-naming">
            <input
              autoFocus
              className="glim-input glim-input--mono"
              aria-label={text.newFolder}
              placeholder={text.newFolder}
              spellCheck={false}
              autoComplete="off"
              value={naming}
              onChange={(e) => setNaming(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void create();
                // Escape gives up the name, not the whole window.
                else if (e.key === "Escape") giveUpName();
                else return;
                used(e, true);
              }}
            />
            <Button label={text.create} labelKey="add" glyph={<IconAdd />} disabled={naming.trim() === "" || busy} onClick={() => void create()} />
            <Button label={text.cancel} labelKey="common.cancel" glyph={<IconClose />} onClick={giveUpName} />
          </li>
        )}
      </ul>
    </Window>
  );
}
