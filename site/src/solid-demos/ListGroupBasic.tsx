import { batch, createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { dropRows, groupRows, moveRows, reorderList, type ListGroupPlace } from "@glimstone/core";
import { HueChoice, ListGroupHead, ListRow, Window, type ListRowMenu } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";
import { FOLDED, LIST_GROUPS, LIST_ITEMS, groupName, type DemoGroup, type DemoItem } from "../listGroupData";

// The heading of the items in no group, which keeps its node however the rows change.
const JOBS = Symbol("jobs");

export default function ListGroupBasic() {
  const [items, setItems] = createSignal(LIST_ITEMS);
  const [groups, setGroups] = createSignal(LIST_GROUPS);
  const [folded, setFolded] = createSignal<ReadonlySet<string>>(new Set(FOLDED));
  const [said, setSaid] = createSignal("");
  const [colouring, setColouring] = createSignal<string>();
  let list!: HTMLUListElement;
  const rows = createMemo(() => groupRows(items(), groups(), folded(), { loose: true }));
  // groupRows makes fresh rows on every change, so the list is keyed by what
  // stays: an item's id and its group's own object. Each keeps its node as it
  // moves, and that node is what reorderList holds and measures.
  const entries = createMemo(() => rows().map((row): string | DemoGroup | typeof JOBS => (row.kind === "item" ? row.id : row.group ? groups().find((g) => g.id === row.group)! : JOBS)));

  const place = (places: ListGroupPlace[]) => setItems(places.map((p): DemoItem => ({ ...items().find((i) => i.id === p.id)!, group: p.group || undefined })));
  const fold = (id: string, to: boolean) =>
    setFolded((was) => {
      const next = new Set(was);
      if (to) next.add(id);
      else next.delete(id);
      return next;
    });

  onMount(() => {
    onCleanup(
      reorderList(list, {
        items: () => [...list.children] as HTMLElement[],
        hold: true,
        takes: (held, over) => rows()[held]?.kind === "item" && rows()[over]?.kind === "head",
        onMove: (from, to) => {
          const next = moveRows(rows(), from, to, items(), groups(), folded());
          batch(() => {
            place(next.places);
            setGroups(next.groups);
          });
        },
        onDrop: (from, into) => {
          const item = rows()[from];
          const head = rows()[into];
          place(dropRows(rows(), from, into, items(), groups(), folded()));
          if (item?.kind === "item" && head?.kind === "head") setSaid(`${item.id} into ${head.group ? groupName(head.group) : "Jobs"}`);
        },
        onRest: (over) => {
          const head = rows()[over];
          if (head?.kind === "head") fold(head.group, false);
        },
      }),
    );
  });

  const menu = (id: string, name: string): ListRowMenu => ({
    label: "More",
    items: [
      { label: "Colour", glyph: <Glyph name="IconTabLook" />, onSelect: () => setColouring(id) },
      { label: "Rename", glyph: <Glyph name="IconPencil" />, onSelect: () => setSaid(`Rename ${name}`) },
      { label: "Delete group", glyph: <Glyph name="IconTrash" />, onSelect: () => setSaid(`Delete ${name}`) },
    ],
  });

  return (
    <div style={{ display: "grid", gap: "12px", width: "100%", "max-width": "560px" }}>
      <ul ref={list} class="glim-list-groups">
        <For each={entries()}>
          {(entry) => {
            if (typeof entry === "string") {
              return (
                <li>
                  <ListRow name={entry} tile={<Glyph name="IconFolder" />} />
                </li>
              );
            }
            if (entry === JOBS) {
              return (
                <ListGroupHead
                  name="Jobs"
                  items={items()
                    .filter((i) => !i.group)
                    .map((i) => i.state)}
                />
              );
            }
            const group = entry;
            // Made once per heading, since a Solid element is one DOM node and a prop that calls is read anew each time.
            const run = { label: "Run group", labelKey: "run", glyph: <Glyph name="IconPlay" />, onClick: () => setSaid(`Run ${group.name}`) };
            const more = menu(group.id, group.name);
            return (
              <ListGroupHead
                name={group.name}
                items={items()
                  .filter((i) => i.group === group.id)
                  .map((i) => i.state)}
                folded={folded().has(group.id)}
                onFold={(to) => {
                  fold(group.id, to);
                  setSaid(`${group.name} ${to ? "folded" : "open"}`);
                }}
                hue={group.hue}
                action={run}
                menu={more}
              />
            );
          }}
        </For>
      </ul>
      <Show when={colouring()}>
        {(id) => (
          <Window
            title={`Colour of ${groupName(id())}`}
            text={{ cancel: "Cancel", close: "Close" }}
            actions={[{ label: "Close", labelKey: "common.close", glyph: <Glyph name="IconClose" />, primary: true, wayOut: true }]}
            onClose={() => setColouring(undefined)}
          >
            <HueChoice
              label="Colour"
              value={groups().find((g) => g.id === id())?.hue}
              onChange={(hue) => setGroups((was) => was.map((g) => (g.id === id() ? { ...g, hue } : g)))}
            />
          </Window>
        )}
      </Show>
      <p data-hook="said" style={{ margin: "0", "min-height": "1.25rem", color: "var(--stone-text-sub)" }}>
        {said()}
      </p>
    </div>
  );
}
