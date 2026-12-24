# @glimstone/core

The part of [GlimStone](https://junkerderprovinz.github.io/glimstone/) that
needs no framework: the tokens, the glyphs, and the logic of every engine and
component. `@glimstone/react` and `@glimstone/vue` are thin wrappers around it,
and a page without a framework, such as an Unraid plugin, uses it directly.

```sh
npm install @glimstone/core
```

- `tokens.css` is the palette and every component class as CSS custom
  properties, where the shape, colour and motion engines resolve to values.
  Load it before the app's own stylesheet. `tailwind-theme.css` maps the tokens
  onto Tailwind v4 utilities for an app that uses Tailwind.
- `glyphs.json` and `glyphs.md` are the glyph assortment: which mark means
  what, where each comes from, and the sizing rules that make them one set.
- The engines: `appearance` (shape, accent, rainbow, motion), `theme` (OLED
  and whether dark is showing), `contrast` (the inks that hold 4.5:1),
  `browserAccent` (the browser as a source for the system accent), `controls`
  (the label engine and its width stages) and `setStoragePrefix`, which keeps
  an app's own names for what it stores.
- What a component shows, as functions: `buttonView`, `badgeClassName`, the
  select's list model, the Info tile's version links and update check, the
  README button's classes, where a bubble goes, a dialog's keys and the toast
  queue.
- What a text field and its row share: `textFieldClass` and `fieldWidthClass`
  say how a field looks and how wide it is, `pressRowControl` does what a click
  on a row's label does, `treeRows` and `treeStep` hold a tree's rows and keys, and
  `tableCellClass` says what a table's cell wears.
- The sign-in card's flow: `createSignInFlow` keeps what was typed and which
  form shows while the app answers each step, `signInTextEn` holds the English
  words, and `showRefusal` shakes the button of a refused try and selects the
  refused field.
- The fortress in the Instances tab: `createFortressFlow` runs the windows to
  join with the phrase, leave, remove an instance and show or change the
  phrase, `enterWords` spreads a pasted phrase over its twelve fields, `qrCode`
  draws the phrase as a QR code in one SVG path,
  `appCardView` says what another app's card shows, and `fortressText(lang)`
  hands out the words in every language of the glossary, each also a module of
  its own under `fortressLocales/`.
- What windows and menus share: `windowFoot` adds the way out, `footStartShows`
  tells whether the foot's start line has anything to show, `watchButtonRowFit`
  keeps a row of buttons on one line while it can (put `.glim-button-row` on
  a row of the app's own), `stackWindow`
  gives Escape and Tab to the window in front, and `menu.ts` holds the menu
  model with `tidyMenu`, `menuRowView`, `placeMenu`, `menuMove`,
  `focusFirstMenuRow` and `claimMenu`. `menuIsOpen` and `windowIsOpen` tell an app's own key handler
  to stand back.
- What fields and bars share: `meterView` and `progressView` for a Meter and a
  ProgressBar, `copyText` with its fallback for plain http, and for the
  ColorPicker `floatColorPicker`, `placeColorPicker` and `nearestColorName`,
  which finds the closest name in OKLab in a list such as `COLOR_NAMES_DE`.
- What a picker window does with the app's list: `pickSections` puts the tiles
  in their groups, alphabetical in the reader's language and narrowed by one
  search, `pickKey` moves the focus across the grid, and `pickTileStyle` lights
  a brand's tile in its colour. The notification services' marks come from
  their own entry, `@glimstone/core/serviceMarks`, each with its tile colour;
  `service-marks/` beside it holds their sources and licences.
- A catalog of providers, shared by every app that picks from the same kind:
  `catalogPicker` turns a `Catalog`, the ids an app offers and the app's group
  titles into a picker window's tiles and groups. The storage catalog has its
  own entry, `@glimstone/core/storageProviders`, with the providers' marks and
  `storage-marks/` beside it for their sources and licences. The notification
  catalog is `@glimstone/core/notifyProviders`, the services a message goes
  out to and then email and webhooks, wearing the marks of `serviceMarks`. The
  AI apps that connect to an MCP server are `@glimstone/core/mcpProviders`, and
  the container registries `@glimstone/core/registryProviders`, each with
  their marks and a folder beside them for the sources, `mcp-marks/` and
  `registry-marks/`.
  The VPN catalog is `@glimstone/core/vpnProviders`, and the download catalog,
  the debrid services and the file hosters, is
  `@glimstone/core/downloadProviders`; `vpn-marks/` and `download-marks/` hold
  their marks' sources and licences. The captcha solvers an app hands a
  captcha to are `@glimstone/core/captchaProviders`, and the transfer services
  it fetches a sent file from are `@glimstone/core/transferProviders`, with
  `captcha-marks/` and `transfer-marks/` for their marks. The sign-in
  services an app hands its login to over OpenID Connect are
  `@glimstone/core/identityProviders`, with `identity-marks/` for theirs.
- Where a dragged item goes: `dropIndex` places it among the others by its
  leading edge, along a row, down a column or line by line in a grid.
- What runs without a framework: `mountSelect`, `wireTooltips` with
  `infoIcon`, `openColorPickerPopover`, `attachNumberSteppers`,
  `enableSelectScroll` and `flagEmoji`.

The whole language, with the reasons behind each rule, is in
[docs/design-language.md](https://github.com/junkerderprovinz/glimstone/blob/main/docs/design-language.md).
