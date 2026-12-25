import { glyphArt, type GlyphDrawing } from "@glimstone/core";
import glyphs from "@glimstone/core/glyphs.json";
import lines from "@glimstone/core/glyphs-line.json";

export interface GlyphEntry {
  name: string;
  means: string;
  viewBox: string;
  svg: string;
}

export const GLYPHS = glyphs as GlyphEntry[];
export const glyphByName = new Map(GLYPHS.map((g) => [g.name, g]));
const lineByName = new Map((lines as { name: string; svg: string }[]).map((l) => [l.name, l]));

/** A glyph as its <svg> takes it, with its line drawing beside the filled one where it has one. */
export function glyphArtOf(name: string): GlyphDrawing | undefined {
  const g = glyphByName.get(name);
  return g && glyphArt(g, lineByName.get(name));
}

// The site's own label keys. A real app maps its translation keys the same way.
const KEYS: Record<string, string> = {
  save: "IconSave",
  delete: "IconTrash",
  remove: "IconTrash",
  test: "IconCheck",
  cancel: "IconClose",
  copy: "IconCopy",
  copied: "IconCheck",
  success: "IconCheck",
  confirm: "IconConfirm",
  refresh: "IconRetry",
  download: "IconDownload",
  upload: "IconUpload",
  export: "IconExport",
  import: "IconImport",
  add: "IconAdd",
  edit: "IconPencil",
  search: "IconSearch",
  settings: "IconGear",
  link: "IconLink",
  play: "IconPlay",
  pause: "IconPause",
  restore: "IconRestore",
  backup: "IconBackupNow",
  look: "IconTabLook",
  reset: "IconRefresh",
  open: "IconExternalLink",
  fortressJoin: "IconSignIn",
  fortressLeave: "IconSignOut",
  fortressShowPhrase: "IconKey",
  fortressChangePhrase: "IconRefresh",
  deviceServer: "IconServer",
  devicePc: "IconTabApp",
  deviceLaptop: "IconLaptop",
  devicePhone: "IconPhone",
  setPassword: "IconKey",
  removePassword: "IconKeyRevoke",
  twoFactor: "IconShieldOn",
  turnOff: "IconShieldOff",
  revoke: "IconKeyRevoke",
  block: "IconStop",
  unblock: "IconUnlock",
  passkey: "IconPasskey",
  apiToken: "IconCode",
  account: "IconAccounts",
};

/** The glyph a label key stands for, or undefined where the set has none. */
export function glyphNameFor(key: string): string | undefined {
  const name = KEYS[key] ?? `Icon${key.charAt(0).toUpperCase()}${key.slice(1)}`;
  return glyphByName.has(name) ? name : undefined;
}

/** The glyph on each density segment, wherever a density selector stands. */
export const DENSITY_GLYPHS = { compact: "IconRowCompact", normal: "IconRowMedium", airy: "IconRowComfortable" } as const;
