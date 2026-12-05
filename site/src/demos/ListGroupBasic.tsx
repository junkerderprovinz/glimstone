import { useEffect, useRef, useState } from "react";
import { dropRows, groupRows, moveRows, reorderList, type ListGroupPlace } from "@glimstone/core";
import { Card, HueChoice, ListGroupHead, Window, type ListRowMenu } from "@glimstone/react";
import { Glyph } from "../glyph";
import { FOLDED, LIST_GROUPS, LIST_ITEMS, groupName, type DemoItem } from "../listGroupData";

export default function ListGroupBasic() {
  const [items, setItems] = useState(LIST_ITEMS);
  const [groups, setGroups] = useState(LIST_GROUPS);
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set(FOLDED));
  const [said, setSaid] = useState("");
  const [colouring, setColouring] = useState<string>();
  const list = useRef<HTMLUListElement>(null);
  const rows = groupRows(items, groups, folded);
  const now = useRef({ rows, items, groups, folded });
  now.current = { rows, items, groups, folded };

  const place = (places: ListGroupPlace[]) =>
    setItems(places.map((p): DemoItem => ({ ...now.current.items.find((i) => i.id === p.id)!, group: p.group || undefined })));
  const fold = (id: string, to: boolean) =>
    setFolded((was) => {
      const next = new Set(was);
      if (to) next.add(id);
      else next.delete(id);
      return next;
    });

  useEffect(() => {
    const ul = list.current!;
    return reorderList(ul, {
      items: () => [...ul.children] as HTMLElement[],
      hold: true,
      takes: (held, over) => now.current.rows[held]?.kind === "item" && now.current.rows[over]?.kind === "head",
      onMove: (from, to) => {
        const { rows, items, groups, folded } = now.current;
        const next = moveRows(rows, from, to, items, groups, folded);
        place(next.places);
        setGroups(next.groups);
      },
      onDrop: (from, into) => {
        const { rows, items, groups, folded } = now.current;
        const item = rows[from];
        const head = rows[into];
        place(dropRows(rows, from, into, items, groups, folded));
        if (item?.kind === "item" && head?.kind === "head") setSaid(`${item.id} into ${groupName(head.group)}`);
      },
      onRest: (over) => {
        const head = now.current.rows[over];
        if (head?.kind === "head") fold(head.group, false);
      },
    });
  }, []);

  const move = (id: string, by: number) =>
    setGroups((was) => {
      const at = was.findIndex((g) => g.id === id);
      if (!was[at + by]) return was;
      const next = [...was];
      [next[at], next[at + by]] = [next[at + by]!, next[at]!];
      return next;
    });

  const menu = (id: string, name: string): ListRowMenu => ({
    label: "More",
    items: [
      { label: "Colour", glyph: <Glyph name="IconTabLook" />, onSelect: () => setColouring(id) },
      { label: "Rename", glyph: <Glyph name="IconPencil" />, onSelect: () => setSaid(`Rename ${name}`) },
      { label: "Delete group", glyph: <Glyph name="IconTrash" />, onSelect: () => setSaid(`Delete ${name}`) },
      { label: "Move up", glyph: <Glyph name="IconMoveUp" />, onSelect: () => move(id, -1) },
      { label: "Move down", glyph: <Glyph name="IconMoveDown" />, onSelect: () => move(id, 1) },
    ],
  });

  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 560 }}>
      <ul ref={list} className="glim-list-groups">
        {rows.map((row) => {
          if (row.kind === "item") {
            const path = <span style={{ color: "var(--stone-text-sub)", fontSize: "var(--text-subline)" }}>/mnt/user/{row.id}</span>;
            return (
              <li key={row.id} className={row.group ? "glim-list-group-item" : undefined}>
                {row.group ? (
                  <Card>
                    <span style={{ display: "grid", gap: 4 }}>
                      <strong>{row.id}</strong>
                      {path}
                    </span>
                  </Card>
                ) : (
                  <Card title={row.id}>{path}</Card>
                )}
              </li>
            );
          }
          const group = groups.find((g) => g.id === row.group)!;
          return (
            <ListGroupHead
              key={`group:${group.id}`}
              name={group.name}
              items={items.filter((i) => i.group === group.id).map((i) => i.state)}
              folded={folded.has(group.id)}
              onFold={(to) => {
                fold(group.id, to);
                setSaid(`${group.name} ${to ? "folded" : "open"}`);
              }}
              hue={group.hue}
              action={{ label: "Run group", labelKey: "run", glyph: <Glyph name="IconPlay" />, onClick: () => setSaid(`Run ${group.name}`) }}
              menu={menu(group.id, group.name)}
            />
          );
        })}
      </ul>
      {colouring && (
        <Window
          title={`Colour of ${groupName(colouring)}`}
          text={{ cancel: "Cancel", close: "Close" }}
          actions={[{ label: "Close", labelKey: "common.close", glyph: <Glyph name="IconClose" />, primary: true, wayOut: true }]}
          onClose={() => setColouring(undefined)}
        >
          <HueChoice
            label="Colour"
            value={groups.find((g) => g.id === colouring)?.hue}
            onChange={(hue) => setGroups((was) => was.map((g) => (g.id === colouring ? { ...g, hue } : g)))}
          />
        </Window>
      )}
      <p data-hook="said" style={{ margin: 0, minHeight: "1.25rem", color: "var(--stone-text-sub)" }}>
        {said}
      </p>
    </div>
  );
}
