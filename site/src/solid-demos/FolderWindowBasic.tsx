import { createSignal, Show } from "solid-js";
import { Button, Card, FolderWindow, type FolderWindowPlace } from "@glimstone/solid";
import { FOLDER_WINDOW_TEXT } from "@glimstone/core";
import { FOLDER_ELSEWHERE, FOLDER_SILENT, FOLDER_START, browseFolders, makeFolder, pickedLine } from "../folderData";
import { Glyph } from "../solid/glyph";

const places = (): FolderWindowPlace[] => [
  { path: "volume:wd-8f3a/", label: "Backup disk", sub: "USB drive", mark: <Glyph name="IconTabStorage" /> },
  { path: "nas:", label: "Family NAS", sub: "SFTP", mark: <Glyph name="IconServer" /> },
  { path: "cabin:", label: "Cabin Pi", sub: "SFTP", mark: <Glyph name="IconServer" /> },
  { path: "/mnt/disks/usb", label: "USB stick", sub: "Not plugged in", mark: <Glyph name="IconTabStorage" />, whole: true },
];

export default function FolderWindowBasic() {
  const [start, setStart] = createSignal<string | null>(null);
  const [hidden, setHidden] = createSignal(false);
  const [picked, setPicked] = createSignal<string | null>(null);
  return (
    <Card title="Backup job" hueIndex={5}>
      <div style={{ display: "flex", "flex-wrap": "wrap", "align-items": "center", gap: "12px" }}>
        <Button label="Choose a folder" labelKey="open" onClick={() => setStart(FOLDER_START)} />
        <Button label="Start somewhere unknown" labelKey="open" onClick={() => setStart(FOLDER_ELSEWHERE)} />
        <Button label="Start on Cabin Pi" labelKey="open" onClick={() => setStart(FOLDER_SILENT)} />
        <output>{pickedLine(picked())}</output>
        <Show when={start()}>
          {(path) => (
            <FolderWindow
              path={path()}
              browse={browseFolders}
              makeFolder={makeFolder}
              places={places()}
              showHidden={hidden()}
              onShowHiddenChange={setHidden}
              text={FOLDER_WINDOW_TEXT}
              onPick={(p) => {
                setStart(null);
                setPicked(p);
              }}
              onClose={() => setStart(null)}
            />
          )}
        </Show>
      </div>
    </Card>
  );
}
