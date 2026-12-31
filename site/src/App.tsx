import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { GLIMSTONE_VERSION, Badge, Button } from "@glimstone/react";
import logo from "../../.github/assets/logo.svg?raw";
import { Glyph } from "./glyph";
import { LookPanel, setLookPanel, useLookPanel } from "./lookPanel";
import { Landing } from "./landing/Landing";
import { crossFadePages, glide } from "./pageMotion";
import { BlocksPage } from "./pages/blocks";
import { Adopting, Glyphs, Introduction, Palette, Rules, TypeScale } from "./pages/guide";
import { Charts } from "./pages/charts";
import { Calibration } from "./pages/calibration";
import { GlossaryPage } from "./pages/glossary";
import { BehaviourGuide, ComboboxPage, MultiSelectPage, SelectPage, SliderPage } from "./pages/zag";
import { ColourEngine, DensityEngine, LabelEngine, LayoutEngine, MotionEngine, ShapeEngine } from "./pages/engines";
import { BusyRingPage, SkeletonRowPage } from "./pages/loading";
import { PopoverPage, SheetPage } from "./pages/overlay";
import { ListTablePage } from "./pages/lists";
import { FloatingPanelPage, ScrollAreaPage, SplitterPage } from "./pages/layout";
import { AngleSliderPage, DatePickerPage, FileUploadPage, PinInputPage, RatingPage, SignaturePadPage, TagsInputPage, TimePickerPage } from "./pages/inputs";
import { PaginationPage, RadioGroupPage, StepsPage, TabsPage, TourPage } from "./pages/navigation";
import { ListCardPage, PageHeadPage, SidebarCardPage } from "./pages/pageParts";
import { AvatarPage, CarouselPage, HoverCardPage, MarqueePage, TimerPage } from "./pages/display";
import { AccordionPage, CollapsiblePage } from "./pages/reading";
import {
  BadgePage,
  ButtonPage,
  CardPage,
  CheckboxPage,
  ColorPickerPage,
  HueChoicePage,
  AccentChoicePage,
  ToneChoicePage,
  LanguagePickerPage,
  RegionPickerPage,
  ColorChoicePage,
  LineColorChoicePage,
  ConfirmDialogPage,
  ConnectionRowPage,
  ActionColumnPage,
  ContextMenuPage,
  ConfirmButtonPage,
  CopyFieldPage,
  CryptoDonateDialogPage,
  EmptyStatePage,
  FieldRowPage,
  GlyphFieldPage,
  GlyphTilePage,
  IconButtonPage,
  IconTipPage,
  TextButtonPage,
  InfoBubblePage,
  InstanceCardPage,
  KbdPage,
  ListGroupPage,
  ListRowPage,
  MenuBarPage,
  MeterPage,
  SavedSpacePage,
  NumberFieldPage,
  RateFieldPage,
  SpeedUnitChoicePage,
  UnitFieldPage,
  RunDaysPage,
  RunsBandPage,
  RunStripPage,
  PasswordFieldPage,
  PathFieldPage,
  FolderWindowPage,
  PillPage,
  ProgressBarPage,
  RowMarkPage,
  SelectorPage,
  SettingsNavPage,
  SidebarRowPage,
  SignInCardPage,
  SignInScenePage,
  SignInTilePage,
  NoticePage,
  NotifyCardPage,
  AutoBackupCardPage,
  EncryptionCardPage,
  AppPasswordCardPage,
  ConflictSidesPage,
  BackupCardPage,
  RelayCardPage,
  FortressPage,
  StatusSummaryPage,
  SubCardPage,
  EntryCardsPage,
  TablePage,
  TextFieldPage,
  TreePage,
  TogglePage,
  ToastPage,
  WindowBarPage,
  PickerWindowPage,
  WindowPage,
} from "./pages/components";

interface Page {
  path: string;
  title: string;
  group: string;
  Comp: ComponentType;
  tag?: string;
}

const PAGES: Page[] = [
  { path: "/introduction", title: "Introduction", group: "Guide", Comp: Introduction },
  { path: "/blocks", title: "Blocks", group: "Guide", Comp: BlocksPage },
  { path: "/guide/adopting", title: "Adopting", group: "Guide", Comp: Adopting },
  { path: "/guide/rules", title: "Rules", group: "Guide", Comp: Rules },
  { path: "/guide/behaviour", title: "Behaviour", group: "Guide", Comp: BehaviourGuide },
  { path: "/guide/palette", title: "Palette", group: "Guide", Comp: Palette },
  { path: "/guide/charts", title: "Charts", group: "Guide", Comp: Charts },
  { path: "/guide/type", title: "Type scale", group: "Guide", Comp: TypeScale },
  { path: "/guide/glyphs", title: "Glyphs", group: "Guide", Comp: Glyphs },
  { path: "/guide/calibration", title: "Calibration", group: "Guide", Comp: Calibration },
  { path: "/guide/glossary", title: "Glossary", group: "Guide", Comp: GlossaryPage },
  { path: "/engines/colour", title: "Colour", group: "Engines", Comp: ColourEngine },
  { path: "/engines/shape", title: "Shape", group: "Engines", Comp: ShapeEngine },
  { path: "/engines/motion", title: "Motion", group: "Engines", Comp: MotionEngine },
  { path: "/engines/label", title: "Label", group: "Engines", Comp: LabelEngine },
  { path: "/engines/density", title: "Density", group: "Engines", Comp: DensityEngine },
  { path: "/engines/layout", title: "Layout", group: "Engines", Comp: LayoutEngine },
  { path: "/components/accordion", title: "Accordion", group: "Components", Comp: AccordionPage, tag: "Zag" },
  { path: "/components/action-column", title: "ActionColumn", group: "Components", Comp: ActionColumnPage },
  { path: "/components/angle-slider", title: "AngleSlider", group: "Components", Comp: AngleSliderPage, tag: "Zag" },
  { path: "/components/avatar", title: "Avatar", group: "Components", Comp: AvatarPage, tag: "Zag" },
  { path: "/components/badge", title: "Badge", group: "Components", Comp: BadgePage },
  { path: "/components/button", title: "Button", group: "Components", Comp: ButtonPage },
  { path: "/components/busy-ring", title: "BusyRing", group: "Components", Comp: BusyRingPage },
  { path: "/components/card", title: "Card", group: "Components", Comp: CardPage },
  { path: "/components/carousel", title: "Carousel", group: "Components", Comp: CarouselPage, tag: "Zag" },
  { path: "/components/checkbox", title: "Checkbox", group: "Components", Comp: CheckboxPage },
  { path: "/components/collapsible", title: "Collapsible", group: "Components", Comp: CollapsiblePage, tag: "Zag" },
  { path: "/components/color-picker", title: "ColorPicker", group: "Components", Comp: ColorPickerPage },
  { path: "/components/folder-window", title: "FolderWindow", group: "Components", Comp: FolderWindowPage },
  { path: "/components/hue-choice", title: "HueChoice", group: "Components", Comp: HueChoicePage },
  { path: "/components/accent-choice", title: "AccentChoice", group: "Components", Comp: AccentChoicePage },
  { path: "/components/tone-choice", title: "ToneChoice", group: "Components", Comp: ToneChoicePage },
  { path: "/components/color-choice", title: "ColorChoice", group: "Components", Comp: ColorChoicePage },
  { path: "/components/line-color-choice", title: "LineColorChoice", group: "Components", Comp: LineColorChoicePage },
  { path: "/components/combobox", title: "Combobox", group: "Components", Comp: ComboboxPage, tag: "Zag" },
  { path: "/components/confirm-dialog", title: "ConfirmDialog", group: "Components", Comp: ConfirmDialogPage },
  { path: "/components/connection-row", title: "ConnectionRow", group: "Components", Comp: ConnectionRowPage },
  { path: "/components/context-menu", title: "ContextMenu", group: "Components", Comp: ContextMenuPage },
  { path: "/components/confirm-button", title: "ConfirmButton", group: "Components", Comp: ConfirmButtonPage },
  { path: "/components/copy-field", title: "CopyField", group: "Components", Comp: CopyFieldPage },
  { path: "/components/crypto-donate-dialog", title: "CryptoDonateDialog", group: "Components", Comp: CryptoDonateDialogPage },
  { path: "/components/date-picker", title: "DatePicker", group: "Components", Comp: DatePickerPage, tag: "Zag" },
  { path: "/components/empty-state", title: "EmptyState", group: "Components", Comp: EmptyStatePage },
  { path: "/components/field-row", title: "FieldRow", group: "Components", Comp: FieldRowPage },
  { path: "/components/file-upload", title: "FileUpload", group: "Components", Comp: FileUploadPage, tag: "Zag" },
  { path: "/components/floating-panel", title: "FloatingPanel", group: "Components", Comp: FloatingPanelPage, tag: "Zag" },
  { path: "/components/fortress", title: "Fortress", group: "Components", Comp: FortressPage },
  { path: "/components/glyph-field", title: "GlyphField", group: "Components", Comp: GlyphFieldPage },
  { path: "/components/glyph-tile", title: "GlyphTile", group: "Components", Comp: GlyphTilePage },
  { path: "/components/hover-card", title: "HoverCard", group: "Components", Comp: HoverCardPage, tag: "Zag" },
  { path: "/components/icon-button", title: "IconButton", group: "Components", Comp: IconButtonPage },
  { path: "/components/icon-tip-button", title: "IconTipButton", group: "Components", Comp: IconTipPage },
  { path: "/components/text-button", title: "TextButton", group: "Components", Comp: TextButtonPage },
  { path: "/components/info-bubble", title: "InfoBubble", group: "Components", Comp: InfoBubblePage },
  { path: "/components/instance-card", title: "InstanceCard", group: "Components", Comp: InstanceCardPage },
  { path: "/components/kbd", title: "Kbd", group: "Components", Comp: KbdPage },
  { path: "/components/list-card", title: "ListCard", group: "Components", Comp: ListCardPage },
  { path: "/components/list-group", title: "ListGroupHead", group: "Components", Comp: ListGroupPage },
  { path: "/components/list-row", title: "ListRow", group: "Components", Comp: ListRowPage },
  { path: "/components/list-table", title: "ListTable", group: "Components", Comp: ListTablePage },
  { path: "/components/marquee", title: "Marquee", group: "Components", Comp: MarqueePage, tag: "Zag" },
  { path: "/components/menu-bar", title: "MenuBar", group: "Components", Comp: MenuBarPage },
  { path: "/components/meter", title: "Meter", group: "Components", Comp: MeterPage },
  { path: "/components/saved-space", title: "SavedSpace", group: "Components", Comp: SavedSpacePage },
  { path: "/components/multi-select", title: "MultiSelect", group: "Components", Comp: MultiSelectPage, tag: "Zag" },
  { path: "/components/notice", title: "Notice", group: "Components", Comp: NoticePage },
  { path: "/components/notify-card", title: "NotifyCard", group: "Components", Comp: NotifyCardPage },
  { path: "/components/page-head", title: "PageHead", group: "Components", Comp: PageHeadPage },
  { path: "/components/auto-backup-card", title: "AutoBackupCard", group: "Components", Comp: AutoBackupCardPage },
  { path: "/components/encryption-card", title: "EncryptionCard", group: "Components", Comp: EncryptionCardPage },
  { path: "/components/app-password-card", title: "AppPasswordCard", group: "Components", Comp: AppPasswordCardPage },
  { path: "/components/conflict-sides", title: "ConflictSides", group: "Components", Comp: ConflictSidesPage },
  { path: "/components/backup-card", title: "BackupCard", group: "Components", Comp: BackupCardPage },
  { path: "/components/relay-card", title: "RelayCard", group: "Components", Comp: RelayCardPage },
  { path: "/components/number-field", title: "NumberField", group: "Components", Comp: NumberFieldPage },
  { path: "/components/rate-field", title: "RateField", group: "Components", Comp: RateFieldPage },
  { path: "/components/unit-field", title: "UnitField", group: "Components", Comp: UnitFieldPage },
  { path: "/components/pagination", title: "Pagination", group: "Components", Comp: PaginationPage, tag: "Zag" },
  { path: "/components/password-field", title: "PasswordField", group: "Components", Comp: PasswordFieldPage },
  { path: "/components/path-field", title: "PathField", group: "Components", Comp: PathFieldPage },
  { path: "/components/picker-window", title: "PickerWindow", group: "Components", Comp: PickerWindowPage },
  { path: "/components/pill", title: "Pill", group: "Components", Comp: PillPage },
  { path: "/components/pin-input", title: "PinInput", group: "Components", Comp: PinInputPage, tag: "Zag" },
  { path: "/components/popover", title: "Popover", group: "Components", Comp: PopoverPage },
  { path: "/components/progress-bar", title: "ProgressBar", group: "Components", Comp: ProgressBarPage },
  { path: "/components/rating", title: "Rating", group: "Components", Comp: RatingPage, tag: "Zag" },
  { path: "/components/radio-group", title: "Radio group", group: "Components", Comp: RadioGroupPage, tag: "Selector" },
  { path: "/components/language-picker", title: "LanguagePicker", group: "Components", Comp: LanguagePickerPage, tag: "Zag" },
  { path: "/components/region-picker", title: "RegionPicker", group: "Components", Comp: RegionPickerPage, tag: "Zag" },
  { path: "/components/speed-unit-choice", title: "SpeedUnitChoice", group: "Components", Comp: SpeedUnitChoicePage },
  { path: "/components/row-mark", title: "RowMark", group: "Components", Comp: RowMarkPage },
  { path: "/components/run-days", title: "RunDays", group: "Components", Comp: RunDaysPage },
  { path: "/components/run-strip", title: "RunStrip", group: "Components", Comp: RunStripPage },
  { path: "/components/runs-band", title: "RunsBand", group: "Components", Comp: RunsBandPage },
  { path: "/components/scroll-area", title: "ScrollArea", group: "Components", Comp: ScrollAreaPage, tag: "Zag" },
  { path: "/components/select", title: "Select", group: "Components", Comp: SelectPage, tag: "Zag" },
  { path: "/components/selector", title: "Selector", group: "Components", Comp: SelectorPage },
  { path: "/components/settings-nav", title: "SettingsNav", group: "Components", Comp: SettingsNavPage },
  { path: "/components/sidebar-card", title: "SidebarCard", group: "Components", Comp: SidebarCardPage },
  { path: "/components/sheet", title: "Sheet", group: "Components", Comp: SheetPage },
  { path: "/components/sidebar-row", title: "SidebarRow", group: "Components", Comp: SidebarRowPage },
  { path: "/components/signature-pad", title: "SignaturePad", group: "Components", Comp: SignaturePadPage, tag: "Zag" },
  { path: "/components/sign-in-card", title: "SignInCard", group: "Components", Comp: SignInCardPage },
  { path: "/components/sign-in-scene", title: "SignInSceneChoice", group: "Components", Comp: SignInScenePage },
  { path: "/components/sign-in-tile", title: "SignInTile", group: "Components", Comp: SignInTilePage },
  { path: "/components/skeleton-row", title: "SkeletonRow", group: "Components", Comp: SkeletonRowPage },
  { path: "/components/slider", title: "Slider", group: "Components", Comp: SliderPage, tag: "Zag" },
  { path: "/components/splitter", title: "Splitter", group: "Components", Comp: SplitterPage, tag: "Zag" },
  { path: "/components/steps", title: "Steps", group: "Components", Comp: StepsPage, tag: "Zag" },
  { path: "/components/status-summary", title: "StatusSummary", group: "Components", Comp: StatusSummaryPage },
  { path: "/components/sub-card", title: "SubCard", group: "Components", Comp: SubCardPage },
  { path: "/components/entry-cards", title: "EntryCards", group: "Components", Comp: EntryCardsPage },
  { path: "/components/tags-input", title: "TagsInput", group: "Components", Comp: TagsInputPage, tag: "Zag" },
  { path: "/components/time-picker", title: "TimePicker", group: "Components", Comp: TimePickerPage },
  { path: "/components/timer", title: "Timer", group: "Components", Comp: TimerPage, tag: "Zag" },
  { path: "/components/toast", title: "Toast", group: "Components", Comp: ToastPage },
  { path: "/components/table", title: "Table", group: "Components", Comp: TablePage },
  { path: "/components/tabs", title: "Tabs", group: "Components", Comp: TabsPage, tag: "Selector" },
  { path: "/components/text-field", title: "TextField", group: "Components", Comp: TextFieldPage },
  { path: "/components/toggle", title: "Toggle", group: "Components", Comp: TogglePage },
  { path: "/components/tour", title: "Tour", group: "Components", Comp: TourPage, tag: "Zag" },
  { path: "/components/tree", title: "Tree", group: "Components", Comp: TreePage },
  { path: "/components/window", title: "Window", group: "Components", Comp: WindowPage },
  { path: "/components/window-bar", title: "WindowBar", group: "Components", Comp: WindowBarPage },
];
const GROUPS = ["Guide", "Engines", "Components"];

function readRoute() {
  const [path, query] = location.hash.replace(/^#/, "").split("?");
  return { path: path || "/", section: new URLSearchParams(query).get("s") };
}

function useRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const on = () => setRoute(readRoute());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return route;
}

function useToc(path: string) {
  const [items, setItems] = useState<{ id: string; text: string; depth: number }[]>([]);
  const [active, setActive] = useState("");
  useEffect(() => {
    const heads = [...document.querySelectorAll<HTMLElement>(".prose h2[id], .prose h3[id]")];
    setItems(heads.map((h) => ({ id: h.id, text: h.textContent ?? "", depth: h.tagName === "H3" ? 3 : 2 })));
    const onScroll = () => {
      let current = heads[0]?.id ?? "";
      for (const h of heads) if (h.getBoundingClientRect().top < 120) current = h.id;
      setActive(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [path]);
  return { items, active };
}

function Search({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const hits = useMemo(
    () => PAGES.filter((p) => (p.title + " " + p.group).toLowerCase().includes(q.toLowerCase())),
    [q],
  );
  const go = (p: Page) => {
    location.hash = p.path;
    onClose();
  };
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="window" role="dialog" aria-modal="true" aria-label="Search">
        <input
          autoFocus
          className="search-input"
          placeholder="Search the docs"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowDown") setSel((s) => Math.min(s + 1, hits.length - 1));
            if (e.key === "ArrowUp") setSel((s) => Math.max(s - 1, 0));
            if (e.key === "Enter" && hits[sel]) go(hits[sel]);
          }}
        />
        <div role="listbox" style={{ padding: "0.5rem 0" }}>
          {hits.map((p, i) => (
            <a
              key={p.path}
              role="option"
              aria-selected={i === sel}
              className="search-hit"
              href={`#${p.path}`}
              onClick={onClose}
              onMouseEnter={() => setSel(i)}
            >
              <span>{p.title}</span>
              <span style={{ color: "var(--stone-text-muted)", fontSize: 13 }}>{p.group}</span>
            </a>
          ))}
          {!hits.length && <p className="search-hit" style={{ color: "var(--stone-text-muted)" }}>Nothing found.</p>}
        </div>
      </div>
    </div>
  );
}

// The top navigation's sections, each lit while one of its pages is open.
const SECTIONS: { label: string; href: string; holds: (p: Page) => boolean }[] = [
  { label: "Docs", href: "#/introduction", holds: (p) => p.group === "Guide" && p.path !== "/blocks" },
  { label: "Blocks", href: "#/blocks", holds: (p) => p.path === "/blocks" },
  { label: "Engines", href: "#/engines/colour", holds: (p) => p.group === "Engines" },
  { label: "Components", href: "#/components/accordion", holds: (p) => p.group === "Components" },
];

export function App() {
  const { path, section } = useRoute();
  const home = path === "/";
  const page = PAGES.find((p) => p.path === path) ?? PAGES[0];
  const [search, setSearch] = useState(false);
  const look = useLookPanel();
  const [nav, setNav] = useState(false);
  const toc = useToc(home ? path : page.path);
  const index = PAGES.indexOf(page);
  const prev = PAGES[index - 1];
  const next = PAGES[index + 1];
  const sideNav = useRef<HTMLElement>(null);
  const topNav = useRef<HTMLElement>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  useEffect(crossFadePages, []);

  useEffect(() => {
    setNav(false);
    document.title = home ? "GlimStone" : `${page.title} · GlimStone`;
    if (section) document.getElementById(section)?.scrollIntoView({ block: "start" });
    else scrollTo({ top: 0 });
  }, [page, home, section]);

  useLayoutEffect(() => {
    const place = () => {
      glide(sideNav.current, '.nav-link[aria-current="page"]');
      glide(topNav.current, 'a[aria-current="page"]');
    };
    place();
    // The house font changes every entry's width once it has loaded.
    document.fonts.ready.then(place);
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [page, home, nav]);

  return (
    <>
      <header className="site-header">
        <button
          type="button"
          className="nav-toggle"
          aria-label="Menu"
          aria-expanded={nav}
          onClick={() => setNav((n) => !n)}
        >
          <Glyph name="IconMenu" />
        </button>
        <a href="#/" style={{ display: "flex", alignItems: "center", gap: 10, color: "inherit", textDecoration: "none" }}>
          <span className="logo" dangerouslySetInnerHTML={{ __html: logo }} />
          <strong style={{ fontSize: 16 }}>GlimStone</strong>
        </a>
        <span className="hide-narrow">
          <Badge size="small" tone="muted">
            {GLIMSTONE_VERSION}
          </Badge>
        </span>
        <nav className="site-topnav" aria-label="Sections" ref={topNav}>
          <span className="nav-mark" aria-hidden="true" />
          {SECTIONS.map((s) => (
            <a key={s.label} href={s.href} aria-current={!home && s.holds(page) ? "page" : undefined}>
              {s.label}
            </a>
          ))}
        </nav>
        <span style={{ flex: 1 }} />
        <button type="button" className="field search-trigger" onClick={() => setSearch(true)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", color: "var(--stone-text-muted)" }}>
          <Glyph name="IconSearch" />
          <span className="search-word">Search</span>
          <span className="kbd">Ctrl K</span>
        </button>
        <Button label="Look" labelKey="look" tone={look ? "accent" : "neutral"} onClick={() => setLookPanel(!look)} aria-expanded={look} />
        <a
          href="https://github.com/junkerderprovinz/glimstone"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub"
          title="GitHub"
          className="hide-narrow"
          style={{ color: "var(--stone-text-sub)", display: "inline-flex" }}
        >
          <Glyph name="IconGithub" size={20} />
        </a>
      </header>
      {home ? (
        <main className="landing" key="/">
          <Landing />
        </main>
      ) : (
        <div className="site-frame">
          <nav className={`site-nav${nav ? " open" : ""}`} aria-label="Docs" ref={sideNav}>
            <span className="nav-mark" aria-hidden="true" />
            {GROUPS.map((g) => (
              <div className="nav-group" key={g}>
                <span className="look-label" style={{ paddingInlineStart: 12 }}>
                  {g}
                </span>
                {PAGES.filter((p) => p.group === g).map((p) => (
                  <a key={p.path} className="nav-link" href={`#${p.path}`} aria-current={p === page ? "page" : undefined}>
                    {p.title}
                    {p.tag && (
                      <span style={{ marginInlineStart: "auto" }}>
                        <Badge size="small" tone="muted">{p.tag}</Badge>
                      </span>
                    )}
                  </a>
                ))}
              </div>
            ))}
          </nav>
          <main className="prose" key={page.path}>
            <span className="look-label">{page.group}</span>
            <h1>{page.title}</h1>
            <page.Comp />
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 64 }}>
              {prev ? (
                <a className="tile" href={`#${prev.path}`} style={{ flex: 1 }}>
                  <span className="look-label">Previous</span>
                  <strong>{prev.title}</strong>
                </a>
              ) : (
                <span />
              )}
              {next && (
                <a className="tile" href={`#${next.path}`} style={{ flex: 1, textAlign: "end" }}>
                  <span className="look-label">Next</span>
                  <strong>{next.title}</strong>
                </a>
              )}
            </div>
          </main>
          <aside className="site-toc" aria-label="On this page">
            {toc.items.length > 0 && (
              <>
                <span className="look-label">On this page</span>
                {toc.items.map((t) => (
                  <a
                    key={t.id}
                    className={`toc-link${t.id === toc.active ? " active" : ""}`}
                    style={t.depth === 3 ? { paddingInlineStart: 24 } : undefined}
                    href={`#${page.path}?s=${t.id}`}
                  >
                    {t.text}
                  </a>
                ))}
              </>
            )}
          </aside>
        </div>
      )}
      {search && <Search onClose={() => setSearch(false)} />}
      <LookPanel />
    </>
  );
}
