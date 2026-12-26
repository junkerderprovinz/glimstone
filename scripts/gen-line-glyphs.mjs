// Writes packages/core/glyphs-line.json, the line set the glyph engine shows
// under data-glyphs="line": for every glyph in glyphs.json that has one, the
// Lucide drawing that means the same, on Lucide's 24-unit grid, or one drawn
// for GlimStone on that grid where Lucide has none. A glyph left out of both
// tables keeps its filled drawing in both styles, and so does every brand
// mark. With --check it only says whether the file is current.
//
// Run from the repository root: node scripts/gen-line-glyphs.mjs [--check]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "packages/core/glyphs-line.json");
const icons = join(dirname(createRequire(import.meta.url).resolve("lucide-static/package.json")), "icons");
const glyphs = JSON.parse(readFileSync(join(root, "packages/core/glyphs.json"), "utf8"));

// The GlimStone glyph, without its Icon prefix, and the Lucide icon that means the same.
// GlyphsFilled has none: the Filled tile of the glyph style selector has to stay
// solid under the line style, or the two tiles would look alike there.
const LINE = {
  Eye: "eye", EyeOff: "eye-off", Refresh: "rotate-ccw", Retry: "refresh-cw", Upload: "upload", Import: "import", Download: "download",
  Export: "file-output", Search: "search", Play: "play", Pause: "pause", Resume: "step-forward", Stop: "square", Power: "power", Sleep: "moon-star",
  Trash: "trash-2", TrashFiles: "file-x", Empty: "list-x", Add: "plus", Close: "x", WindowMinimise: "minus", WindowMaximise: "square",
  WindowRestore: "copy", Pencil: "pencil", Note: "sticky-note", Copy: "copy", Check: "check", Confirm: "circle-check", Reject: "circle-x", Apply: "check-check",
  Undo: "undo-2", Link: "link", Unlink: "unlink", Key: "key-round", Fingerprint: "fingerprint", KeyRevoke: "key-square", ForgotPassword: "key-round", SignIn: "log-in",
  SignOut: "log-out", Info: "info", Help: "circle-help", More: "ellipsis", Menu: "menu", Save: "save", Unlock: "lock-open", Prune: "scissors",
  Compact: "shrink", Compute: "calculator", Back: "arrow-left", Forward: "arrow-right", Latest: "chevrons-down", First: "chevrons-up",
  MoveUp: "arrow-up", MoveDown: "arrow-down", Move: "move", Expand: "chevron-down", Collapse: "chevron-up", SelectAll: "square-check-big",
  ClearSelection: "square-x", Compare: "git-compare", KeepBoth: "copy-plus", KeepLeft: "arrow-left-to-line", KeepRight: "arrow-right-to-line",
  Merge: "merge", Filter: "funnel", Pin: "pin", Priority: "arrow-up-narrow-wide", Grip: "grip-vertical", ExternalLink: "external-link",
  Warning: "triangle-alert", Bolt: "zap", Mail: "mail", SendTest: "send", Coffee: "coffee", ShieldOn: "shield-check", ShieldOff: "shield-off",
  CompressOff: "file", CompressAuto: "file-archive", CompressMax: "archive", Code: "code", Moon: "moon", Sun: "sun", ThemeSystem: "sun-moon",
  CornerRound: "circle", CornerSoft: "square-round-corner", CornerSquare: "square", CornerLeaf: "leaf", MotionOff: "circle-off",
  MotionSubtle: "wind", MotionWild: "tornado", MotionStorm: "cloud-lightning", LabelText: "type", LabelTextGlyph: "text-cursor-input",
  LabelGlyph: "image", LabelReactive: "mouse-pointer-click", RowCompact: "rows-4", RowMedium: "rows-3", RowComfortable: "rows-2",
  LayoutCards: "gallery-vertical-end", LayoutFlat: "text-align-start",
  ToneNeutral: "square", ToneSoft: "square-dot", ToneStrong: "square-square",
  LightOff: "lightbulb-off", LightEdge: "square-dashed-top-solid", LightGlow: "sparkle", LightStone: "gem", GlyphsLine: "droplet",
  AccentSystem: "wand-sparkles", Gear: "settings", Dashboard: "layout-dashboard", Folder: "folder", FolderOpen: "folder-open",
  FolderAdd: "folder-plus", Archive: "archive", FileVideo: "file-video-camera", FileAudio: "file-music", FileImage: "file-image",
  FileSubtitles: "captions", FileText: "file-text", File: "file", Fleet: "boxes", Collector: "inbox", Accounts: "users", Network: "network",
  Phone: "smartphone", Server: "server", Laptop: "laptop", Browser: "app-window", App: "app-window-mac", Modules: "blocks", Captcha: "bot",
  Containers: "container", VM: "monitor", Files: "files", Receiver: "cloud-download", BackupNow: "hard-drive-upload", Restore: "rotate-ccw",
  Sync: "refresh-ccw", Recovery: "life-buoy", Live: "radio", Config: "file-cog", ViewSimple: "layout-list", ViewAdvanced: "layout-grid", ViewList: "list",
  Flash: "usb", Cloud: "cloud", Local: "hard-drive", Database: "database", ZFS: "layers", Anomalies: "activity",
  TabGeneral: "sliders-horizontal", TabLook: "palette", TabSecurity: "shield", TabAdvanced: "wrench", TabApp: "smartphone",
  TabApps: "layout-grid", TabSystem: "cpu", TabStorage: "hard-drive", TabRetention: "history", TabIntegrity: "badge-check",
  TabRecovery: "life-buoy", TabOffsite: "cloud-upload", Schedules: "calendar-clock", Notifications: "bell", Sliders: "sliders-vertical",
  Diagnostics: "stethoscope", Keyboard: "keyboard", Paste: "clipboard-paste", Sort: "arrow-up-down", FolderUp: "folder-up",
  Health: "heart-pulse", Queued: "list-ordered", CaptchaTimer: "timer", Resolvers: "gauge", WhatsNew: "sparkles", MailOpen: "mail-open",
  Manual: "book-open", ManualOpen: "book-open-text", Star: "star", StopAsking: "message-circle-off", Cookies: "cookie", Log: "scroll-text",
  Install: "package-plus", Update: "refresh-cw", UpToDate: "circle-check-big", UpdateAvailable: "circle-arrow-up", ResetArrow: "rotate-ccw",
  FileRaw: "camera", FileDesign: "pen-tool", FilePlaylist: "list-music", FilePdf: "file-text", FileDoc: "file-type",
  FileSheet: "file-spreadsheet", FileSlides: "presentation", Book: "book", Disc: "disc", FileProgram: "package", Font: "type", Hash: "hash",
  Magnet: "magnet", Cube: "box", Calendar: "calendar", Clock: "clock", Hourglass: "hourglass",
};

// Drawn in Lucide's manner, with every two lines at least three units apart,
// so they stay apart at the line set's stroke width.
const DRAWN = {
  // An M.2 stick: the key notch on the left, the screw notch on the right, two chips.
  Nvme:
    '<path d="M4 7h16a2 2 0 0 1 2 2v1.6a1.4 1.4 0 0 0 0 2.8v1.6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1.5h1.5v-3H2V9a2 2 0 0 1 2-2z" />' +
    '<rect width="4" height="4" x="6.5" y="10" rx=".5" /><rect width="4" height="4" x="13.5" y="10" rx=".5" />',
  // Two versions, the front one marked because a choice waits on it.
  Conflict:
    '<path d="M4 17V5a2 2 0 0 1 2-2h11" /><rect width="14" height="16" x="8" y="6" rx="2" /><path d="M15 10v5" /><path d="M15 18.5h.01" />',
  // A phone holding a key, its left edge open where the key's bow reaches in.
  Passkey:
    '<path d="M9 7V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-3" /><circle cx="6" cy="12" r="3.5" /><path d="M9.5 12H16" /><path d="M12.5 12v2.5" /><path d="M16 12v3" />',
  // A screen beside its tower, the tower with a drive slot and a power light.
  Desktop:
    '<rect width="12" height="9" x="2" y="6" rx="2" /><path d="M8 15v4" /><path d="M5 19h6" /><rect width="5" height="14" x="17" y="5" rx="1.5" /><path d="M19 9h1" /><path d="M19.5 16h.01" />',
};

const names = new Set(glyphs.map((g) => g.name));
const entries = Object.entries(LINE).map(([name, icon]) => {
  if (!names.has(`Icon${name}`)) throw new Error(`no glyph Icon${name} in glyphs.json`);
  const file = join(icons, `${icon}.svg`);
  if (!existsSync(file)) throw new Error(`Lucide has no ${icon}`);
  const svg = readFileSync(file, "utf8")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("");
  return { name: `Icon${name}`, source: `Lucide ${icon}`, svg };
});
for (const [name, svg] of Object.entries(DRAWN)) {
  if (!names.has(`Icon${name}`)) throw new Error(`no glyph Icon${name} in glyphs.json`);
  entries.push({ name: `Icon${name}`, source: "Drawn for GlimStone", svg });
}
// In the order of glyphs.json, so a diff of the two lines up.
const order = new Map(glyphs.map((g, i) => [g.name, i]));
entries.sort((a, b) => order.get(a.name) - order.get(b.name));

const text = JSON.stringify(entries, null, 1) + "\n";
if (process.argv.includes("--check")) {
  const current = existsSync(out) ? readFileSync(out, "utf8") : "";
  if (current !== text) {
    console.error("packages/core/glyphs-line.json is out of date; run node scripts/gen-line-glyphs.mjs");
    process.exit(1);
  }
  console.log("glyphs-line.json is current");
} else {
  writeFileSync(out, text);
  console.log(`wrote ${entries.length} line glyphs`);
}
