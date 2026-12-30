# GlimStone for Jetpack Compose

[GlimStone](https://junkerderprovinz.github.io/glimstone/) for Android apps
written with Jetpack Compose: the tokens as a theme, the light, glyph and
motion engines beside them, the glyph assortment, and the composables built on
them.

An app takes it from JitPack, which builds it from the release tag. In
`settings.gradle.kts`:

```kotlin
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven("https://jitpack.io")
    }
}
```

and in the app's `build.gradle.kts`:

```kotlin
implementation("com.github.junkerderprovinz:glimstone:v5.4.10")
```

To work on the library and an app side by side, the app includes a checkout
instead, with `includeBuild("../glimstone/packages/compose")`, and depends on
`io.github.junkerderprovinz:glimstone`.

```kotlin
import io.github.junkerderprovinz.glimstone.*

GlimStoneTheme(accent = picked, light = GlimLight.Glow) {
    GlimCard {
        GlimButton("Save", onClick = ::save, glyph = GlimGlyphs.save, tone = GlimTone.Accent)
    }
}
```

- `GlimColors.Dark`, `GlimColors.Light` and `GlimColors.Oled` carry every
  colour of `tokens.css`. `GlimStoneTheme` picks one from `dark` and `oled`,
  and `withAccent` and `withTone` work the stone steps out again for a picked
  colour the way the browser does. Composables read the result as
  `GlimTheme.colors`. `GlimMetrics` holds the type scale in sp and the spacing
  steps, button heights and width stages in dp.
- `GlimTheme.engines` holds the light (`Off`, `Edge`, `Glow` and the hidden
  `Stone`), the glyph style (`Filled` or `Line`), the layout and the motion
  level. `GlimTheme.lighting` is what the light level draws on the theme's
  ramp. `GlimTheme.motion` turns every level but `Storm` off when the system
  has animations off, as reduced motion does on the web.
- IBM Plex Sans ships with the library under the SIL Open Font License
  (`OFL.txt`) and is the face of the theme's typography. Noto Sans stands behind
  it for the scripts Plex does not draw, and an app that needs them ships Noto
  itself.
- `GlimGlyphs` holds every glyph by meaning, and `GlimGlyph` draws one in the
  ambient content colour, filled or as its Lucide line drawing (ISC,
  `LICENSE-lucide.txt`). `GlimInfoIcon` is the (i) beside a label, solid or
  a ring as the glyph style says, with the corner of the shape engine. The
  control around it opens the text.
- `GlimCard` carries the raised step as the light engine lights it,
  `GlimWell` nests its corner inside the card, and `GlimSwitch` keeps its knob
  3dp inside the track, off, on and pressed. `Modifier.glimSurface` paints
  any surface with the engine's shadows, outside the shape and never under it.
- `GlimButton` follows the same contract as the web packages: the label stays
  the accessible name when the mode shows only the glyph, busy keeps the width,
  and a surface button takes the accent under the pointer and the keys.
- `GlimPictures` holds the house pictures of `packages/core/art`, and
  `GlimArt` draws one in the theme's colours. Its parts arrive in their layer
  order as on the web: from their own depth, then popping, turning, drawing
  and idling, and a scene tilts back flat. At motion off a picture stands
  whole. The travel picture and the seal move in ways only the web draws,
  so they are not among them.
- `GlimChoice` is a choice tile with a glyph on a chip or a picture, and
  `stacked = true` puts the picture over the words for a `GlimChoiceGrid`,
  which sets as many tiles to a line as fit at 144dp. A lit or `selected`
  tile shows it by its surface alone, with no edge, ring or tick, and a
  selected tile reads as a radio choice.
- `GlimStorageMarks` holds the storage providers' marks by the names the web
  packages use, each with the colour its tile lights in and the ink on it.
  `GlimMark` draws one in its own colours, or in the tile's ink with
  `lit = true`, and keeps its proportions inside the box it is given. The
  drawings ship as assets with their licences beside them, and
  `packages/core/storage-marks/README.md` records where each came from. Every
  mark is a trademark of its owner, shown only to name that provider.
- `GlimReadmeButton` is a link in the shape of a README button: a brand's glyph
  and name, filled with the brand's colour under a finger. `GlimReadmeButtons`
  sets them side by side at one width. `GlimCoffeeMark` is Buy Me a Coffee's own
  artwork for it, with the lettering in place of a name.
- `GlimTabs` sets tabs in a well, and `GlimBottomNav` is the bar of an app's
  main places, 48dp tall, with each place's glyph alone, its label read out
  to a screen reader. In both an accent thumb glides to
  the chosen tab and the arrows choose, mirrored right to left. `GlimSheet`
  rises from the foot of the screen with a grab handle, its title in the notch
  and the foot of a window, which adds Cancel or Close beside its actions.
- `GlimSettingsTiles` sets the pages of a settings area as a column of tiles
  that always ends with Info, and `GlimSettingsBack` leads back to them on a
  phone. `GlimFieldRow` and `GlimSwitchRow` put a name at the start and the
  control at the end, `GlimFieldRowGroup` gives its rows one name column,
  `GlimListRow` keeps a fixed column for its value, and `GlimListGroupHead`
  folds a group. `GlimSelector` is the selector in its well, with an accent
  thumb that glides to the choice.
- `GlimTextField` is a filled field sunk into its ground, with a monospace
  and a few-lines form, and its `error` opens as a line under it,
  led by the fault mark.
  While you type in it, it lies on the accent's wash in the light theme and on
  its brightest step in the dark ones.
- `GlimUnitField` is a whole number with its unit inside the field. The unit is
  fixed, such as "%", or one of a few `GlimUnitChoice`s in a list that opens
  under the field. Picking one keeps the number, so 5 seconds become 5 minutes,
  and the field is as wide as its longest unit. The app hands in the units'
  names. Large type makes the field taller, and a unit too long for its row is
  cut before a digit is.
- `GlimTimePicker` is a field with a time of day in minutes since midnight. On
  a phone a press opens a sheet with a wheel for the hours and one for the
  minutes, and Apply hands the time over. In a window from 600dp on it opens a
  clock face under the field. `minuteStep` sets how far the minutes move, and a
  screen reader sets each wheel without the swipe. The label is also the
  sheet's title, so give the picker one that names the thing, such as "Time".
- `GlimConfirmButton` asks before an action that cannot be undone: the first
  press turns its words into the question, the second does it, and it falls
  back by itself after four seconds. It rests like the buttons around it.
- `GlimTour` walks through a screen step by step: the screen goes dark around
  the part each step points at, marked with `Modifier.glimTourTarget`, and the
  step stands beside it as a small window with Skip, Back and Next, which wrap
  where a phone is too narrow for them. A step can bring its own button, such
  as Open, which a press on its part does too.
- `GlimWords` holds the words the components say themselves, such as the
  confirm button's questions and the time picker's halves, in every language of
  the web packages. `GlimStoneTheme` picks them from the system's language
  unless it is given `words`.
- `GlimNotice` is a sentence on the quiet wash of its tone, with an X that
  folds it away. `GlimToastHost` stands in a corner of the screen, and
  `GlimToastState.show` puts a toast there from anywhere, a click included.
  Toasts stack and wait while you read them. `GlimProgressBar` follows work
  from 0 to 1, or runs without a value, and has a paused and a failed tone.
  `GlimBusyRing` and `GlimSkeletonRow` show only after a short wait, so a quick
  answer never flashes a loader.
- `GlimFold` is a row that opens the text under it, for reading matter such as
  the answers on a help page. It keeps its own open state unless you hold it.
  `GlimEmptyState` says what a list or panel is missing, with a house picture
  from `GlimPictures` or the page's glyph, a hint and an action. Inside a card
  it keeps one height. `GlimTextStep` names the six sizes of the type scale,
  and `GlimText` sets a line at one of them.
- `GlimButton` takes `size = GlimButtonSize.Key` for the button a screen
  exists for, and `GlimTone.Subtle` is the quiet button for a second choice.
  `GlimBadge` is the status chip in three sizes, and `GlimStatusDot` is the
  small light beside the words that name a state. `GlimCard` carries a `title`
  in the accent notch on its top edge and an `action` at the end of that edge.
  A `GlimSettingsPage` can bring a `sub` line and a `badge` such as "Open".
- `GlimListRow` takes a `lead` at its start, such as a `GlimGlyphTile` or a
  `GlimAppTile` with an app's own icon. With a `GlimListSelection`, a long
  press picks a row, and from then on every press picks or unpicks one. A
  picked row lies on the accent wash. `GlimListSelectionBar` stands over the
  list while anything is picked, with a cross that clears the picks, their
  count and the actions that work on them.

The colours are written from the DTCG source in `packages/core/tokens` by
`scripts/build-tokens.mjs`. `scripts/gen-compose.mjs` writes the engines, the
stone ramp, the type and the glyphs from the same source through
`scripts/token-model.mjs`, which the Flutter generator reads too. Edit the
source and run the scripts, never the `*.g.kt` files.

```sh
./gradlew :glimstone:testDebugUnitTest
```

The build needs JDK 17 and the Android 37.2 platform.
