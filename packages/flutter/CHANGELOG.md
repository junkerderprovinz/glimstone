## 5.4.11

- No changes for Flutter. On the web, the sign-in page can stand in one of three pictures made of the app's own logo.

## 5.4.10

- No changes for Flutter. On the web, windows can have tabs and `FieldRow` has a narrow field for short numbers.

## 5.4.9

- No changes for Flutter. On the web and in Compose, the house pictures come to rest after about three minutes.

## 5.4.8

- No changes for Flutter. On the web, an app can keep one set of recovery codes.

## 5.4.7

- No changes for Flutter. On the web, PayPal's free amount is typed in the last segment of the amounts.

## 5.4.6

- No changes for Flutter. On the web, a fortress permission says where it is switched on when only the receiving app can.

## 5.4.5

- No changes for Flutter. On the web and in Compose, a selector short of room drops its glyphs before its words.

## 5.4.4

- No changes for Flutter. On the web and in Compose, the status pictures draw in the colour of their state.

## 5.4.3

- No changes for Flutter. On the web, a new password is asked for twice and a selector is only as wide as its segments.

## 5.4.2

- No changes for Flutter. On the web, a window that asks can lead with a picture or a service's logo.

## 5.4.1

- No changes for Flutter. The sign-in card on the web draws each passkey as one tile.

## 5.4.0

- A glyph under the pointer lights up on a button as it does on the web. The password, the passkey and the revoke glyph are new, and `IconFingerprint` joins them.

## 5.3.6

- No changes for Flutter. The web packages gain the shared list, page head and sidebar cards and the choice of the speed unit.

## 5.3.5

- No changes for Flutter. The sign-in tile of the web packages keeps the password card while the sign-in is off.

## 5.3.4

- A focused field takes a hint of the accent on the light theme, and `withAccent` sets it with a picked accent.
- Buttons grow with the font size.

## 5.3.3

- `GlimTheme` gives glyphs a clean accent on the light theme with `accentGlyph`, and buttons use it for theirs.

## 5.3.2

- No changes for Flutter. Eleven glyphs of the Jetpack Compose library are drawn whole again.

## 5.3.1

- No changes for Flutter. The house pictures of the web packages and of Jetpack Compose are darker on the light theme.

## 5.3.0

- `IconResume`, `IconViewList` and `IconConflict` join the glyphs, filled and as line drawings. The web packages gain run strips, a space meter, conflict sides, a folder window and a rate field, count file sizes in steps of 1024, let an app step out of its fortress and rejoin, and build the instance card as a connected service is.

## 5.2.0

- `GlimTheme` gains `brandTruenas`, the TrueNAS mark's colour, written from the tokens.
- A `GlimTheme` you build with its constructor passes `brandTruenas` as well.

## 5.1.2

- No changes for Flutter. The language picker, the region picker's width, the hug select in a row and the time field's wheel are in the web packages.

## 5.1.1

- `regionLocale` moves the app's locale to a picked country, or to the first device language that names one, as it does in the core. `GlimGlyphs.desktop` joins the glyphs.
- The state words on the light ramp are a shade darker and keep 4.5:1 on their washes, the washes gain a quiet `BgSoft` end for notices, and a state button's hover wash deepens a little less.

## 5.1.0

- The motion levels carry `sceneDur`, the pace of the relay picture. The relay card, the backup card, the crypto window and the group head changes are in the web packages.

## 5.0.9

- `GlimGlyphs.nvme` joins the glyphs, an M.2 drive beside the hard disk. The backup card, the colour row, the plain colour picker, the licence on component rows and the menu changes are in the web packages.

## 5.0.8

- No changes for Flutter. The backup and relay cards, the group heading's More button and the page entrance fix are in the web packages.

## 5.0.7

- The ground tone: `glimThemeData` takes `tone` and `toneStrength`, and `GlimTheme.withTone` puts the stone on a hue of its own, as `applyTone` and `applyToneStrength` do on the web. `GlimGlyphs.note` joins the glyphs.

## 5.0.6

- No changes for Flutter. The list groups, the hue choice, the one update switch and the empty cards are in the web packages.

## 5.0.5

- No changes for Flutter. The crypto window's tiles, marks and QR code are in the web packages.

## 5.0.4

- No changes for Flutter. The fixes and the quiet button's fill are in the web packages.

## 5.0.3

- No changes for Flutter. The More button in a window is in the web packages.

## 5.0.2

- No changes for Flutter. The quiet empty state, the quiet button in a window and the fold's edge are in the web packages.

## 5.0.1

- No changes for Flutter. The rail's light is in the web packages.

## 5.0.0

- The ground, the surfaces and the text are stone, written from the same token files as the web. `GlimTheme`'s `carbon*` colours are `stone*` now (`carbonBg` is `stoneGround`), and the old getters and constructor arguments are gone. `glimstone-migrate` rewrites them in Dart, so run it before moving up.
- `withAccent` tints the stone with the picked accent the way the browser does, and `glimThemeData` takes `accent`, `light`, `glyphs`, `layout` and `motion`. `GlimDerived.hover` sits on the stone as `--hover` does, so a hover on the phone matches the web's.
- `GlimTheme` gains `surfaceOverlay`, `toggleKnob`, `tileRest`, `scrollbarThumb`, the field steps `fieldRest`, `fieldHover`, `fieldFocus`, `fieldPart` and `fieldPartStrong`, and the state washes `statusOkWash` and `statusOkWashHover` with their fail and warn kin. A state `GlimButton` is a wash of its hue.
- `GlimEngines`, a `ThemeExtension` beside `GlimTheme`, holds the light (`off`, `edge`, `glow` and the hidden `stone`), the glyph style (`filled` or `line`), the layout (`cards` or `flat`) and the motion level. Reduced motion stills every level but storm, as on the web.
- `GlimCard` carries the raised step as the light engine lights it, keeps its room but draws no surface without cards, and stands a visible step off the black under OLED. `GlimWell` nests its corner inside the card, `GlimGrain` lays the stone level's grain, and `GlimSwitch` keeps its knob 3px inside the track, off, on and pressed.
- `GlimGlyph` draws the filled glyph or its Lucide line drawing, as `GlimEngines.glyphs` asks. The line drawings come under the ISC licence in `LICENSE-lucide.txt`.
- The package ships IBM Plex Sans with its SIL Open Font License in `fonts/OFL.txt`, and it is the face of `glimThemeData`. `GlimType` holds the family, the fallbacks, the three weights and the tracking per size. An app that needs Devanagari, Arabic, Hebrew or Thai ships Noto itself.
- `statusOkHover`, `statusFailHover`, `statusWarnHover` and `carbonHover` are gone, and so are `GlimTheme`'s `statusOkBg`, `statusFailBg`, `statusWarnBg` and `statusWarnBgSoft` arguments, since the washes are worked out from the solids. `glimstone-migrate` turns `carbonHover` into `hover` and reports the state hovers.
- `GlimTheme.inkMix` and the `focusRing` argument of `GlimTheme` and `copyWith` are gone, as 4.5.0 announced. Use `inkLightness`, and read the ring from `GlimDerived.focusRing`. `glimstone-migrate` still rewrites both.
- The example app takes the accent, light, glyphs and motion from its address, and the site's Flutter demos show the switch and the card.

## 4.9.0

- No changes for Flutter. The sign-in parts and the path field fix are in the web packages.

## 4.8.5

- No changes for Flutter. The new words are in the web packages' fortress texts.

## 4.8.4

- No changes for Flutter. The fix is in `@glimstone/core`, which a Flutter app does not load.

## 4.8.3

- No changes for Flutter. The Version and Components cards of the Info tile live in the web packages.

## 4.8.2

- No changes for Flutter. The Version and Components cards of the Info tile live in the web packages.

## 4.8.1

- No changes for Flutter. The connection row's buttons, badges and wordmarks and the marks' fixes live in the web packages.

## 4.8.0

- No changes for Flutter. The password confirmation, the connection row's actions and the new marks live in the web packages.

## 4.7.0

- No changes for Flutter. The connection row, the sign-in catalog and the new marks live in the web packages.

## 4.6.0

- No changes for Flutter. The catalogs and the new mark live in the web packages.

## 4.5.8

- No changes for Flutter. The picker's new states live in the web packages.

## 4.5.7

- No changes for Flutter. The picker's fixes live in the web packages.

## 4.5.6

- No changes for Flutter. The picker's new options live in the web packages.

## 4.5.5

- No changes for Flutter. The picker and the service marks live in the web packages.

## 4.5.4

- `GlimTheme.light`'s `inkLightness` is 0.5, so `accentInk` reads at 4.5:1 on `carbonSurface2` as well. Sunflower's ink is `#7C5F07`, and `statusInfoText` takes the same step.
- `GlimDerived` gains `hover`, the accent's hover as tokens.css works it out: the lightness of `carbonSurface3` with 30% of the accent's chroma. A neutral or quiet `GlimButton` hovers to it, as a row does, instead of 22% of the ink mixed into its own step.

## 4.5.3

- No changes for Flutter. The fix for the window bar and the tab direction lives in tokens.css.

## 4.5.2

- `GlimTheme` gains `brandDiscord`, the Discord mark's colour, written from the tokens.
- `GlimGlyphs` gains `discord`.
- A `GlimTheme` you build with its constructor passes `brandDiscord` as well.

## 4.5.1

- No changes for Flutter. The link to the newest release this release brings lives in the web packages.

## 4.5.0

- `GlimTheme.inkMix` is `inkLightness`, the OKLab step the accent's ink moves to, and `accentInk` moves the accent in OKLab as tokens.css does. `GlimTheme` gains `fieldPlaceholder`, and `focusRing` is a getter on `GlimDerived`.
- `GlimTheme` gains the chart colours: `chart1` to `chart8`, `chartSeq1` to `chartSeq7` and `chartDiv1` to `chartDiv7`.
- `GlimTheme.withAccent(color)` takes a picked accent the way `applyAccent()` does on the web: the fill's ink from the new `glimContrastOn()` and the 14% wash. `accentInk` and `accentHover` then hold 4.5:1 for any picked colour, with the same colours as the web.
- Needs Flutter 3.27 or later, for `Color.r` and `Color.from`.

## 4.4.0

- `GlimTheme` gains `brandFlatpak`, `brandMos` and `brandUmbrel`, the Flatpak, MOS and Umbrel marks' colours, written from the tokens.
- `GlimGlyphs` gains `server` and `laptop`.
- Checked on Flutter 3.47.9. On Flutter 3.50 the analyzer shows deprecation hints for `package:flutter/material.dart`, and the move to `package:material_ui` comes later.

## 4.3.0

- The same number as the other packages. Nothing changed for Flutter.

## 4.2.0

- `GlimTheme` gains `toggleOff`, the off track of a switch, and `GlimTheme.oled`, the dark ramp on true black, both written from the tokens. `glimThemeData(Brightness.dark, oled: true)` uses the OLED colours.

## 4.1.0

- The same number as the other packages. Nothing changed for Flutter.

## 4.0.0

- The tokens as `GlimTheme` and `GlimMetrics`, the glyphs as `GlimGlyphs`, and `GlimButton`.
