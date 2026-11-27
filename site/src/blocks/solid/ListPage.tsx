import { createSignal, For, Match, onCleanup, Switch } from "solid-js";
import { Button, Card, EmptyState, ListRow, SkeletonRow, TextField } from "@glimstone/solid";
import { Glyph } from "../../solid/glyph";

interface Backup {
  name: string;
  size: string;
  failed?: boolean;
}

// The figure carries the row; the unit stands a step quieter after a narrow space.
function Size(props: { of: string }) {
  const parts = () => props.of.split(" ");
  return (
    <>
      {parts()[0]}
      {"\u202f"}
      <small>{parts()[1]}</small>
    </>
  );
}

export default function ListPage() {
  const [backups, setBackups] = createSignal<Backup[]>([
    { name: "appdata", size: "2.4 GB" },
    { name: "photos", size: "212 GB" },
    { name: "documents", size: "880 MB", failed: true },
  ]);
  const [filter, setFilter] = createSignal("");
  const [loading, setLoading] = createSignal(true);
  let added = 0;
  const done = setTimeout(() => setLoading(false), 900);
  onCleanup(() => clearTimeout(done));
  const shown = () => backups().filter((b) => b.name.includes(filter().trim().toLowerCase()));
  const add = () => {
    added++;
    setBackups((list) => [...list, { name: `backup-${added}`, size: "0 B" }]);
    setFilter("");
  };
  return (
    <div style={{ display: "grid", gap: "28px", width: "100%", "max-width": "640px" }}>
      <div style={{ display: "flex", "flex-wrap": "wrap", gap: "8px", "align-items": "center" }}>
        <TextField label="Filter" placeholder="Filter by name" width="grow" value={filter()} onInput={(e) => setFilter(e.currentTarget.value)} />
        <Button label="Add a backup" labelKey="add" tone="accent" size="key" onClick={add} />
      </div>
      <Card title="Backups">
        <Switch>
          <Match when={loading()}>
            <div role="group" aria-label="Backups" aria-busy="true">
              <SkeletonRow badge={false} value actions={1} />
              <SkeletonRow badge={false} value actions={1} />
              <SkeletonRow badge={false} value actions={1} />
            </div>
          </Match>
          <Match when={shown().length > 0}>
            <div style={{ display: "grid", gap: "2px" }}>
              <For each={shown()}>
                {(b) => (
                  <ListRow
                    name={b.name}
                    tile={<Glyph name="IconArchive" />}
                    status={b.failed ? { tone: "fail", label: "Failed" } : undefined}
                    value={<Size of={b.size} />}
                    menu={{
                      label: "More",
                      items: [
                        { label: "Show files", glyph: <Glyph name="IconFolderOpen" />, onSelect: () => {} },
                        { label: "Delete", glyph: <Glyph name="IconTrash" />, onSelect: () => setBackups((list) => list.filter((x) => x !== b)) },
                      ],
                    }}
                  />
                )}
              </For>
            </div>
          </Match>
          <Match when={backups().length > 0}>
            <EmptyState
              nested
              glyph={<Glyph name="IconFilter" />}
              title="No backups match the filter"
              action={<Button label="Clear the filter" labelKey={null} glyph={<Glyph name="IconClose" />} onClick={() => setFilter("")} />}
            />
          </Match>
          <Match when={true}>
            <EmptyState nested glyph={<Glyph name="IconArchive" />} title="No backups yet" hint="Add one, and the first run starts tonight." />
          </Match>
        </Switch>
      </Card>
    </div>
  );
}
