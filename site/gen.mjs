// Reads the props tables and the colour tokens out of the packages, so the
// site documents what the components accept rather than what somebody wrote down.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";
import { readRules } from "../scripts/rules.mjs";

const core = new URL("../packages/core/", import.meta.url);
const reactSrc = new URL("../packages/react/src/", import.meta.url);
const out = new URL("./src/gen/", import.meta.url);
mkdirSync(out, { recursive: true });

const COMPONENTS = {
  Button: "react/Button.tsx",
  Toggle: "react/Toggle.tsx",
  Badge: "react/Badge.tsx",
  Card: "react/Card.tsx",
  ConfirmDialog: "react/ConfirmDialog.tsx",
  InfoBubble: "react/InfoBubble.tsx",
  IconTipButton: "react/IconTipButton.tsx",
  TextButton: "react/TextButton.tsx",
  ToastViewport: "react/Toast.tsx",
  Select: "react/Select.tsx",
  Combobox: "react/Combobox.tsx",
  MultiSelect: "react/MultiSelect.tsx",
  Slider: "react/Slider.tsx",
  WindowBar: "react/WindowBar.tsx",
  Selector: "react/Selector.tsx",
  NumberField: "react/NumberField.tsx",
  RateField: "react/RateField.tsx",
  SpeedUnitChoice: "react/SpeedUnitChoice.tsx",
  UnitField: "react/UnitField.tsx",
  RunStrip: "react/RunStrip.tsx",
  RunLegend: "react/RunLegend.tsx",
  RunsBand: "react/RunsBand.tsx",
  RunDays: "react/RunDays.tsx",
  FolderWindow: "react/FolderWindow.tsx",
  SidebarRow: "react/SidebarRow.tsx",
  SettingsNav: "react/SettingsNav.tsx",
  EmptyState: "react/EmptyState.tsx",
  Notice: "react/Notice.tsx",
  SubCard: "react/SubCard.tsx",
  EntryCard: "react/EntryCards.tsx",
  Window: "react/Window.tsx",
  WindowTabs: "react/WindowTabs.tsx",
  ActionColumn: "react/ActionColumn.tsx",
  ContextMenu: "react/ContextMenu.tsx",
  MenuBar: "react/MenuBar.tsx",
  Checkbox: "react/Checkbox.tsx",
  Kbd: "react/Kbd.tsx",
  Pill: "react/Pill.tsx",
  PasswordField: "react/PasswordField.tsx",
  ConfirmButton: "react/ConfirmButton.tsx",
  CopyField: "react/CopyField.tsx",
  Meter: "react/Meter.tsx",
  SavedSpace: "react/SavedSpace.tsx",
  ProgressBar: "react/ProgressBar.tsx",
  ColorPicker: "react/ColorPicker.tsx",
  HueChoice: "react/HueChoice.tsx",
  AccentChoice: "react/AccentChoice.tsx",
  ToneChoice: "react/ToneChoice.tsx",
  LanguagePicker: "react/LanguagePicker.tsx",
  RegionPicker: "react/RegionPicker.tsx",
  ColorChoice: "react/ColorChoice.tsx",
  LineColorChoice: "react/LineColorChoice.tsx",
  TextField: "react/TextField.tsx",
  TextArea: "react/TextField.tsx",
  FieldRow: "react/FieldRow.tsx",
  PathField: "react/PathField.tsx",
  Tree: "react/Tree.tsx",
  RowMark: "react/RowMark.tsx",
  ListGroupHead: "react/ListGroupHead.tsx",
  ListRow: "react/ListRow.tsx",
  ConnectionRow: "react/ConnectionRow.tsx",
  IconButton: "react/IconButton.tsx",
  GlyphField: "react/GlyphField.tsx",
  GlyphTile: "react/GlyphTile.tsx",
  Table: "react/Table.tsx",
  SignInCard: "react/SignInCard.tsx",
  SignInSceneChoice: "react/SignInSceneChoice.tsx",
  SignInTile: "react/SignInTile.tsx",
  NotifyCard: "react/NotifyCard.tsx",
  AutoBackupCard: "react/AutoBackupCard.tsx",
  EncryptionCard: "react/EncryptionCard.tsx",
  AppPasswordCard: "react/AppPasswordCard.tsx",
  ConflictSides: "react/ConflictSides.tsx",
  BackupCard: "react/BackupCard.tsx",
  RelayCard: "react/RelayCard.tsx",
  SignInReauthWindow: "react/SignInReauthWindow.tsx",
  Fortress: "react/Fortress.tsx",
  FortressPairing: "react/Fortress.tsx",
  FortressPhraseRow: "react/Fortress.tsx",
  FortressSwitchRow: "react/Fortress.tsx",
  FortressAppCard: "react/FortressAppCard.tsx",
  FortressDoubtWindow: "react/FortressAppCard.tsx",
  FortressStatusWindow: "react/FortressStatusWindow.tsx",
  InstanceCard: "react/InstanceCard.tsx",
  InstanceGroup: "react/InstanceGroup.tsx",
  ListCard: "react/ListCard.tsx",
  PageHead: "react/PageHead.tsx",
  SidebarCard: "react/SidebarCard.tsx",
  KindGlyph: "react/KindGlyph.tsx",
  RoleToggle: "react/RoleToggle.tsx",
  BusyRing: "react/BusyRing.tsx",
  SkeletonRow: "react/SkeletonRow.tsx",
  StatusSummary: "react/StatusSummary.tsx",
  Popover: "react/Popover.tsx",
  Sheet: "react/Sheet.tsx",
  ListTable: "react/ListTable.tsx",
  Collapsible: "react/Collapsible.tsx",
  Accordion: "react/Accordion.tsx",
  Avatar: "react/Avatar.tsx",
  Pagination: "react/Pagination.tsx",
  PinInput: "react/PinInput.tsx",
  TagsInput: "react/TagsInput.tsx",
  Steps: "react/Steps.tsx",
  Splitter: "react/Splitter.tsx",
  ScrollArea: "react/ScrollArea.tsx",
  FileUpload: "react/FileUpload.tsx",
  DatePicker: "react/DatePicker.tsx",
  Rating: "react/Rating.tsx",
  Timer: "react/Timer.tsx",
  TimePicker: "react/TimePicker.tsx",
  TimeRangePicker: "react/TimePicker.tsx",
  AngleSlider: "react/AngleSlider.tsx",
  SignaturePad: "react/SignaturePad.tsx",
  HoverCard: "react/HoverCard.tsx",
  Carousel: "react/Carousel.tsx",
  Marquee: "react/Marquee.tsx",
  Tour: "react/Tour.tsx",
  FloatingPanel: "react/FloatingPanel.tsx",
  PickerWindow: "react/PickerWindow.tsx",
};

const clean = (s) => s.replace(/\s+/g, " ").trim();

function docOf(node) {
  const jsdoc = node.jsDoc?.[0]?.comment;
  if (!jsdoc) return "";
  return clean(typeof jsdoc === "string" ? jsdoc : jsdoc.map((c) => c.text).join(""));
}

// A prop typed with a union from the core, such as ButtonTone, lists its values too.
const coreAliases = new Map();
for (const f of readdirSync(new URL("src/", core)).filter((f) => f.endsWith(".ts"))) {
  const src = ts.createSourceFile(f, readFileSync(new URL(`src/${f}`, core), "utf8"), ts.ScriptTarget.Latest, true);
  src.forEachChild((n) => {
    if (ts.isTypeAliasDeclaration(n)) coreAliases.set(n.name.text, n.type.getText(src));
  });
}

function propsOf(name, file) {
  const path = new URL(file.replace("react/", ""), reactSrc);
  const src = ts.createSourceFile(file, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  const aliases = new Map(coreAliases);
  const interfaces = new Map();
  let fn;
  src.forEachChild((n) => {
    if (ts.isTypeAliasDeclaration(n)) aliases.set(n.name.text, n.type.getText(src));
    if (ts.isInterfaceDeclaration(n)) interfaces.set(n.name.text, n);
    if (ts.isFunctionDeclaration(n) && n.name?.text === name) fn = n;
  });
  const param = fn.parameters[0];
  const defaults = new Map();
  if (ts.isObjectBindingPattern(param.name)) {
    for (const el of param.name.elements) {
      const key = (el.propertyName ?? el.name).getText(src);
      if (el.initializer) defaults.set(key, el.initializer.getText(src));
    }
  }
  let members;
  if (ts.isTypeLiteralNode(param.type)) members = param.type.members;
  else members = interfaces.get(param.type.getText(src).replace(/<.*>$/, "")).members;
  return members.filter(ts.isPropertySignature).map((m) => {
    const key = m.name.getText(src);
    const type = clean(m.type.getText(src));
    return {
      name: key,
      type,
      values: aliases.has(type) ? clean(aliases.get(type)) : undefined,
      required: !m.questionToken,
      default: defaults.get(key),
      doc: docOf(m),
    };
  });
}

const props = Object.fromEntries(Object.entries(COMPONENTS).map(([n, f]) => [n, { file: f, props: propsOf(n, f) }]));
writeFileSync(new URL("props.json", out), JSON.stringify(props, null, 1));

// The colour tokens of the theme block, in file order, each with the comment
// that stands above it.
const css = readFileSync(new URL("tokens.css", core), "utf8");
const themeAt = css.indexOf("[data-theme] {\n  /* Ground and surfaces");
const dark = css.slice(themeAt, css.indexOf("\n}", themeAt));
const tokens = [];
let comment = "";
let open = false;
for (const raw of dark.split("\n")) {
  let line = raw.trim();
  if (open || line.startsWith("/*")) {
    if (!open) comment = "";
    open = !line.includes("*/");
    comment = clean(comment + " " + line.replace(/^\/\*/, "").replace(/\*\/.*$/, ""));
    continue;
  }
  const t = line.match(/^(--[a-z0-9-]+):\s*([^;]+);/);
  if (t) {
    if (/^--(stone|accent|status|focus|field)/.test(t[1])) {
      tokens.push({ name: t[1], value: t[2], doc: comment });
    }
    comment = "";
  }
}
writeFileSync(new URL("tokens.json", out), JSON.stringify(tokens, null, 1));

// The theme layer imports "tailwindcss", which only resolves from in here.
writeFileSync(new URL("tailwind-theme.css", out), readFileSync(new URL("tailwind-theme.css", core)));
writeFileSync(new URL("tokens.css", out), css);

// The rules page renders them from docs/design-language.md, so the site cannot
// state a rule differently from the document.
const BLOB = "https://github.com/junkerderprovinz/glimstone/blob/main/";
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const target = (href) => (href.startsWith("#") ? `${BLOB}docs/design-language.md${href}` : href.startsWith("../") ? BLOB + href.slice(3) : href);
// Code spans are set aside first, so an asterisk inside one stays an asterisk.
const inline = (md) => {
  const codes = [];
  const marked = md.replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`);
  return escape(marked)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\[(.+?)\]\(([^)\s]+)\)/g, (_, text, href) => `<a href="${target(href)}" target="_blank" rel="noreferrer">${text}</a>`)
    .replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escape(codes[i])}</code>`);
};
const rules = readRules().map(({ number, title, blocks }) => ({
  number,
  title: inline(title),
  blocks: blocks.map((b) => {
    const item = /^- (\[ \] )?(.*)$/.exec(b);
    return item ? { item: inline(item[2]), check: Boolean(item[1]) } : { p: inline(b) };
  }),
}));
writeFileSync(new URL("rules.json", out), JSON.stringify(rules, null, 1));

// Filled by the test run; the site shows "not tested yet" until then.
const results = new URL("test-results.json", out);
if (!existsSync(results)) writeFileSync(results, JSON.stringify({ ranAt: null, rows: {} }));

console.log(`props for ${Object.keys(props).length} components, ${tokens.length} colour tokens, ${rules.length} rules`);
