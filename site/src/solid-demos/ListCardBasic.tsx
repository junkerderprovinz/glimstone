import { createSignal, For, Show } from "solid-js";
import { Button, FieldRow, FieldRowGroup, GlyphField, ListCard, ListRow, PathField, TextField, Toggle, Window } from "@glimstone/solid";
import { FOLDER_WINDOW_TEXT } from "@glimstone/core";
import { FOLDER_START, browseFolders, makeFolder } from "../folderData";
import { Glyph } from "../solid/glyph";
import { FOLDERS, WINDOW_TEXT } from "../pagePartsData";

// The folders come and go, and the services have none yet.
export default function ListCardBasic() {
  const [folders, setFolders] = createSignal(FOLDERS);
  const [filter, setFilter] = createSignal("");
  const [name, setName] = createSignal<string | null>(null);
  const [path, setPath] = createSignal(FOLDER_START);
  const [hidden, setHidden] = createSignal(false);
  const [said, setSaid] = createSignal("Nothing yet");
  const shown = () => folders().filter((f) => f.name.includes(filter()));
  return (
    <div style={{ display: "grid", gap: "32px", width: "100%", "padding-top": "12px" }}>
      <ListCard
        title="Folders"
        hint="Their subfolders are backed up too."
        empty={folders().length === 0}
        emptyTitle="No folders yet"
        art="empty-shares"
        search={<GlyphField glyph={<Glyph name="IconSearch" />} label="Filter folders" value={filter()} onInput={(e) => setFilter(e.currentTarget.value)} />}
        noMatch={shown().length === 0 ? "No folder matches" : undefined}
        onAdd={() => setName("")}
        addLabel="Add folder"
        hueIndex={0}
      >
        <For each={shown()}>
          {(f) => (
            <ListRow
              name={f.name}
              tile={<Glyph name="IconFolder" />}
              value={f.size}
              remove={{ label: "Remove", labelKey: "remove", onClick: () => setFolders((all) => all.filter((x) => x !== f)) }}
            />
          )}
        </For>
      </ListCard>
      <ListCard
        title="Services"
        empty
        emptyTitle="No services yet"
        hint="Messages go out through a service, such as mail or a chat."
        art="empty-notify"
        actions={<Button label="Import" labelKey="import" onClick={() => setSaid("Import")} />}
        onAdd={() => setSaid("Add")}
        hueIndex={1}
      />
      <output data-hook="said">{said()}</output>
      <Show when={name() !== null}>
        <Window
          title="Add folder"
          text={WINDOW_TEXT}
          closeOnBackdrop={!name()}
          actions={[
            {
              label: "Add",
              labelKey: "add",
              primary: true,
              disabled: !name()?.trim(),
              onClick: () => {
                setFolders((all) => [...all, { name: name()!.trim(), size: "0 B" }]);
              },
            },
          ]}
          onClose={() => setName(null)}
        >
          <FieldRowGroup>
            <FieldRow label="Name">
              <TextField width="medium" value={name() ?? ""} onInput={(e) => setName(e.currentTarget.value)} />
            </FieldRow>
            <FieldRow label="Folder">
              <PathField value={path()} onChange={setPath} folders={{ browse: browseFolders, makeFolder, text: FOLDER_WINDOW_TEXT }} text={{ pick: "Browse" }} />
            </FieldRow>
            <FieldRow label="Hidden files too">
              <Toggle checked={hidden()} onChange={setHidden} />
            </FieldRow>
          </FieldRowGroup>
        </Window>
      </Show>
    </div>
  );
}
