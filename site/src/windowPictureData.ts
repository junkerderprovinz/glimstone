// The demo window that asks before it deletes a backup, shared by the four frameworks.

export const PICTURE_TITLE = "Delete the backup Photos?";
export const PICTURE_SUB = "It frees 12 GB, and the files on your disk stay.";
export const PICTURE_HINT = "A backup holds copies only, so deleting it never touches your files.";
export const PICTURE_TEXT = { cancel: "Cancel", close: "Close" };

export const backupPicture = `<svg viewBox="0 0 136 96" width="136" height="96" fill="none" aria-hidden="true">
  <rect x="24" y="32" width="88" height="56" rx="10" style="fill: var(--stone-surface3)" />
  <rect x="16" y="16" width="104" height="22" rx="9" style="fill: var(--accent)" />
  <rect x="54" y="50" width="28" height="8" rx="4" style="fill: var(--stone-text-muted)" />
</svg>`;
