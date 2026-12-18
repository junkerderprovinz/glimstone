<script lang="ts">
  import { Button, Card, FolderWindow, type FolderWindowPlace } from "@glimstone/svelte";
  import { FOLDER_WINDOW_TEXT } from "@glimstone/core";
  import { FOLDER_ELSEWHERE, FOLDER_SILENT, FOLDER_START, browseFolders, makeFolder, pickedLine } from "../folderData";
  import { glyph } from "../svelte/glyph";

  const PLACES: FolderWindowPlace[] = [
    { path: "volume:wd-8f3a/", label: "Backup disk", sub: "USB drive", mark: glyph("IconTabStorage") },
    { path: "nas:", label: "Family NAS", sub: "SFTP", mark: glyph("IconServer") },
    { path: "cabin:", label: "Cabin Pi", sub: "SFTP", mark: glyph("IconServer") },
    { path: "/mnt/disks/usb", label: "USB stick", sub: "Not plugged in", mark: glyph("IconTabStorage"), whole: true },
  ];

  let start = $state<string | null>(null);
  let hidden = $state(false);
  let picked = $state<string | null>(null);
</script>

<Card title="Backup job" hueIndex={5}>
  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px">
    <Button label="Choose a folder" labelKey="open" onClick={() => (start = FOLDER_START)} />
    <Button label="Start somewhere unknown" labelKey="open" onClick={() => (start = FOLDER_ELSEWHERE)} />
    <Button label="Start on Cabin Pi" labelKey="open" onClick={() => (start = FOLDER_SILENT)} />
    <output>{pickedLine(picked)}</output>
    {#if start !== null}
      <FolderWindow
        path={start}
        browse={browseFolders}
        {makeFolder}
        places={PLACES}
        showHidden={hidden}
        onShowHiddenChange={(on) => (hidden = on)}
        text={FOLDER_WINDOW_TEXT}
        onPick={(path) => {
          start = null;
          picked = path;
        }}
        onClose={() => (start = null)}
      />
    {/if}
  </div>
</Card>
