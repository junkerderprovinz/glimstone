# The glyph assortment

One icon set across every app that speaks this language, so a folder is the same folder in all of them and nobody has to learn a second vocabulary to use the second app.

This file is the assortment itself: which glyph means what, where each one comes from, and the sizing rules that decide whether a set of icons *looks* like one set. It is a list of sources rather than a folder of SVGs, for the same reason the rest of GlimStone ships tokens instead of components: an app that generates its own file from these names gets a set it can regenerate, in its own framework, at its own indentation, with no vendored artwork to drift.

<br>

## 1. Where the artwork comes from

**[Streamline](https://streamlinehq.com), free Core Solid, CC BY 4.0.** Specifically the 1000-icon free subset published at [`webalys-hq/streamline-vectors`](https://github.com/webalys-hq/streamline-vectors), folder `core/solid`. That subset is explicitly redistributable; the larger 5771-icon set sold on streamlinehq.com is a different product whose licence forbids redistribution, which is exactly what a public repository does. Getting this wrong is not a style question, so check which set a file came from before adding it.

Other sources appear where the free set has no answer, or where a better drawing existed. All of them are attributed alongside Streamline in the generated file's header:

- **[Font Awesome Free](https://fontawesome.com)**, icons only, CC BY 4.0. Its licence splits by asset type: fonts are SIL OFL, code is MIT, and only the icons are CC BY. A single path counts as an icon, so attribution is the whole obligation.
- **[Tabler Icons](https://tabler.io/icons)**, MIT. Use the **filled** variants: the outline set is the default on their site and would break the fill rule below.
- **[Material Design Icons](https://pictogrammers.com/library/mdi/)**, Apache 2.0.
- **[Simple Icons](https://simpleicons.org)**, CC0, for brand marks. A brand mark is still a trademark: use it only to refer to the thing it names (a row that navigates to Docker containers), unmodified, and never in a way that implies endorsement.

**Mixing sets is fine and normalising them is not optional.** Four sets means four ideas about how much of a viewBox a drawing should occupy; the sizing rules below are what make them read as one family rather than four.

**Watch for transparent padding paths.** Tabler and several Illustrator exports ship a `fill="none"` rectangle covering the whole viewBox. It paints nothing, so it is easy to keep, and it makes every ink measurement report 100%, which silently defeats the sizing rules. Drop it on import.

**Attribution is required and lives in the generated file's header**, not in a licence file nobody reads next to the code that uses it.

<br>

## 2. The rules that make it one set

**Every glyph is a filled solid shape.** This is "Icon glyphs" in [`design-language.md`](../docs/design-language.md), and it is the rule that does the most work: a stroked icon among filled ones reads as a second icon library that happens to share a colour. Import turns the source's hard-coded `#000000` into `currentColor`, so a glyph inherits the ink of whatever carries it and stays correct in every theme, every accent and every rainbow position.

**One grid.** All glyphs render into a **14-unit viewBox** and a **20px box**. The grid is not the box, and mixing them is where sets fall apart; see the sizing rules below.

**The label is the accessible name.** A glyph is `aria-hidden`, and the source `<desc>` is dropped on import. A described glyph gets announced on top of the label beside it, which is worse than silence.

**Two different functions never wear the same glyph.** Discovered the hard way: a "Local" storage switch and a "Browse folders" button both wore a folder and meant different things, which is the kind of collision a generated set makes easy to introduce and easy to miss.

<br>

## 3. Sizing: the part that is not obvious

Five rounds of live review went into these, each one starting from a report that something "looked too big" or "too small" while every box on screen was already the same size. The box is almost never the answer.

**Rule 1: what the eye compares is INK, not the box.** Two glyphs in identical 20px boxes are not the same size if one is drawn edge to edge and the other has air around it. A hand-drawn cloud covering 10.4 × 8.2 of the grid stood beside an imported drive covering 14 × 13.7: near enough double the ink, in the same box, and it read exactly that way.

**Rule 2: measure the ink, never infer it from the viewBox.** A path's drawn extent and its viewBox have no necessary relationship. Font Awesome's cloud sits at `(0, 32, 640, 448)` inside a `640 × 512` box; Streamline's `hard-disk` at `(1, 0, 12, 14)` inside `0 0 14 14`. Measure with `getBBox()` on the real markup in a browser and write the number down next to the glyph, so a swapped source file is a visible edit rather than a silent resize.

**Rule 3: normalise by cropping the viewBox, not by editing paths.** A glyph whose ink fills 69% of its grid renders 69% the size of one that fills 100%. Give it a viewBox cropped to its own measured ink, squared off (side = the larger of width and height) and centred, and the default `preserveAspectRatio="xMidYMid meet"` scales it up to fill its dominant dimension with the aspect ratio untouched. No coordinate moves, so shapes that survived earlier legibility rounds survive this too.

**Rule 4: one mechanism, not one per pair.** An earlier version of this file matched individual pairs to each other with a `translate`/`scale` transform and a shared width constant. That works and does not scale: a transform has to know the target grid, so it only ever applies to glyphs already living on it, and every pair needs its own constant that two call sites must keep agreeing on. The cropped viewBox above replaces all of it. It works on a 24-unit Tabler icon and a 512-unit Font Awesome one without converting either first, and two glyphs end up the same size because they follow the same rule, not because somebody kept two numbers in step.

**Rule 5: matching a pair to each other is necessary and not sufficient.** A pair tuned only against itself can end up the smallest thing in a strip of other glyphs, measured once at 68% while the rail beside it sat at 98-100%. The comparison that matters is with every glyph on screen, which is exactly what a single global rule gives you and a per-pair constant does not.

**Rule 6: detail thinner than the raster disappears, and no amount of scaling fixes it.** At a 14-unit grid in a 20px box, one unit is 1.43px, so anything under roughly 1.5 units merges into its neighbour. A cloud whose humps rose 1.3 units read as a plain dome; a drive whose interior arm was under a unit read as a scribble in a box. **Build small glyphs from few, large shapes with deep valleys**, and check them at 20px magnified rather than at 88px where everything looks fine.

**Rule 7: a plus or an X is shorter and thicker than the source's.** Line glyphs drawn to the full grid are long and thin, which looks oversized and weak at the same time. Around 10 units of arm and 2.8 units of bar reads as a deliberate mark. Draw the X as the plus rotated 45° about the grid centre rather than as a second drawing: two marks meant to read as a pair cannot drift apart if there is only one of them.

<br>

## 4. The assortment

Every glyph below is in [`glyphs.json`](glyphs.json) with its drawing, its measured ink box and the square viewBox cropped to it (rule 3), so an app generates its file from that list instead of hunting the sources down again. The drawings were picked one meaning at a time. Meanings are the contract: an app that needs "delete" uses `IconTrash`, it does not pick a different bin.

Two meanings never share a drawing. `IconCloud` and `IconTabOffsite` are the one exception, because the Off-site tab is the off-site meaning itself. `IconCookies` borrows the paperclip of `IconFile` until cookies get a drawing of their own.

### Actions, the verbs a button wears

| Name | Means | Source |
| --- | --- | --- |
| `IconEye` | Show, reveal | Streamline `interface-essential/visible.svg` |
| `IconEyeOff` | Hide again | Streamline `interface-essential/invisible-1.svg` |
| `IconRefresh` | Reset to the default | Streamline `interface-essential/arrow-round-left.svg` |
| `IconResetArrow` | Reset one row of a colour card to its defaults | Drawn for GlimStone |
| `IconRetry` | Retry, reload, refresh | Streamline `interface-essential/arrow-reload-horizontal-1.svg` |
| `IconUpload` | Upload | Streamline `interface-essential/upload-circle.svg` |
| `IconImport` | Import, read in | Streamline `interface-essential/upload-file.svg` |
| `IconDownload` | Download | Streamline `interface-essential/download-circle.svg` |
| `IconExport` | Export | Streamline `interface-essential/download-file.svg` |
| `IconSearch` | Search | Streamline `interface-essential/magnifying-glass.svg` |
| `IconPlay` | Start, run now, play | Streamline `entertainment/button-play.svg` |
| `IconPause` | Pause | Streamline `entertainment/button-pause-2.svg` |
| `IconResume` | Resume after a pause | Drawn for GlimStone |
| `IconStop` | Stop, abort | Streamline `entertainment/button-stop.svg` |
| `IconPower` | Power on and off | Streamline `entertainment/button-power-1.svg` |
| `IconSleep` | Sleep, spin down, rest, hibernate | Streamline `interface-essential/sleep.svg` |
| `IconTrash` | Delete, remove | Streamline `interface-essential/recycle-bin-2.svg` |
| `IconTrashFiles` | Delete with its files | Streamline `interface-essential/file-delete-alternate.svg` |
| `IconEmpty` | Clear, empty a list | Streamline `interface-essential/clipboard-remove.svg` |
| `IconAdd` | Add, create | Drawn for GlimStone |
| `IconClose` | Close, cancel, dismiss | Drawn for GlimStone |
| `IconWindowMinimise` | Minimise a window | Drawn for GlimStone |
| `IconWindowMaximise` | Maximise a window | Drawn for GlimStone |
| `IconWindowRestore` | Restore a maximised window | Drawn for GlimStone |
| `IconPencil` | Edit, rename, change | Streamline `interface-essential/pencil.svg` |
| `IconNote` | Note, comment, annotate | Drawn for GlimStone |
| `IconCopy` | Copy | Tabler Icons, filled `copy` (MIT) |
| `IconCheck` | Test, verify, success | Drawn for GlimStone |
| `IconConfirm` | Done, confirm, got it | Streamline `interface-essential/like-1.svg` |
| `IconReject` | Refuse, decline | `IconConfirm` mirrored top to bottom |
| `IconApply` | Apply, take over, use this one | Streamline `interface-essential/clipboard-check.svg` |
| `IconUndo` | Undo | Streamline `computer-devices/return-2.svg` |
| `IconLink` | Connect, pair | Streamline `interface-essential/link-chain.svg` |
| `IconUnlink` | Unlink, drop a connection | Streamline `interface-essential/broken-link-2.svg` |
| `IconKey` | Credentials, key, set a password | Font Awesome Free `key`, mirrored so the bow is at the top left |
| `IconPasskey` | Sign in with a passkey, a passkey made so far | Material Design Icons `cellphone` frame holding `IconKey` |
| `IconFingerprint` | Unlock with a fingerprint or face | Streamline `interface-essential/fingerprint-2.svg` |
| `IconKeyRevoke` | Revoke a key, remove a password or passkey | `IconKey` with a bar cut through it from the top right |
| `IconForgotPassword` | Forgot password | Streamline `interface-essential/lock-rotation.svg` |
| `IconSignIn` | Sign in | Streamline `interface-essential/login-1.svg` turned half a turn, so the arrow points into the door |
| `IconSignOut` | Sign out | Streamline `interface-essential/logout-1.svg` |
| `IconInfo` | Information | Streamline `interface-essential/information-circle.svg` |
| `IconHelp` | Help | Streamline `interface-essential/help-question-1.svg` |
| `IconMore` | More | Streamline `interface-essential/horizontal-menu-circle.svg` |
| `IconMenu` | Menu | Drawn on a 20-unit grid |
| `IconSave` | Save | Material Design Icons `content-save` (Apache 2.0) |
| `IconUnlock` | Unlock, clear a lock | Drawn for GlimStone |
| `IconPrune` | Prune, reclaim space | Streamline `computer-devices/shredder.svg` |
| `IconCompact` | Compact a database | Streamline `interface-essential/arrow-shrink-diagonal-1.svg` |
| `IconCompute` | Compute, calculate | Drawn for GlimStone: a calculator |
| `IconBack` | Back | Drawn on a 20-unit grid |
| `IconForward` | Next, continue | Drawn on a 20-unit grid |
| `IconLatest` | Jump to the newest entry, the end | Streamline `interface-essential/arrow-down-2.svg` |
| `IconFirst` | Jump to the start | `IconLatest` mirrored |
| `IconMoveUp` | Move up one | Streamline `interface-essential/arrow-up-1.svg` |
| `IconMoveDown` | Move down one | Streamline `arrow-up-1` mirrored |
| `IconMove` | Move elsewhere | Streamline `arrow-up-1` turned to point right |
| `IconExpand` | Expand | Drawn on a 20-unit grid |
| `IconCollapse` | Collapse | Drawn on a 20-unit grid |
| `IconSelectAll` | Select all | Streamline `interface-essential/check-square.svg` |
| `IconClearSelection` | Clear the selection | Streamline `interface-essential/subtract-square.svg` |
| `IconCompare` | Compare | Streamline `interface-essential/layers-2.svg` |
| `IconConflict` | A conflict between two versions | Drawn for GlimStone |
| `IconKeepBoth` | Keep both versions | Streamline `interface-essential/layers-1.svg` |
| `IconKeepLeft` | Keep the left version | Streamline `interface-essential/align-left.svg` |
| `IconKeepRight` | Keep the right version | Streamline `interface-essential/align-right.svg` |
| `IconMerge` | Merge | Streamline `interface-essential/pathfinder-union.svg` |
| `IconFilter` | Filter | Streamline `interface-essential/filter-2.svg` |
| `IconPin` | Pin | Drawn on a 20-unit grid |
| `IconPriority` | Priority | Drawn on a 20-unit grid |
| `IconGrip` | Drag to reorder | Drawn for GlimStone: two columns of three dots |
| `IconExternalLink` | Open a service's own site | Streamline `interface-essential/expand-window-2.svg` |
| `IconWarning` | Warning | Streamline `interface-essential/warning-triangle.svg` |
| `IconBolt` | Right away | Drawn on a 20-unit grid |
| `IconMail` | Write to us | Streamline `mail/mail-send-envelope.svg` |
| `IconSendTest` | Send a test | Streamline `mail/mail-send-email-message.svg` |
| `IconCoffee` | Buy the author a coffee | Simple Icons `buymeacoffee` (CC0, a trademark used descriptively) |
| `IconPayPal` | Give through PayPal | Simple Icons `paypal` (CC0, a trademark used descriptively) |
| `IconBitcoin` | Give from a crypto wallet | Simple Icons `bitcoin`, the letter without its disc (CC0, a trademark used descriptively) |
| `IconShieldOn` | A protection is on, turn it on | Drawn for GlimStone |
| `IconShieldOff` | A protection is off, turn it off | Drawn for GlimStone |
| `IconCompressOff` | Store uncompressed | Streamline `shipping/shipping-box-1.svg` |
| `IconCompressAuto` | Automatic, the app chooses | Streamline `interface-essential/magic-wand-2.svg` |
| `IconCompressMax` | Compress as far as possible | Streamline `interface-essential/arrow-shrink.svg` |
| `IconCode` | Script, code, variables, console | Drawn for GlimStone |
| `IconMoon` | Dark look | Streamline `interface-essential/waning-cresent-moon.svg` |
| `IconSun` | Light look | Streamline `interface-essential/brightness-1.svg` |
| `IconPaste` | Paste | Streamline `interface-essential/empty-clipboard.svg` |
| `IconSort` | Sort direction | Streamline `interface-essential/ascending-number-order.svg` |
| `IconFolderUp` | Up one folder | Material Design Icons `folder-arrow-up` (Apache 2.0) |
| `IconMailOpen` | Write to us, under the pointer or a finger | Material Design Icons `email-open` (Apache 2.0) |
| `IconManual` | Manual | Drawn for GlimStone |
| `IconManualOpen` | Manual, under the pointer, a finger or the focus | Drawn for GlimStone |
| `IconStar` | Default, preferred, favourite | Tabler Icons, filled `star` (MIT) |
| `IconStopAsking` | Stop asking | Streamline `interface-essential/block-bell-notification.svg` |
| `IconCookies` | Store cookies | Streamline `interface-essential/paperclip-1.svg`, shared with `IconFile` until cookies get a drawing of their own |
| `IconLog` | Open the log | Streamline `programming/file-code-1.svg` |
| `IconInstall` | Install | Streamline `programming/browser-add.svg` |
| `IconUpdate` | An updates tab or section | Streamline `programming/cloud-refresh.svg` |
| `IconUpToDate` | Up to date after an update check | Streamline `programming/cloud-check.svg` |
| `IconUpdateAvailable` | An update is available | Streamline `interface-essential/megaphone-2.svg` |

### Navigation and domain

| Name | Means | Source |
| --- | --- | --- |
| `IconGear` | Settings, open a setting | Streamline `interface-essential/cog.svg` |
| `IconDashboard` | Dashboard, overview | Streamline `interface-essential/dashboard-3.svg` |
| `IconFolder` | A folder | Streamline `interface-essential/new-folder.svg` |
| `IconFolderOpen` | An open folder | Font Awesome Free folder-open (CC BY 4.0) |
| `IconFolderAdd` | New folder | Streamline `interface-essential/folder-add.svg` |
| `IconArchive` | Archive | Streamline `interface-essential/archive-box.svg` |
| `IconFileVideo` | A video file | Streamline `images-photography/film-slate.svg` |
| `IconFileAudio` | An audio file | Streamline `entertainment/music-note-1.svg` |
| `IconFileImage` | An image, a thumbnail | Streamline `images-photography/landscape-2.svg` |
| `IconFileSubtitles` | A subtitle file | Streamline `mail/chat-bubble-text-square.svg` |
| `IconFileText` | A description or another text file | Streamline `interface-essential/paragraph.svg` |
| `IconFile` | A file, an attachment | Streamline `interface-essential/paperclip-1.svg` |
| `IconFleet` | Instances, other boxes | Streamline `interface-essential/hierarchy-2.svg` |
| `IconCollector` | Collector, taking links in | Streamline `mail/inbox-tray-1.svg` |
| `IconAccounts` | Accounts | Drawn on a 20-unit grid |
| `IconNetwork` | Network, connections | Streamline `computer-devices/wifi.svg` |
| `IconPhone` | Phone | Streamline `phone/phone-mobile-phone.svg` |
| `IconServer` | A server, the box an app runs on | Drawn for GlimStone |
| `IconLaptop` | A laptop | Drawn for GlimStone |
| `IconDesktop` | A desktop computer, a screen beside its tower | Drawn for GlimStone |
| `IconBrowser` | Browser | Streamline `programming/browser-website-1.svg` |
| `IconApp` | Open or show the app | Streamline `programming/application-add.svg` |
| `IconModules` | Modules | Streamline `programming/module-puzzle-1.svg` |
| `IconCaptcha` | Captcha | reCAPTCHA's mark in one colour, its three arrows set apart (a trademark used descriptively) |
| `IconContainers` | Docker containers | Simple Icons whale (CC0, a trademark used descriptively) |
| `IconVM` | Virtual machines | Streamline `computer-devices/screen-1.svg` |
| `IconFiles` | Files and folder sets | Streamline `interface-essential/multiple-file-2.svg` |
| `IconReceiver` | Receiver, an incoming transfer | Streamline `interface-essential/download-computer.svg` |
| `IconBackupNow` | Back up now | Streamline `computer-devices/database-check.svg` |
| `IconRestore` | Restore | Streamline `interface-essential/arrow-reload-vertical-1.svg` |
| `IconSync` | Replicate, synchronise, check for updates, update now | Streamline `interface-essential/arrow-reload-horizontal-2.svg` |
| `IconRecovery` | Recovery, rebuild from backups | Streamline `interface-essential/arrow-reload-vertical-2.svg` |
| `IconLive` | Live, running now | Streamline `interface-essential/live-video.svg` |
| `IconConfig` | Configuration self-backup | Streamline `computer-devices/database-setting.svg` |
| `IconViewSimple` | Simple view | Streamline `interface-essential/layout-window-11.svg` |
| `IconViewAdvanced` | Advanced view | Streamline `interface-essential/layout-window-8.svg` |
| `IconViewList` | List view | Drawn for GlimStone |
| `IconFlash` | Boot flash drive | Streamline `computer-devices/usb-drive.svg` |
| `IconCloud` | Off-site, cloud | Font Awesome Free `cloud` (CC BY 4.0) |
| `IconLocal` | Local storage | Streamline `computer-devices/hard-disk.svg` |
| `IconNvme` | An NVMe drive | Drawn for GlimStone |
| `IconDatabase` | A database | Streamline `computer-devices/database.svg` |
| `IconZFS` | ZFS datasets | Drawn: three separated platters |
| `IconAnomalies` | Anomalies | Drawn: four columns, the third far above the rest |
| `IconGithub` | The GitHub repository | Simple Icons `github` (CC0, a trademark used descriptively) |
| `IconDiscord` | The Discord server | Simple Icons `discord` (CC0, a trademark used descriptively) |
| `IconHealth` | Health of the services | Font Awesome Free `heart-pulse` (CC BY 4.0) |
| `IconQueued` | Queued | Font Awesome Free `hourglass-half` (CC BY 4.0) |
| `IconCaptchaTimer` | Time left on a captcha | Material Design Icons `clock-alert` (Apache 2.0) |
| `IconClock` | A time of day, pick a time | Material Design Icons `clock-time-three` (Apache 2.0) |
| `IconResolvers` | Resolvers, download quality and format | Material Design Icons `movie-cog` (Apache 2.0) |
| `IconWhatsNew` | What's new | Streamline `money-shopping/gift.svg`, its stroked ribbon drawn as a filled shape |

### File kinds, what a file manager marks a file as

| Name | Means | Source |
| --- | --- | --- |
| `IconFileRaw` | A RAW photo straight from the camera | Drawn for GlimStone |
| `IconFileDesign` | A design or vector graphic | Drawn for GlimStone |
| `IconFilePlaylist` | A playlist | Drawn for GlimStone |
| `IconFilePdf` | A PDF document | Drawn for GlimStone |
| `IconFileDoc` | A text document from an office suite | Drawn for GlimStone |
| `IconFileSheet` | A spreadsheet | Drawn for GlimStone |
| `IconFileSlides` | A presentation | Drawn for GlimStone |
| `IconBook` | An e-book | Drawn for GlimStone |
| `IconDisc` | A disk image or virtual disk | Drawn for GlimStone |
| `IconFileProgram` | A program or installable package | Drawn for GlimStone |
| `IconFont` | A font | Drawn for GlimStone |
| `IconHash` | A checksum or signature | Drawn for GlimStone |
| `IconMagnet` | A torrent or magnet link | Drawn for GlimStone |
| `IconCube` | A 3D model or CAD drawing | Drawn for GlimStone |
| `IconCalendar` | A calendar or contact card | Drawn for GlimStone |
| `IconHourglass` | A backup, temporary or unfinished file | Drawn for GlimStone |

A file manager tells a file's kind by its glyph before its name is read, so these stand beside `IconFileVideo`, `IconFileAudio`, `IconFileImage`, `IconFileText` and `IconArchive` above. The documents start from one page with its top corner folded and differ only in what is printed on it. The rest are a single object each, large enough to read at 16px: a camera, a pen nib, a disc, a cube, an hourglass.

### Settings tabs

| Name | Means | Source |
| --- | --- | --- |
| `IconTabGeneral` | General tab | Drawn for GlimStone |
| `IconTabLook` | Look tab | Streamline `interface-essential/paint-palette.svg` |
| `IconTabSecurity` | Security tab | Streamline `interface-essential/shield-1.svg` |
| `IconTabAdvanced` | Advanced tab | Streamline `interface-essential/wrench.svg` |
| `IconTabApp` | App tab, the other forms of the product | Streamline `computer-devices/computer-pc-desktop.svg` |
| `IconTabApps` | Apps tab, the companions | Streamline `programming/module-three.svg` |
| `IconTabSystem` | System tab | Streamline `computer-devices/computer-chip-1.svg` |
| `IconTabStorage` | Paths and storage tab | Streamline `computer-devices/database-server-1.svg` |
| `IconTabRetention` | Retention tab, how long backups are kept | Font Awesome Free `box-archive` (CC BY 4.0) |
| `IconTabIntegrity` | Integrity tab, checks | Streamline `interface-essential/magnifying-glass.svg` with a tick drawn on its grid |
| `IconTabRecovery` | Recovery tab and rail entry, getting backups back | Drawn for GlimStone: a lifebuoy in one ink, two thin rings joined by four bands |
| `IconTabOffsite` | Off-site tab | Font Awesome Free `cloud` (CC BY 4.0) |
| `IconSchedules` | Schedules, automation | Streamline `interface-essential/circle-clock.svg` |
| `IconNotifications` | Notifications | Streamline `interface-essential/ringing-bell-notification.svg` |
| `IconSliders` | Schedule sliders, set limits | Streamline `interface-essential/vertical-slider-square.svg` |
| `IconDiagnostics` | Diagnostics | Streamline `programming/bug.svg` |
| `IconKeyboard` | Keyboard shortcuts | Streamline `computer-devices/keyboard.svg` |

### Look settings, the segments of the Design, Corners, Motion, Light, Glyphs, Labels and Row height selectors, and the system accent swatch

| Name | Means | Source |
| --- | --- | --- |
| `IconThemeSystem` | The look follows the device, light or dark | Drawn for GlimStone |
| `IconCornerRound` | Round corners | Drawn for GlimStone |
| `IconCornerSoft` | Softly rounded corners | Drawn for GlimStone |
| `IconCornerSquare` | Square corners | Drawn for GlimStone |
| `IconCornerLeaf` | The leaf: two opposite corners round, the other two square | Drawn for GlimStone |
| `IconMotionOff` | No motion | Drawn for GlimStone |
| `IconMotionSubtle` | Gentle motion | Drawn for GlimStone |
| `IconMotionWild` | Wild motion | Drawn for GlimStone |
| `IconMotionStorm` | The storm, the hidden level above wild | Drawn for GlimStone |
| `IconLightOff` | Light off, the plain shadows | Drawn for GlimStone |
| `IconLightEdge` | Light on the top edge of every raised surface | Drawn for GlimStone |
| `IconLightGlow` | Glow, light on the accent fills as well | Drawn for GlimStone |
| `IconLightStone` | The stone, the hidden light level above glow | Drawn for GlimStone |
| `IconGlyphsFilled` | Glyphs drawn filled | Drawn for GlimStone |
| `IconGlyphsLine` | Glyphs drawn as lines | Drawn for GlimStone |
| `IconLabelText` | Label mode, the words alone | Drawn for GlimStone |
| `IconLabelTextGlyph` | Label mode, glyph and words | Drawn for GlimStone |
| `IconLabelGlyph` | Label mode, the glyph alone | Drawn for GlimStone |
| `IconLabelReactive` | Label mode, the glyph that opens to its words | Drawn for GlimStone |
| `IconRowCompact` | Compact rows | Drawn for GlimStone |
| `IconRowMedium` | Medium rows | Drawn for GlimStone |
| `IconRowComfortable` | Comfortable rows | Drawn for GlimStone |
| `IconLayoutCards` | Layout with cards | Drawn for GlimStone |
| `IconLayoutFlat` | Layout without cards | Drawn for GlimStone |
| `IconToneNeutral` | Ground tone, neutral | Drawn for GlimStone |
| `IconToneSoft` | Ground tone, soft | Drawn for GlimStone |
| `IconToneStrong` | Ground tone, strong | Drawn for GlimStone |
| `IconAccentSystem` | The accent takes the system's colour | Drawn for GlimStone |

The Design selector's Dark and Light segments wear `IconMoon` and `IconSun` from the actions above, and System wears `IconThemeSystem`, a ring with one half filled. Each corner glyph is a frame drawn with the corners it names, so the four read as one family whatever corners the selector around them has. The motion glyphs are one line that swings further at each level, just as a level is the same animation with bigger numbers. The light glyphs keep one disc as the stone and let the light grow around it: `IconLightOff` is an empty ring with the slash of taking something away, `IconLightEdge` the disc with an arc over its top, and `IconLightGlow` the disc inside a full ring. `IconLightStone`, for the hidden level, is a cut gem. `IconGlyphsFilled` is a solid drop and `IconGlyphsLine` the same drop as an outline, and the filled drop has no line drawing, so the two segments look different under either style. `IconCornerLeaf`, `IconMotionStorm` and `IconLightStone` belong to the hidden shape, the hidden level and the hidden light and stand only where the selector offers those. The four label glyphs draw a choice with a disc for the glyph and bars for the words: three bars for Text, a small disc before two bars for Text and glyph, a large disc alone for Glyph, and for Reactive a disc with a pointer arrow at its corner, since that mode opens the words under the pointer. The row glyphs are bars across the full width at three spacings, four close ones for Compact, three for Medium and two far apart for Comfortable. Only the gap between the bars sets the three apart. The ground tone glyphs are one frame that takes more colour at each strength: empty for Neutral, a dot in the middle for Soft and a filled square for Strong. The layout glyphs draw what a page looks like in each: `IconLayoutCards` is two filled cards one above the other, and `IconLayoutFlat` a short title bar over three thin rows on no ground. `IconAccentSystem` stands on the swatch before the accent presets that takes the colour from the device: a wand with a large spark at its tip and two small ones beside it.

**`IconGrip` is two columns of three dots**, the common handle for a row that drags.

**Pairs share one drawing turned or mirrored.** `IconFirst` is `IconLatest` mirrored top to bottom, `IconMoveDown` is `IconMoveUp` mirrored and `IconReject`, the thumb down, is `IconConfirm` mirrored, so the two halves of each pair cannot drift apart. `IconEye` and `IconEyeOff` are Streamline's `visible` and `invisible-1`, and a Show phrase button and the reveal toggle in a password field wear the same two. `IconMail` rests on a mail button and `IconMailOpen` takes its place under the pointer or a finger; `MAIL_SVG` in `appMarks.ts` carries the pair. `IconManual`, the closed book, and `IconManualOpen` do the same on the manual button, and `MANUAL_SVG` carries them.

**Taking something away draws a slash through it.** `IconEyeOff`, `IconShieldOff` and `IconUnlink` are an eye, a shield and a chain link with one bar from the top left to the bottom right, so the undoing reads the same on every one of them. `IconKeyRevoke` takes its bar from the top right, since the key itself lies along the other diagonal and would swallow it.

**Close meanings wear different drawings.** `IconRetry` tries again, reloads or refreshes, and `IconRefresh` goes back to the default whatever its name says. `IconResetArrow` does the same for one row inside a colour card, where a full-size reset beside the swatches would read as resetting the card. `IconQueued` waits its turn, and `IconHourglass` marks a file that is a backup copy or not finished yet. `IconUpload` and `IconDownload` move a file to or from somewhere else, while `IconImport` and `IconExport` read a list or settings in and write them out. `IconCheck` marks a test and the success it reports, and `IconConfirm` is a person agreeing: Done, Confirm, Got it. `IconApply` takes something over in place of what was there, which is not saving. `IconCompressAuto` marks anything the app chooses by itself, the compression as well as the order of the providers, and keeps its name for the apps that generate from this list. Its wand and spark are Streamline's, and `IconAccentSystem` draws its own with three sparks, since taking the device's colour is a different meaning. `IconSync` checks for an update and fetches it, and `IconUpdate` marks an updates tab or section, where its cloud has room to read. The check answers with `IconUpToDate` when there was none to fetch, the cloud with a tick, and with `IconUpdateAvailable` when there is. `IconSchedules` stands for schedules and automation, and `IconClock` for one time of day. Its hands stand at three, so the two clocks read apart. `IconMoon` is the dark look and nothing else; a disk spinning down, a machine going to rest and a VM put into hibernation wear `IconSleep`.

**A brand mark is the brand's own and goes only where it is meant.** `IconCoffee` is Buy Me a Coffee's mark and stands only on the button that leads there, and `IconCaptcha` is reCAPTCHA's mark and stands only where a captcha is the subject. `IconPayPal` and `IconBitcoin` stand only on the buttons that open the PayPal and the crypto window. `IconContainers`, `IconGithub` and `IconDiscord` follow the same rule (section 1).

**The title bar wears three glyphs of its own and `IconClose`.** `IconWindowMinimise` is a bar as wide as the grid, `IconWindowMaximise` the window as a rounded frame filling it, and `IconWindowRestore` a smaller frame in front of the corner of another, all drawn with a 2-unit line and filling the grid like the close mark beside them. A window that gets restored is not a backup that does, so the title bar never wears `IconRestore`.

**Drawn for GlimStone** means drawn on Streamline's 14-unit grid as filled shapes: lines as strokes buffered with round caps, cut-outs as real holes. `IconAdd` and `IconClose` are Streamline's `add-1` and `delete-1` with a 2.5-unit bar instead of 2.

<br>

## 5. Generating the file

Adoption is a script, not a package. The shape that works:

1. Read each source SVG, strip `<desc>`, drop `id` attributes, replace `fill="#000000"` with `fill="currentColor"`, add `aria-hidden`.
2. Emit each as a component with a shared wrapper pinning the 14-unit viewBox and the 16px intrinsic size: the rendered size comes from CSS, so a control can size its own glyph without every glyph knowing about every control.
3. Keep hand-drawn glyphs **in the generator**, not in the generated file. A hand edit to generated output survives exactly until the next run, and that file's own header tells everyone not to touch it.
4. Record each fitted glyph's measured ink box next to its entry, and let one constant drive the fit: a redrawn coordinate is a second place to forget.
5. Pin the arithmetic with a test that RECOMPUTES the transform from the measured boxes rather than snapshotting what the generator emitted. A transform that merely exists proves nothing; a wrong scale renders perfectly well.

**Keep a glyph from a second source in its own table.** A generator can carry a `LICENSED` list beside the Streamline one: name, meaning, source-and-licence line, the measured crop, and the paths verbatim. It earns the separation twice over: the doc comment it emits names the real source rather than claiming the drawing was made here, and the box sitting next to the paths is the only place the measurement can be read back from later. A measuring script can produce that box without a browser, by flattening every curve and taking the extremes, which is the reference's own measuring step in a form a generator can be handed.

<br>

## 6. Adding a glyph

- **Check the assortment first.** A new name for an existing meaning is how two apps end up with two bins.
- **Prefer the free Streamline set**, and check which set the file came from. Any of the sets in section 1 is fine. A new one needs its licence checked and its attribution added in the same commit, and the licence has to be an open one such as CC BY, CC0, MIT or Apache 2.0: F-Droid marks an app as carrying non-free assets when its artwork sits under a stock site's own terms.
- **Drop any transparent padding path** before measuring, or the measurement is meaningless.
- **Measure the ink** and compare it against the glyphs it will stand next to, not against the box.
- **Look at it at 20px, magnified**, not at 88px, where every glyph looks fine.
- **Add it here in the same commit**, and its row in [`glyph-map.md`](glyph-map.md). An assortment that documents four apps out of five is a list of what somebody remembered.
