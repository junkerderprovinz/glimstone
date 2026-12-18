import { useState } from "react";
import { Button, Card, FolderWindow, type FolderWindowPlace } from "@glimstone/react";
import { FOLDER_WINDOW_TEXT } from "@glimstone/core";
import { FOLDER_ELSEWHERE, FOLDER_SILENT, FOLDER_START, browseFolders, makeFolder, pickedLine } from "../folderData";
import { Glyph } from "../glyph";

const PLACES: FolderWindowPlace[] = [
  { path: "volume:wd-8f3a/", label: "Backup disk", sub: "USB drive", mark: <Glyph name="IconTabStorage" /> },
  { path: "nas:", label: "Family NAS", sub: "SFTP", mark: <Glyph name="IconServer" /> },
  { path: "cabin:", label: "Cabin Pi", sub: "SFTP", mark: <Glyph name="IconServer" /> },
  { path: "/mnt/disks/usb", label: "USB stick", sub: "Not plugged in", mark: <Glyph name="IconTabStorage" />, whole: true },
];

export default function FolderWindowBasic() {
  const [start, setStart] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <Card title="Backup job" hueIndex={5}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <Button label="Choose a folder" labelKey="open" onClick={() => setStart(FOLDER_START)} />
        <Button label="Start somewhere unknown" labelKey="open" onClick={() => setStart(FOLDER_ELSEWHERE)} />
        <Button label="Start on Cabin Pi" labelKey="open" onClick={() => setStart(FOLDER_SILENT)} />
        <output>{pickedLine(picked)}</output>
        {start !== null && (
          <FolderWindow
            path={start}
            browse={browseFolders}
            makeFolder={makeFolder}
            places={PLACES}
            showHidden={hidden}
            onShowHiddenChange={setHidden}
            text={FOLDER_WINDOW_TEXT}
            onPick={(path) => {
              setStart(null);
              setPicked(path);
            }}
            onClose={() => setStart(null)}
          />
        )}
      </div>
    </Card>
  );
}
