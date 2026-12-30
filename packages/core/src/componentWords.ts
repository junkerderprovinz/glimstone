// The words the components bring along, as one table a language.
// GlimStone carries them in every language the glossary (@glimstone/terms)
// holds, in componentLocales/, one module a language, so an app can load just
// its own. A sentence that names a value carries it as a placeholder, and one
// that counts carries the plural forms of its language.

import type { ConfirmButtonText } from "./confirmButton.ts";
import type { InstanceCardText } from "./instanceCard.ts";
import type { ListCardText, PageHeadText, SidebarCardText } from "./pageParts.ts";
import type { RoleToggleText } from "./roleToggle.ts";
import type { SignInSceneText } from "./signInSceneChoice.ts";
import type { Plural } from "./fortressText.ts";
import type { DateView } from "./datePicker.ts";
import type { FileRefusal } from "./fileUpload.ts";
import type { ColorPickerPanelText } from "./colorPicker.ts";
import type { HueChoiceText } from "./hueChoice.ts";

export interface ComponentWords {
  pagination: {
    label: string;
    previous: string;
    next: string;
    /** "{page}" and "{pages}". */
    page: string;
  };
  pinInput: {
    /** "{index}" and "{length}". */
    cell: string;
  };
  tagsInput: {
    /** Each with "{tag}". */
    remove: string;
    added: string;
    selected: string;
    removed: string;
  };
  multiSelect: {
    /** "{item}". */
    remove: string;
    empty: string;
    toggle: string;
    search: string;
  };
  steps: { back: string; next: string; finish: string };
  splitter: { resize: string };
  fileUpload: {
    drop: string;
    /** "{name}". */
    remove: string;
    /** Each with "{name}". */
    refused: Record<FileRefusal, string>;
  };
  datePicker: {
    placeholder: string;
    calendar: string;
    previous: Record<DateView, string>;
    next: Record<DateView, string>;
    zoomOut: string;
  };
  rating: {
    /** By the number of stars, with "{value}" and "{count}". */
    star: Plural;
  };
  timer: {
    start: string;
    pause: string;
    resume: string;
    reset: string;
    hours: Plural;
    minutes: Plural;
    seconds: Plural;
  };
  carousel: {
    previous: string;
    next: string;
    /** "{index}" and "{count}". */
    slide: string;
    /** "{index}". */
    goTo: string;
  };
  marquee: { pause: string; resume: string };
  tour: {
    back: string;
    next: string;
    close: string;
    /** Ends the tour from any step but the last. */
    skip: string;
    /** "{step}" and "{steps}". */
    progress: string;
  };
  floatingPanel: { minimize: string; maximize: string; restore: string; close: string };
  signaturePad: { area: string; clear: string };
  passwordField: { show: string; hide: string; confirm: string; mismatch: string; again: string };
  timePicker: { hour: string; minute: string; start: string; end: string; to: string };
  autoBackupCard: {
    title: string;
    /** "{app}". */
    hint: string;
    /** The switch's name for a screen reader. */
    on: string;
    /** The status band's heading while the switch is on, and while it is off. */
    running: string;
    stopped: string;
    /** "{when}", a time before now such as "3 hours ago". */
    last: string;
    /** The status line while there is no copy yet. */
    none: string;
    /** When the next copy is due, after the last: each with "{at}", the time of day, and nextOn with "{day}" too. */
    nextToday: string;
    nextTomorrow: string;
    nextOn: string;
    /** Under the bar of copies, with "{count}" and "{keep}". */
    kept: string;
    /** The fields' names for a screen reader, and the short labels the tiles and the folder row show. */
    everyDays: string;
    everyDaysShort: string;
    /** An (i) beside a tile's label, for an app with something to add to it, with "{app}" in the first two. */
    everyDaysHint?: string;
    at: string;
    atShort: string;
    atHint?: string;
    keep: string;
    keepShort: string;
    keepHint?: string;
    folder: string;
    folderShort: string;
    /** "{app}". */
    folderHint: string;
    pick: string;
    /** The protection band's heading while a password is set, with the line for the credentials going in or staying out. */
    guarded: string;
    carried: string;
    leftOut: string;
    /** The protection band while no password is set. */
    open: string;
    /** "{place}", where the password is set. The credentials switch refuses with the same line. */
    openHint: string;
    /** The band of an app that locks the copies with its own key, with "{app}". */
    sealed: string;
    /** "{app}". */
    sealedHint: string;
    /** The band of an app that leaves the copies unlocked. */
    unlocked: string;
    /** Why the folder matters while the copies are unlocked, with "{app}". */
    unlockedHint: string;
    /** The switch that takes the stored credentials into backups and exports: its name for a screen reader, and the short label beside it. */
    credentials: string;
    credentialsShort: string;
    /** Why the switch stays off in an app that leaves the copies unlocked, with "{app}". */
    credentialsUnlocked: string;
  };
  /** The speed limit field: its two units, the empty field, and the timetable it cannot step. */
  rateField: { kb: string; mb: string; none: string; timetable: string; plain: string };
  /** The run strip, its legend, the band over a month of runs and the history by day. */
  runs: {
    /** Each kind of run as the legend names it, read after a count too. */
    marks: { ok: string; fail: string; warn: string; stopped: string };
    order: string;
    /** A strip that holds no run yet. */
    none: string;
    /** One kind counted in the strip's name, with "{count}" and "{mark}". */
    tally: string;
    /** Counted by the days of the window, with "{runs}" for the runs worded by `runs`. */
    window: Plural;
    failedOf: Plural;
    /** "{day}" and "{time}". */
    last: string;
    ran: string;
    failed: string;
    today: string;
    yesterday: string;
    runs: Plural;
    nothingToday: string;
    /** A time of day, with "{time}". */
    clock: string;
    unchanged: string;
    /** The row a busy day folds its quiet runs into, with or without other runs above it. */
    moreQuiet: Plural;
    allQuiet: Plural;
    show: string;
    hide: string;
    badges: { running: string; stopped: string };
  };
  /** The badge of a connection row by how its last check went: reached, not checked yet, not reached, and reached with a limit. */
  connectionRow: { ok: string; unchecked: string; fail: string; warn: string };
  /** The two lines under a space meter: "{used}", and "{free}" of "{total}". */
  spaceMeter: { used: string; free: string };
  /** The sentence under the bars of saved space: what several take "{together}", what they would take "{apart}", and what is "{saved}". */
  savedSpace: { sentence: string };
  /** The two versions of a file in conflict: each side's name and values, its button, and keeping both under them. */
  conflictSides: {
    left: string;
    right: string;
    /** The badge on the side changed last. */
    newer: string;
    size: string;
    /** Where the size stands while it is not known yet. */
    sizeUnknown: string;
    changed: string;
    /** The file's name on that side now. */
    namedNow: string;
    /** The button inside each side, and its bubble with "{side}", the side's place or its name. */
    keep: string;
    keepSide: string;
    keepBoth: string;
    /** Under Keep both files: what happens to the version not kept. */
    otherToTrash: string;
  };
  folderWindow: {
    title: string;
    /** The band that names the folder the window would hand over. */
    selected: string;
    /** The band at the top of the tree, and the name of the places' tiles. */
    places: string;
    search: string;
    clear: string;
    /** The search found no folder in a folder that has some. */
    none: string;
    up: string;
    loading: string;
    empty: string;
    /** "{place}": a drive or a remote that did not answer, and what to check before trying again. */
    noAnswer: string;
    /** The button beside noAnswer that asks the place once more. */
    retry: string;
    newFolder: string;
    create: string;
    hidden: string;
    choose: string;
    cancel: string;
    close: string;
  };
  backupCard: {
    title: string;
    /** "{app}". */
    hint: string;
    export: string;
    import: string;
    /** The export window's question. */
    exportAsk: string;
    /** Under the question: what the optional password does. */
    exportHint: string;
    password: string;
    /** The import window's question, with "{file}". */
    importAsk: string;
    /** Under the password field while the file picked is locked. */
    locked: string;
    wrongPassword: string;
    cancel: string;
    /** The export window's switch that seals the file with the app's key, with "{app}". */
    seal: string;
    /** "{app}". */
    sealHint: string;
    /** The question over the app's check of a picked file, with "{file}". */
    reportAsk: string;
  };
  encryptionCard: {
    title: string;
    /** "{app}". */
    hint: string;
    /** The band's heading and line while everything is encrypted. */
    on: string;
    onLine: string;
    /** The heading without encryption, with the line for no password and for one nobody has signed in with yet. Both lines take "{app}". */
    off: string;
    offLine: string;
    signInLine: string;
    /** Encrypted, but with the key in clear beside it. The line takes "{app}". */
    readable: string;
    readableLine: string;
    codes: string;
    codesHint: string;
    /** The hint where one set of codes also stands in for the second factor. */
    codesHintAll: string;
    /** "{count}". */
    codesLeft: string;
    codesNone: string;
    /** The button without codes, and with some that new ones replace. */
    codesNew: string;
    codesAgain: string;
    /** The field that asks for the password before new codes while the sign-in is off. */
    current: string;
    wrong: string;
    /** Too many wrong passwords, so the app wants a short wait. */
    throttled: string;
    cancel: string;
    /** Above the new codes in their window. */
    codesText: string;
    /** The same line for that one set. */
    codesTextAll: string;
    copy: string;
    copied: string;
    download: string;
    saved: string;
  };
  /** The picker of the sign-in screens: its name, and the plain card, the logo in cut paper, in loose particles and in stained glass. */
  signInScene: SignInSceneText;
  signInSwitch: {
    title: string;
    label: string;
    /** "{app}". */
    hint: string;
    /** Under the switch while it is off, with "{app}". */
    off: string;
  };
  appPasswordCard: {
    title: string;
    /** "{app}". */
    hint: string;
    /** The empty state without a password, and the row's value with one. */
    none: string;
    set: string;
    add: string;
    change: string;
    remove: string;
    current: string;
    next: string;
    save: string;
    /** Under a new password shorter than the app suggests, with "{min}". */
    short: string;
    wrong: string;
    /** What goes with the password, with "{app}". */
    removeText: string;
    cancel: string;
  };
  versionCard: {
    title: string;
    /** An (i) beside the title, for an app with something to add to it, with "{app}". */
    hint?: string;
    whatsNew: string;
    check: string;
    checking: string;
    unchecked: string;
    current: string;
    /** "{when}", a time before now such as "3 minutes ago". */
    checked: string;
    /** "{version}". */
    available: string;
    failed: string;
    /** "{percent}". */
    downloading: string;
    /** "{version}". */
    ready: string;
    update: string;
    /** "{version}". */
    restart: string;
    guide: string;
    plugins: string;
    /** "{store}". */
    store: string;
    anyStore: string;
    direct: string;
    auto: string;
    /** "{app}". */
    autoHint: string;
    /** "{version}". */
    unreleased: string;
  };
  componentsCard: {
    title: string;
    /** An (i) beside the title, for an app with something to add to it, with "{app}". */
    hint?: string;
    auto: string;
    /** "{app}". */
    autoHint: string;
    update: string;
    design: string;
    installer: string;
    /** "{version}". */
    unreleased: string;
  };
  settingsNav: {
    /** Heard after a page is moved from the keyboard, with "{page}", "{index}" and "{count}". */
    moved: string;
    /** The button an app offers to put the pages back in its own order. */
    resetOrder: string;
  };
  listGroup: {
    /** Each with "{group}". */
    fold: string;
    unfold: string;
    empty: string;
    /** Each with "{fine}" and "{total}". */
    running: string;
    failed: string;
    fine: string;
  };
  colorPicker: ColorPickerPanelText;
  hueChoice: HueChoiceText;
  /** The word for the device's own colour. The accent row takes the rest from hueChoice. */
  accentChoice: { system: string };
  notice: {
    /** The name of the cross that dismisses a notice. */
    dismiss: string;
    /** The button an app offers in its settings to bring every dismissed notice back. */
    restore: string;
  };
  /** The questions an armed confirm button asks, and what a screen reader hears after one. */
  confirmButton: ConfirmButtonText;
  /** The line of a role toggle that is off, the question of an armed one, and what a screen reader hears after it. */
  roleToggle: RoleToggleText;
  /** The one button of an instance card. */
  instanceCard: InstanceCardText;
  /** The button at the foot of a list card. */
  listCard: ListCardText;
  /** The names of the two buttons of a page's head. */
  pageHead: PageHeadText;
  /** The card that puts a module's page into the sidebar: its heading and the switch. */
  sidebarCard: Omit<SidebarCardText, "open">;
  /** The look setting that draws what lies on a card as surfaces of its own or not. */
  layout: { label: string; cards: string; flat: string; hint: string };
  /** The word for the first swatch of the ground tone row, which follows the accent. The row takes the rest from hueChoice. */
  toneChoice: { follow: string };
  /** The word for the first swatch of a graph line's colour row, the line's own default. The row takes the rest from hueChoice. */
  lineColorChoice: { default: string };
  /** A colour with an app default of its own: the swatch's tooltip and the button back to the default. */
  colorChoice: { pick: string; reset: string };
  /** The look setting that leans the stone toward a hue, and how far. */
  tone: { label: string; strength: string; neutral: string; soft: string; strong: string; hint: string };
  /** The setting that picks the country dates and numbers follow. `auto` is the first choice, with "{region}". */
  region: { label: string; hint: string; auto: string };
  /** The choice between MB/s and Mbit/s: its row's label, and the (i) beside it. */
  speedUnit: { label: string; info: string };
}
