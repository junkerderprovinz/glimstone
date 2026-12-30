# Changelog

All notable changes to the GlimStone design language are documented here. Versioned independently of any app that adopts it.

## 5.4.11 - 2026-12-31

**TL;DR:** The sign-in page can stand in a picture made of your app's own logo: cut paper, loose particles or stained glass. The plain card stays the default. Update the packages, then add your logo and the picker if you want your users to choose.

## 🧩 Adopting apps

- **Without a change of yours the sign-in page looks as before.**
- **To offer the new screens, describe your logo once as a `SignInMark`**: the SVG with `data-sheet` on the parts that lie as paper sheets above the rest, the middle of its body, and five colours. Pass it as `mark` to `SignInCard` and to `SignInSceneChoice`.
- **Put `SignInSceneChoice` on your Look page**, keep the choice in the browser and hand it to the card as `scene`.
- **Load Bree Serif for the app's name.** Without it the name stands in the house font.
- **Take the card out of the page once somebody is signed in**, as before. The opening plays by itself over your app, which takes clicks from the start.

## ✨ Added

- **Three sign-in screens for `SignInCard`**: `paper`, `grains` and `glass`. The logo stands still, the layers around it answer the pointer and every key, and nothing lies over the fields. A wrong password shows in the picture, and a sign-in opens the way into the app.
- **`SignInSceneChoice`** shows the four screens as small pictures made of your own logo. Its words come in all 42 languages.
- **`--motion-signin-reach`** says how far the pictures answer the pointer. At motion off and under reduced motion they stand still.

## 5.4.10 - 2026-12-30

**TL;DR:** Windows with many fields can have tabs, short numbers get a narrow field, and `SavedSpace` shows what a shared store saves. Update the packages, then check the short numbers in your settings cards.

## 🧩 Adopting apps

- **Put `short` on a `FieldRow` that holds a number of a few digits**, such as "30 days". Without it nothing changes.
- **Split a window with more fields than fit at once with `WindowTabs`**, and change the window's `hint` along with the open tab.
- **If your tests look for a heading by its text and the (i) in one string, use the title alone.** The (i) stands beside the heading. The same goes for styles of your own on the `h2` or `h3` of a card, sub-card, window or instance group, since the box around it carries the class.
- **If your tests open the sign-in tile over plain http or on an IP address**, look for the reason in the card's (i). "Add a passkey" is not there.

## ✨ Added

- **`WindowTabs`** puts a strip of tabs on top of a window. On a wide screen the window keeps its height when a short tab follows a long one.
- **`short` for `FieldRow`** keeps the field narrow and leaves it out of the width the card's other fields share.
- **`SavedSpace`** draws two bars, what each server would need for itself and what they take together, with a sentence and a legend in all 42 languages.

## 🎨 Design

- **The sign-in tile leaves out "Add a passkey" on an address that refuses passkeys**, such as an IP address or plain http. The (i) at the card's title says why, in place of a greyed button. Passkeys made for another address stay listed.
- **Buttons in a card keep their glyphs on a phone.** A row too narrow for them wraps onto a second line. Only a window's foot still drops the glyphs to stay on one line.

## 🐛 Fixed

- **Screen readers read out only the title of a card or window.** The text of its (i) used to be part of the heading's name.
- **`TextField` in Vue keeps the `type` you give it**, such as `url` or `email`. It always fell back to `text`.
- **A selector with `equalWidth` shows the whole name of the chosen option.** The chosen name is bolder and needs a little more room, which the strip left out, so a long name could end in "…".

## 5.4.9 - 2026-12-30

**TL;DR:** The small house pictures come to rest and save power, sections in a window lie flat, and there is a new `TextButton` for words that act. Update the packages, then look through your windows once.

## 🧩 Adopting apps

- **Look through your windows and sheets.** A `SubCard` in one has no box any more, and `EntryCards` have a line between them. Drop any style of your own that did the same.
- **Replace a bare text link such as "Forgot password?" with `TextButton`.** It draws a button, or a link once it has an `href`.
- **On a page with several instance groups, set `headed` on `InstanceGroup`**, so each title shows over its cards in a wide window.
- **For a question with a list of files, pass `size: "large"`** to `ConfirmDialog` or the `confirm` call.
- **Read the (i) on your picker tiles once more.** One that only says the service's name in other words goes.

## ✨ Added

- **`TextButton`**, for what people seldom need. Its words show in every label mode, and it can be busy or disabled.
- **An (i) at the name of a `ConnectionRow`**, given as `hint`.
- **`resetCodePlaceholder` for the reset field of `SignInCard`.** Leave it empty where the field takes a recovery code besides the one from the log.
- **Wide questions.** `size` makes a confirm window 720px wide, enough for long file paths.

## 🎨 Design

- **The house pictures move in short rounds** and stand still after about three minutes. Four of them used to keep up to a quarter of a processor core busy.
- **No cards inside windows.** The window is the card, and its sections are headings with their rows under them.
- **The password row in the sign-in tile explains itself in an (i)** instead of a grey line.

## 🐛 Fixed

- **A confirm button keeps its size while it asks.** A short "Really?" used to shrink it, so the second click could miss.
- **The tour no longer cuts off what it points at.** A step near the top or bottom edge scrolls to the middle first.
- **The (i) on a lit tile stays readable** on every brand colour.
- **The (i) on the GlimStone row of the components card is a whole sentence**, in all 42 languages.
- **The coffee window tells the provider nothing about the page it opened on.**

## 5.4.8 - 2026-12-29

**TL;DR:** An app can keep one set of recovery codes for everything: a forgotten password, a missing phone and its encrypted settings. After the update, set `oneSetOfCodes` on `SignInTile` and `EncryptionCard` if your app works that way. Otherwise there is nothing to change.

## 🧩 Adopting apps

- **For one set of codes, set `oneSetOfCodes` on both `SignInTile` and `EncryptionCard`**, and let your server accept a code from the encryption card at sign-in and for turning two-factor off. ParleyPort 1.6.7 does that with `signin.Config.Codes`. When two-factor is turned on, send an empty list of codes.
- **If you write the encryption card's words yourself, add `codesHintAll` and `codesTextAll`.** `componentText(lang).encryptionCard` already has both.
- **In a phone app, open PayPal in a sheet of the app** instead of the browser, and have the privacy policy say that the page loads there. "The coffee and PayPal windows" in the design language says how.

## ✨ Added

- **One set of recovery codes.** With `oneSetOfCodes` the encryption card holds the only codes and says what each can do. The two-factor row shows that it is on and offers Turn off, and its window takes the 20-character codes too.

## 🎨 Design

- **A connection row with nothing under its name is one line**, with name, badge and buttons side by side. On a phone the badge and the buttons go under the name together, and a list of connections keeps its look.
- **Coffee and PayPal stay in the app on a phone.** Both open a tall sheet with the provider's own page, so nobody leaves the app to give.

## 🐛 Fixed

- **A long build number wraps in the components card.** The version of a branch build ran out of the card on a phone.

## 5.4.7 - 2026-12-29

**TL;DR:** The coffee and PayPal windows go straight from the logo to the payment, and PayPal's free amount is typed right in the last segment of the amounts. After the update, take `appeal` and `intro` out of both windows' texts and handle `null` in `onPreset`.

## 🧩 Adopting apps

- **`CoffeeDialog` and `PaypalDialog` take no `appeal` and no `intro`.** Delete both from their `text`, and from your language files if nothing else reads them.
- **`onPreset` hands you `null` when somebody picks the free amount** (`update:preset` in Vue). Keep it as the preset, and charge the typed amount only while the preset is `null`.
- **Pass each option's `value` to your selector as the segment's id**, as `Selector` does with `data-sel-id`. The field looks for the segment `other` and stands under the selector when it finds none.
- **Your own free amount field and its CSS can go**, `.glim-give-amount` included.

## 🎨 Design

- **The free PayPal amount is the last segment.** Pick "Other amount" and the segment turns into the field, with the currency after the number. Where the amounts are a dropdown, the field opens below it.
- **No sentence in the coffee and PayPal windows**, just like the crypto window.

## 🐛 Fixed

- **The chosen segment is readable in Windows' contrast themes.** Its words had the same colour as the background, in every selector that picks one value.

## 5.4.6 - 2026-12-28

**TL;DR:** A fortress permission that only the receiving app can switch on says so in place of its switch, and an app can set the size of the QR code beside the fortress phrase. After the update, mark `backup.import` with `onlyAtReceiver`.

## 🧩 Adopting apps

- **Set `onlyAtReceiver: true` on `backup.import`**, whatever its state. From ParleyPort 1.6.5 on, an app takes no word from the others that this permission is on, so a switch there would look on and still be refused.
- **Your own rule for the size of the phrase's QR code can go.** Set `--glim-phrase-qr-size` instead.

## ✨ Added

- **A permission says where it is switched on.** With `onlyAtReceiver`, a row that is off reads "You can only switch this on in Bravo." in every app but Bravo, in all 42 languages. Once it is on, the switch is back and turns it off from anywhere. On a phone the line stands under the permission's words.
- **`--glim-phrase-qr-size` sizes the QR code beside the fortress phrase.** It stays at 8rem unless an app sets it. A code that also carries a relay's address has finer squares and scans better a little larger.

## ⚡ Improved

- **The hint beside Permissions leaves out that everything is on.** With an import that starts off, that was no longer true.

## 5.4.5 - 2026-12-28

**TL;DR:** A selector that runs short of room drops its glyphs first and keeps its words, the crypto window goes straight from its band to the code, and the sign-in card can ask for a first password twice. After the update, take the appeal and the intro out of the crypto window's texts.

## 🧩 Adopting apps

- **Your own fix for a strip without words can go.** `Selector` in all four web packages and `GlimSelector` in Compose take the step by themselves.
- **`CryptoDonateDialog` takes no `appeal` and no `intro`.** Delete both from its `text`, and from your language files if nothing else reads them.
- **An invitation's page sets `newPassword`** on its `SignInCard`, where people choose their first password.
- **`segmentFit()` takes widths where it took a flag.** If you call it yourself, its fifth argument is the width of each segment without its glyph, or `null` for a strip that cannot show glyphs alone.

## ✨ Added

- **The sign-in card asks for a first password twice.** With `newPassword`, `SignInCard` puts Confirm password under the password and hands it to `onSignIn` once both agree. It is made for the page behind an invitation.

## 🎨 Design

- **Words stay on screen longer than glyphs.** A strip with a glyph on every segment went straight to bare glyphs when it was a few pixels short, which left the tabs of a phone page without names. It drops the glyphs first, and on the web shows them alone only where the words do not fit either.
- **Compose cuts words short later.** `GlimSelector` drops its glyphs before it cuts a label, and a big strip that cannot pin its segments to one width gives each its own first.
- **The crypto window shows the code first.** Its heading, the appeal and the (i) are gone, so the address stands right under the picked coin's mark. The title stays for screen readers and shows on a window too short for the band. The coffee and PayPal windows keep their line.

## 5.4.4 - 2026-12-28

**TL;DR:** The pictures for ok, warning and failed draw in the colour of their state, and in Compose two README buttons fit side by side on a phone again. After the update, take out any colour you gave those pictures yourself.

## 🧩 Adopting apps

- **The status pictures bring their own colour.** `status-ok`, `status-warn` and `status-fail` no longer follow the text around them. A `color` or a `LocalContentColor` you set for one of them has no effect and can go.

## 🎨 Design

- **A tick is green, a warning orange and a failure red.** The three status pictures took the text colour, so a tick in an empty card stood in black or white. They read their colour from the theme, on the web and in Compose.

## 🐛 Fixed

- **Two README buttons share a line on a phone.** In Compose, `GlimReadmeButtons` could come out a pixel wider than its line on a 412dp screen, so every button took a line of its own and the right half stayed empty.

## 5.4.3 - 2026-12-27

**TL;DR:** A new password is asked for twice from the start, a horizontal selector is only as wide as its segments, and the buttons of a connection can ask before they act. After the update, look at your selectors and at the windows that set a password, let Remove on your connections ask, take the password out of your backups card, and drop the CSS you wrote around the faults below.

## 🧩 Adopting apps

- **A connection that asks before it goes uses `removeAsk`.** An app that drew its own row or its own Remove for this goes back to `ConnectionRow` with `removeAsk={{}}`.
- **Take `inline` and `fit` off your selectors.** Both still type-check. `inline` does nothing, because every strip hugs its segments, and `fit` is `equalWidth` under an older name. A rule of your own that stretched a strip or gave its segments a minimum width can go too.
- **An action of a connection has no `compact`.** Its button shows its words and rests as its glyph only below 640px, like Test, Edit and Remove.
- **Your own words for the notification card** can carry `removeAsk` with the question and what a screen reader hears after it. Without it the button asks with the first sentence of `removeQuestion`.
- **Say `optional` where a new password may stay empty.** With `confirm`, `PasswordField` waits for a password in both fields. An export that may go out unlocked takes `confirm optional`.
- **`AutoBackupCard` has no `onPassword` and no `labelKeys`.** Hand it `locked`, whether the app's password is set. Left out, the band says the app locks the copies with its own key, or with `sealed={false}` that they are not locked.
- **The backups card names the sign-in card.** An app that sets its password elsewhere, such as in an `AppPasswordCard`, puts that card's title into `text.passwordPlace`. Your own words for `openHint` carry `{place}`.
- **The sign-in tile has a new word, `password.removeGoes`.** Take the lead-in of the list, such as "These go with it:", out of `password.removeText` and put it there.
- **Calling the core functions yourself?** `MIN_PINNED_WIDTH`, `pinnedWidth`, `backupExportReady`, `backupPasswordRow`, `AUTO_BACKUP_CARD_KEYS` and `notifyRemoval` are gone, and `passwordConfirmView` has no `shown`. `selectorFlex`, `watchSelectorFit` and `notifyTileButtons` take fewer arguments.
- **Local fixes can go.** That covers a rule that hides the ring around a window, narrows a confirm button with only a glyph, hides a Select's empty glyph slot, or sets a path field to `direction: ltr`.

## ✨ Added

- **The buttons of a connection can ask.** `removeAsk` on `ConnectionRow` turns Remove into a confirm button, with "Really remove?" or your own question. `removeHint` says in its bubble what goes with the connection. An action of your own takes `ask`, such as Sign out. Where the row has no room for the question, it lies over the other buttons, so the second press lands on the same spot as the first.
- **`ConfirmButton` takes `compactBelow`.** Below that window width it rests as its glyph and still asks in words. It also takes the `ok` and `danger` tones, for a button that shows how its last run came out.

## 🎨 Design

- **A new password is asked for twice, and both fields stand from the start.** The second field used to appear while you typed.
- **The backups' password is set in the sign-in card.** The band in the automatic backups card had a field and buttons of its own, a second place for the same password. In their place it says whether a password is set and names the sign-in card.
- **The notification card asks on the button.** Remove channel turns into "Really remove?" and goes on the second press, instead of opening a window. Send test, Edit and Remove carry their words there and follow the label setting, and rest as glyphs below 640px.
- **A horizontal selector ends where its segments do.** Tabs, steps and pickers no longer stretch over the card, and a segment has no minimum width. The segments of one strip are as wide as its longest label. Where the words find no room the strip drops to its glyphs, only as wide as they need, or to a dropdown. Under its label on a phone it keeps its own width too.

## 🐛 Fixed

- **No ring around a whole window.** A window that takes the focus as it opens drew the focus ring around its card.
- **The crypto window finds the coin's colour.** An app that keeps the picked coin without its `tile` got a band and a network without colour. The window looks the colour up in `coins`.
- **The folder window keeps a remote's root.** For a path such as `nas:/srv/media` the band's folders opened `nas:srv`, which on SFTP and FTP starts at the login's home. They open `nas:/srv`.
- **A confirm button with only a glyph is a square.** It was as wide as a button with words.
- **A field shares its row with a confirm button.** In a `FieldRow` the button's width could not be read, so the field lost its own.
- **A Select's words start at the field's edge.** A choice without a glyph left the glyph's space empty in front of its name.
- **Paths read left to right in Arabic and Hebrew.** Monospaced fields, path fields and copy fields moved the slashes of a path around. The path still stands at the field's right edge there. A placeholder in words keeps its own direction.
- **Confirm password reads in the size of the label above it.** It stood a size larger in the sign-in card.
- **A selector gives way in a grid.** A strip kept its grid column at the old width when the window narrowed.
- **Remove password lists only what is there.** Its window said "These go with it:" even when nothing did.
- **The sign-in card ends evenly.** With the password form open as its last part, the card had 12px too much room under the buttons.

## 5.4.2 - 2026-12-27

**TL;DR:** A window that asks something can lead with a picture of what is about to happen, and the giving windows carry their service's logo and colour across the top. Every prop you pass today still works. After the update, give your app's own questions a picture, and check the second point below if you style the giving windows or test for their title.

## 🧩 Adopting apps

- **A window that asks moves onto `picture`.** A question that deletes, moves or connects something passes a picture of it, or the service's logo, puts one line in `sub` and the rest in `hint`, and sets an option such as Don't ask again in `start` as a checkbox.
- **The giving windows keep their props and change their markup.** An app that styled `.glim-give-appeal`, `.glim-give-intro` or `.glim-give-foot` drops those rules, since the classes are gone. A test that looks for a giving window's title finds it in `.glim-window-question`, which only a screen reader meets in the coffee and PayPal windows, since the logo spells the name.

## ✨ Added

- **A window can lead with a picture.** `picture` draws what is about to happen on a band across the top of the card, and the title stands under it as the question, with `sub` for one quieter line and `hint` for the (i) beside it. Such a window is 37rem wide and leaves the picture out on a screen under 30rem tall. On a phone `GlimSheet` takes `picture` and `sub` the same way.
- **`confirm()` takes a picture too.** The question stands under it, and what follows the question becomes the quieter line. Without `picture` a confirmation looks as it did.
- **A service's logo and colour at the head of a window.** A `.glim-window-logo` around the mark fills the band in the service's colour. Give it the service's tile class or `--tile` and `--tile-ink`, and add `.glim-window-logo--wordmark` for a wordmark. The core also exports `COFFEE_LOGO_SVG` and `PAYPAL_LOGO_SVG`, each the mark with its lettering.

## 🎨 Design

- **The giving windows lead with their logo.** A band in the service's own colour runs across the head of the window. Buy Me a Coffee and PayPal stand on it in their own lettering, which takes the title's place, and the crypto window shows the picked coin there, over its title. The appeal is the line under that, and how the payment runs is in the (i). On a short screen the band and the QR code shrink before anything scrolls.
- **Removing a connected service shows its logo.** The question in `NotifyCard` has the service's own mark and colour over it.
- **The buttons in a window's foot carry an 18px glyph.** They were 14px. A foot short of room goes back to 14px before its buttons move closer together.

## 🌐 Translations

- **The soft tone step reads Dezent in German.** Leise is a word for volume, and the step sets how much of the tint shows. The other 41 languages already use a word for strength.

## 5.4.1 - 2026-12-27

A single passkey no longer looks like two in the sign-in card.

## 🧩 Adopting apps

- **An app that styled the Passkeys row above the passkeys drops that rule.** The sign-in card draws each passkey as one row in `[data-signin-list="passkeys"]` and no heading row over them, so `[data-signin-row="passkeys"]` is gone. `passkeys.title` stays in the text for an app that shows it elsewhere.

## 🐛 Fixed

- **One passkey is one tile.** A row titled Passkeys stood over the list with the same glyph and read as a second passkey. That row is gone, and the tip of Add a passkey says what a passkey is.

## 5.4.0 - 2026-12-26

On a phone you set a time with two wheels now. The sign-in card starts empty and gives each way in a row of its own once you set it up, and the password and the passkey have new glyphs. An app can lock everything it keeps with one password, the cards every app kept building by hand come ready made, and Jetpack Compose catches up on glyphs, large text and the README buttons.

## 🧩 Adopting apps

- **An app with its own copy of `tokens.css` takes it again.** The wheels, the darker pictures, the glyph colours, the focus colour of a field and the rainbow after the sign-in need the new rules. One that keeps only the values needs both `--glyph-l-light` steps, `--accent-glyph`, `--field-focus` (also in the block for `.glim-hue`), `--brand-coffee`, `--brand-bitcoin` and `--brand-docs`. An app with its own (i) takes the new `.glim-info-icon` rules with the new drawing.
- **An app that darkened the light pictures itself drops its own values.** `--art-stone` and `--art-deep` carry the darker tones, and so does `GlimArt` for Jetpack Compose.
- **A glyph takes `--accent-glyph` and text takes `--accent-ink`.** In a subtree with its own hue, text that read `--item-hue-glyph` reads `--item-hue-ring`. In Compose and Flutter the glyph colour is `accentGlyph`.
- **The About card and the giving windows have new words.** Take `about.body`, `about.coffee` and `about.donateAppeal` from the design language into every language of the app.
- **An app with its own words for `TimePicker`** adds `cancel` and `apply`.
- **Swap your own list card, page head and sidebar card** for `ListCard`, `PageHead` and `SidebarCard`. Instance cards go into an `InstanceGroup` on the Instances page.
- **Keep the instances off the overview.** A `StatusSummary` says how many need a look, and its new `action` leads to their page.
- **The bottom bar has no More.** `PageHead` puts the gear for the settings at the top of the page.
- **A settings list you draw yourself** calls `watchSettingsNavRoom` on its `.glim-settings-nav`, so it fits the room under its top.
- **`SettingsNav` caps its page by itself.** Give `.glim-settings-column` to any other page made of labels and controls, and drop a width of your own.
- **A settings row label of your own size goes.** `.glim-field-row-label` is 14 px everywhere, so drop any `font-size` you set on it.
- **An `InstanceCard` logo given as an address shows as its shape in black or white.** Hand in a logo cut out of its background, or its tile turns into a solid block. For an app that is not one of yours, pass its logo's colour as `brand` (on `FortressApp` too).
- **An instance grid you draw yourself goes inside a `.glim-instance-room`.** The room's width decides when the cards share one height.
- **The hint of an empty state inside a card is gone.** Move what it said into the (i) at the card's title.
- **Drop every (i) that only repeats its label.** `everyDaysHint`, `atHint` and `keepHint` of the backup card and `hint` of the version and components cards are optional, and `componentText(lang)` leaves them out.
- **`everyDaysShort` is a plain label, "Interval",** since the field says "day" or "days" itself. An app with its own words for the backup card changes "Every … days".
- **A question before deleting goes into the button.** Give a window's button `ask`. Its `onClick`, `onConfirm` and `useConfirm` with `run` take a promise, and the button stays busy until it is done.
- **Put `watchButtonRowFit` on a button row of your own,** with the class `glim-button-row`.
- **Buttons behind More and above a floating button are as wide as their words** and line up at the end edge. An app that gave them all one width takes that back.
- **A list whose entries sit as cards inside a card** moves them out into `EntryCards`, under the card they belong to.
- **A colour row you draw yourself,** such as a palette, takes `.glim-hue-choice` with a `.glim-hue-disc` per colour, so its colours stand as large as the accent's.
- **`PickItem` and `FolderPlace` drop `sub`.** Put what kind of thing a tile is into `terms`, so the search still finds it.
- **An app that shows speeds takes `SpeedUnitChoice`.** Put it under the language, keep the choice and pass it to `formatRate(bytes, lang, speed)` and to every `RateField` as `speed`. Without it both read in MB/s as before.
- **Drop your own card around `SignInTile`.** It draws the card "Sign-in" itself, with the password, two-factor and passkeys as rows. The call stays the same.
- **An app whose sign-in can be turned off passes `app`, its name, to `SignInTile`** and lets its kit answer `settings.signIn`. It needs ParleyPort 1.6.2 with it, since an older kit refuses the change. An app that builds the tile's text itself can add `via.noSignIn`, and one that left out the password card by itself while the sign-in is off drops that check.
- **Give the sign-in tile its new words.** `SignInTileText` takes `twoFactor.offCode` ("Code from the app or a recovery code") and `errors.passkeyExists`, and drops `twoFactor.scan`. `SignInReauthText` takes `throttled`.
- **Check `twoFactor.setupTitle` in your `SignInTileText`.** It is the word on a button too, such as "Set up two-factor".
- **The second password field says "Confirm password" in every language** once the sign-in tile's text gets `again` from `componentText(lang).passwordField`.
- **Map `passkey` to `IconPasskey`** in your own glyph resolver, so the passkey rows and the "Sign in with a passkey" and "Add a passkey" buttons wear the phone with the key. An unlock row of your own wears `IconFingerprint`.
- **A way in of your own that sits among the settings rows,** such as unlocking with a fingerprint or face, moves to `ways` as a `ConnectionRow` with `IconFingerprint` as its mark and its `Toggle` as `control`. Its button for the empty card goes to `addWays`.
- **Other rows of your own go inside.** Pass `FieldRow`s as children of `SignInTile` or `EncryptionCard`, in Vue through the default slot.
- **A cancelled password question answers `reauthCancelled`,** not `signInAgain`. If your own code calls the sign-in client, let it pass without a message.
- **An app that encrypts what it keeps takes `EncryptionCard`.** Hand in how the key is kept, the app's name and the call that makes new recovery codes. An app without a sign-in adds `AppPasswordCard` for the password itself.
- **Put the encryption card under the sign-in card.** Pass it as `belowSignIn`, in Vue through the slot `below-sign-in`, and give it `hueStart + 1`.
- **`onNewCodes` gets the password while the sign-in is off.** It may answer `"wrongPassword"` or `"throttled"`, and the card shows either one at the field. Signed in, it is called without one.
- **The encryption card's words drop `codesSignIn`.** An app with its own copy of them takes `current`, `wrong`, `throttled` and `cancel` in its place.
- **Tests need new hooks.** A sign-in row is `data-signin-row`, its button carries `data-connection` in place of `data-signin-tile`, and the card is `data-signin-card="signIn"`. `.glim-field-row-controls` is gone, and `kB`, `ko` and `кБ` are written with a capital.
- **An Android app that built its own (i), link buttons or number field with a unit can drop them.** `GlimInfoIcon` is the (i), `GlimReadmeButtons` with `GlimReadmeButton` sets the links of an Info page, and `GlimUnitField` is the number with its unit.
- **An Android app that turns the back or next arrow round itself for Arabic, Hebrew or Persian drops that.** `IconBack` and `IconForward` do it on their own, and a second turn would undo it.
- **A Compose app on Android 10 to 14 makes its bars clear in its theme.** `android:Theme.Material` paints them solid even edge to edge, so dark icons in the light theme stand on black. Set `android:statusBarColor` and `android:navigationBarColor` to `@android:color/transparent` in `values` and `values-night`, and the sheet and the tour inherit it.

## ✨ Added

- **On a phone you set a time with two wheels.** In windows up to 600 px, `TimePicker` and `TimeRangePicker` open a sheet with one wheel for the hours and one for the minutes. The new time counts once you press Apply. Wider windows keep the clock face.
- **`GlimTimePicker` brings the same to Compose,** with wheels on a phone and the clock face on a tablet.
- **`EncryptionCard`** in React, Vue, Solid and Svelte. A band with a padlock says whether everything is encrypted, and a row counts the recovery codes left. New codes show once, in a window that can copy or download them, and with the sign-in switched off the card asks for the password instead.
- **`AppPasswordCard`** in React, Vue, Solid and Svelte sets, changes and removes the password of an app nobody signs in to, such as a desktop window.
- **`SignInTile` can turn the sign-in off.** Its new card "Sign-in" asks for the password first. While the sign-in is off, the password card stays beside the switch, since the password also guards what the app encrypts.
- **The sign-in card takes ways in of your own.** Hand rows to `ways` on `SignInTile` (in Vue the slot `ways`, in Svelte the snippet `ways`), such as unlocking with a fingerprint or face, and they stand after the passkeys in the same shape. While the card is empty, the buttons you hand to `addWays` (in Vue the slot `add-ways`) stand in its foot instead, greyed with their reason while they wait.
- **`SignInTile` and `EncryptionCard` take rows of your own,** and the encryption card a picture too.
- **`ListCard`, `PageHead`, `SidebarCard` and `InstanceGroup`** in React, Vue, Solid and Svelte.
- **An instance card says what went wrong** (`problem`), and it can open from anywhere on the card, which is handy on a phone.
- **Entries with several fields stand as cards of their own.** `EntryCards` lists them under the card they belong to, with no badge. Each label is a plain line with the entry's buttons at its end.
- **A graph line picks its colour from a row like the accent's** (`LineColorChoice`): the line's default as a ring, the eight presets and a colour of your own.
- **Speeds read in MB/s or in Mbit/s.** `SpeedUnitChoice` is a row for the look card, and sizes stay in bytes.
- **`UnitField`** in React, Vue, Solid and Svelte is a number with its unit picked inside the same field, for a duration such as 5 minutes. **`GlimUnitField`** brings it to Jetpack Compose, with a fixed unit such as "%" or one picked from a list.
- **`CopyField` can show its value whole.** With `wrap` the value breaks onto more lines instead of scrolling in its field. Its button stands beside it where the line has room and under it where it has not, and the line stays in the middle.
- **A selector's segment can explain itself with an (i).**
- **`ConfirmButton` takes `title`**, so a disabled one can say why.
- **A button that asks before it deletes tells your app when it asks.** Pass `onArm` to `ConfirmButton` or inside `ask`, in Vue also as `@arm`, and the words beside it can say what the second press does.
- **`GlimInfoIcon` draws the (i) for Jetpack Compose**, the same mark as on the web.
- **`GlimReadmeButton` brings the README buttons to Jetpack Compose.** `GlimReadmeButtons` gives them all one width, as many to a line as fit. A brand's button fills with its colour under a finger, the manual opens its book, and `GlimCoffeeMark` carries Buy Me a Coffee's own lettering.
- **A sample app shows all the shared parts together,** in a wide window and on a phone (`npm run build:example`).

## 🎨 Design

- **The sign-in card is empty until you set something up,** with a picture and three buttons: Set a password, Set up two-factor and Add a passkey. Each one gets its row once it is set up.
- **The encryption stands right under the sign-in card.** The password that opens the app is the one that encrypts what it keeps.
- **The two-factor window is calmer.** The key to type in stands centred under the QR code without a label, with Copy beside it where there is room, and the sentence above the code is gone.
- **A passkey row is as wide as the rows around it,** no longer indented under Passkeys.
- **The password has a new key, and a passkey is a phone holding it.** `IconKey` is the Font Awesome key with its bow at the top left, `IconPasskey` a phone with that key in it, and `IconKeyRevoke` the key with a bar from the top right. The fingerprint becomes `IconFingerprint`, for unlocking with a fingerprint or face. All of them come to Compose and Flutter too.
- **Glyphs keep a clean accent on the light theme.** They shared the text's darker ink, which turned gold to olive. Only a very pale accent still comes down a step, so it can be seen on a white card. Buy Me a Coffee, Bitcoin and the manual follow on the About card.
- **The (i) goes along with your look.** It is filled when the glyphs are filled and a ring when they are lines, and its outline follows the shape: a circle, a rounded square or a square.
- **The pictures are darker on the light theme.** Their grey parts and openings lay so close to the card behind them that half a picture faded away. They stand well off it now, on the web and in Jetpack Compose. The dark and OLED themes look as before.
- **Every empty card shows a moving house picture,** a title and its buttons.
- **The About card tells the workshop in the knight's own words.** One knight forges {{APP}} in spare hours and earns no coin with it, and the card asks for one that keeps the forge burning and pays for the coffee or the cola. It names neither a phone nor a computer, so the same copy fits every app on every screen.
- **Every giving window asks in the same voice as the card.** The appeal reads "Toss a coin to your knight. It really helps and keeps the fire in the forge burning. Everything I build costs nothing and shows no ads."
- **Every settings row reads at 14 px,** in a card or straight on a page, so a row outside a card no longer stands bigger than the rows in one.
- **Settings that belong together share one card.** A single switch never gets a card to itself.
- **Settings stay readable in a very wide window.** A page of settings grows to 1100 px and leaves the rest free, so a switch stands near its name. Lists still use the whole width.
- **The fields of a card are equally wide and break together.** When one has no room beside its name, they all move under theirs. A name stays on its field's line when an error opens below.
- **The automatic backups card keeps its schedule in one row**, with interval, time and count side by side and the unit inside the field. On a phone all three go under each other. The padlock stands open until something locks the copies.
- **Buttons stay on one line.** When it gets tight they move closer together, then drop their glyphs, and only then wrap. A question like "Really delete?" lies over the whole row.
- **A greyed control shakes when you press it,** a button, a switch with its words or a field. Nothing else happens, since nothing was sent.
- **A picker tile shows its logo and its name, and nothing under them.** The search still finds it by its kind, such as Windows share for SMB. A sign-in service you set up says so in its tooltip.
- **Notification channels are tiles,** like every other service.
- **A logo on an instance card is black or white,** whatever colours its file has. An app from elsewhere gets a tile in its logo's colour, and the house's own apps keep the accent.
- **Instance cards one below another are each as tall as what they hold,** beside a settings list too. Side by side they still line up.
- **A narrow instance card without rows has the same room under its buttons** as one with rows.
- **The mark in front of a status summary follows the shape you picked.**
- **The button of a status summary is only as wide as its word.** The sentence beside it gets the room.
- **A long page title wraps on a phone,** so you can read all of it.
- **A slider's track is a band, and its thumb is a square rounded like the band,** with no frame around it.
- **A sub-card keeps its fill, and its title is a plain line inside it** with no badge in a notch, so the group reads as part of its card.
- **Every tile of a list spans its card's width.** The channels of a notification card stand one below the other however wide the card is.
- **KB takes a capital,** like MB and GB beside it.

## 🐛 Fixed

- **Eleven glyphs are whole again in Jetpack Compose.** Discord, the coffee cup, containers, accounts, notes, the manual, NVMe, compact rows and the two window buttons were drawn with torn or missing curves. The web packages always had them right.
- **Back and next arrows point the right way in Arabic, Hebrew and Persian** everywhere in Jetpack Compose, as they do on the web.
- **Large text is no longer cut off on a phone.** In Compose, buttons, badges, tabs and card titles grow with the font size. In Flutter the button does.
- **Long words break between syllables, with a hyphen,** in Compose's text, notices and settings rows.
- **A Compose list row keeps its name whole.** A long name wraps, and a status, value or button that would squeeze it moves under it.
- **The buttons of a Compose window are as wide as their words,** so two of them fit side by side on a phone. One that is still too long runs onto a second line.
- **`GlimSheet` draws a three-button navigation bar's buttons dark in the light theme.** Its light surface reaches under the bar, where the dialog window drew them white.
- **Compose and Flutter light a glyph the same way,** on a button, a settings row and a folding row in Compose, and on a button in Flutter.
- **The field you type in stays visible in light mode.** It turned white and vanished on a white card. It takes a hint of your accent colour instead, on the web, in Compose and in Flutter.
- **A glyph under the pointer stands out in the light theme** with every accent, on a quiet button, a row, a tile or a pressed icon button.
- **A tour keeps its Next button on a phone.** With longer words, such as in German, the buttons ran out of room, in Compose and on the web. The dots have a line of their own, and buttons that do not fit side by side wrap. On the web the window also stays clear of the screen's edge.
- **A card keeps its distance from the title once it fills up.** In Safari and in app windows on Linux and macOS, the first entry of an empty card sat too close to the title.
- **An empty card's title no longer runs into its buttons** in a narrow card. They get a line of their own there and otherwise stay in the lower corner.
- **A dropdown inside a field opens below that field.** Its list used to cover the number and could run past the card's edge.
- **A number field with a unit list has no arrows any more.** They stood right beside the list's own arrow. The arrow keys and the wheel still work.
- **"The passwords do not match" stands at the end of its field,** like the other errors in a row.
- **A long name wraps beside its switch,** and a field with a copy button moves under its name before its value gets cut off.
- **Two instance cards no longer leave half the page empty.**
- **Escape in a question over a window closes only the question.**
- **Escape closes a sheet over a window first,** and the window stays open.
- **The last page of the settings list shows in a low window.** The list ends at the foot of the window, or of the box that scrolls it, and scrolls on its own.
- **The clock face stays on the screen in Firefox** on pages that read from right to left.
- **A slider thumb shows no focus ring while you drag it,** which Firefox drew after typing.
- **A slider's value stays on one line beside its track.** Words like "No limit" no longer run into it, and the track keeps its length while you drag.
- **The keyboard keeps its place in the sign-in card** when a button leaves it, such as after you set a password.
- **The buttons of an empty sign-in card stay centred on a phone,** also when the app puts its own rows above them.
- **Only the owner sees Remove password,** since nobody else may remove it.
- **A passkey works on a sign-in page left open for a while.** The page fetches a fresh challenge before the old one runs out.
- **Adding a passkey on a device that already has one says so.**
- **A passkey without a name is called Passkey,** and you can rename it with the field left empty.
- **The key for two-factor shows whole** on a phone and on a wide screen.
- **The field that turns two-factor off has room for a recovery code,** and its label says you can use one.
- **Too many wrong passwords in the password question say to wait a minute.**
- **Cancel in the password question closes it quietly.**

## 🌐 Translations

- **All new words come in 42 languages.**

## 5.3.0 - 2026-12-21

GlimStone 5.3.0 adds what an app needs to show its storage targets, its runs and its history: run strips and run days, a space meter, connection rows with a state, conflict sides, a folder window and a rate field. An app that pairing put in a fortress can step out and rejoin, the instance card is built as a connected service is, and GlimStone comes for Jetpack Compose. A confirmation asks on its own button, `RelayCard` can follow a relay of its group and ask for this instance's address, the automatic backups card opens with a status band, file sizes count in steps of 1024, and `IconResume`, `IconViewList` and `IconConflict` join the glyphs.

## 🧩 Adopting apps

- **An app that pairs through the fortress lets people step out and back in.** Pass `onStepOut`, `onRejoin` and `steppedOut` to `FortressPairing`, and `steppedOut` with `onRejoin` to `Fortress` for the Instances tab. An adapter for the card without a framework adds `stepOut()` and `rejoin()` and reports `steppedOut` in its state. While `steppedOut` is true it outweighs `joined`.
- **A bare yes or no asks on its own button.** Where an app opens a `ConfirmDialog` only to confirm, use a `ConfirmButton` whose question names the stakes, and give a delete in a menu `ask`. A dialog that keeps a choice of its own passes `confirmAsk`.
- **`RelayCardText` gains `followedSentence`, `okFollowed`, `moreFollowed`, `setupFollowed`, `checkFollowedFilter`, `serveAddress` and `serveUnset`.** `relayCardText(lang)` has them in all 42 languages, so only an app that builds the table itself changes it. An app whose group follows the relay of one of its instances passes that instance's name as `follows` instead of leaving `usage` out.
- **The bottom bar has no label axis of its own.** Core drops `BOTTOM_BAR_AXIS`, `BarAxis` and `LabelAxis`, the label functions take a `ControlAxis`, and `applyStoredLabelModes()` takes no axes.
- **The Components card names no licence.** Core drops `licenseLink` and the `license` and `licenseUrl` fields of `ComponentRow`, and the stylesheet drops `.glim-version-license`.
- **`componentText(lang).tour` gains `skip`**, so an app with its own table adds the word.
- **A conflict wears `IconConflict`** in a count, a row or a bar, and `IconKeepBoth` stays on the answer that keeps both.
- **An Android app takes GlimStone for Jetpack Compose from JitPack** as `com.github.junkerderprovinz:glimstone:v5.3.0`.
- **A target row says where it leads and how it stands, nothing more.** Pass `state` for the check and `connectionPlace(url)` as `status`, and drop the line of raw settings. A target that reports its space passes `<Meter space={...} />` as a child, and the rows stand in `.glim-connection-list`. `ComponentWords` gains `connectionRow` and `spaceMeter`, so an app that builds the table itself adds the two.
- **`AutoBackupCardText` gains `running`, `stopped`, `last`, `nextToday`, `nextTomorrow`, `nextOn`, `kept`, `everyDaysShort`, `atShort`, `keepShort`, `folderShort`, `guarded`, `carried`, `leftOut`, `open`, `openHint`, `credentials`, `credentialsShort`, `credentialsWaiting`, `credentialsUnlocked` and `confirmButton`, and loses `latest`, `passwordHint`, `passwordKept` and `passwordReplace`.** `none` reads No backup yet and `passwordSave` Set password. `componentText(lang).autoBackupCard` has them in all 42 languages, so only an app that builds the table itself changes it. `AutoBackupCardLabelKeys` loses `replace`, `backupPasswordRow` no longer returns `action`, and `backupKeyRow` and `latestBackup` give way to `backupGuard` and `backupStatusLine`.
- **`formatFileSize` counts in steps of 1024**, as the systems the apps run on do, so a 4 TB disk reads 3.6 TB in a space meter, on a conflict's sides and under a file upload, the same figure its own tools show. An app that wrote sizes with its own binary helper can use `formatFileSize` instead.
- **`relayRoutes` takes the way first, `relayRoutes(form, text)`**, since the Yggdrasil step reads differently per way. An app that calls it with the text alone passes the picked way too.
- **`PickerWindow` draws no search unless the app asks for one.** A picker of some forty brands, such as the storage providers or the registries, passes `search` to keep the field at the window's top right. Every other picker opens with the focus on its first tile, and so do the pickers inside `NotifyCard` and `SignInTile`. An app that hid `.glim-pick-search` and stopped the letter keys on the tiles can drop both.
- **An app with a phrase card shows Show phrase and Change there, inside a fortress too.** Put `FortressPhraseRow` at the top of that card and leave `onShowPhrase` and `onChangePhrase` off `FortressPairing`, which then keeps Leave. Pass `<FortressSwitchRow on={...} onChange={...} />` to `FortressPairing` as `after` and `hideSwitch` to `Fortress`, and the switch for the other apps becomes that card's second row.
- **A picker window's form drops its `SubCard` and its well.** The picked brand's mark and name stand in one line above the fields. A house form window with one group of fields does the same, with the brand's logo as its picture.
- **The ground tone's strength moves to the Look page's first card,** under Design and OLED, as a `Selector` of neutral, soft and strong. The `ToneChoice` row with the colours stays in the colours card, under the accent.
- **An app with its own copy of `tokens.css` takes it again** for the centred buttons of an empty card on a phone.

## ✨ Added

- **An app that pairing put in the fortress steps out and rejoins**, in React, Vue, Solid, Svelte and the card without a framework. `FortressPairing` takes `onStepOut`, `onRejoin` and `steppedOut`: its row "Your fortress" shows In or Stepped out, Leave fortress asks "Really leave?" on its second press, and Rejoin brings the app back without the phrase. `Fortress` takes `steppedOut` and `onRejoin` for the empty place in the Instances tab. The card without a framework does the same for an adapter with `stepOut()` and `rejoin()` and a state with `steppedOut`, its asking button red with a draining bar as `ConfirmButton` is, in Unraid's look and the theme plugin's, and its (i) says the app joined with the phrase (`byPhrase`). The texts come in every language of the glossary.
- **`RelayCard` takes `follows`** in React, Vue, Solid and Svelte, the name of the instance in the group that is the relay. The picture then puts the relay on that instance, the words and the window name it, and ParleyPort's limit is left out. Core adds `relayShown`, and `RelayCardText` gains `followedSentence`, `okFollowed`, `moreFollowed`, `setupFollowed` and `checkFollowedFilter`, all in 42 languages. An app that writes its own words has to add them.
- **`RelayCard` asks for the address of this instance from outside** in React, Vue, Solid and Svelte, for an app that passes `onServeAddress` (`@update:serve-address` in Vue) with `serveAddress` and `serveAddressError`. The others can only switch to an instance at an address they can reach. While the field is empty, the card says so and shows the relay the group is on. Core adds `relayAddressField` and `RelayTold`, `relayShown` takes the address and returns the picked way as `way`, and `RelayCardText` gains `serveAddress` and `serveUnset`, all in 42 languages.
- **`IconResume` and `IconViewList`** join the assortment, filled and as line drawings. Resume is the play triangle with a bar before it, so a paused thing that goes on wears another glyph than one that starts. The list view is three rows, each a dot and a line.
- **`IconConflict`** joins the assortment, filled and as a line drawing: two versions, the front one carrying an exclamation mark. It stands wherever a conflict is named, in a count, a row or a bar, and `IconKeepBoth` stays on the answer that keeps both.
- **`formatRate`** in the core writes a speed such as a live download in the units and steps of `formatFileSize`: `formatRate(2458, "en")` is 2.4 kB/s.
- **`ConfirmDialog` and `useConfirm` take `confirmAsk`** in React, Vue, Solid and Svelte. For an action that cannot be undone, the dialog's Confirm asks once more like a `ConfirmButton`, in the danger hue with its draining fill, and only the second press answers yes. Escape while it asks puts it back to rest and keeps the window open. Core adds the `ConfirmAsk` type.
- **A menu item takes `ask`** in `ContextMenu` and `MenuBar`, in React, Vue, Solid and Svelte. For an action that cannot be undone, the first press turns the row into the question, such as Really delete?, in the danger hue and keeps the menu open, and the second press runs it. Escape, another row or four seconds put it back. Core adds `menuQuestion` and `asks` on the row's view.
- **`ConfirmButton` passes `aria-label` and every other attribute on to its button** in React, Vue, Solid and Svelte, `data-*` included. While it asks, its name is the question followed by the app's own, such as *Really delete? Remove backup-1*, so a screen reader knows which row it removes. Core adds `confirmName`.
- **GlimStone for Jetpack Compose** in `packages/compose`, for Android apps written in Kotlin. `GlimStoneTheme` carries the colours of the light, dark and OLED themes, a picked accent and a ground tone, the light, glyph, layout and motion engines and a MaterialTheme for the Material parts an app still uses. Composables read them through `GlimTheme`. The 212 glyphs come filled or as their line drawings, and `GlimCard`, `GlimWell`, `GlimButton` and `GlimSwitch` follow the same rules as the web packages. `GlimArt` draws the house pictures with their layered motion, and `GlimChoice` and `GlimChoiceGrid` offer them as choice tiles, lit and selected by their surface alone. `GlimMark` draws the storage providers' marks of `GlimStorageMarks`, at rest or lit on their tile. `GlimTabs` and `GlimBottomNav` choose with an accent thumb that glides to the new tab, and `GlimSheet` rises from the foot of the screen with a grab handle, its title in the notch and the foot of a window. `GlimSettingsTiles` end with Info, field and list rows keep their controls and values in line, and `GlimSelector` glides its accent thumb to the choice. `GlimTextField` opens its error as a line under it, `GlimConfirmButton` asks "Really delete?" before the second press does it, and `GlimTour` darkens the screen around the part a step points at. `GlimNotice` folds away under its X, toasts stack in `GlimToastHost` and wait while you read them, and `GlimProgressBar`, `GlimBusyRing` and `GlimSkeletonRow` show the work that runs. `GlimFold` opens the text under its row, `GlimEmptyState` shows the house pictures of an empty list, and `GlimTextStep` and `GlimText` bring the type scale. `GlimButton` has the key size, `GlimBadge` and `GlimStatusDot` show how things stand, `GlimCard` takes a title in its notch and an action on its top edge, and settings tiles can show a subline and a badge. A long press picks list rows, which then lie on the accent wash, `GlimListSelectionBar` holds their count and actions, and `GlimGlyphTile` and `GlimAppTile` lead a row. Their words come in all 42 languages of the web packages, picked from the system's language. The colours, the stone ramp, the lighting, the motion levels and the glyphs are written from the same source as the Flutter package, by `scripts/build-tokens.mjs` and `scripts/gen-compose.mjs`, so the two cannot drift. An app takes the library from JitPack as `com.github.junkerderprovinz:glimstone` with the release tag.
- **`Tour` steps take an `action`, the tour takes `onStep`, and every step but the last shows Skip**, in React, Vue, Solid, Svelte and Compose (`@step` in Vue, `GlimTourAction` in Compose). A step's own action, such as Open, stands quiet before Back. Skip stands quiet at the start of the foot and ends the tour. The part a step points at still takes a press while the tour stays on the step. Core adds `TourAction`, and `componentText(lang).tour` gains `skip` in all 42 languages, so an app with its own table adds the word.
- **`.glim-new-dot` and `.glim-new-layer`**, the green dot on what an update changed and the layer that holds the dots. `.glim-new-dot-still` marks a line in the list of changes and `.glim-new-dot-seen` one that was seen. The glow stops at off and under reduced motion. `--z-marks` puts the layer over a window and under its menus.
- **`.glim-press`** gives a tile, a rail row or anything else a person presses the same give under the press as a button.
- **`RunStrip`, `RunLegend`, `RunsBand` and `RunDays`** in React, Vue, Solid and Svelte, the runs of a job or a backup. `RunStrip` shows the last ten as small pills, the oldest on the left, with faint grey pills where a job has run fewer times, and `ListRow` takes it as `runs`, just before the More button and hidden on a phone. `RunLegend` names the colours under the list. `RunsBand` heads a history with the window's runs, the failed ones and the last run, and a column a day with the failures on top in red. `RunDays` lists the runs one day at a time and folds the quiet ones of a busy day into one row. On a phone what a run did moves 2px under its name. Core adds `runStripMarks`, `runsBandView`, `runDayGroups` and `componentText(lang).runs` in all 42 languages.
- **`--badge-md` is 2.35rem**, the height of a selector's well above a list, so every strip in an app stands as tall as the next.
- **`StatusSummary` takes `tiles` and `calm`** in React, Vue, Solid and Svelte. With `tiles` the summary is one card with a large tile for each need beside the sentence from a 64rem window, under it below that, and the whole tile is its button. While nothing waits, the `calm` tiles stand in their place, such as the jobs in order and the last run. A need can take the `info` tone.
- **`RelayCard` takes `proxy`, `proxyError` and `onProxy`** in React, Vue, Solid and Svelte (`v-model:proxy` in Vue). An app that passes `onProxy` gets an optional SOCKS5 proxy field under the address on the self-hosted way, so people can reach their own relay through Tor or another proxy. What the field is for stands in an (i) beside its label. The card reports what is typed and the app keeps it. Without `onProxy` the card looks as before. `RelayCardText` gains `proxy`, `proxyExample` and `proxyHint` in all 42 languages, so an app with its own table adds the three.
- **`KindGlyph` draws where an instance runs** in React, Vue, Solid and Svelte: a container, a server, a desktop app, a phone or a browser extension. The drawings are KnightLoader's, so the pairing bars of the three apps show one picture per kind. Core adds `INSTANCE_KINDS`, `InstanceKind`, `KIND_GLYPHS` and `kindGlyphSvg`, and `instanceKindOf(word)` turns the word an app reports (android and mobile count as phone) into a kind. A phone app imports them from `@glimstone/core/kindGlyph`.
- **`InstanceCard` holds the whole card an Instances page needs** in React, Vue, Solid and Svelte: `system` after the kind in the eyebrow ("Container · Unraid", the kind alone without one), `note` for the one line in the foot and `onOpen` for a single Open beside it, named from `componentText(lang).instanceCard`. The class `glim-instance-grid` gives the cards of one app the height of the tallest. Core adds `instanceEyebrow(kind, system)` for a phone app.
- **`RelayCard` takes `routes`**, the ways the reached members' files take (`"lan"`, `"yggdrasil"`, `"relay"`). Badges before the state at the card's top right name each way once, "Direct on the same network" in `ok`, "Direct via Yggdrasil" in `active` and "Via the relay" in `warn`, and none while nobody is reached. Core adds `RelayRoute`, `RELAY_ROUTES` and `relayViaBadges(routes, text)`, and `RelayCardText` gains `viaLan`, `viaYggdrasil` and `viaRelay` in all 42 languages, so the pairing bars can use the same words.
- **`relayLimitLine(form, routes, usage, text, lang)`** gives the line under the relay card's way: No data limit with the reason when every reached member goes directly (same network or Yggdrasil), whatever the way, and otherwise today's traffic against the relay's limit. An own relay counts against the `daily` limit its owner set when `usage` names one and has no limit otherwise, and on ParleyPort the line waits until the app passes today's traffic. `RelayCardText` gains `noLimitOwn`, `noLimitLan`, `noLimitYggdrasil`, `routeYggdrasilOwn`, `routeYggdrasilInstance`, `groupInfo` and `groupSetup` in all 42 languages, so an app with its own table adds the seven. An app that follows a relay of its group can leave `projectLimits` empty, and `relayWayLines` leaves the line out.
- **`RoleToggle`** in React, Vue, Solid and Svelte: a role one instance fills for another as a small toggle on its card, filled when on and outlined with Off when off. Pressing one that is off calls `onTurnOn` for the app's setup, and one that is on or waiting asks "Really switch off?" and calls `onTurnOff` on the second press. Several stand in a `glim-role-toggles` row. Core adds `rolePress`, `roleLine` and `RoleState`, and `componentText(lang).roleToggle` brings Off, the question and the screen reader line in all 42 languages.
- **`FolderWindow`** in React, Vue, Solid and Svelte (`v-model:showHidden` in Vue): the window for picking a folder on the server. It wears a card's frame, with the card's notch, 20px at the sides and the bottom, and the body 36px under the top edge. The chosen path stands in a Chosen band on top with each folder clickable, and a remote or a drive the app knows by an id reads by its place's label there, while it is being read too. The search, 39px tall, stands 28px above the folder list, which ends in New folder. Places such as drives stand above as tiles, and a switch at the start of the foot shows hidden folders. When `browse` rejects with `FolderNoAnswer`, a line names the place that did not answer and offers Try again. The app passes `browse(path, hidden)` and, if it can, `makeFolder(parent, name)`, and gets the path back in `onPick`. Core adds `folderCrumbs`, `folderCrumbsText`, `folderPlaceOf`, `folderMatches`, `folderOpen`, `folderMade`, `folderNoAnswerLine`, `FolderNoAnswer` and `componentText(lang).folderWindow` in all 42 languages, and `IconFolder` and `IconAdd` join the glyphs.
- **`PathField` takes `folders`** in React, Vue, Solid and Svelte and opens the folder window by itself, so `pick` is optional. A field that passes `pick` works as before.
- **`RateField`** in React, Vue, Solid and Svelte (`v-model` in Vue): a speed limit in whole kilobytes a second with its unit inside the field, written as `formatFileSize` writes sizes, such as kB/s in English and ko/s in French. The arrows, the arrow keys and the wheel climb from kB/s into MB/s past 950 and back, typing counts in the unit shown, and 0 is an empty field that says No limit. A `timetable` such as rclone's `08:00,8M 23:00,off` stands read-only with Set one limit beside it (`onPlain`). Core adds `rateShown`, `rateStep`, `rateTyped` and `componentText(lang).rateField` in all 42 languages.
- **`attachNumberSteppers` takes a `stepper`** with steps of the field's own, which the arrows, the wheel and the arrow keys go through in place of the input's `step`.
- **`ConnectionRow` takes `state`** in React, Vue, Solid and Svelte: a badge at the top right that says Connected (`ok`), Not checked (`unchecked`), Not connected (`fail`) or a limit (`warn`), with `stateLabel` for the app's own words and `stateText` from `componentText(lang).connectionRow` in all 42 languages. Core adds `connectionStateBadge` and `connectionPlace`, which cuts an address down to the host and port for the line under the name.
- **`Meter` takes `space`** in React, Vue, Solid and Svelte: the bytes of a disk or a storage, `total` with `used` or `free`. It is then the space meter, an 8px bar with what is in use under its start and what is free under its end in the page's language, side by side even on a narrow row, the warning colour from three quarters and the fault colour from nine tenths, and its end sloshes. `warnAt` gives any meter a warning level. Core adds `spaceMeterView`, `spaceMeterBar`, `SPACE_WARN_AT` and `componentText(lang).spaceMeter` in all 42 languages.
- **`.glim-connection-list`** stands rows at least 7rem tall with their content in the middle, so their tiles line up whether a row has a space meter or not.
- **Stacked choice tiles**: `.glim-choice--stacked` puts the picture over the words and `.glim-choice-grid` sets as many side by side as fit. `EMPTY_ART` gains `empty-shares`, `empty-cloud`, `empty-storage`, `empty-protocol` and `empty-drives`, the pictures for the ways to add a storage target.
- **`NumberField` takes `unit`** in React, Vue, Solid and Svelte: what the number counts, such as days, inside the field in front of the arrows and part of its description. Such a field is 9rem wide, every number field in the same `FieldRowGroup` takes that width, and an empty field shows its placeholder where the unit was.
- **`ConflictSides`** in React, Vue, Solid and Svelte (`@keep` in Vue): the two versions of a file in conflict next to each other, each with its size, date and name and its own Keep this one. Only the newer side wears the accent's tint and the Newer badge, a value that differs is marked in the accent at 24%, and the line that says what goes to the trash stands centred under the sides with Keep both files under it, since keeping both sends nothing to the trash. A side without a `size` reads Not known yet in the quieter ink, and its size is not marked as differing. A Keep whose words run long wraps instead of ending in an ellipsis. Core adds `conflictView`, `conflictSize`, `CONFLICT_SIDES_KEYS` and `componentText(lang).conflictSides` in all 42 languages.
- **`AutoBackupCard` takes `credentials` and `onCredentials`** (`v-model:credentials` in Vue): a switch in the protection band that takes the stored credentials into backups and exports. It only turns on once the copies are locked, by a backup password or the app's key, and says why while they are not. Core adds `backupCredentialsRow`.
- **`AutoBackupCard` takes `stored`**, how many copies the folder holds, for the bar in its status band. Core adds `backupStatusLine`, `nextBackup`, `backupSlots`, `backupKept` and `backupGuard`.
- **`EmptyState` takes `art`**, the name of a house picture from core's `EMPTY_ART`, in React, Vue, Solid and Svelte. It stands in the glyph's place at 6rem. `EMPTY_ART` holds every empty-state picture of `art/` as markup, so an app can show the same picture in a tile it builds itself, and `signInCardArt(card, state)` names the one a sign-in card shows.
- **`FortressPhraseRow` and `FortressSwitchRow`** in React, Vue, Solid and Svelte (`@change` in Vue). `FortressPhraseRow` is the row with Show phrase and Change and their windows, for an app's phrase card. `FortressSwitchRow` puts the switch for the other apps on the fortress card as a row, with the line that counts them and the (i) the switch card has. `FortressPairing` draws its phrase row with `FortressPhraseRow`, so an app that keeps the phrase there changes nothing.
- **`PickerWindow` takes `search`** in React, Vue, Solid and Svelte, false when missing. Without it no search field is drawn, the first tile takes the focus as the window opens, and a letter typed on a tile narrows nothing. A picker of some forty brands passes `search` to keep the field.

## 🎨 Design

- **`InstanceCard` is built as a connected service is.** The app's logo stands on a tile the card's whole height at its start, tinted with the card's hue, and the name with its badges, the facts, the rows and the foot stand beside it, as in `ConnectionRow`. Its badges take the connected service's smaller size. The other apps in the fortress card without a framework take the same strip. It is CSS alone, so React, Vue, Solid and Svelte change together.
- **`RelayCard` gives today's traffic alone**, such as "Transferred today: 340 MB of 2 GB", without a sentence on why the project's relay has a limit. The design language says what an app's documentation explains in its place.
- **No sheen crosses a picker's tiles.** The tiles of `PickerWindow` and `FolderWindow` fill with their brand's colour under the pointer and stay still, since a sheen on each tile the pointer passes flickers across a window of dozens. README buttons on the Info tab and the About card keep theirs.
- **`BusyRing` turns twice as fast:** a round takes 1.2s at subtle, 0.8s at wild and 0.5s at storm (`--motion-spin-dur`).
- **The phone's bottom bar shows its glyphs alone in every app**, whatever the label mode says, with each page's name as its accessible name and in the tip bubble. Core drops the bar's label axis: `BOTTOM_BAR_AXIS`, `BarAxis` and `LabelAxis` are gone, the label functions take a `ControlAxis`, and `applyStoredLabelModes()` takes no axes.
- **`ConfirmButton` rests like the buttons around it** and takes colour only under the pointer, in React, Vue, Solid and Svelte. It takes `tone`: `neutral` when missing, `subtle` among quiet buttons and `accent` for the main button of a window, which `ConfirmDialog` sets for `confirmAsk`. While it asks it is red as before. Core adds the `ConfirmTone` type.
- **`ConfirmButton` rests as wide as its own words and grows only to ask**, in React, Vue, Solid and Svelte, and in `ConfirmDialog` with `confirmAsk`, so a short verb never stands in a box made for its question.
- **A confirmation never opens a window of its own.** Rule 58 and "Destructive and confirmable actions" now say the same thing: a bare yes or no asks on the button that starts the action, a `ConfirmButton` whose question carries the stakes, and a delete in a menu asks in place. `ConfirmDialog` is for a question that needs a choice of its own, such as a switch under it, with its commit asking through `confirmAsk`.
- **The Components card names no licence**, in React, Vue, Solid and Svelte. Attributions live in the README. Core drops `licenseLink` and the `license` and `licenseUrl` fields of `ComponentRow`, and the stylesheet drops `.glim-version-license`, so an app that passes them takes them out.
- **Every (i) in the Components card is a short sentence that says what the part is.** GlimStone's own rows read "The design system the screens are built from." and "Installs the app on this computer." in all 42 languages, where they said "Design system" and "Installer".
- **Each text size in `tailwind-theme.css` brings its line height:** 28px under 22, 24px under 16, 20px under 15 and 14, 18px under 13 and 16px under 12. Text set with `text-body` alone took the line its parent had.
- **A line break in a bubble's text starts a new line**, so a bubble can hold a short list.
- **A list of jobs shows the last ten runs before the More button.** The rule against a strip of past runs on every row gives way to `RunStrip`: ten small pills are enough to tell a new failure from one that keeps coming back, and the strips line up in one column at the rows' ends.
- **An overview whose head has tiles draws no ring at its top**, since the mark and the tiles already say how things stand.
- **`AutoBackupCard` opens with a status band**: the switch, Backs up automatically or Automatic backups are off, when the last copy was made and the next is due, and a bar with a pill per copy kept, filled for those there and dashed for the next. Every … days, At and Keep follow in three one-line tiles of one width, the name at the start and the field at the end, then the folder, then a band tinted with the accent that says what locks the copies, with the credentials switch and Set password or Remove password. The app's own buttons, such as Export and Import, stand alone at the card's end with no heading. The protection band stays while the switch is off.
- **The conflict sides keep their answers inside**: each side ends in its own Keep, only the newer side is lit, and a differing size or date is marked instead of underlined.
- **A picker window's tiles are 4.375rem tall** with the mark in a 3 by 2.5rem box and the name in 16px from 4.75rem, and from a 68rem screen up the window is 64rem wide with four tiles to a row. The tiles keep 24px to the notch's badge, the sides and the button row, the buttons keep the same to the bottom edge, and the first group's eyebrow stays hidden where it would only repeat the title, unless it carries a badge or an (i).
- **In a narrow `FieldRowGroup` a switch, a pill, a number field or a time picker stays beside its name** where the two fit, instead of taking a line of its own under it.
- **The relay card's window shows everything at once in two groups**, Info and Setup, side by side and Info first on a phone, under the picked way across the full width, whose mark on This instance is the app's own logo (`relayWayMark(form, mark)`). Info has the routes, the encryption as a short paragraph and one box with what the relay sees and does not see. The window is up to 64rem wide.
- **Every empty state in `SignInTile`, `Fortress`, `FortressPermissions` and `NotifyCard` shows a house picture** instead of a bare glyph, in the half-flat style of `safe` and `flow`. A sign-in card shows its own thing (a password field, a phone with a code, a key, a laptop and a phone, a token, a socket and plug, an account card) with a plus while its list is empty, a padlock while the app waits for a password, and sparks where the sign-in service looks after it.
- **The relay card's badges stand inside the picture's top right corner**, within its padding, on a wide card and a phone alike.
- **House pictures keep a clean yellow on the light theme.** The accent parts take the accent as it is, and their shade darkens toward the accent's ink instead of toward black, which turned the gold olive. The dark themes look as before.
- **The cards in `glim-instance-grid` are at most 32rem wide.** The columns run from 24rem to 32rem, so a wide page holds more cards instead of stretching two across it.
- **The relay card's warning about an address without TLS is a notice with a cross.** It is dismissed for that address and comes back for another address without TLS. Core adds `relayPlaintextNoticeKey(address)`, and the card names the cross in its `lang`.
- **A missing address shows at the address field, not in the badge.** On the self-hosted way an empty address gets the line Address missing under its field, and the badge says No connection. `relayState` gives an empty own address the tone `"fail"` and the word No connection, and `relayAddressError(address, refused, text)` returns the line the field shows.
- **Behind the bottom bar's More, each place is a button of its own.** A phone has no hover, so a row in a sheet reads as a line of text until somebody taps it. The places stand as pills in a column at the end edge straight above the More slot, with glyph, word and count, 48px high and 10px apart.
- **A picker window draws no search by default.** Its tiles are read rather than searched, so it opens with the first tile in focus, and a letter typed on a tile narrows nothing.
- **Rule 56 splits the ground tone across two cards.** The colours row starts with the accent itself, so it stands under the accent. The strength sets how far the design chosen in the first card leans, so it stands there, under OLED.
- **On a phone the buttons of an empty card stand in the middle.** Under 40rem the glyph, the title and the `glim-empty-foot` row stack, and a button in the corner hung off to one side of the centred title. From 40rem on the row stays in the card's corner, and a foot under a list keeps its buttons at the end at every width.
- **A picker window's form stands on the window itself.** After a tile is picked, the picked brand's mark and name stand in one line above the fields, with no `SubCard` and no well around them, as KnightLoader draws it. A house form window with one group of fields follows the same rule.

## 🐛 Fixed

- **The heading of the fortress card without a framework sits set in on an empty card too.** The empty card lays itself out as a grid, which put the heading's badge at the card's edge instead of in by its padding. On the docs page the card shows the theme plugin's look, GlimStone's, so its buttons are filled there as they are in Unraid.
- **Cards, text and hovers keep their colours in browsers without relative colours,** such as Chromium before 119 and Firefox before 128. There every colour mixed from the tone or the accent came out empty, so cards were transparent. These browsers get plain values, with the default accent's stone whatever the tone.
- **The inner arc of `BusyRing` turns a full round without jumping back.** Its resting offset stands in `rotate`, where the turning `transform` cannot overwrite it.
- **A `ConnectionRow` with one or two buttons keeps them beside its status on a phone.** They dropped onto a line of their own. Rows with three buttons or a space meter still set them under the status.
- **A picture keeps its shaded half in a dark window.** On the dark theme a picture's stone shade came out almost as light as a dialog's surface, so the bell in KnightLoader's empty Events window showed only its lit half. The shade now keeps more of the stone there. OLED and the light theme are unchanged.

## 5.2.0 - 2026-12-14

GlimStone 5.2.0 gives empty cards and choice tiles house pictures that move with the motion setting, rebuilds the relay card around its picture and adds a ConfirmButton that asks with a second press instead of a typed name. It also brings a region and a language setting with every flag, a notice that can be dismissed, backup cards that seal their copies and the tokens for React Native.

## 🧩 Adopting apps

- **The instance way of `RelayCard` means this instance serves the relay.** Picking it stores `serve` together with the mode `relayModeOf` gives, which is `"project"`, so the instance stays where the others still find it. `relayFormOf` takes `{ mode, serve }` and shows the instance way only while the instance serves.
- **`RelayMode` no longer has `"off"`,** and `RELAY_FORMS` holds three ways. An app maps a stored `"off"` to `"project"`.
- **`RelayCard` asks for an address only on the self-hosted way.** Pass the address of the own ParleyPort as `address`. The instance way takes none, since the others follow this instance by themselves.
- **`RelayCard` drops `projectHost`, `paired`, `serving`, `serveClients` and `onServe`, and `grouped` turns optional,** true when missing. The new `checking` puts Checking on the badge and the busy ring on Check again while the app checks. `ownRelay` falls back to `RELAY_RUN_COMMAND`, the Docker command that starts ParleyPort.
- **`RelayUsage.daily` is optional.** Missing or 0 is a relay without a limit, and the card then shows the amount alone.
- **`relayState` takes `{ form, connected, grouped?, address?, checking? }` and returns a `status` beside `tone` and `word`.** The tone can be `"fail"`, and an empty address on the self-hosted way reads Address missing. `relaySaid` writes the sentence under the picture from that status.
- **The core helpers follow the card.** `relayFacts`, `RelayFact`, `RelayCardInput`, `relayCheck`, `relayFactGlyph` and `relayAddressExample` are gone. In their place come `relayWays`, `relayWayTitle`, `relayWayLines`, `relayCounter`, `relayWindowTitle`, `relayRoutes`, `relaySetupSteps`, `relaySees`, `relayHidden`, `relayChecks`, `relayFormsFor`, `relayGlyph`, `relayWayMark` and `RELAY_RUN_COMMAND`.
- **`RelayCardText` loses `hint`, `off`, `offSentence`, `offNeed`, `picOff`, `needLabel`, `projectNeed`, `ownNeed`, `instanceNeed`, `serve`, `serveHint`, `serveClients`, `instanceCert`, `instanceCertTip`, `e2eTip`, `seesLabel`, `sees`, `notSeesLabel`, `notSees`, `checkProject`, `checkOwn`, `checkFilter` and `runOwn`.** An app with texts of its own drops them.
- **`RelayCardText` gains the words of the new card and its window:** `ownTitle`, `projectSub`, `ownSub`, `instanceSub`, `usedTodayOpen`, `addressExample`, `checking`, `addressMissing`, `okProject`, `okOwn`, `okInstance`, `failProject`, `failOwn`, `failInstance`, `unsetOwn`, `checkingSaid`, `more`, `moreProject`, `moreOwn`, `moreInstance`, `routesLead`, `routeLan`, `routeYggdrasil`, `routeRelay`, `setupTitle`, `setupProject`, `setupOwnInstall`, `setupOwnReach`, `setupOwnAddress`, `commandLabel`, `setupInstanceReach`, `setupInstancePath`, `setupInstanceDone`, `e2eTitle`, `seesLead`, `seesFor`, `seesSize`, `seesIp`, `notSeesTitle`, `notSeesContent`, `notSeesFiles`, `notSeesWords`, `checkInternet`, `checkProjectFilter`, `checkOwnRunning`, `checkOwnFilter`, `checkInstanceReach`, `checkInstanceProxy` and `checkInstanceFirewall`. An app with texts of its own adds them in its languages.
- **Some `RelayCardText` keys keep their name and change their words.** `project` reads ParleyPort, `own` Self-hosted, `instance` This instance without `{app}`, `address` Address of your ParleyPort, `notConnected` No connection, `usedToday` "Transferred today: {used} of {daily}", `checkTitle` What you can check, and `selfHosted` is the lower-case tag under ParleyPort in the picture.
- **An app with its own copy of `tokens.css` takes it again** for the relay card's layout, its picture panel and its window.
- **An app with its own copy of `tokens.css` takes it again** for the crypto window's chosen network, which wears its coin's colour through the new `.glim-give-network--own`.
- **TrueNAS:** give the button `brand="truenas"`, `mark={<BrandMark svg={TRUENAS_SVG} />}` and `markClass="glim-truenas-mark"`. An app that keeps its own copy of the tokens takes `--brand-truenas`, its line in the lit tile's block, `.glim-truenas-mark` and `.glim-tile-truenas` from `tokens.css`, and can drop a tile of its own for TrueNAS.
- **Flutter:** `GlimTheme` gains `brandTruenas`. A `GlimTheme` you build with its constructor passes it as well.
- **The language field is `LanguagePicker`.** It lists `LANGUAGES`, the 42 languages GlimStone speaks, each by its own name with its flag. Catalan, Galician and Basque carry the flags of their regions, which `@glimstone/core/flags.css` now draws. Pass `languages` with the ones the app has.
- **`RegionPicker` takes `width`.** Give it and `LanguagePicker` the same width, such as `width="hug"`, so the two rows on the Look page match.
- **An app with its own copy of `tokens.css` takes it again** for a hug select in a row.
- **The region setting is `RegionPicker` with `regionLocale`.** `regionLocale` moves the app's own locale to a picked country, or to the first browser language in the app's language that names one. The flags come from `@glimstone/core/flags.css`, one file per flag.
- **Move a hint box of the app's own inside a card to `Notice`, and give Settings the way back.** Keep each dismissal with `useDismissed(key)`, and add a button with `componentText(lang).notice.restore` that calls `restoreNotices()`.
- **`AutoBackupCard` takes `sealed={false}`** for an app that leaves its copies unlocked, and `folderError` for a folder the app turns down. `PathField` takes `error` in every framework, drawn like a text field's.
- **`BackupCard` takes `sealable`** to offer a seal with the app's key. When `locked` answers, it asks for another instance's key in the app's words. It also shows the app's check of a picked file before `onImport` runs, so zip and sealed files reach the app whole.
- **A menu row takes `detail`,** a quiet word or two at its end such as the current choice of a submenu, and submenus nest as deep as the rows go.
- **A React Native or Expo app imports the tokens from `@glimstone/core/tokens`.** `colours.light`, `colours.dark`, `colours.oled`, `space`, `radius`, `shapes` and `fontSize` are plain values a `StyleSheet` takes as they are. Line heights and elevation are not part of it, because the source has no tokens for the one and React Native draws a single shadow for the other.
- **A browser extension can ship `glimstone.js` from the plugin zip as it is,** because the bundle builds its elements without writing HTML, which Mozilla's add-on linter flags.
- **An app with its own copy of `tokens.css` takes it again** for the notice, the state washes, the lifts over toasts and popovers, disabled quiet buttons, menu details and the settings column.

## ✨ Added

- **`ConfirmButton`** in React, Vue, Solid and Svelte, in all 42 languages. It rests in the accent like every button. The first press turns its words into the question, such as "Really delete?", in the solid danger hue, and the second press does it. A glyph-only button grows to ask. It falls back after four seconds, on Escape and when focus or a press goes elsewhere. `delete`, `remove`, `overwrite` and `wipe` bring their questions, and `question` takes an app's own. It replaces every confirmation by a typed name (rule 58).
- **`TRUENAS_SVG`** in `appMarks.ts`, Simple Icons' path of the TrueNAS mark (CC0), with `--brand-truenas`, `.glim-truenas-mark`, `.glim-tile-truenas` and `"truenas"` among the `ReadmeBrand`s.
- **`LanguagePicker`** in React, Vue, Solid and Svelte, a `Select` that shows each language by its own name beside its flag, like `RegionPicker` does with countries.
- **`RegionPicker`** in React, Vue, Solid and Svelte, in all 42 languages. It lists Automatic, named after the country it found, and every ISO 3166 country with its flag, drawn from flag-icons under the MIT licence. Flutter gets `regionLocale` to match.
- **`Notice`** in React, Vue, Solid and Svelte. It is a sentence on the quiet wash of a state hue with one button at most, and with `onDismiss` a cross, named in all 42 languages, folds it away. `SignInTile` and `NotifyCard` let their notices be dismissed out of the box.
- **`IconDesktop`,** a screen beside its tower, in the filled and the line set and in Flutter as `GlimGlyphs.desktop`.

## 🎨 Design

- **The relay card calls the project's free relay ParleyPort** in all 42 languages, where it read "Project relay". It is the relay the project runs for every group.
- **The relay card shows its picture first, with the state on it.** A badge in the picture's corner says Connected, No connection, Checking, Address missing or No group yet, and a sentence under the picture says the same in words. On a wide card the controls stand beside the picture, on a narrow one under it.
- **Three ways stand in one picker beside the picture: ParleyPort, Self-hosted and This instance.** There is no way without a relay, and This instance shows only where the others can reach it, with no switch of its own. Under the picker a line says what the picked way is, and only ParleyPort names its limits.
- **Today's traffic stands under the picked way,** as a short meter with "Transferred today: 340 MB of 2 GB" against a daily limit, or as the amount alone for a relay without one.
- **Only the self-hosted way asks for an address,** and an address without TLS gets a warning.
- **Check again and Info & setup stand at the foot of the card.** Check again shows its busy ring while the check runs.
- **Everything else waits in one window named after the way,** such as "All about your self-hosted relay", in all 42 languages. It shows how a message travels, the way itself, the setup steps for it, the end-to-end encryption, what the relay sees and does not see, and what to check. On the self-hosted way the first step carries the Docker command with a Copy button.
- **A window passes a read-only field over when it takes the focus,** so a field that only shows a value, such as a command to copy, keeps showing its start.
- **A card that holds an empty state's picture draws no line round it.** It keeps the raised shadow and drops the light edge, the contact ring and the hairline, through the new `--elevation-bare`.
- **The yellow parts of an empty state's picture drift quicker and further**, like those in a choice tile, so Firefox draws the drift smoothly instead of letting it stand still and hop.
- **A travelling parcel and its station lean a degree while they move**, through the new dial `--motion-travel-tilt` (0deg at off), so Firefox no longer snaps their slide to whole pixels.
- **The house pictures stand on nothing.** The plinths under the empty and choice pictures, the shadow under the empty box and the cables beside the plug and socket are gone, and so is `.glim-art-rim`. A line in a picture is only the way something travels.
- **No card, panel or tile draws a line round itself.** `--elevation-raised` and `--elevation-tile` lose their 1px contact ring in every light mode, so a surface stands on its fill and its shadow. The contrast step still rings it in the border colour.
- **A choice tile's glyph chip lies flat,** without the hard ledge under it.
- **The chosen network in the crypto window wears its coin's colour,** with the same fill, ink and sheen as the chosen coin tile above it, in every colour mode. A coin without a colour of its own lends its network the accent or its rainbow hue, and in a contrast theme both take the system's selection colours.
- **TrueNAS's tile** is the blue of its mark, `#0095d5`, with white ink at 3.3:1. At rest its mark keeps that blue on both themes: it reads 3.2:1 on the dark theme's lightest README tile, so unlike Umbrel's violet it needs no lift.
- **State words keep 4.5:1 on their pills and buttons wherever they sit,** on the page, a card, a well and a window. On the light ramp the words are a shade darker and the info pill a little fainter, and under the pointer a state button's wash deepens a little less.
- **On the dark ramps, page buttons, badges, pills and wells stand off a toast, a popover and a floating panel,** where they used to sit a hair off its ground.
- **A page's first card lines up with the rail by its edge,** its badge rising into the gutter and the back link 16px above it. The content stands 2rem from the rail on every page, and the settings list keeps to its column's top line.

## 🐛 Fixed

- **An inline `Selector` in a box sized by its content shows its segments by their labels,** such as in an `inline-flex` wrapper in a toolbar row. The strip folded to nothing there, since its labels do not size the track and an empty box gave it no room to lay them out in. A hidden box still waits until it shows.
- **A select with `width="hug"` in a `FieldRow` keeps the width of its value** and stands at the row's end. The row stretched it to a field's width.
- **Two wheel notches in one frame move a `TimePicker` segment or its clock hand two steps** in React and Vue. The second notch counted from the same time as the first.
- **A disabled quiet button looks disabled in a sub-card, a connection row and a toast too.** The rule that steps it up off a filled ground outweighed the disabled wash.
- **ParleyPort's white flag in the relay picture keeps a fine edge on a light card,** where it melted into the ground. In Italian the tag under it reads auto-ospitato.

## 5.1.0 - 2026-12-09

GlimStone 5.1.0 brings cards for backups and for the relay, gathers a hand-sorted list into groups and gives the stone a tone of its own. The accent row turns into fixed presets with a swatch of your own, the crypto window draws its coins as tiles with their marks and fits into a short browser window, and the rail catches the light the cards beside it do. Empty states turn quiet, menu entries light in the accent, and a list row puts More, Delete and its action in the same order everywhere.

## 🧩 Adopting apps

- **Put `glim-sidebar` on the rail.** It gives the rail its stone, the card's radius and the light engine's top edge. It replaces a background and a radius the app set by hand, such as `rounded-card bg-stone-sidebar`.
- **The Look page gets a ground tone row under the accent.** `ToneChoice` picks the tone, and a strength of neutral, soft or strong sets how much of it shows. Store both with the other look settings, apply them with `applyTone` and `applyToneStrength`, and hand them to `cacheAppearance` as its last two arguments so the first paint after a reload is right.
- **The accent row becomes `AccentChoice`.** It takes and gives the value `applyAccent` takes. An app drops its own swatches and its reset button, because a preset can no longer be painted over and Sunflower is the way back.
- **A list without headings stays as it was.** Groups start once the list carries `glim-list-groups` and a `ListGroupHead` among its own items, and an item inside a group carries `glim-list-group-item` on its `<li>`. `groupRows` from `@glimstone/core` lays the rows out, and `moveRows` and `dropRows` hand back every item's group and the groups' order after a move, ready to store in one call.
- **A `ListRow` takes `remove`** for a Delete button between More and the action.
- **An app that backs up its settings on a schedule shows it with `AutoBackupCard`,** keeping the schedule and the password itself and handing in the calls. Leave out `onPassword` where the app locks its backups with a key of its own, and the password row reads "Locked by {app}". Leave out `at` in the schedule, and the time of day row goes away.
- **An app that lets people save and restore their settings shows it with `BackupCard`.** The app builds and reads the file in `onExport(password)` and `onImport(file, password)`. The card asks again for the password when `onImport` rejects with `BackupPasswordError`.
- **An app on the ParleyPort kit shows its relay with `RelayCard`.** It takes the route, the address, whether the relay is connected, whether the instance is in a group and today's use, and saves nothing itself. `mark`, the app's logo as a URL or data URI, draws the app in the picture, and `ownRelay`, the command that starts an own relay, stands under the address ready to copy while the own route is picked.
- **`autoCheck` and `autoCheckHint` are gone from the version card's words.** An app that passed its own words drops those two. An app in a container passes `autoRefused`, and `InfoVersionCard` shows "Update automatically" refused, with that reason in its bubble.
- **A component row takes `license` and `licenseUrl`.** The card shows the short name before the number and opens the licence text, the way the number opens its release.
- **The buttons of an empty card go in a `glim-empty-foot` row** right after the nested `EmptyState`.
- **`.glim-instance--out` and `.glim-instance-hint` are gone.** `Fortress` draws the state outside a fortress as an empty card, so an app that styled those classes itself drops the rules.
- **A coin's name in the crypto window starts with its ticker.** A screen reader announces a coin as `BTC, Bitcoin`, so a test that finds a coin by `Bitcoin (BTC)` looks for `BTC, Bitcoin`. `CryptoDonateDialog` draws the QR code and the marks itself, and an app that hands `renderQr` or `renderMark` keeps its own drawing.
- **A lit row of the app's own that fills a button with `--accent` under the pointer takes `--accent-raised` instead,** or `hover:bg-accentRaised` with Tailwind. `applyAccent()` and `applyRainbow()` work it out.
- **A page without a build step mounts the colour picker with `GlimStone.mountColorPicker(host, options)`** from `glimstone.js` in the plugin zip.
- **An app with its own copy of `tokens.css` and `tailwind-theme.css` takes them again.** They bring the rail, the ground tone, empty cards, list groups, the hue choice and the drag target, the backup and relay cards, the crypto window, the colour row, the menu's accent, quiet buttons and More in a window, disabled buttons, badges without a dot, the fortress grid, the picker's form and the height of every window.

## ✨ Added

- **`AutoBackupCard`.** It draws the switch, the days between backups, the time of day, how many to keep, the folder and the password in all 42 languages, with the latest backup as a pill before the switch. A password that is set keeps its field empty and says so, with Replace password and Remove password beside it, and a password the app turns down keeps its reason under the field.
- **`BackupCard`** in React, Vue, Solid and Svelte, in all 42 languages. Export and Import stand side by side, an optional password is typed twice, and the card asks before an import replaces anything. The saved file is named after the app and the day, such as `bravo-2026-12-09.json`.
- **`RelayCard`.** One picker chooses the route, and a line that starts with "You need:" says what it takes. Its facts come from `relayFacts` in the core, so every app says the same about the project relay, an own relay, an instance and no relay, including what the relay sees and what it does not see, each with a glyph in front of it. The project relay names its host, its limits and today's use, and an own relay that reports a daily limit shows today's use as well.
- **List groups.** `ListGroupHead` is a heading among a list's own items that gathers the items below it into a card, folds them away and says in one line whether they run, failed or are all fine. The reorder carries a heading with its items, an item let go on a heading goes to the top of that group, and a folded group opens under an item that rests on it for half a second (`LIST_GROUP_REST_MS`).
- **`HueChoice`** picks the colour of a group: none, one of the palette's eight or one mixed in the colour picker. A palette colour is stored by its name, so a group marked teal stays teal in every palette, and `glim-hue-own` keeps it with the rainbow look off.
- **The ground tone and `ToneChoice`.** The stone follows the accent until someone picks one of eight presets or a colour of their own. Neutral leaves it grey, soft is the usual lean and strong triples it, and text keeps 4.5:1 for every tone, accent, strength and theme.
- **`AccentChoice`** draws the accent row the way `HueChoice` draws a group's colour: the device's colour behind the wand, the eight presets as fixed examples and a swatch of your own that opens the colour picker.
- **`ColorChoice`.** One swatch opens the colour picker, and Reset colour stands beside it while another colour is in force. Taking the default stores nothing, so a later default reaches everybody who never changed it.
- **`mountColorPicker`** in the core: the whole picker with preview, eyedropper, names and swatches, floating beside a control or set into a page, returning `setValue`, `getValue`, `focus` and `destroy`.
- **A `ListRow` status can say it runs or rests.** `tone: "active"` pulses an accent dot, `tone: "idle"` shows a quiet one, and the status's `tip` puts the reason in an (i) beside its words. The action's `tip` explains what it does, or why it is greyed.
- **`reorderList` takes `hold`, `takes`, `onDrop` and `onRest`.** With `hold: true` a mouse arms the drag by holding still, as a finger does, so a slightly shaky click stays a click.
- **The crypto window's marks.** Bitcoin, Ether, Tether, BNB, Solana, Sui, Cardano, Dogecoin, Polkadot and Litecoin come from Simple Icons, USD Coin and XRP from cryptocurrency-icons, all under CC0. They load from `@glimstone/core/cryptoMarks`, outside the core's main bundle.
- **`IconNote`,** a sheet with a folded corner and two lines, and **`IconNvme`,** an M.2 drive with its key notch and screw notch, in the filled and the line set and in Flutter as `GlimGlyphs.nvme`.

## 🎨 Design

- **The rail catches the light.** `.glim-sidebar` draws the light engine's edge without the raised step's shadow, rings it under the contrast step and edges it in a Windows contrast theme.
- **An empty state is quiet.** Its glyph stands bare, with no tile behind it, and the glyph and the title take the muted text colour, so a page of empty cards no longer reads as a page of messages. The muted colour keeps 4.5:1 on a card and on the ground in every theme.
- **Every empty card is as tall as the next.** A nested empty state is 3.625rem tall on a phone. From 40rem on it is 7.5rem tall, with its glyph and title in the middle and the card's buttons in its bottom-right corner.
- **Outside a fortress, the fortress is an empty card:** "Not in a fortress yet" with the join glyph, what joining brings in the (i) beside its name, and Enter phrase at its foot. A lone fortress card takes the whole row.
- **A quiet button stands off a window.** In a window, a toast, a popover, a hover card and a floating panel it rests on surface3 on the dark ramps, 1.36:1 off the window on dark and 1.20:1 on OLED. A list row's More button there wears the action's fill, and on a card it stays a bare glyph.
- **A quiet button under the pointer stands off the step it rested on.** Where an accent stands closer than 1.08:1 to `--hover-raised`, the fill takes it one step further the way the ramp goes, just far enough to reach 1.08:1. The hue and the ink stay, and a rainbow position gets the same through `--rb-raised-N`.
- **A window stands on the card's step in the dark themes,** so the sub-cards, wells, quiet buttons and pills inside it stand off it as they do on a card.
- **A list row puts More first, then Delete, then its action,** so the action stands at the end of every row and every group head in the same place. A group head's More and its action are neutral buttons, More with its three dots alone and its label as name and tooltip.
- **Items in a group lie one step lower,** on `--stone-surface2`, with no notch badge of their own. Loose items stand first, each as a card of its own.
- **A narrow `ListRow` keeps its badges and status.** Below 30rem they move to a line under the name.
- **Status badges and pills have no dot.** Ok, warn, fail and running show by their wash and ink alone.
- **A menu entry under the pointer lights in the accent,** and so does the highlighted option of a Select or Combobox. A ticked box on a lit entry turns over to stay visible, and a second press on the control that opened a menu closes it.
- **A coin in the crypto window is a square tile with its mark.** The mark stands above the ticker in the brand's colour, and a chosen coin keeps its colour with the accent's lift around it. Coins and networks wear the neutral button's fill at rest, so they read as buttons.
- **The crypto window fits without scrolling.** It draws the chosen network's address as a QR code, dark on white in every theme and 15rem wide. On a short window the code gets smaller first, down to 8rem, which a phone camera still reads.
- **The relay picture is the one the apps on the ParleyPort kit share.** Sealed letters travel through ParleyPort, through an instance that is the relay itself, or stop at a cross when there is no relay. They move only as far as the motion level allows, paced by `motion-scene-dur` and `motion-scene-hop`, and Flutter's motion levels carry the pace as `sceneDur`.
- **The backup password field stops at 16rem,** wide enough for a password, with Save or Replace and Remove beside it.
- **One switch for updates.** `InfoVersionCard` shows only "Update automatically". An app that cannot replace itself shows the same switch refused, with its reason.
- **The Components card ends with ParleyPort and then GlimStone,** the two every app of the family shares, after the installer. Every (i) in it ends as a sentence, with the full stop of its language.
- **`SignInTile` keeps the buttons of two-factor, passkeys and sessions greyed, with the reason, while there is no password,** so each card shows what it will offer once there is one.
- **The colour picker behind `HueChoice` and `AccentChoice` speaks the row's language** in all 42 languages and shows no colour names. Glyphs on hue buttons rest grey and take the accent on hover and focus.
- **On OLED only a near-black brand tile such as GitHub's gets the light ring.** PayPal, coffee, crypto and the other coloured marks stand off the black by their own colour.
- **The picker's form keeps the window's 48rem,** so long field names in French and Russian stay on one line and the window keeps its width between the tiles and the form.

## 🐛 Fixed

- **A window stays inside the space it opens in.** Where that space is shorter than the window, as on a short browser window or in a page that holds the window in a box of its own, the window shrinks and its body scrolls, so the title above its top edge and the buttons at its foot stay visible. A dialog on a page that has just come in sits in the middle of the window, because the page entrance drops its transform once it ends.
- **Ether's tile in the crypto window lights in Ether's blue, `#627eea`.** Its grey `#3c3c3d` was the colour of a resting tile on the dark theme, so the coin under the pointer looked unlit. An app that passes its own tile colour keeps it.
- **A fold's text starts where its label does.** `Collapsible` and `Accordion` pulled the label out to the content edge but left the text under it indented by the row's padding.
- **A disabled button keeps its wash under the pointer,** where a disabled accent button took the accent's hover and turned mustard. In a Windows contrast theme it stays grey instead of looking like an active one.
- **The busy ring shows in a Windows contrast theme.** Its arcs are gradients, which a contrast theme drops, so it draws in the system's text colour there, also inside a button.
- **A control can take its own row away.** A `FieldRow` whose button hides the row threw a TypeError from the row's click handler once the row was gone, in Vue on every such click and in React and Svelte in some setups. The row's click reads the row from the event, which outlives the ref.
- **A settings tile's words start at its glyph.** `SettingsNav` draws a page without an `href` as a button, which centred its words away from the glyph.
- **The look the site copies carries a picked accent's hover steps,** `--accent-hover-light` and `--accent-hover-dark`, so a root pasted from Make it yours hovers a light accent as `applyAccent()` would.
- **`bg-hoverRaised` takes a rainbow position's hue,** where a control of the app's own that hovered to it kept the single accent's tint in a hued row.
- **A selector's fill moves with the page when it turns right to left,** so it stays under the chosen tab.
- **A grouped list stays inside its frame** when a line does not wrap, so a long name with an ellipsis no longer pushes the whole list off the screen.

## 📚 Docs

- **What is named left or right stays physical in a right-to-left language.** The design language says that two sides the words call left and right keep their places under `dir="rtl"`, and that an arrow between them keeps pointing at the side it means.

## 🔧 Under the hood

- Updated web dev dependencies: rolldown 1.4.0, Vite and minimatch.
- The check for deprecated names reads a style block in linear time, where a long run of dashes made it backtrack.
- The Select highlight test keeps the pointer moving until the highlight holds, so it no longer fails now and then in Firefox.

## 5.0.0 - 2026-11-28

GlimStone 5 changes the look far more than the API. The ground, the surfaces and the text move from Carbon's greys to stone, OKLCH steps that take a faint share of the accent's hue, and nothing draws a frame round a card, a field, a list or a menu. Light, glyph style and layout join the look as three new settings, IBM Plex Sans is the house font, and whatever moves springs through the motion engine. A list row shows one action and a More menu, and an overview opens with a sentence on how things stand. TimePicker, TimeRangePicker, SettingsNav, StatusSummary, NotifyCard, MultiSelect, Chart and Sparkline are new, the sign-in lists stand in connection rows, the site opens on a start page, and Flutter gets the same stone, engines and font as the web. `glimstone-migrate` renames the carbon tokens and reports what a person has to look at. The names 5.0 replaces are gone, so an app runs it before it moves up.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react`, `@glimstone/vue`, `@glimstone/solid` or `@glimstone/svelte` at 5.0.0, all packages at the same number. Flutter moves its git dependency to v5.0.0. An app that cleared the 4.x deprecations keeps building on 5.0.
- **Run `npx glimstone-migrate src` over the app's sources.** It renames `--carbon-bg` to `--stone-ground` and every other `--carbon-X` to `--stone-X`, the Tailwind utilities with them (`bg-carbon-surface` to `bg-stone-surface`, `bg-carbon-background` to `bg-stone-ground`) and the Flutter getters (`carbonText` to `stoneText`). It reads CSS, SCSS, JSX, Vue, Svelte, HTML and Dart. `npx glimstone-migrate --check src` in CI fails on any old name, so none comes back. Run it before moving up: 5.0 keeps no alias for the carbon names, and a page that still reads one gets no colour.
- **Removed in 5.0.0 without an alias, since 5.0 is the rework that replaces them:** the `--carbon-*` names, `--carbon-hover` (use `--hover`, the one hover of rule 21, which the command writes in), and `--status-ok-hover`, `--status-fail-hover` and `--status-warn-hover` with their Tailwind and Flutter twins. A state button is a wash now, `--status-*-wash` under `--status-*-text`, hovering to `--status-*-wash-hover` (`bg-statusOkWash text-statusOk hover:bg-statusOkWashHover`). `.glim-avatar--hued` moves to `.glim-avatar--toned`. The command reports the state hovers and the avatar with file and line, since the colour changes and a person has to look. `Selector`'s `pairsOnPhone` is gone, and Flutter's `statusOkBg`, `statusFailBg`, `statusWarnBg` and `statusWarnBgSoft` arguments with it. `glimstone-drift` still finds every one of these names in an app.
- **Removed in 5.0.0, as 4.x announced (rule 52):** `AboutCard` (use `InfoTile`), `DropdownListbox` and `.glim-listbox` (use `Select`), `Badge`'s `shape` and `BadgeShape` (use `form` and `BadgeForm`), `--ink-mix` (use `--accent-ink`), the Vue `ToastViewport` listeners `enter`, `leave`, `focusin` and `focusout` (use `mouse-enter`, `mouse-leave`, `focus` and `blur`), and Flutter's `GlimTheme.inkMix` (use `inkLightness`) and its `focusRing` argument. `glimstone-migrate` still rewrites the badge, the listeners, `--ink-mix` and the Flutter arguments, and reports `AboutCard` and `DropdownListbox`, which move by hand.
- **Ship the house font.** Install `@fontsource-variable/ibm-plex-sans` and import it once at the entry, with `@fontsource-variable/noto-sans` and `@fontsource-variable/noto-sans-arabic` where the app speaks a script Plex does not draw. Set `font-family: var(--font-sans)` and drop any font list of the app's own, which would win over the token. The Flutter package ships Plex itself, and a Flutter app that needs Devanagari, Arabic, Hebrew or Thai ships Noto.
- **Check the app's own colours against the stone.** A hex the app wrote for a tile, a chip or a line was measured against a Carbon grey. Read it from a stone token where there is one, and measure what stays a colour of its own against the stone with the app's accent, in light, dark and OLED.
- **Take away what the app drew by hand.** A border or ring the app's own CSS puts round a card, a field, a list or a menu would be the only frame on the page. A solid state button, a disabled control dimmed with `opacity` and a transition with a time of its own fight the new look too. Take the components' tones and the motion tokens instead.
- **Offer light, glyphs and layout where the app has a Look page.** Without a setting an app gets the edge light, filled glyphs and the layout with cards. To let people choose, add the three selectors, apply the stored values at the root with `applyLight()`, `applyGlyphs()` and `applyLayout()` before the first render, and pass them to `cacheAppearance()` as its fifth, sixth and seventh arguments so a reload opens in them.
- **Move the settings column to `SettingsNav`.** It draws a settings area's pages as the tile column with cards and as a grouped list without, takes the app's stored order with `order` and `onReorder`, and shows the page beside it. An app with its own tile column passes its groups and its order in, and offers "Reset tile order" while `settingsNavReordered()` is true.
- **Give list rows their one action.** `ListRow` takes `action`, the quiet button people come to the row for, and `menu`, the rest of what the row can do behind a More button, which takes its name from `menu.label`. Both stay in view, so a row no longer waits for the pointer to show its buttons. A run history drawn as a strip of boxes becomes the row's status mark.
- **Replace count tiles with `StatusSummary`.** An overview says in one sentence how things stand and lists only the counts that want something, each with its button. With nothing waiting one calm line is left.
- **Let a selection take the components' fill.** A chosen row, tile or segment is filled with `--accent` and sets its words and glyph in `--accent-contrast`, the ink the colour engine works out for the accent's fill, so it reads at 4.5:1 for any accent. An app that drew its own selection takes those two tokens. A destructive entry in a menu is drawn like every other entry, with no separator above it and no red.
- **Give `SignInTile` its new words.** An app that passes its own `SignInTileText` adds `services.none` and `twoFactor.none` ("Not set up yet"), the titles of an empty sign-in services card and an empty two-factor card, and rewords `password.none` as "No password yet". Keep `askPassword` in `cards`: with `password` beside it, the question stands as a switch in the password card, and only a tile without the password card draws it as a card of its own. `noneHint`, `needsPassword.reason`, `notLocal.reason`, `twoFactor.off` and `SignInText.tooShort` are gone, since an empty card shows only its glyph and title and a password of any length is taken.
- **Draw notifications with `NotifyCard`.** It takes an `api` of three calls in the kit's notify format: `load` answers the stored config with its secrets masked, `save` answers `{ ok: true }` or the kit's problems, and `test` answers `{ ok: true }` or the kit's result code. Pass the app's name as `app`, `NOTIFY_PROVIDERS` as `providers`, `notifyCardText(lang)` from `@glimstone/core/notifyCardTexts` as `text`, and the events the app sends as `events`, each an `id` and a `label`. A channel with every box ticked also gets the events added later. Keys of the app's own, such as a job, go in `checks` and give a Healthchecks channel a check each. A kind that cannot send where the app runs goes into `unavailable` with the sentence that says why, and its row wears "Sends nothing here" while it is on. Register glyphs for the card's label keys `add`, `test`, `edit`, `delete`, `save`, `mail` and `link`.
- **`MultiSelect` needs nothing new to install.** It runs on the Zag combobox the packages already bring. Import it from `@glimstone/<framework>/MultiSelect` and take its words from `componentText(lang).multiSelect`.
- **An app that keeps its own copy of GlimStone's styles or words** takes them again: `tokens.css` and `tailwind-theme.css`, and `timePicker` and `passwordField.again` in its component words, which `componentText(lang)` carries. The plugin bundle brings `glyphs-line.json` and `LICENSE-lucide.txt` beside `glyphs.json`.

## ✨ Added

- **`TimePicker` and `TimeRangePicker` in React, Vue, Solid and Svelte.** A time is a field of two segments that the arrow keys count and digits type, and a span of two times is one field with its start and end. A click into the field opens a clock face beside it: the hours on two rings, then the minutes, picked with a tap, a drag of the hand or the wheel, while the keys keep working in the field. They need nothing new to install, and the site has a page for them.
- **`SettingsNav` in all four packages.** A settings area's pages as tiles that can be reordered by dragging or with Alt and the arrow keys, or, without cards, as a light list in groups under small titles. It stays at the top of its column while the page scrolls, and on a phone it becomes a list of groups whose rows open their page with a back link.
- **`StatusSummary` in all four packages.** One sentence with its mark, and under it only the needs, each with its count and its button.
- **`NotifyCard` in React, Vue, Solid and Svelte**, with the kit's ten kinds. Each channel is one row with its mark, where it sends and when, its switch, Send test, Edit and Remove. Add channel opens the catalog's picker and then the kind's form in the same window. The flow lives in the core as `createNotifyCardFlow`: a new channel's defaults, the stored secrets that never come back to the browser, the kit's problems under their fields and a sentence for every result code.
- **`MultiSelect` in all four packages.** It picks several entries from a list and keeps each one in the field as a tag with its own remove button. A pick leaves the list open, and a list of more than seven choices filters as you type, while a shorter one opens like a Select.
- **`OFFICE_MARKS` in `@glimstone/core/officeMarks`:** the marks of ONLYOFFICE, Collabora Online and Euro Office, each on a tile in its brand's colour, with their sources and licences in `office-marks/`.
- **The layout setting, `data-layout`:** `cards` or `flat`, with cards as the look without a setting. With cards the settings navigation is a column of tiles and a sub-card is a filled group with its title in the notch. Without cards the navigation is a list, a sub-card lies flat on its card with a plain title and rows rest without a fill. `applyLayout()` sets it, and every framework has `useLayout`.
- **`Chart`, `ChartLegend` and `Sparkline` in all four packages.** `Chart` draws bars, lines and areas on one frame: grid lines across only, quiet ticks without an axis line, a band and a tooltip under the pointer, a legend once there is more than one series, and bars with round tops. `Sparkline` is the small line beside a figure.
- **The light engine, `data-light`:** `off`, `edge` or `glow`, with edge as the look without a setting. Raised surfaces, the quiet button and a resting tile get a light top edge. Glow brightens that edge with light from above on every surface and lays a soft halo of the accent round the accent button, an on switch and what is chosen. A hidden `stone` level lays a fine grain over the page, reached with five more taps on glow once it is chosen. `applyLight()` sets it, and every framework has `useLight`.
- **The glyph engine, `data-glyphs`:** `filled` or `line`. The line set comes from Lucide under the ISC licence, in `glyphs-line.json`, keyed by glyph name. Every glyph carries both drawings, so a switch needs no render, and brand marks stay filled. `applyGlyphs()` sets it, and every framework has `useGlyphs`.
- **New parts on existing components:** a `Card` takes an `action` on its top edge, a `Window` comes in `small` (400px) and `large` (720px) beside `normal` and `wide`, a `ListRow` takes a `status`, a `value`, an `action` and a `menu`, a `ListTable` takes sections with a plain title and a one-line form, a `ContextMenu` lines up with its button's end, a `HoverCard` a head of `media`, `title` and `meta` with up to three `facts`, a toast a `title` and a `Meter` `showValue`, and a `ConnectionRow` a switch as `control`, at the end of the name's line above the buttons. `signInPasswordAsks()` says whether the password card carries the question before sensitive changes. A `Selector` can name its own label mode with `labels`, an `Avatar` takes its tone from `name`, and a tooltip shows a `shortcut`.
- **Flutter draws what the web draws.** `scripts/gen-flutter.mjs` writes the stone ramp, the light, glyph and motion engines and the type from the same token files and core constants as the web, so `withAccent` tints the stone the way the browser does. `GlimEngines` carries light, glyph style, layout and motion, and `GlimCard`, `GlimWell`, `GlimSwitch` and `GlimGrain` join `GlimButton`.

## 🎨 Design

- **The ground, the surfaces and the text are stone.** Each step is an OKLCH lightness with a share of the accent's chroma that stops at 0.011 on the dark ramp and 0.006 on the light one, so a saturated accent warms or cools the stone and a grey one leaves it grey. Menus, lists, bubbles, toasts and windows float on a surface of their own, the card carries the raised step with its notch flat on it, and the scrim behind a window is lighter.
- **Nothing draws a frame.** Cards, fields, lists and menus lose their hairline and stand apart by their step, the light edge and their elevation. Only the contrast step and a Windows contrast theme ring them. Fields rest, hover and focus on translucent washes that read on any ground. A wrong value turns the field red and shakes it once. Every field kind shares one shell, a row lines its fields up behind a shared column for the names, and the error line opens and closes softly.
- **Colours are softer.** The state hues move to softer OKLCH values, a state button is a wash of its hue under the hue's own text, and a badge and a pill of one state wear the same wash, ink and 6px dot. Tiles rest on a quiet wash, scrollbars take the stone and selected text the accent. Avatars take a soft chart tone picked from the name, never the accent, and the eight chart series share one band of lightness per theme that stays apart under every colour blindness.
- **The switch keeps 3px of track on every side** in every state, also under a press. Its knob is white on light and stone on dark while off and takes the accent's ink while on, so it holds 3:1 on every preset.
- **What is chosen glows in the accent.** A chosen nav row, settings tile, segment, chip or tree row is filled with the accent and carries the accent's own ink, the way the main action does. Under glow it catches the light edge and a soft halo. A resting glyph beside it stays grey, so the colour on a page belongs to what is chosen, the main action and the small marks.
- **One level of surface without cards, filled groups with cards.** A card never holds a card. Without cards a sub-card is a titled group on its card and its rows have no fill of their own, and with cards it is the filled inset group with its title in the notch. A release in What's new stays a filled card in both, so one release reads apart from the next.
- **Type and spacing are calmer.** Letter-spaced capitals are gone outside the notch, a group on a card has a 15px title, stacked cards stand 32px apart, and rows sit on the 4px grid. Under OLED a card stands a visible step off the black.
- **Corners are softer and nest.** Cards, controls and pills take a step more radius, a sub-card or a well curves alongside the card it sits in, and a browser that draws squircles gets them outside the round shape.
- **Type and glyphs follow one scale.** Plex comes in three weights, 400, 500 and 600, with a tracking per size, and the last raw font sizes take their step on the type scale. Glyphs stand at 14px beside small text, 16px beside body text and 20px in the rail and an empty state. A disabled control keeps a faint wash with its words at 38% of the text colour instead of turning see-through.
- **Whatever moves springs, and colours and fades take one ease.** Every transition reads its time and curve from the motion tokens, so the levels and reduced motion reach it. A selector's choice glides on one thumb, a tab's panel comes in from the side of the tab it left, the tour's ring glides to its next target, and a closing window or a dismissed toast leaves in two thirds of the time it took to come. Older toasts show only their edge behind the newest and fan out under the pointer.
- **Lists keep the normal case quiet.** A row's figure stands in a value column of fixed width, a status is a mark in its state colour with neutral words, and a row that is fine wears no pill. A done step is a neutral disc with the accent's tick, a scroll area fades only toward an edge it scrolls on to, and a skeleton row has the real row's shape.
- **Every sign-in list stands in connection rows.** Tokens, passkeys, sessions, sign-in services and accounts take the row a cloud account has: the kind's glyph on the accent or the service's mark on its colour, the name over a quiet line, and the buttons at the end. A long name wraps, a passkey's second line says when it was last used and where it works, and the question before sensitive changes is a switch in the password card. A sign-in service's badge says only what its switch can't: Not tested yet, Paused, or On and Off for a service from the configuration file.
- **A ListTable's header is explained by an (i) at its end**, and a switch among a list row's buttons keeps a gap from them.
- **A menu draws every entry alike.** Delete has no separator above it and no red, and its confirmation does the warning.
- **A glyph lights up with what it sits on.** In a menu, a list, a tree or a selector a glyph rests grey and takes the accent's glyph colour under the pointer and on keyboard focus.
- **Every empty state looks the same.** The card's glyph in its own well and one title, with no line under it. In a card it stays a compact 80px, so a page of empty cards stands in one even row, and a button such as "Set a password" sits under the title. The sign-in, permission and notification cards show their empty state this way.
- **A disclosure's label lines up with the fields around it**, and its lit area reaches out to both sides.
- **The tooltip and the info bubble part.** A tooltip names a control: small and inverted, with its shortcut beside the words, it waits 500ms for the pointer to rest and the next one opens at once. An info bubble explains, so it opens at once on the floating surface.

## ⚡ Improved

- **The site opens on a start page** with one live settings window, whose accent, corners, motion and labels carry through the stone into the page. The introduction moves to `#/introduction`. The docs keep the nav at the left edge and the contents list at the right, centre the page up to 68rem, put a section nav in the header and cross-fade between pages, and the header and the nav stay in place as the page scrolls.
- **Every hover shows.** A control that rests on surface3, such as the neutral button, a segment in its groove or a tile in a well, hovers to `--hover-raised`, and where the accent's step toward the text barely changes the hover, as with the default gold on the dark ramp, it steps toward or away from the accent's ink instead.
- **Pagination shortens to "3 / 20"** when its row has no room for the page buttons.
- **Old names are easier to find.** `glimstone-migrate` reads Svelte and HTML as well, `glimstone-drift` reports removed names in Svelte, HTML, SCSS and Dart too, and `applyCachedAppearance()` still warns once for a deprecated token or class, should a later release deprecate one.

## 🐛 Fixed

- **Password fields keep their size.** A disabled one in Svelte is as tall as an enabled one, and the second field stays as wide as the first when the label beside it is longer.
- **A button gives way under the press,** as the design language promised. The press is a motion token, so off and reduced motion keep the button still.
- **AngleSlider's End key turns the dial to its last step** short of a full turn.
- **A press on an "(i)" keeps its bubble open** on a page wired with `wireTooltips`, where the press used to close it at once. A press elsewhere, Escape or a scroll close it.
- **A toast's close cross sits centred on its first line,** also when the message wraps, and a glyph segment in the Selector is measured at its square, so the segments line up.
- **Apps hear of a new GlimStone only once npm serves it.** The announcement waits until every package of the new version answers on npm.
- **Reset stops a running `Timer`** and waits for Start, where it used to count again from the start.
- **`signInRoot` trims slashes without a backtracking regular expression**, so a root of many slashes no longer takes time that grows with its length.
- **A dim selector tile keeps its label readable,** and only its glyph steps back, and outside a host theme the fortress card's quiet line takes the secondary text colour instead of a fixed grey.

## 🌐 Translations

- **New words in all 42 languages:** the time picker's two segments, the start and end of a span and the word between them, what the empty second password field asks for, the layout setting and its two values, "Reset tile order" and what a moved tile announces, the notification card, the MultiSelect's remove button, search line and empty list, and the sign-in tile's empty two-factor card.

## 🧪 Tests

- **The contracts are measured on the stone.** The site's checks read a stone step's OKLCH lightness instead of a Carbon hex, the accent's inks and hovers are worked out on the stone for the accent in hand, every hoverable control is held to 1.08:1, and `transitions.test.ts` holds every transition to the motion tokens. Every row of the notification card's contract and the MultiSelect, the connection rows and the question in the password card have tests in all four frameworks, and the notification flow has node tests. The core has tests of its own for the stone, the light and glyph engines, the surfaces, the time picker, the chart, the status table and the type scale.
- **Every component has fresh screenshot baselines on the new look, taken in CI.** Flutter has tests for the engines, the stone, the switch, the surfaces and the glyphs, and `glimstone-migrate` has fixtures in CSS, SCSS, JSX, Vue, Svelte, HTML and Dart.

## 4.9.0 - 2026-11-23

The settings of the kit's sign-in come as one tile, its password question as a small window, and the sign-in card takes passkeys from the browser, one sign-in service with its mark and a plain link for a forgotten password. A password stays optional throughout: an open app keeps every card, a short password gets only a quiet hint, and nothing is locked without one. The Info tile has four cards in every app: Version, Components, Help and About. The Version card says where the updates stand and carries the buttons that go with it, and every other number moves to the Components card. `@glimstone/core` loads in a React Native app, and a connection row sets its buttons off the well. A narrow path field in React no longer shows its button wide for a moment.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react`, `@glimstone/vue`, `@glimstone/solid` or `@glimstone/svelte` at 4.9.0, all packages at the same number.
- **Flutter:** move the git dependency to v4.9.0.
- **A quiet button in a connection row** steps up a surface by itself. Drop any override you added to keep it from vanishing into the row.
- **InfoVersionCard takes new props.** It shows the app alone. Pass `name`, `version`, `repoUrl`, `route` and `state`, with `onCheck`, `onUpdate`, `onRestart`, `guideUrl`, `onWhatsNew` and `unseen`. `rows`, `updateCheck`, `onReleaseNotes` and `whatsNew` are gone, so a card that still passes them stops building.
- **Say how your app gets a new version** with `route`: `install` for a desktop build that fetches and installs its own updates, `guide` for a container, `plugins` for a plugin on a host with its own plugin manager, `store` for a phone app. The card picks the one button from it: "Update now" and then "Restart for 2.10.0", "How to update", "Update in the Plugins tab", or none.
- **Hand the card where the updates stand** as `state`: `unchecked`, `current` with `checkedAt`, `checking`, `available` with the new version, `downloading` with a percentage, `ready`, `failed` with a reason, `store` or `direct`. The card checks nothing itself.
- **Before the first check,** hand the card `state: { kind: "unchecked" }`. A `current` state without `checkedAt` shows the same words, because "Up to date" needs a check behind it, so pass `checkedAt` with every `current`.
- **Name the store your app came from:** pass `store` with the store's own name, such as F-Droid or Google Play. Leave `store` out where the app cannot tell, and the card says "Updates come through the store you got the app from."
- **An app installed from a downloaded file,** such as an APK from the release page, takes `state: { kind: "direct" }` and says "New versions come as a download on the release page."
- **"What's new" is the one name** for the release notes and the window of changes. Drop a "New · n" or "Release notes" button of your own. While `state` says a new version is available, let `onWhatsNew` open that version's notes: the card then hides "Check for updates", and the new number carries no link.
- **Register glyphs for the buttons:** `version.whatsNew` (the gift, `IconWhatsNew`), `version.check` (`IconSync`), `version.update`, `version.restart`, `version.guide`, `version.plugins` and `components.update`.
- **The update switch** comes as `autoUpdate` with `onAutoUpdateChange` (`v-model:auto-update` in Vue, `bind:autoUpdate` in Svelte). It reads "Update automatically" on a build that installs its own updates and "Check for updates automatically" on a container. Leave `autoUpdate` out and the card draws no switch.
- **Move every other version to `InfoComponentsCard`:** pass `rows` with a `kind` (`part` for the app's own engine or server, `tool` for a bundled program, `installer` for a desktop build's installer) and a `hint` that says what it is. The hint goes in the (i) beside the name, never under it. The card adds GlimStone's own row and sorts the rest.
- **A project without releases in its repository**, such as ffmpeg, takes a `releasePage` that its number opens instead.
- **The components switch is only for an app that fetches newer components by itself while it runs.** A program that ships with the app moves with the app's own release, so leave `autoUpdate` and `onUpdate` out there.
- **InfoTile wants `components`** between `version` and `help`.
- **The words come with GlimStone:** pass `componentText(lang).versionCard` and `componentText(lang).componentsCard` as `text`. They come in all 42 languages, and "{app}" is filled from `name`.
- **The About card is called "About" alone,** never with the app's name.
- **On the kit's sign-in:** create the client once with `createSignInApi({ root })`, where `root` is the path the app lives under, such as `/files/`. Every call answers with its value or with the kit's code as it came, and `signInErrorText()` says a code in your words.
- **The sign-in page:** spread `signInCardHandlers(api, { words, onSignedIn })` into `SignInCard`. It answers the password, the code step, the browser's passkey offer and the reset through the container log.
- **Passkeys on the sign-in page:** drop `passkey` and `onPasskey` and pass `onPasskeyOffer`. The password field then asks for `current-password webauthn`, and the browser lists its passkeys in the field.
- **A sign-in service on the sign-in page:** pass `service` with the button's words as `name` and the catalog entry's `mark`, and `onService` to leave for it. One service stands there, the one that is on.
- **The reset form in an app with several accounts:** pass `resetName` where the kit's options say `owner: false`. The form then asks for the name between the code and the new password, under `text.name`, and `onSetPassword` gets it as `name`.
- **A refusal a sign-in service sent back:** read it with `takeSignInCode()` and pass your sentence for it as `error`.
- **The settings tile:** put `SignInTile` where the sign-in settings belong, with the client, `IDENTITY_PROVIDERS` as `providers`, your words as `text` and your toasts as `notify`. `cards` picks which cards a tile draws. Pass `returnTo` with the path the tile stands on and `arrived` with the code from `takeSignInCode()`, so a test sign-in says how it went once it comes back.
- **The password question:** put `SignInReauthWindow` once beside the tiles. Without it a change that wants a fresh sign-in answers `signInAgain`.
- **A sign-in service from your configuration file:** the tile reads `fromConfig` from the kit and draws such a service without Edit, Remove or switch. Give `services.fromConfig` the words for its quiet line and `services.confirmAgain` the words for turning it on again after a reset.
- **A sign-in service without a name of its own:** take its button's name and mark from `signInServiceLabel(service, IDENTITY_PROVIDERS, text)`, as the tile does for its rows and lines. It gives the service's own name, or the catalog's name and mark for its kind, or `services.unnamed` with no mark, for your sign-in glyph.
- **One row for every sign-in list:** `ListRow` takes `meta`, a quiet line under the name, and `steady`, which keeps its buttons in view. The tile draws tokens, passkeys, sessions, services and accounts with it, its buttons as quiet glyphs.
- **The password check's card** is titled "Password check on changes" (`askPassword.title`), and `askPassword.when` fills the (i) beside the switch.
- **Pasting the client:** text holding both the client ID and the secret fills both fields, and `signInClientPaste()` reads it.
- **A test sign-in carries the form's role:** `testService(id, back, role)` sends the newcomers' role the form shows. When the service was saved differently meanwhile, the kit answers `serviceChanged`, also as a code on the way back. The tile reloads the service and says so in a warning instead of testing the old form. `lastWayIn` reads that only the owner, freshly signed in, can take the last way in away.
- **Without a password nothing is locked:** the design language drops the refusal `password-not-set`. An open app shows a secret and deletes for good after its usual confirm. With a password set, it asks for the password first. Remove any such refusal from an open app.
- **A password is always optional, and length never blocks:** the reset form and the tile take a password of any length. Under `minPassword` a quiet line under the field says so, from the new `shortHint` (`password.shortHint` in the tile), and Set password and Save stay on. `signInShortHint()` gives that line. `SignInText.tooShort` is no longer read. The kit's answer to a new password carries `short` (`SignInPasswordSet`), and the tile's toast then adds `password.shortSaved`.
- **`PasswordField` takes `note`:** a quiet line under the field that only informs, in place of an error while none stands. `fieldNoteView()` gives its id and description.
- **Without a password every tile card stays:** the password check, sessions and accounts no longer vanish while the app is open. They, two-factor and passkeys say in a friendly line that they are ready once there is a password (`needsPassword`, reworded).
- **Tokens and sign-in services while the app is open:** both work. A token with `endsWhenClosed` from the kit says so in its row (`tokens.endsWhenClosed`), and the create window says it while the app is open (`tokens.openHint`). The service form adds `services.openBinds` to its quiet line, since a test sign-in that works then makes the person its owner, turns the service on and closes the app.
- **The service form asks less:** the address, the client ID, the secret, an optional name (the catalog's by default) and the newcomers' role. Scopes and the name and groups claims stand under "More settings", GlimStone's accordion, closed. Give `services.more` its words. The tile now draws `Accordion`, so install its Zag machine (`@zag-js/accordion`) beside the framework package.
- **The question before changes** reads "Ask for the password on changes" under `askPassword.label`.
- **A passkey's row** shows when it was added, and the rest moves into its info bubble. `passkeyFacts()` returns `{ added, more }`.
- **The role of a sign-in service's newcomers:** the tile reads `GET roles` as `{ roles, serviceRole }` and a service's `role`, offers the roles in the service form where there are more than one and sends the picked one. Give `services.role` the label, `services.roleHint` the quiet line with `{name}` and `{role}`, and `roles` the words for each role. `roles` moves up from `accounts.roles`.
- **An account from a sign-in service:** give `password.viaService` the words for the password card and `notLocal` the words for two-factor and passkeys, both with `{name}` for the service.
- **Words:** `SignInTileText` and `SignInReauthText` carry every word, the kit's codes under `errors` and what a sign-in service sent back under `arrived`. `signInTileTextEn` and `signInReauthTextEn` are the English ones.
- **Your own copy of the stylesheet:** copy `tokens.css` again. It brings `.glim-signin-forgot` and the `.glim-signin-tile` rules. For connections and pickers it brings the connection row's buttons and badges, the width of a wordmark on a connection tile, the place of a wordmark on a picker tile and the soft edge of a mark that reaches its box. For the Info tile it brings the Version card's head, which wraps, and its last row, the dot before "What's new", the progress bar, the (i) beside a component's name, `.glim-version-end`, which holds a component row's status, button and number together, and `.glim-version-tail`, which keeps the button and the number on one line. It also makes a version number a 24px target.

## ✨ Added

- **`InfoComponentsCard`** in React, Vue, Solid and Svelte: every version an app is made of or brings along, in a fixed order (the app's own parts, the bundled programs by name, the design language, the installer), with a status and one button on a row that needs one.
- **The logic behind both cards in the core:** `updateLine`, `updateAction`, `checkButton`, `autoSwitch`, `whatsNewLabel`, `componentRows`, `designRow`, `numberLink`, `timeAgo` and `withApp`, with the types `UpdateRoute`, `UpdateState`, `ComponentRow`, `VersionCardText` and `ComponentsCardText`. `UpdateState` knows `unchecked` and `direct`, and the store's name in its `store` state is optional.
- **The cards' words in all 42 languages,** as `versionCard` and `componentsCard` in `componentText(lang)`. "Last checked 3 minutes ago" uses the language's own way of saying it.
- **`wordmark` from `connectionTile()`:** it says when a brand's mark is its name written out, and the four `ConnectionRow` packages give that mark `.glim-connection-mark--wordmark`, which takes the tile's width less a margin.
- **`createSignInApi()`** in the core: a client for the kit's sign-in contract under any root path, with the WebAuthn exchange for a passkey offered in the password field and for a new passkey, the question before a change that wants a fresh sign-in (`api.reauth`), and a report after every change. `takeSignInCode()` takes the code a sign-in service sent back out of the address.
- **`SignInTile`** in React, Vue, Solid and Svelte: the cards Password, Password check on changes, Two-factor authentication, Passkeys, Sessions, API tokens, Sign-in services and Accounts, with their windows. The flow is `createSignInTileFlow()` in the core.
- **`SignInReauthWindow`** in React, Vue, Solid and Svelte: asks for the password and runs the waiting change again.
- **`SignInCard`** takes `onPasskeyOffer`, `service`, `onService` and `error` in React, Vue, Solid and Svelte. The core adds `signInCardHandlers()`, `passkeyOfferKey()` and `restart` on `SignInAnswer` for a code step that ran out.

## 🎨 Design

- **Every button in a connection row stands a surface step off the row.** The row is a well on `--carbon-surface2`, so a button rests on `--carbon-surface3` and lights up in `--hover` under the pointer, in light, dark and OLED. A quiet button an app draws into the row steps up the same way.
- **A connection badge is a size below the buttons.** It stands at the end of the name's line, 1.5rem high, and moves under the name before the name is cut. A neutral badge has no ring and is filled halfway between the well and the buttons' surface.
- **A wordmark on a picker tile starts where a symbol would**, so a row of tiles does not draw the eye to the ones that carry one. A long wordmark may take 7rem, so ddownload and Mega-Debrid read at the size of a name.
- **A wordmark on a connection tile** spans the tile less a margin, where it was squeezed into a symbol's square.
- **One last row in the Version card.** Where the updates stand sits at its start, and the buttons at its end: "What's new", then "Check for updates" while there is something to look for, then the one action, filled with the accent. On a narrow card the buttons drop under the words.
- **"Not checked yet" before the first check.** The card says "Up to date" only once it has looked.
- **A version number reads as plain text.** It takes the accent's ink under the pointer, has no frame, fill or underline, and opens the newest release of its project. For a finger it is a 24px target.
- **A long build number drops under the app's name** on a phone.
- **No sub-lines in the Components card.** What a component is sits in the (i) beside its name.
- **A component row breaks before its end.** On a narrow card the status, the button and the number move under the name together. The button and the number always share one line at the end of the row, and where the status leaves them no room, at 390px in German for one, it stands on a line of its own above them, so nothing is cut off and the page never scrolls sideways.
- **Version, Components, Help, About** is the order in every app, and no app adds a card of its own for updates or helper programs.
- **"Forgot password?" is a plain link**, the last line of the sign-in card under every button and reason. Only its colour moves under the pointer and the focus, and nothing underlines it.
- **The sign-in card has at most two buttons:** Sign in, and the sign-in service's with its mark. Passkeys come through the browser's offer in the password field.

## 🐛 Fixed

- **AllDebrid on the dark ground.** Its black outline and A turn white, where they vanished, and the black behind its yellow letters is left out, where it drew a white rim.
- **A mark that reaches its box keeps its soft edge.** A tile's middle rarely falls on a whole pixel, and the SVG's own clip shaved the edge of a shape drawn to the box, so BestDebrid's circle looked cut off.
- **The docs stand in the middle of a wide screen.** Past 88rem the page keeps its width and stands between the nav and the window's edge, where the contents list moves, instead of clinging to the nav. Opening Make it yours still moves neither.
- **`@glimstone/core` loads in a React Native app.** Hermes, the engine those apps run on, lacks several Intl helpers that a browser has, and the core built one of them while it loaded, so the app stopped before its first screen. The core builds each Intl helper the first time it needs one, and only where the engine has it.
- **The Version card works on a phone.** Where the engine cannot say "5 minutes ago", the card gives the time of the last check, or its date when that was before today.
- **Initials, lists, counts and sorting get by without the missing helpers.** An initial is then the first character, so an accent typed as a separate mark is left off. A list is joined with commas, a count picks between the forms for one and for more, and numbers in a sorted column still come in their order.
- **`openRefused.ui_no_login` asks for an update, not a password,** in all 42 languages. An app opens from elsewhere without a password, so an app in the fortress that turns down Open because it wants a login first is on an older version. In English it reads "This app needs an update before you can open it from here."
- **A narrow `PathField` in React shows its glyph button from the first frame.** It measured its room only after the first paint, so for a moment the button stood wide with its words and then shrank. It measures before the paint now, and all four frameworks also measure once on mount, so the button's look is right before the first frame.

## 🧪 Tests

- **A test loads the whole core with the helpers taken away:** Segmenter, RelativeTimeFormat, ListFormat, DisplayNames and PluralRules. It fills the words in all 42 languages that way.
- **CI runs the core under Hermes itself.** It bundles the core into one script and runs it with the Hermes command line tool, which has no Intl at all.
- **A test pins the English and German words of a refused Open:** both name an update and neither names a password.
- **A test notes each pick button's look on the second frame after it appears** and wants it to be the look it settles on.

## 📚 Docs

- **"The sign-in tile"** in the design language, with its checklist, and a page for `SignInTile` with a demo of a signed-in owner and one of an open app.
- **A sign-in, in the glossary,** is a password, a passkey or a sign-in service.

## 4.8.0 - 2026-11-20

A new password is typed twice, a connection row takes actions of an app's own, and every catalog puts its catch-all last by itself. Logos that are their name stand alone on their tile, nearly every provider in the VPN, captcha and download catalogs wears its mark, and Arabic button labels keep their tails.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react`, `@glimstone/vue`, `@glimstone/solid` or `@glimstone/svelte` at 4.8.0, all packages at the same number.
- **A new password, typed twice:** add `confirm` to the `PasswordField` that sets it, and keep "Set password" disabled until `onConfirmedChange` reports true (`@confirmed-change` in Vue). Pass `componentText(lang).passwordField` as `text` for the field's words in the app's language.
- **The sign-in card's reset form** says "The passwords do not match", as the field does. Fill its `confirmPassword`, `mismatch`, `show` and `hide` from `componentText(lang).passwordField` to get them in the app's language.
- **More buttons in a connection row:** pass `actions` to `ConnectionRow`, each with `id`, `label`, `labelKey`, `glyph` and `onClick`, for something like Mount and Unmount on a remote share. They stand before Test, Edit and Remove in the order you give. Give an action `busy` while it runs, then `tone: "ok"` or `"danger"` and a `title` with what it did, as on the test. The `id` becomes the button's `data-connection` hook. Vue takes the same prop, not a slot.
- **Test, Edit and Remove wear GlimStone's glyphs:** the row draws `IconCheck`, `IconPencil` and `IconTrash` itself, so your resolver's answer for `test`, `edit` and `remove` no longer shows there. `labelKeys` still sets the translation keys.
- **The catch-all comes last by itself:** a catalog entry can carry `last`, and `catalogPicker` hands it on. Custom S3, the webhook, Other client, Other registry and WireGuard stand last without your help, so drop the `last: true` you passed through `own`. A tile you add yourself, such as your own sign-in service, still takes `last: true`.
- **S3 compatible is Custom S3:** the storage entry `s3` keeps its id and is called Custom S3, with S3 compatible as a search word. It is a word, so give it a name in your language through `own`.
- **Versity is Versity:** the storage entry `versity` drops "S3 Gateway" from its name and keeps it as a search word.
- **Linkbox is TeleBox:** the storage entry `linkbox` keeps its id and is called TeleBox. Drop any translation of "Linkbox".
- **Providers that are gone:** the captcha catalog drops `9kw`. The download catalog drops `debriditalia`, `linksnappy`, `multiup`, `neodebrid`, `proleech`, `clicknupload.click` and `filespace.com`. Remove those ids from what you pass to `catalogPicker` and from the settings you keep beside them.
- **Marks in place of your own:** most entries that wore a glyph in 4.7.0 have a mark now. Drop any logo of your own for an entry that has one.
- **Logos that are their name:** if a brand's logo is just its name written out, set `wordmark: true` on its `TileMark`. The tile shows the logo alone, and `label` stays its accessible name and what the search finds. A logo with a symbol of its own keeps the symbol beside the name instead.
- **Nine sign-in words:** `trustedProxy` leaves `@glimstone/terms`, since sign-in through a trusted proxy is left to the sign-in service.
- **Your own copy of the stylesheet:** copy `tokens.css` again. It brings the rules for `.glim-window-actions`, which a window's foot buttons sit in, the room for descenders on `.glim-btn-label`, the inner edge of a connection tile in OLED and the size of a wordmark on its tile.
- **Flutter:** move the git dependency to `ref: v4.8.0`.
- **Version:** `GLIMSTONE_VERSION` from `@glimstone/core` reads 4.8.0.

## ✨ Added

- **`confirm` on `PasswordField`** in React, Vue, Solid and Svelte. Once the field holds a character, a second one labelled "Confirm password" appears under it, with its own eye, and a line under it says when the two do not match. The core adds `passwordConfirmView()`, and the field's words (Show, Hide, Confirm password, The passwords do not match) come in all 42 languages.
- **Actions of the app's own in `ConnectionRow`**, in React, Vue, Solid and Svelte: the same kind of button in the same row, with their glyphs alone below 640px. Each one reports on itself like the test, with the busy ring, then green with a check or red with a cross and a shake. The core adds `connectionButtons()` and the types `ConnectionAction` and `ConnectionRowButtons`.
- **`IconTrash`** in React, Vue, Solid and Svelte, from the new core mark `MARKS.trash`.
- **`last` on `CatalogEntry`:** the tile that takes any provider of its group, which `catalogPicker` puts last unless the app's own words say otherwise.
- **`wordmark` on `TileMark`:** a picker tile can show a brand's wordmark alone across the tile. `pickMarkClass` gives the mark box `.glim-readme-btn-mark--wordmark`, so the four packages render the same markup.
- **Every VPN provider wears its mark:** Anonine, Astrill VPN, cryptostorm, FastestVPN, Ivacy VPN, TorGuard, TunnelBear, Turbo VPN, VPN.ac and Xeovo join the rest.
- **Every captcha solver wears its mark:** Anti-Captcha and DeathByCaptcha.
- **Debrid services and file hosters:** AllDebrid, CocoLeech, CoolDebrid, Deepbrid, FakirDebrid, Mega-Debrid, MyDebrid, Offcloud, RPNet and Zevera wear their marks, and so does every hoster: ddownload, FileBoom, filer.net, Gofile, KatFile, Keep2Share, KrakenFiles, NitroFlare, Rapidgator, Send.now, TezFiles and Uploadrar. BestDebrid alone keeps a glyph, the download arrow. Keep2Share's name stands without its slate plate, which is the colour its tile lights in.
- **Storage and sign-in:** Gofile, TeleBox, OpenDrive and Synology C2 wear their marks, and Kanidm and Jan wear theirs in `IDENTITY_PROVIDERS` and `MCP_PROVIDERS`. TeleBox shows its band and outlined faces at rest and lit alike.
- **Brand colours on the lit tile:** Keycloak lights in its blue, Linode and dosya.dev in their greens, VyprVPN in its orange and TorGuard in its green, where the tile was grey or black.
- **Sources:** logos that exist only as pictures are traced or redrawn as vectors, and every source and licence is recorded in its `*-marks/` folder.

## 🎨 Design

- **A wordmark stands in for the name** ("Pickers and wizards" in the design language). It sits in the middle of the tile, between even margins that leave the same room on both sides when there's an (i), and stays near the size of a name: a long one is held to 6rem, a short one grows to the full height. When a second line or a status comes in, it moves up to where the name would sit. A logo with a symbol of its own, such as TorGuard's padlock or KatFile's badge, shows the symbol beside the name instead.
- **A mark keeps its shape under the pointer.** Where a logo's parts would run together in one ink, the lit tile shows a drawing of its own with gaps between the parts. A detail that reads only in its own colour, such as Zevera's white spot, paints through `--mark-kept`, which no tile sets.

## 🐛 Fixed

- **A window's foot keeps its buttons on one row.** The start line and the buttons wrapped as separate items, so the start's minimum width pushed the last button onto a second line, and an empty start still took that room. The buttons wrap as one group: a start line stays beside them while it fits and otherwise takes the foot's full width above them. A start of `null`, `false` or `""` draws nothing in all four packages, and the core tells them apart with `footStartShows`.
- **Arabic button labels keep their tails and dots.** With Noto Sans Arabic, the clip that ends a long label cut what hangs below the line, so التالي read as التالى. The label's box reaches 0.15em past the line on both sides and gives that room back, and a test checks Arabic labels in Chromium and Firefox.
- **A connection tile in OLED has no frame on the row's edge.** The ring that lifts a near-black tile off the card ran round the whole tile and drew a light line along the row's own edge. It stands only toward the name.
- **Garage, premiumize.me and Keycloak keep their shape on a lit tile.** Garage lost the lower half of its wheel, because its source carries a hidden second copy of the drawing that set the parts' roles wrong. premiumize.me's figure ran into its check, and Keycloak's lit drawing was the brand's black version, a different shape from the one at rest. Each lit tile shows a drawing of its own in the shape of the mark at rest.

## 4.7.0 - 2026-11-19

A connected service or account is one row, `ConnectionRow`, with its mark on a brand tile, who is signed in and the test at the end. Sign-in services get a catalog of their own, the glossary learns the words of signing in, and 42 more providers wear their brand's mark instead of a glyph.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react`, `@glimstone/vue`, `@glimstone/solid` or `@glimstone/svelte` at 4.7.0, all packages at the same number.
- **A connected service or account:** show it as `ConnectionRow` in place of a sub-card of your own. Pass `name`, the catalog's mark or one of your glyphs as `mark`, `status` with who is signed in or where it connects, and `text` with the words for Test, Edit and Remove. A button stands only where you pass `onTest`, `onEdit` or `onRemove`. Give `test` `busy` while the test runs, then `tone: "ok"` or `"danger"` and a `title` with what it found, as on a window's test action. A state that is not the normal case goes in `badges` (a slot in Vue), more quiet lines go in as children, and `labelKeys` maps the buttons to your own keys (`test`, `edit` and `remove` by default).
- **A sign-in picker:** pass `IDENTITY_PROVIDERS` from `@glimstone/core/identityProviders` with a title for `selfHosted`. The ids are the ones a server stores: `pocket-id`, `authentik`, `authelia`, `keycloak`, `kanidm` and `zitadel`. The catalog has no tile for an issuer of your own, so add one after the catalog's tiles with `last: true`. The issuer, the client and the scopes stay with your app.
- **The sign-in words:** run `glimstone-terms` over your locales. German texts lose Login, Einloggen, Account, Session, Hauptschlüssel and Identitätsanbieter for Anmeldung, Konto, Sitzung, Passkey and Anmeldedienst. "2FA" on its own gives way to two-factor authentication in every language. To take the words on one at a time, start with `--terms=signIn,twoFactor`.
- **WireGuard by its name:** the VPN catalog's own configuration is called WireGuard, a name no app translates. Drop any translation of "Own WireGuard config" and show the tile as WireGuard in every language.
- **Marks in place of your own:** a provider that wore a glyph in 4.6.0 may wear its mark now. Drop any logo of your own for an entry that has one in its catalog.
- **Flutter:** move the git dependency to `ref: v4.7.0`.
- **Version:** `GLIMSTONE_VERSION` from `@glimstone/core` reads 4.7.0.

## ✨ Added

- **`ConnectionRow`** in React, Vue, Solid and Svelte: a connected service or account as one compact row. Its mark is lit on a brand tile the full height of the row, followed by the name, a quiet status line, and Test, Edit and Remove at the end. A test shows the busy ring, then turns green with a check or red with a cross and shakes. The core carries `connectionTile`, `connectionTestFace`, `CONNECTION_ROW_KEYS` and the types `ConnectionTest`, `ConnectionRowText` and `ConnectionRowLabelKeys`.
- **`IDENTITY_PROVIDERS`** in its own entry, `@glimstone/core/identityProviders`: six sign-in services that people run on their own server, in one group, with the protocols they speak besides OpenID Connect as search words. Five wear their brand's mark, Keycloak's with a `hover` drawing in one colour, and Kanidm wears the key glyph, as does the tile an app adds for a service of its own. The marks are `IDENTITY_MARKS` in `@glimstone/core/identityMarks`, which `scripts/gen_identity_marks.py` writes from `packages/core/identity-marks/`.
- **Ten sign-in words in `@glimstone/terms`:** sign-in, sign-in service, account, role, group at the sign-in service, trusted proxy, passkey, two-factor authentication, session and API token, each with a definition, singular, plural, gender and stems in all 42 languages. The definitions keep the pairs apart: an account is a person and a member an instance, a role says what a person may do and a permission what one app may start in another, a session is one sign-in in one browser and a pairing links instances.
- **More brand marks in the catalogs:** 24 VPN providers (among them CyberGhost, Hotspot Shield, IPVanish, PureVPN and Windscribe), Antigravity, Visual Studio and Msty in `MCP_PROVIDERS`, TorBox and Workupload in `DOWNLOAD_PROVIDERS`, 2Captcha, CapSolver and Solvecha in `CAPTCHA_PROVIDERS`, and Koofr, PikPak, Sia, OxiCloud and RustFS in `STORAGE_PROVIDERS` wear their marks instead of a glyph. Where a logo loses its layers on the lit tile, it brings a `hover` drawing in one colour. Every source and licence is recorded in its `*-marks/` folder, selfh.st icons' CC BY 4.0 attribution among them.

## 🎨 Design

- **Connections stand as rows** ("Connections" in the design language). The mark stands on the brand's colour or on the accent, on a tile as tall as the row. The buttons stay in view and show their glyphs alone below 640px. A problem is a badge after the name whose wash lies over the card's surface, so its words keep 4.5:1 on the well. OLED rings a near-black tile, and a Windows contrast theme draws the mark in the text colour.
- **The README banner draws the mark at the family's banner height**, 386 of its 500 pixels.

## ⚡ Improved

- **Adopting apps is a heading** like the other sections of the notes, here and in every release since 2.0.0.

## 🐛 Fixed

- **A tile's name keeps its descenders.** The clip that ends a long name sat on a line box a pixel shorter than the bold text, so it cut the bottom off the g, p and y of every picker tile and README button. The name's box reaches a little past the line and gives that room back outside, so nothing moves, and a test holds every tile name to its box.
- **Near-black brand marks turn white in the dark theme.** Cline's `#18181B`, Windsurf's `#0B100F` and GitHub's `#181717` (registries) carry a tint of a few units, so they missed the grey rule and were lifted only to 3:1, as a dull grey or, for Windsurf, a teal the brand doesn't have. Any colour whose channels lie within 8 of each other counts as grey, and a test checks every catalog's marks against their resting tile in both themes. Njalla's navy is drawn in white on the dark tile the same way.

## 4.6.0 - 2026-11-19

Apps pick their providers from shared catalogs: storage, notifications, MCP clients, container registries, VPNs, download services, captcha solvers and transfer services. Each catalog carries every provider's group, search words and mark, so an app no longer keeps a list of its own. A big picker is a single component, `PickerWindow`, which rates its groups, keeps a tile that cannot be picked yet in view and marks the last pick. Whatever the pointer is over lights up in the accent, the Help card can send people to Discord, and GlimStone has a new mark.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react`, `@glimstone/vue`, `@glimstone/solid` or `@glimstone/svelte` at 4.6.0, all packages at the same number.
- **The GlimStone row:** set `latest: true` on the GlimStone row you hand the Version card. An app that builds the link itself takes `GLIMSTONE_RELEASE_URL` from its GlimStone package in place of `releases/tag/v<version>`.
- **Your own copy of the tokens:** copy `tokens.css` and `tailwind-theme.css` again. They bring `--hover`, the light ink step `--ink-l-light: 0.5`, the tints declared again inside `[data-rainbow] .glim-hue` so a rainbow position's hover takes its hue, and `--brand-discord` with `.glim-discord-mark` and `.glim-tile-discord`. An app that keeps its own step for the light ink can drop it and take GlimStone's, and one that sets `--window-bar` or `--tab-dir-sign` on `:root` outside a cascade layer still overrides GlimStone's value.
- **Your own hovers:** swap `hover:bg-carbon-hover`, a hover to `surface3` and `hover:bg-carbon-hoverRaised` for `hover:bg-hover`, or `--hover` in plain CSS. `--carbon-hover` and `--carbon-hover-raised` stay as the grey steps a field's focus uses.
- **A row with a glyph tile:** fill the tile with the accent while the row is hovered, as `GlyphTile` does. A tile filled with surface2 disappears into a row that hovers to surface2.
- **Discord:** pass `discordUrl` with the invite, `discordGlyph` with `IconDiscord` and `text.discordButton` ("Discord") to `InfoHelpCard` or `InfoTile`'s `help`, in all four packages, and name Discord in `text.report`. The deprecated `AboutCard` takes the same three. The button stands right after GitHub and opens the invite through `openUrl`, and `ReadmeButton` knows `brand="discord"`.
- **Swapping mail for Discord:** drop "email" from the sentence, or leave out `mailAddress`, and the mail button goes. Mail and Discord can also stand side by side when the sentence names both.
- **A picker of your own:** replace the window, the tile grid and the search with `PickerWindow` from the framework package. Pass `items` (id, label, mark, group, hint, terms, last), `groups` and `text` (with `clear`, the name of the search's own clear button), and handle `onPick`. A pick that needs a form passes it as children with its `actions` and `onBack`. A brand's mark is any `{ svg, tile, ink }`.
- **A tile with a kind:** split a name such as "SMB / Windows share" into `label: "SMB"` and `sub: "Windows share"`. A short word that needs no (i) goes in `tip`.
- **A test in the foot:** give the action `busy` while it runs, then `tone: "ok"` or `"danger"` and a `title` with the outcome. Keep its label as it is, so the button keeps its width. A verdict beside the foot's buttons goes in as `start` to `PickerWindow`, or in the `start` slot in Vue.
- **A form after the pick:** leave out a scroll box of your own around it. The window's body scrolls during the form step, as any window's does. A window of your own with a form passes `closeOnBackdrop={false}` to `Window`.
- **A rating for a group:** give `PickGroup` a `badge` with a `label` and one of the badge tones, and a `hint` for its (i). Both stand in the eyebrow's line.
- **A choice that is not ready yet:** give the item a `status` instead of leaving it out. The tile stays in view with that word as its second line and cannot be picked.
- **Back to the tiles from a form:** pass the last pick as `selected`, and that tile is marked and takes the focus.
- **A logo that loses its layers on the lit tile:** give its `TileMark` a `hover` drawing, and a `className` for the box where the app paints the mark at rest.
- **A plugin page:** the bundle carries `service-marks.js`, which puts the marks on `window.GlimServiceMarks`, and the `service-marks/` folder with their licences, which goes wherever the marks go.
- **A storage picker of your own:** pass `STORAGE_PROVIDERS` from `@glimstone/core/storageProviders` to `catalogPicker` from `@glimstone/core`, with the ids your backend reaches, your group titles, a glyph for a provider without a mark and the page's language. Hand the `items` and `groups` it returns to `PickerWindow`. Keep what your backend needs to connect beside the ids, and drop your own copies of the marks and tile colours.
- **Your provider ids:** the catalog uses the ids the apps have in common, such as `nextcloud`, `gdrive`, `b2` and `hetznerobj`. Map an id of your own to the catalog's before you switch.
- **Names that are words:** an entry with `word: true`, such as SMB's "Windows share", "S3 compatible" or "Encrypted", comes in your language through `own`. Brand names are not translated.
- **A channel picker of your own:** pass `NOTIFY_PROVIDERS` from `@glimstone/core/notifyProviders` to `catalogPicker` the same way, with the ids your app sends to and titles for `service` and `standard`. Your hints go in through `own`, and so does `last: true` for the webhook, which takes anything. Email and the webhook are words to translate, the services are brands. `SERVICE_MARKS` stays as it is for an app that draws its own tiles.
- **Services behind Shoutrrr:** Telegram, Pushover, Teams and the rest stay search words on the Shoutrrr tile. Offer one as a tile of its own only once your app speaks to it directly.
- **Targets built on another target**, such as an encrypted or a merged one, have a group of their own, `layered`, after the protocols. Give it a title, or leave its ids out.
- **A group that rates itself:** give its entry in `titles` as `{ title, badge, hint }` instead of a plain title, and the badge and the (i) stand in its eyebrow's line.
- **An MCP client picker of your own:** pass `MCP_PROVIDERS` from `@glimstone/core/mcpProviders` to `catalogPicker` with the ids your setup dialog knows and titles for its seven groups. The ids are the ones the apps already store, such as `claude-code`, `copilot-cli` and `vibe`. The web chat at claude.ai is `claude`, so map an id like `claudeai` before you switch. Other client is a word to translate and takes `last: true` through `own`. The setup steps, paths and key handling stay with your app.
- **A registry picker of your own:** pass `REGISTRY_PROVIDERS` from `@glimstone/core/registryProviders` to `catalogPicker` with titles for `public`, `cloud` and `selfHosted`. The host you sign in to stays yours: hand it in as the tile's `sub` through `own`, and give Other registry `last: true`. Drop your own copies of the logos and tile colours.
- **A VPN picker of your own:** pass `VPN_PROVIDERS` from `@glimstone/core/vpnProviders` to `catalogPicker` with the ids you connect to and titles for `provider` and `appOnly`. The ids are the ones the apps already store, such as `nordvpn`, `protonvpn`, `pia` and `custom`. Give the `appOnly` tiles a `status` through `own`, which keeps them in view as tiles that cannot be picked, and `custom`, the own WireGuard config, `last: true` and a name in your language.
- **An account picker for downloads:** pass `DOWNLOAD_PROVIDERS` from `@glimstone/core/downloadProviders` with titles for `debrid` and `hoster`. A debrid service's id is the word you store its key under, such as `realdebrid` or `torbox`, and a hoster's is the domain its login is filed under, such as `rapidgator.net`. The catalog holds the hosters an app talks to with a client of its own, so add the tile of any other hoster yourself.
- **A captcha solver picker:** pass `CAPTCHA_PROVIDERS` from `@glimstone/core/captchaProviders` with a title for `solver`. The ids are the words you store a solver's key under, such as `2captcha`, `capmonster` and `deathbycaptcha`. The order the solvers are tried in stays with your app.
- **A transfer service picker:** pass `TRANSFER_PROVIDERS` from `@glimstone/core/transferProviders` with a title for `transfer`. The ids are the words your clients go by, `wetransfer` and `swisstransfer`, and the domains of their links, `we.tl` among them, are search words. Dropbox, Google Drive and OneDrive stay in the storage catalog.
- **A backend the catalog does not know:** `catalogPicker` leaves an unknown id out, so add its tile yourself.
- **Flutter:** move the git dependency to `ref: v4.6.0`. `GlimTheme` gains `brandDiscord`, `GlimGlyphs` gains `discord`, and `GlimDerived` gains `hover`, which a neutral or quiet `GlimButton` hovers to. A `GlimTheme` you build with its constructor passes `brandDiscord` as well. `GlimTheme.light` carries `inkLightness: 0.5`, and a theme built with its own `inkLightness` keeps it.
- **Version:** `GLIMSTONE_VERSION` from `@glimstone/core` reads 4.6.0.

## ✨ Added

- **`PickerWindow`** in React, Vue, Solid and Svelte: the tiles in their groups under an open search, alphabetical in the page's language with the tile that takes anything last, the arrow keys across the grid, Enter on the one tile a query leaves, and Escape that empties the search before it closes the window. The window keeps its height while a query narrows it, and a form the app passes after a pick takes the tiles' place with Back in the foot.
- **`PickerWindow` takes `start`**, the quiet line at the start of its foot, and `selected`. `PickGroup` takes `badge` and `hint`, and `PickItem` takes `sub`, `tip` and `status`.
- **`ReadmeButton` takes `tip`** for a tooltip on its first part and `current`, which sets `aria-current` on it. `TileMark` takes `hover` and `className`, and `BrandMark` takes `hover`.
- **`WindowAction` takes `tone`, `busy` and `title`**, and `Window` takes `closeOnBackdrop`, on by default.
- **`pickSections`, `pickKey`, `pickTileStyle`, `pickMarkClass`, `pickFocusTarget` and their DOM helpers** in the core, for a page without a framework.
- **`SERVICE_MARKS`** in its own entry, `@glimstone/core/serviceMarks`: the notification services' marks as markup, each with the colour its tile lights up in and the ink on it, Unraid's among them. A colour that one theme's tile would swallow is a `light-dark()` pair, so the marks need no stylesheet. `scripts/gen_service_marks.py` writes them from `packages/core/service-marks/`, where every source and licence is recorded.
- **`IconSearch`** among the marks the components draw, and **`IconDiscord`**, Discord's mark from Simple Icons, for the Help card's button only.
- **A Discord route on the Help card**, with Discord's mark in its own blurple, lightened on the dark theme so it reads at rest, and the true colour when the button lights up.
- **`--hover` and `--hover-chroma`**, with the Tailwind colour `hover`.
- **Tests for every hover.** They hold each hover in the stylesheet to a ground taken from the accent, each tint to its step's lightness and the accent's hue, and each glyph without a ground to the accent's ink. The text on a hovered row keeps 4.5:1 for 153 picked colours in all six themes, and a button, a row, a menu entry and a tile show the same colour under the pointer.
- **`catalogPicker`** in `@glimstone/core`, with the types `Catalog`, `CatalogEntry` and `CatalogPick`: a catalog of any kind of provider, the ids an app offers and its group titles become a picker window's tiles and groups.
- **`STORAGE_PROVIDERS`** in its own entry, `@glimstone/core/storageProviders`: 96 providers in four groups, 68 of them with their brand's mark and the rest with a glyph by meaning. The marks are `STORAGE_MARKS` in `@glimstone/core/storageMarks`. `scripts/gen_storage_marks.py` writes them from `packages/core/storage-marks/`, where every source and licence is recorded.
- **`NOTIFY_PROVIDERS`** in its own entry, `@glimstone/core/notifyProviders`: nine services wearing the marks of `SERVICE_MARKS`, then email and the webhook with a glyph each. The documentation site's channel pickers pick from it.
- **`MCP_PROVIDERS`** in its own entry, `@glimstone/core/mcpProviders`: 33 MCP clients in seven groups, from chat apps to automation, 28 of them with their brand's mark and the rest with a glyph. The marks are `MCP_MARKS` in `@glimstone/core/mcpMarks`, which `scripts/gen_mcp_marks.py` writes from `packages/core/mcp-marks/`, where every source and licence is recorded.
- **`REGISTRY_PROVIDERS`** in its own entry, `@glimstone/core/registryProviders`: twelve container registries in three groups, each with its mark except Other registry. The marks are `REGISTRY_MARKS` in `@glimstone/core/registryMarks`, and GitLab's, Quay's, Gitea's and Harbor's bring a `hover` drawing in one colour for the lit tile. `scripts/gen_registry_marks.py` writes them from `packages/core/registry-marks/`.
- **`VPN_PROVIDERS`** in its own entry, `@glimstone/core/vpnProviders`: 34 providers that hand out WireGuard, the own WireGuard config among them, then 15 that keep it inside their own app. 15 of the 49 wear their brand's or their owner's mark, and the rest a glyph. The marks are `VPN_MARKS` in `@glimstone/core/vpnMarks`, which `scripts/gen_vpn_marks.py` writes from `packages/core/vpn-marks/`.
- **`DOWNLOAD_PROVIDERS`** in its own entry, `@glimstone/core/downloadProviders`: 20 debrid services, then 19 file hosters by domain, with their other domains as search words. Seven of the 39 wear their brand's mark, and the rest a glyph. The marks are `DOWNLOAD_MARKS` in `@glimstone/core/downloadMarks`, which `scripts/gen_download_marks.py` writes from `packages/core/download-marks/`.
- **`CAPTCHA_PROVIDERS`** in its own entry, `@glimstone/core/captchaProviders`: seven captcha solvers in one group. CapMonster Cloud wears its brand's mark, and the rest the captcha glyph. The marks are `CAPTCHA_MARKS` in `@glimstone/core/captchaMarks`, which `scripts/gen_captcha_marks.py` writes from `packages/core/captcha-marks/`.
- **`TRANSFER_PROVIDERS`** in its own entry, `@glimstone/core/transferProviders`: WeTransfer and SwissTransfer, each with its brand's mark and the domains of its links as search words. The marks are `TRANSFER_MARKS` in `@glimstone/core/transferMarks`, which `scripts/gen_transfer_marks.py` writes from `packages/core/transfer-marks/`.
- **`GLOSSARY.md`**, the words pickers and catalogs use: provider, target, catalog, group, mark and glyph.

## 🎨 Design

- **GlimStone has a new mark:** an eight-pointed star of steel around a gold stone, in place of the wall of bricks. It carries its own lit and shaded halves, so one drawing reads on light and dark grounds, on the banners, in the site's header and in the README's pictures.
- **Hover takes the accent's hue, in one colour for everything** (rule 21). `--hover` keeps surface3's OKLab lightness with 30% of the accent's chroma, so the text and the secondary text on it keep 4.5:1 for every picked colour on dark, OLED, light and the contrast step. A grey accent gives the plain grey step, and under rainbow the hover takes the position's hue.
- **Glyphs without a ground of their own** take the accent's ink under the pointer: the number field's steppers, the password eye and the version link. A tree's expand toggle and a carousel dot light up in the accent as well.
- **Options under the pointer** in Select, and in a menu opened from a Select, take the same tint as a menu entry.
- **A form after the pick narrows the window to a form's width** around the same middle, on the motion level's window duration, and a press beside the window leaves the form open.
- **The picker's search wears the search glyph and clears with a grey button of its own.** The browser's blue clear button is hidden, and a long placeholder ends in an ellipsis inside the field.
- **A picker opened from a card wears the card's rainbow colour**, as a list opened from it does.
- **The health-check service's tile lights in its green**, `#5cb85f` with the near-black ink at 8:1, where it took the dark grey of its mark.
- **A black or grey mark turns white in the dark theme.** It was lifted only as far as 3:1 on the dark tile and stayed grey, Matrix's among them. Grey carries no brand colour to stay close to, so it goes all the way to white.
- **Proton VPN's mark keeps its shape on the lit tile.** In one ink its gradient ran together into a shape that read like a 7. The lit tile now shows Proton VPN's single-colour drawing from Simple Icons, with the gap between its two parts.

## ⚡ Improved

- **The GlimStone version opens the newest release.** A row with `latest` links `releases/latest` instead of its own tag, and `GLIMSTONE_REPO` and `GLIMSTONE_RELEASE_URL` come from every package, so the number still opens the notes its changes went into.

## 🐛 Fixed

- **A neutral or quiet button keeps its label readable under the pointer** (rule 40). It hovers to `--hover`, the colour of the row beside it, instead of mixing 22% of its tint into its own step. On the dark ramp that mix took Sunflower's neutral hover to `#8e825c` with the label at 3.47:1, and `#5c4f2f` gives it 7.30:1.
- **Accent text reads at 4.5:1 on surface2 in the light theme.** The light ink sits at an OKLab lightness of 0.50 where it was 0.52, so the eight presets reach 4.7 to 5.2:1 on surface2 and 5.8 to 6.4:1 on white. Sunflower's ink goes from `#836407` to `#7C5F07`, and the info text takes the same step.
- **The window bar keeps its height.** Its `--window-bar` default of 0 sat outside the cascade layers and outranked the 2.5rem the bar sets inside them, so `WindowBar` collapsed to nothing and the page did not start below it. Both values sit in the same layer, and a test fails on any property the root sets both inside and outside a layer.
- **Tabs slide the right way in a right-to-left script.** `--tab-dir-sign` kept its 1 under `dir="rtl"` for the same reason.
- **A long form after a pick is not cut off.** The window's body scrolls during the form step, and only the tiles hold their height with the search above them.
- **The site's nav stays at the window's left edge.** Opening Make it yours does not slide it towards the middle, and the page beside it stays where it was.

## 4.5.0 - 2026-11-15

Solid and Svelte join React and Vue. `@glimstone/solid` and `@glimstone/svelte` carry every component under React's names, props and defaults and draw the same markup, so an app keeps its look in any of the four.

React and Vue offer the same kit. Every component, hook and type has a twin of the same name in the other package, with the same props, defaults, events and markup, so an app can change its framework by changing its imports. A test compares both packages on every run and fails as soon as they drift apart, and a second one checks that each demo draws the same elements in both. The keyboard follows the WAI-ARIA Authoring Practices in a few more places, and every target on the demo pages is at least 24 pixels, as WCAG 2.2 asks.

The focus ring reads on every ground it stands on, and a field's placeholder can be read on every field fill.

After a removal the fortress takes no new app until the phrase changes, and its words say so in all 42 languages.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react`, `@glimstone/vue`, `@glimstone/solid` or `@glimstone/svelte` at 4.5.0, all at the same number.
- **Vue toasts:** `ToastViewport` emits `mouse-enter`, `mouse-leave`, `focus` and `blur`, the names of React's handlers. The old `enter`, `leave`, `focusin` and `focusout` are deprecated and go in 5.0.0: until then they keep firing beside the new names, and the first one a page listens to says so once on the console. Rename `@enter`, `@leave`, `@focusin` and `@focusout` where the app listens, or let `npx glimstone-migrate src` do it.
- **Vue giving windows:** the QR code and the coin marks of `CryptoDonateDialog` go into its `qr` and `mark` slots, and the app's selector in `PaypalDialog` into `selector`. `PaypalDialog` binds `frequency`, `preset` and `typed` with `v-model`, and `usePaypalButtons` takes a getter for its options and hands back the ref for `buttonsRef`.
- **Types:** `CryptoCoin`, `CryptoNetwork`, `ToastViewportEntry`, `SidebarCount`, `InstanceFigure`, `SignInLabelKeys`, `FortressLabelKeys` and `MenuBarHandle` live in `@glimstone/core`. React exports them under the same names as before, so an import from `@glimstone/react` keeps working.
- **Your own copy of the tokens:** take the `.glim-list-filter` rule from `tokens.css`.
- **Focus ring:** `--focus-ring` is `--accent-ink`, opaque, so it follows a picked accent. An app that keeps its own copy of the tokens takes the three `--focus-ring` lines from `tokens.css`, and drops any ring colour of its own that it set for a custom accent.
- **Placeholders:** a field's placeholder reads the new `--field-placeholder` instead of `--carbon-text-muted`. Point your own `::placeholder` rules at it.
- **Flutter:** `GlimTheme` has `fieldPlaceholder`, and `focusRing` is a getter on `GlimDerived` that returns the accent ink. The `focusRing` argument of the constructor and of `copyWith` is deprecated, not removed: it is accepted and ignored until 5.0.0.
- **Flutter 3.27:** the Flutter package needs Flutter 3.27 or later, for `Color.r` and `Color.from`. Raise the SDK constraint in the app's `pubspec.yaml` with it.
- **Copies that drift:** `npx glimstone-drift src` compares an app's copied GlimStone files with the release its `GLIMSTONE_VERSION` names and lists each one that differs, with the release it matches instead. It also lists app classes with the `glim-` prefix and deprecated names still in use. Add `--strict` to fail a CI step on any of them.
- **Deprecated names warn:** a page that uses `Badge`'s `shape`, `AboutCard` or `DropdownListbox`, in any of the four packages, logs one console warning per name with what to use instead. All three go in 5.0.0, the fixed rule for deprecating and removing in the design language, which also lists `BadgeShape`.
- **The fortress after a removal:** once a member is removed, the kit lets no new app join until the phrase changes, and the old phrase gets nobody in. `removeBack`, `removedBody` and `removedNote` say exactly that, and `removedHereHint` points the removed app to the new phrase.
- **Joining in that window:** the kit refuses such a join with the code `closedUntilNewPhrase`. Let `onJoin` answer `{ code }` and `Fortress` shows `joinLocked`, the way `phrase` shows `joinRefused`. An `error` of the app's own still wins. `joinRefusalText(text, code)` gives the same sentence for a window of the app's own.
- **Plugins:** copy `packages/core/vanilla/fortress-card.js` again. It carries the new words in every language and shows `joinLocked` when the adapter's `join` rejects with `{ code: "closedUntilNewPhrase" }`.
- **A bundle for plugin pages:** every release carries `glimstone-plugin-x.y.z.zip` for a page without a build step, such as an Unraid plugin's. It holds the core as `glimstone.js`, which puts it on `window.GlimStone`, and as the module `glimstone.mjs`, with `tokens.css`, the fortress card and `glyphs.json`.
- **Moving off deprecated names:** `npx glimstone-migrate src` rewrites `Badge`'s `shape` to `form`, `BadgeShape` to `BadgeForm` and the old `ToastViewport` listeners in Vue templates to the new names in place, and names the file and line of each `AboutCard` and `DropdownListbox` to move by hand. In CSS it turns `color-mix(in srgb, var(--accent) var(--ink-mix), black)` into `var(--accent-ink)` and the same mix of `--item-hue` into `var(--item-hue-glyph)`, and reports any other `--ink-mix`. In Dart it turns a literal `inkMix:` into `inkLightness:` with the matching step, removes the `focusRing:` argument and reports any other `inkMix`. `--check` writes nothing and fails while there is something left.
- **Tokens from one source:** the values in `tokens.css`, `tailwind-theme.css` and the Flutter `tokens.g.dart` are written from the DTCG files in `packages/core/tokens`, and nothing about the custom properties changes. A tool that reads W3C design tokens can take those files from the package (`@glimstone/core/tokens/*.json`), and `@glimstone/core/figma-variables.json` creates the colours, shapes, densities and lengths as Figma variables through Figma's variables API.
- **Flutter:** move the git dependency to `ref: v4.5.0`.
- **Version:** `GLIMSTONE_VERSION` from `@glimstone/core` reads 4.5.0.

## ✨ Added

- **Tests in Firefox.** Every contract row runs in Firefox as well as in Chromium, for each of the four frameworks, eight Playwright projects in CI. Firefox gets a desktop mouse and clipboard access through its preferences, since a headless Firefox reports neither.
- **Visual comparison.** The first demo of every component page is pictured in the dark, light and OLED looks, in the soft and square shapes and right to left, and compared with 408 committed baselines. They are rendered in Microsoft's Playwright image on Linux, where CI runs `site/playwright-linux.sh --project=visual`, and a failing run uploads its diffs. `--update-snapshots` renders them again.
- **An accessibility check.** axe checks every page of the site in the dark and the light theme against WCAG 2.2 AA and fails on any violation.
- **A size budget.** `node scripts/size-budget.mjs` measures `tokens.css`, `tailwind-theme.css`, every package and the plugin bundle as gzip and brotli and fails when one grows past its limit in `scripts/size-budget.json`. CI puts the table into the job summary.
- **`@glimstone/solid`**, the components for Solid: controlled values with `onChange` as in React, `JSX.Element` for markup, `@zag-js/solid` under `Select`, `Combobox` and `Slider`, which come from entries of their own.
- **`@glimstone/svelte`**, the components for Svelte 5 with runes: `bind:value` and `bind:checked` beside React's callbacks, snippets for markup and glyphs, `@zag-js/svelte` under the select, combobox and slider.
- **Four test runs.** Every contract row runs in a Playwright project per web framework, the twins test compares each demo's markup across all four, and `npm test` fails when a Solid or Svelte component names a prop or default React does not.
- **`useDensity`** in React, Solid and Svelte, the twin of the Vue composable.
- **Vue twins** of `AboutCard`, `CoffeeDialog`, `PaypalDialog`, `CryptoDonateDialog`, `DropdownListbox`, `WindowBar`, `ToastCard` and `PresenceBadges`, with `usePaypalButtons`, `useDialogKeys`, `usePortalHue` and `deviceGlyph`. Vue also exports the core's badge, button, selector and select types that React re-exports.
- **React twins** of the Vue composables: `useRainbow`, `useHue`, `useShape`, `useMotion` and `useAccent`. Each returns the value and its setter, as `useState` does.
- **`Accordion` and `Collapsible`** for reading matter, such as the questions of a help page, on Zag's accordion and collapsible machines. Each row is a heading with a button in it. Rule 26 still keeps them off pages that set something ("Reading matter").
- **`Avatar`**, a person's picture with their initials while it loads or when there is none, on Zag's avatar machine. The name is its accessible name, its corners follow the shape setting, and `hueIndex` gives it a palette position under rainbow.
- **`Pagination`**, the pages of a list too long to show at once, on Zag's pagination machine. The page in force takes the accent, the steps follow the label mode, and the words come in through `text`.
- **`PinInput`**, a short code typed one character to a box, such as the six digits of a second factor, on Zag's pin-input machine. A pasted code fills every box, the boxes run left to right in every language, and `onComplete` hands over the whole code.
- **`TagsInput`**, a field that turns what is typed into tags, on Zag's tags-input machine. Enter, a comma or a paste adds tags, Backspace and the arrows pick and remove them, and a screen reader hears each change in the words `text` passes.
- **`Steps`**, a task walked in named steps, on Zag's steps machine: the row of steps as tabs with the arrow keys of the APG tabs pattern, the step in force below, and Back and Next in its foot, which turns into Finish on the last step.
- **`Splitter`**, panels side by side or one above the other with a handle between them, on Zag's splitter machine. The handle is a separator after the APG window splitter: the arrows move the seam, Shift by ten, Home and End to the limits, and its grip takes the accent while it is reached for.
- **`ScrollArea`**, a box that scrolls its content behind thin bars of the house's own, on Zag's scroll-area machine. The box is a region a keyboard reaches and scrolls, and a bar shows only for the direction that has more to show.
- **`FileUpload`**, files handed over by dropping them or from the picker, on Zag's file-upload machine. The drop zone is itself the button that opens the picker, chosen files stand under it as rows with their size, and a refused file is named with its reason.
- **`DatePicker`**, a day picked from a calendar, on Zag's date-picker machine. The trigger is a field that shows the day and takes no typing, the calendar floats on the body with the keys of the APG date picker dialog, and a day travels as "2026-11-14".
- **`Rating`**, a value given in stars, on Zag's rating-group machine. The stars up to the value take the accent, the arrows move it, a pointer shows what a press would give, and `allowHalf` and `readOnly` cover an average.
- **`Timer`**, a clock that counts up or down, on Zag's timer machine. The figure is tabular and left to right in every language, takes the accent's ink while it runs, and reads to a screen reader in words.
- **`AngleSlider`**, an angle set on a round dial, on Zag's angle-slider machine. Its knob takes the accent, the value stands beside it in degrees, and the arrows, Home, End and the pointer set it.
- **`SignaturePad`**, a signature drawn with a mouse, a pen or a finger, on Zag's signature-pad machine. The strokes are SVG path data, drawn in the text colour over a hairline to sign on, with Clear in the foot.
- **`HoverCard`**, a card that previews what a link in running text leads to, on Zag's hover-card machine. It opens when the pointer rests or the keyboard arrives, closes on Escape, and holds nothing the link does not.
- **`Carousel`**, slides seen one page at a time, on Zag's carousel machine. It never moves by itself, its steps and dots stand under the slides, and a move lands at once at the motion level off and under reduced motion.
- **`Marquee`**, a row that runs past on its own, on Zag's marquee machine. It stops outright at the motion level off and under reduced motion, halts under the pointer and the focus, and its button holds it for good.
- **`Tour`**, a short walk through a screen, on Zag's tour machine. The page behind takes the window's scrim with the part a step points at left clear, each step is a small window with its title in the notch, and Escape ends it from any step.
- **`FloatingPanel`**, a window that stays open beside the work, on Zag's floating-panel machine. It has a window's surface, notch and foot without a scrim, moves by its head and by the arrow keys, sizes by its edges, and folds, fills or restores from its head.
- **The new components speak the 42 languages of the glossary.** `componentText(lang)` hands out the `text` of each, with the plural forms and digits of every language, and each language is a module of its own under `componentLocales/`. An app's own words still win.
- **`joinLocked`** tells an app that tries to join after a removal, before the phrase has changed, why the fortress turns it away and that it needs the new phrase. React, Vue, Solid, Svelte and the plugin card pick it for the kit's code on their own, so an app only passes the code on.
- **Tabs and Radio group pages** on the site, which lead to `Selector`: it is both, a tablist with automatic activation and a radio group with `activation="manual"`, so neither gets a second component.
- **`fromEnd` on `ContextMenu`** opens a menu with the focus on its last row, for an app's own menu bar.
- **Windows contrast themes.** Under `forced-colors: active` every card, well, window, menu, field, button and badge gets an edge in the system's text colour. A chosen segment, tile or rail row, a switched-on switch, a ticked checkbox and a bar's fill take the system's selection colours, and an unticked box shows no mark. Before, the switch looked the same on and off, and cards and fields had no edge at all.
- **Elevation steps.** `--elevation-raised`, `--elevation-float` and `--elevation-modal` are the three shadows, and `--z-raised` up to `--z-bubble` the stacking order that goes with them. Menus, select lists, bubbles, popovers and a held row float. Windows and sheets take the modal step. A select's list and a window used to carry shadows of their own. `--elevation` stays as the raised step.
- **A spacing scale.** `--space-1` to `--space-13` run from 2 to 40px, 2px apart up to 16px. Every padding, margin and gap in the components reads a step, and a test fails on one that does not. The 31 distances the stylesheet held moved to the nearest step, none by more than 2px.
- **A contrast step.** When the system asks for more contrast (`prefers-contrast: more`), the accent's ink takes a second OKLab step, 0.40 on light and 0.84 on dark, so the presets read at 8.9 to 9.7:1 as text. Sub and muted text move a step toward the text colour, borders darken to `#6f6f6f` on light and `#8d8d8d` on dark, cards get a ring in that colour, fields and buttons a 1px edge, and the focus ring is 3px. The accent fill stays. `--focus-ring-width` is new, and an app that draws its own rings should read it. `data-contrast="more"` on the root asks for the same step, for an app that offers it as a setting of its own.
- **Chart colours.** Eight series in a fixed order (`--chart-1` to `--chart-8`), a sequential blue for heatmaps (`--chart-seq-1` to `--chart-seq-7`) and a diverging blue to orange (`--chart-div-1` to `--chart-div-7`), all OKLCH, in every theme. Any two series stay apart under protanopia, deuteranopia and tritanopia, and each reaches 3:1 on the card and the page. The site shows them under Guide, Charts. Flutter gets them on `GlimTheme`.
- **Row density.** A new axis for lists and tables: `data-density` is `compact`, `normal` or `airy`, set by `applyDensity()` and cached with `cacheAppearance(shape, accent, rainbow, density)`. Rows are 32, 42 or 52px tall, and their gap and padding move with them on the spacing scale. Normal looks as before. Every package has `useDensity()`, and the site has a Density page and a row in the Look panel.
- **Every component rule is in `@layer components`.** Many rules in `tokens.css` stood outside any layer, so an app had to out-specify them to change a component. Now the components and the reset are layered, in the order `base, components`, and a plain rule of the app's own wins. The tokens stay outside. An app that copies `tokens.css` and has unlayered rules of its own that relied on losing to GlimStone should check them.
- **One token source in the DTCG format.** `scripts/build-tokens.mjs` runs Style Dictionary over `packages/core/tokens` and writes the token blocks of `tokens.css`, the `@theme` block of `tailwind-theme.css`, `tokens.g.dart` and `figma-variables.json`. CI fails when one of them differs from the source.
- **A decision log,** `docs/decisions.md`. Each rule in the design language says what holds and why, and the reports and measurements behind it, with what it replaced, moved to the log.
- **A Rules page on the site,** built from the numbered list in `docs/design-language.md`, so the two say the same thing. A test fails when a "rule N" in the code, the docs or the site names a rule that does not exist.
- **Site, start page:** beside the heading leans a wall of screens built from the real components, drifting slowly. It follows the accent, the corners, the motion and the theme as they change, and stands still with motion off or when the device asks for less motion.
- **Framework marks** in the brand mark set: `REACT_SVG`, `VUE_SVG`, `SOLID_SVG`, `SVELTE_SVG` and `FLUTTER_SVG`, from Simple Icons, in the ink of what carries them. The site's start page lists the four web frameworks with their marks under its buttons, each leading to its adoption notes, and every framework selector and table on the site wears them.
- **Site, Make it yours:** the look controls open in a panel beside the page, from the start page and from Look in the header. It is laid out like an app's settings page: sub-cards of field rows, a `Selector` with a glyph on every segment for each choice, a switch at the end of the row for each on or off, and an (i) beside every name. A click on the chosen accent swatch opens the `ColorPicker` for any colour, and Reset accent brings back Sunflower and drops a colour of one's own. With the rainbow on, the accent row dims and the rainbow's own settings show under it, as on an app's Look page: Reactive, Rotate and the palette of eight, each colour editable, with Reset palette beside it. A selector takes its row's width under its name, so it shows words and glyphs whenever the label setting asks for both. Its copy button hands over the look as attributes for an app's root element and as the starting values of its settings, the rainbow's colours included.
- **Site, Blocks:** a page of whole page parts to start from: a sign-in page, a settings page, a list page with its empty states, the Info tile, an upload area and a confirm flow. Each runs live in React, Vue, Solid and Svelte, with its code to copy.

## 🔁 Changed

- **Home and End on a closed `Select`** open the list on its first or last option. Before, they chose that option without showing anything.
- **Enter no longer flips a `Checkbox`.** Space does, as on a native checkbox.
- **`Meter` and `SkeletonRow` in React** name the defaults they already had, a `threshold` of 0.9 and `tile` and `badge` on, so the props table says so. Nothing changes on screen.
- **No setting means soft corners and calm motion.** A page without `data-shape` or `data-motion` used to get round pills and wild motion from the stylesheet, while `appearance.ts` already defaulted to soft and subtle. The bare `:root` now carries soft's radii and subtle's numbers, and `round` and `wild` are values of their own. An app whose own rules keyed off `[data-motion='subtle']` to mean "the quiet one" should test for `wild` instead.
- **Each theme is written once.** The colour tokens are one block of `light-dark(light, dark)` values on `:root, [data-theme]`, and `color-scheme` decides which side shows, so `tokens.css` no longer repeats every value under `prefers-color-scheme` and `data-theme`. A chosen theme still wins over the system in both directions, also on a subtree. OLED is a small `[data-oled]` block. `--ink-mix` is deprecated, not removed: `tokens.css` still sets it to 100% on the dark ramps and 55% on the light one until 5.0.0, so an app's own `color-mix()` with it keeps working. An app with its own copy of the tokens takes the new block whole. The light theme's card shadow takes the dark theme's shape at its own strength, 2px longer than before.
- **Components answer to their own width.** A field row and a field row group wrap their controls under 26rem of their own width, a list row hides its badges under 30rem, and an instance card takes the smaller mark under 30rem, wherever they stand, not only below a 600px window. The provider tiles go two to a row when two 13rem tiles do not fit.
- **The accent ramps are built in OKLab.** The accent's ink moves onto a fixed lightness step, 0.52 on the light ramp and 0.74 on the dark ones, keeping its hue, and rainbow glyphs, rings and button tints follow the same steps. The eight presets read between 5.2 and 5.9:1 as text on white, where the sRGB mix spread them from 4.9 to 8.0:1. Sunflower's light ink goes from `#8B6C0E` to `#836407`, Blue's from `#105486` to `#126DAF`, and on the dark ramps Blue's ink lifts from `#1D99F3` (4.97:1) to `#62B1F8` (6.60:1). Info text on light is Sunflower's step, `oklch(0.52 0.104 86.7)`. The light theme's fault and warning washes drop from 10 to 6%, so their text reaches 4.5:1 on them (4.28 and 4.37:1 before).
- **Flutter:** `GlimTheme` reads `inkLightness`, the OKLab step of the ink, and `accentInk` moves the accent in OKLab as the web does. `inkMix` is deprecated, not removed: as an argument a value below 1 asks for the light step and 1 for the dark one, and it reads back as 0.55 or 1 until 5.0.0. The generator resolves `oklch()` tokens to sRGB.

## ⚡ Improved

- **Menus:** a letter in an open `ContextMenu` jumps to the next row that starts with it, and `MenuBar` takes Home and End on its words, with ArrowUp opening a menu on its last row.
- **Lists:** PageDown and PageUp move the focus ten rows in a `ListTable`, and Shift picks along.
- **DropdownListbox:** a letter jumps to the next option that starts with it, in React and in Vue.
- **Sheets:** Tab and Shift+Tab stay inside an open `Sheet`.
- **A removal closes the fortress to new apps until the phrase changes.** The remove window, the question after it and the line under the switch say so plainly, where they used to promise the old phrase a way back in. An app that was removed learns that the new phrase brings it back once the phrase has changed.
- **Target size:** the ▾ in a list's column header is 24 pixels wide. Every other target on the demo pages already was, or has the room around it that WCAG 2.2 allows instead.

## 🐛 Fixed

- **A picked mid-tone accent keeps its ink readable under the pointer.** On the light theme the hover of `#777777` darkened toward its black ink, down to 3.64:1. Where the hover would take the ink under 4.5:1, `applyAccent()` now steps it away from the ink instead (`--accent-hover-light`, `--accent-hover-dark`), and a saturated green or teal whose ink missed 4.5:1 on its own 14% wash (4.35:1) gets a darker ink. The contrast test sweeps 153 picked colours as well as the presets. An app with its own copy of the tokens takes the new `--accent-hover` line. In Flutter, `GlimTheme.withAccent()` takes a picked accent, and `accentInk` and `accentHover` follow the same rules, colour for colour.
- **The focus ring is opaque and reaches 3:1** on the page, the rail, a card, a well and a row's hover, in every theme, for every preset and any picked colour. On the light theme it stood at 1.9 to 2.0:1 (`rgba(142, 106, 0, .5)`), and a picked accent kept the gold ring. A rainbow position's ring is its hue's ink, where it was the hue at 55% (2.9:1 on the dark rail for red).
- **A reactive button stays under the pointer.** In the `reactive` label mode a button keeps the width stage its label takes in the other modes, and its words open inside it, as the label engine promises. It used to hug its glyph and grow as the words arrived, so in a row that wraps, the button could slide out from under the pointer, close, slide back and open again without end. At rest a reactive button is now as wide as in `textGlyph`.
- **Placeholder text reaches 4.5:1** on every field fill. The muted grey it used stood at 3.5:1 on the dark surface2 and 2.4:1 on a sub-card's surface3, 4.1 and 3.3:1 on light.
- **The README's stage script looks its scenes up in a `Map`.** A link with `?scene=constructor` or `?scene=toString` reached the plain object's prototype and broke the page.
- **The overlay test's dial lookup escapes its whitespace class.** Inside a template literal `\s` reached `RegExp` as a plain `s`, so the test only passed by chance.

## 🌐 Translations

- **The new fortress words are in all 42 languages**, each in its own terms and form of address.

## 4.4.0 - 2026-11-13

The fortress moves in. An app's Instances tab shows its own instances first and the other apps of the fortress behind one switch, with the permissions and the phrase as the only way in, in all 42 languages. Every member opens from anywhere through the fortress, and any member can take another app's instance out. The window that asks first moves on to the phrase, since the old one still lets it back in. `@glimstone/terms` keeps the shared words of an interface and checks an app's translations against them. Around them come a list with its tools inside it, popovers and sheets in the top layer, loaders that wait before they show, errors under fields, toasts read out through live regions, a bilingual glossary of every element, four more README brands and labels inside the sign-in fields.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react` or `@glimstone/vue` at 4.4.0, all at the same number. Nothing is removed, and `Badge`'s `shape` is deprecated but still works.
- **Installing the terms:** `npm install --save-dev @glimstone/terms`. It ships at the same number as the other packages and depends on nothing.
- **In CI:** `npx glimstone-terms <locale files or folders>` prints every break with file, line, language and key and exits with 1. `--terms=relay,backup` takes the terms on one at a time, and `--ignore=<file>` leaves out keys that name something else, such as a fixed product name.
- **In a test:** `checkLocales(paths, { ignore, terms })` returns the same breaks as a list, so a Vitest file can expect it to be empty.
- **Two rules:** a translation whose English carries a term carries that term's word, and no translation uses a forbidden variant. In German that means "Relay", never "Relais", "Sicherung" and not "Backup" in running text, "Phrase", never "Festungs-Phrase", and "Berechtigung" for what one app may start in another, since "Freigabe" already names network and device shares.
- **The fortress:** `Fortress` in `@glimstone/react` and `@glimstone/vue` is an app's Instances tab below its own cards. Hand it `text={fortressText(lang)}`, `lang`, the app, `joined`, the other apps with their instances, the permissions and the callbacks `onJoin`, `onRemove`, `onShowPhrase` and `onPermission`. Pass `notify` to put the confirmation of a saved permission, or the reason it failed, into the app's toasts. `FortressPairing` goes into the app's pairing settings with `onLeave` and `onChangePhrase`, since that is the one place to change the phrase or leave. The app's own cards go in as children, drawn with `InstanceCard`, and `hueStart` tells the fortress how many came first. Device glyphs and the buttons' glyphs come from the glyph resolver under `deviceServer`, `devicePc`, `deviceLaptop`, `devicePhone`, `fortressJoin`, `fortressLeave`, `fortressShowPhrase` and `fortressChangePhrase`. Map `deviceServer` to the new `IconServer` and `deviceLaptop` to `IconLaptop`. `@glimstone/core` depends on `uqr` for the QR code.
- **Opening a member from anywhere:** `open.href` is optional. Give every instance that can be opened `open: {}` (with `host` where it lives in another page) and pass `onOpen` to `Fortress`, and Open shows for it on any device, on the card and at the end of each row that opens. An instance without `open` shows no button and no note, so `openOnlyOn` is gone from the words. When the fortress refuses, put `openRefusalText(text, code)` into the app's toast through `notify`, in the same words as the kit's page. A code it does not know gives the `failed` sentence. `openInstance(app, instance, onOpen)` opens one the way the card does.
- **Plugins:** open an Unraid plugin as `FortressStatusWindow` with `app`, `instance`, `report`, `log` (newest first, it shows ten), `loading`, `error`, `text`, `lang` and `onClose`. Hand in the report's words and times already in the person's language. Only an instance with the form `plugin` gets the sentence on where its settings are. `statusView()` in the core works out what it shows.
- **Two members with one name:** set `doubt` on both instances and `print` to the end of each member's id. The card warns with `doubtBadge` and its (i) `doubtHint`, and asks with `doubtTitle`, `doubtBody` and `openAnyway` before `onOpen` runs. An app that draws the other apps in its own cards shows `FortressDoubtWindow` first.
- **New words:** `openRefused` (unreachable, no_ui, permission_off, ui_no_login, busy, removed, closed, too_large, failed, also as `FORTRESS_OPEN_REFUSALS`), `doubtBadge`, `doubtHint`, `doubtTitle`, `doubtBody`, `openAnyway`, `statusWhere`, `statusLoading`, `statusQuiet`, `statusNeedsYou`, `statusWork`, `statusNext`, `statusLog`, `states` and `levels`, in all 42 languages. An app with its own copy of the tokens takes the `.glim-status-*` block from `tokens.css`.
- **A pairing page that carries the fortress:** hand `onShowPhrase` and `phrasePassword` to `FortressPairing` rather than to `Fortress`. The card then holds Show phrase beside Change in one row, and the fortress leaves its corner out, so the phrase shows once. Rows of the app's own, such as the name the instance goes by, go in as children (in Vue the default slot). `renderApp` (in Vue the scoped slot `app`) draws another app with the app's own card, and `phraseQr` puts what a phone needs besides the words into the code, such as the address of an own relay.
- **The way back after leaving:** the leave window and the row beside Leave name the current phrase, since the one an app left with may have changed since. An app that words these itself takes the same turn.
- **Remove:** pass `onRemove` to `Fortress` and every instance of another app offers Remove, at the end of its row or after Open on a card with one instance. `onRemove` is optional, and without it nothing outside the app's own cards removes. Mark the instance showing the page with `self: true` if it is among `apps`, so it offers no Remove.
- **The phrase after a removal:** pass `onChangePhrase` to `Fortress` as well, and a removal asks next whether to change the phrase, with Change phrase and Later. Without it the window closes as before.
- **Who was removed:** pass `removed` with the names of the instances removed since the phrase last changed, built with `memberName(text, app, instance)` ("Bravo on Atlas"). While it holds any, a quiet line under the switch names them, with Change phrase at its end. Empty it once the phrase changes.
- **Removed by another member:** pass `removedHere` while the app is out of the fortress because another member removed it, and the empty place says so.
- **Words:** the tables carry `memberOn`, `removedHereTitle`, `removedHereHint`, `removedTitle`, `removedBody`, `later` and `removedNote`, in all 42 languages. `removeBody` says in every one of them that the removal cannot be undone, and German says "Herausnehmen" for Remove.
- **Glyphs:** Later asks the resolver for `fortressLater`, and `labelKeys.later` maps it to a key of the app's own.
- **Your own copy of the tokens:** take `.glim-instance-row-end` and `.glim-fortress-removed` from `tokens.css`.
- **The switch in the pairing card:** pass `hideSwitch` to `Fortress` and draw the switch for the other apps in the app's own card, with `showOthers`, `onShowOthers` and `othersLine(text, lang, apps)` for the line under it. Rows of the app's own below Leave go into `after` on `FortressPairing` (in Vue the `after` slot).
- **A plugin's fortress card:** copy `packages/core/vanilla/fortress-card.js` and `fortress-card.css` unchanged into the plugin and call `GlimFortressCard.mount(element, adapter, { lang, app: { id, name } })`. The adapter answers `load`, `join(words)`, `leave`, `remove(id)` and, for a plugin's status window, `status(id)` from the plugin's server; the card brings its own words in all 42 languages. Lines of the plugin's own go into the state as `hints`, `{ text, tone, action }`, where the action opens the window for the phrase (`join: true`) or runs something. The four new words `fortress`, `changeElsewhere`, `changeNowhere` and `phraseMoved` are in every table.
- **Your own reset:** a rule such as `a, button { color: inherit }` outside any cascade layer no longer reaches the colour of a GlimStone button, badge, selector segment or tile, rail row or donation choice. An app that keeps its own copy of the tokens takes the `revert-layer` rule beside the button and the switch's knob rule from `tokens.css`.
- **Sub-card titles:** a `SubCard` with a `title` draws it as a section badge in the notch on its top edge, as a `Card` does, and the small uppercase title is gone. Put what belongs to the whole group, such as its switch, into `end` (in Vue the `end` slot) rather than into its first row. An app that keeps its own copy of the tokens takes the sub-card block from `tokens.css` and drops `.glim-subcard-title`.
- **Badge forms:** `form="rounded" | "square" | "pill" | "circle"` on `Badge` gives a badge exactly that form under every shape setting. `shape` keeps doing what it did: `shape="circle"` makes the badge icon-only, the other values change nothing. Move `shape="circle"` to `form="circle"` for a real circle. An app that keeps its own copy of the tokens takes `.glim-badge--rounded`, `--square`, `--pill` and `--circle` from `tokens.css`.
- **Names in the markup:** every component's outermost element carries `data-glim` with its name and, where it has a title, `data-glim-title`. A stylesheet or a test of yours that counts attributes on these elements sees two more. `Card` and `InfoTile` in React take `data-*` attributes and put them on their root, and `InfoTile` stands in a wrapper with `display: contents`.
- **Field errors:** pass `error` to `TextField`, `TextArea`, `PasswordField` or `NumberField` for a value the field cannot take, and put `FieldError` under a field of the app's own. A local error line under a field can go.
- **Busy buttons:** a busy `Button` draws the `BusyRing` where the spinner was, so a screenshot test of one sees the ring. An app that draws `.glim-spinner` itself keeps it, the class stays in `tokens.css`.
- **Toasts:** a toast card carries no live role of its own. `ToastViewport` reads each new toast out through two live regions it keeps in the page, so a test that looked for `role="alert"` on a card looks for the message in the regions instead. A toast with an action gets no countdown from `addToast` and stays until it is dismissed or its action is pressed.
- **Windows:** an open `Window` makes the page and every window behind it inert. A test that clicked the page behind an open window closes the window first.
- **Portals of your own:** a menu, a bubble or a list the app portals itself renders into `portalTarget()` rather than `document.body`, so it shows above an open sheet.
- **Plugin pages:** a plugin page that gates its GlimStone look on `html.cc-popups-on` moves to `html.tt-popups-on`, the class the companion plugin stamps onto `<html>`.
- **Segments:** a part after the first one gets one word and no second line, such as `{ name: "ARM", label: "Windows ARM", href }` beside `{ name: "Windows", sub: "x64", href }`. A segment that repeats the system's name with the variant as its second line reads "Windows | Windows" at rest.
- **`label` on `ReadmePart`:** optional. Where it is set it is the part's `aria-label`. Without it the accessible name stays the name and the second line. An app with its own copy of `ReadmeButton` takes `readmePartLabel(part, sub)` from `@glimstone/core` for the label.
- **Flatpak, MOS, ZimaOS and Umbrel:** give the button `brand="flatpak"`, `"mos"`, `"zimaos"` or `"umbrel"` with `mark={<BrandMark svg={FLATPAK_SVG} />}`, `MOS_SVG`, `ZIMAOS_SVG` or `UMBREL_SVG`. Flatpak takes `markClass="glim-flatpak-mark"`, MOS `markClass="glim-mos-mark"` and Umbrel `markClass="glim-umbrel-mark"`. ZimaOS needs no `markClass`: its mark takes the button's ink. An app that keeps its own copy of the tokens takes `--brand-flatpak`, `--brand-mos` and `--brand-umbrel` in all three theme blocks, their lines in the lit tile's block, the three mark classes and `.glim-tile-flatpak`, `.glim-tile-mos`, `.glim-tile-zimaos` and `.glim-tile-umbrel` from `tokens.css`.
- **Vue Info cards:** an app that passes `:open-url` to `InfoVersionCard` or `InfoHelpCard` only to keep the default from running on mount can drop it. The cards open links with `openInBrowser` by themselves.
- **Sign-in fields:** a field in the `fields` slot inside `SignInField` takes its label as its placeholder by itself. A field that brings its own placeholder keeps the label above it. Take a "Stay signed in" switch off the card, since how long a sign-in lasts belongs in the account's settings.
- **Strict index checks:** with `noUncheckedIndexedAccess` on, the core's files compile as they are, so a patched copy can go.
- **Glyph map and data:** `glyph-map.md` is one table of meanings and glyphs per section, without columns and sections per app, and the `source` values in `glyphs.json` read "Drawn for GlimStone" or "Drawn on a 20-unit grid". An app that copied its own column keeps that copy, and no code reads `source`.
- **Flutter:** move the git dependency to `ref: v4.4.0`. `GlimTheme` gains `brandFlatpak`, `brandMos` and `brandUmbrel`, and `GlimGlyphs` gains `server` and `laptop`. The package is checked on Flutter 3.47.9. On Flutter 3.50 the analyzer shows deprecation hints for `package:flutter/material.dart`, and the move to `package:material_ui` comes in a later release.
- **Version:** `GLIMSTONE_VERSION` from `@glimstone/core` reads 4.4.0.

## ✨ Added

- **The fortress without a framework:** `packages/core/vanilla/` holds one card for pages without React or Vue, such as an Unraid plugin's settings: joining by the phrase, leaving, the switch for the other apps, a card per other app with Remove, and Open as the status window for a plugin. It follows Unraid's theme on its own, and the companion theme plugin's look and OLED where that plugin runs. `scripts/gen-fortress-card.mjs` writes its words from the tables, and a test keeps them current.
- **The fortress in the Instances tab:** `Fortress`, `FortressPairing`, `InstanceCard`, `FortressAppCard` and `FortressPermissions` in React and Vue, with the switch for the other apps, a card per app with a row per instance, the permissions with a switch each, and the windows to join with the phrase, leave, remove an instance, and show or change the phrase.
- **`createFortressFlow`, `appCardView` and the phrase helpers** in `@glimstone/core`, so both frameworks run the same steps, and `storedShowOthers` for the switch kept on the device.
- **Open from anywhere:** every member that can be opened gets Open on its card and in its row, through the app's `onOpen`, with the reason in the app's toast when the fortress refuses. `FortressStatusWindow` shows a plugin's state, work and log instead of its page, and `FortressDoubtWindow` asks before one of two members with the same name opens.
- **`qrCode()`** in `@glimstone/core`: a text as a QR code in one SVG path, and the phrase window shows the words beside one.
- **`IconServer` and `IconLaptop`** in the glyph assortment, drawn flat from the front on the 14-unit grid, with a test that holds every glyph's viewBox to its measured ink.
- **`@glimstone/terms` with nine terms:** fortress, instance, member, permission, relay, backup, pairing, phrase and job, each with a definition, singular, plural, gender and stems in every language. Where the existing translations disagree, the word most of them use is the one the glossary keeps, and the others are listed as forbidden variants.
- **Stems, not fixed words:** a stem finds every inflection of a word, and in languages that build compounds it finds the word inside one. Placeholders, paths and addresses such as `{backup}`, `/relay/connect` and `wss://host` do not count as words.
- **`ListTable`, the list of a list page with its tools inside it.** A click on a heading sorts and sets `aria-sort`, a ▾ beside a column filters by its values in a `Popover`, typing floats a search inside the list, and rows are picked as in a file manager, with Ctrl, Shift, the arrows, Space and Ctrl+A. Enter or a double click opens a row. The rules are plain functions in `listModel.ts` in the core: `nextSort`, `sortRows`, `filterRows`, `searchRows`, `selectByClick`, `selectByKey` and `listKey`.
- **`Popover`, a small panel beside its trigger** in the browser's top layer, through the `popover` attribute. CSS anchor positioning places it under the trigger, or above where there is no room, and `computeBubblePosition` does the same in a browser without it. Escape and a press beside it close it.
- **`Sheet`, a panel at the end edge** for the details of a row. It is a `<dialog>` shown modal, a card inset by the page gutter, and it rises from the bottom on a phone. Its foot works as a window's, and it slides in by `--motion-sheet-shift` over `--motion-sheet-dur`.
- **`portalTarget()`** says where a bubble, a menu or a list renders: into an open sheet, since `<body>` lies under the top layer. Every component that portals asks it.
- **`BusyRing`, the ring that turns while the app works on something:** two arcs that turn against each other and meet at the top and the bottom. It comes in three sizes, takes the accent, and with a `label` it is a status that says what is loading.
- **`SkeletonRow`, a row that holds a list row's place while the list loads.** It has a tile, a name and a badge in a `ListRow`'s box, so nothing jumps when the rows arrive. One band of light crosses every row at once, and in the light theme that band is white.
- **Neither loader shows for the first 400 ms** (`BUSY_DELAY`), so a quick answer never flashes one. `delay={0}` shows them at once. Three motion dials come with them, `--motion-spin-dur`, `--motion-skeleton-dur` and `--motion-skeleton-glow`, and at "off" and under reduced motion nothing turns and no light crosses.
- **`announce(text, "polite" | "assertive")` in the core** has a screen reader say words that have no element of their own, such as "3 rows selected". It writes into the page's live regions and adds them in an app without a toast viewport.
- **`error` on `TextField`, `TextArea`, `PasswordField` and `NumberField`** for a value the field cannot take. The field turns `aria-invalid` and takes the fault wash, and a line under it says why until the value is fixed. `FieldError` draws the same line for an app's own field, and `fieldErrorView` in the core says what the field carries.
- **`form` on `Badge`**, in React and Vue, with the type `BadgeForm`: the four forms the style guide names, rounded, square, pill and circle.
- **A glossary on the site** (Guide, Glossary): every element under its English and German name, its short form and how the code spells it, rendered live, with the GlimStone rule that governs it. A picture of an Export window with numbered parts opens the page and an index from A to Z closes it. German names the style guide does not settle yet carry a Proposal badge. The entries live in `site/src/pages/glossary.data.ts`, and `site/test/glossary.test.ts` fails when a component the React or Vue package exports has no entry or an entry names one that is gone.
- **`data-glim` and `data-glim-title`** on every component in React and Vue, so a review tool can name each element by its GlimStone name. A test fails when an exported component does not name itself.
- **`label` on `ReadmePart`**, in React and Vue: the accessible name of a segment whose word reads right only beside the first part. `readmePartLabel` in the core builds it from `label`, or from the name and the second line.
- **Four README brands:** `FLATPAK_SVG` (Simple Icons, CC BY 3.0), `MOS_SVG` from the `mos.svg` in mos-nas/mos-releases, `ZIMAOS_SVG` from the logo of its web interface and `UMBREL_SVG` from Dashboard Icons (Apache 2.0) in `appMarks.ts`, with their `--brand-*` tokens, mark and tile classes and `ReadmeBrand`s.
- **`labelInside`** in the core decides whether a sign-in field shows its label inside, for both frameworks, and the React `SignInField` takes `hidden`.

## 🎨 Design

- **"The fortress"**, a new section of the design language: the app's own instances first, the other apps behind one switch kept per device, the phrase as the only way in, Show phrase in the corner, changing the phrase and leaving only in the pairing settings, the words beside a QR code, and a rainbow position for every card.
- **Saving says so:** no Apply, Save or Done beside a setting anywhere, a small confirmation once it is saved and a toast with the reason when it fails, except for the twelve words and a password, which only make sense once they are whole. Written into "Saving".
- **No Done in a window either:** one that only shows something, such as the phrase, closes with Close and its glyph like every other window.
- **A member is Connected or Not reachable**, in every language, so no app has to put its own word over the state.
- **"Popovers and sheets"**, a new section: both stand in the browser's top layer, a popover beside its trigger and a sheet at the end edge, and whatever opens inside a sheet renders into it.
- **"Waiting"**, a new section: the ring takes the accent, placeholder rows hold the list's place, nothing shows for the first 400 ms, and the words belong to the container that waits.
- **A value a field cannot take is not a failed action.** It gets a line under its field and no toast and no shake, since nothing was sent.
- **A sub-card's title is a section badge in the notch** (rules 1 and 11), and `end` stands at the end of that row.
- **Row tiles on a sub-card or in a well step up one surface** at rest and hover one more (rule 21). Their resting fill was the sub-card's own, so the tiles vanished into it.
- **Rule 4 names the state colours GlimStone uses:** the accent for running, green for done, orange for partial or a warning, red for an error and neutral for waiting or unknown. Its number stays, since other notes cite it.
- **A tile has four names, one for each kind:** row tile (Zeilenkachel), glyph tile (Glyphenkachel), brand tile (Markenkachel) and Info tile (Infokachel), in the glossary and under "Vertical tiles".
- **A sign-in field's label stands inside it** as its placeholder, until the first key. It stays the field's accessible name, only hidden. A field with a placeholder of its own or with a hint keeps its label above it.
- **The first part of a README button names the product, a segment names only what differs**, a new line under "The App tab": the mark and the full name with its second line on the first part, one word on a segment, "ARM" or "Portable", and the whole name as the segment's `label`.
- **Four brand tiles:** Flatpak's is the mark's blue, `#4a90d9`, with white ink at 3.3:1. MOS's is its green, `#26a269`, with white ink at 3.3:1. Umbrel's is its violet, `#5351f3`, with white ink at 5.5:1, and its mark rests in `#7d7bf6` on the dark theme, where the violet reads only 2.1:1. ZimaOS's is its light grey, `#f4f4f4`, with `#161616` ink and a `#a8a8a8` ring through `--tile-edge`, since that grey is the light theme's own ground.
- **The design language names no app.** Every case a rule was found in is told on its own, and each rule keeps its reason and its examples. The changelogs, the release notes, the site and the glyph data name no app either.
- **The README shows GlimStone itself.** The real components, the four engines and the glossary appear as pictures, with the project's badges under the banner.

## ⚡ Improved

- **A busy `Button` shows the `BusyRing`** in its glyph slot. The old spinner turned at a fixed second whatever the motion level was. The ring follows the level and stands still at "off".
- **`ToastViewport` keeps two live regions in the page for good** and reads each new toast out through them. Only a failure interrupts. A warning used to be an alert as well, and a card that carried the role itself was skipped by some screen readers.
- **A toast with an action stays until it is dismissed** or its action is pressed, so nobody loses an Undo while still reading. `toastPoliteness(severity)` says how a toast is read out.
- **A window makes everything behind it inert,** the page and any window under it, so neither the pointer nor a screen reader reaches them. The Tab trap alone kept only the keyboard inside.
- **The core compiles under `noUncheckedIndexedAccess`.** Each list read the compiler could not prove safe is either checked or marked where the index cannot leave the list, and the React and Vue packages build with the same check.

## 🐛 Fixed

- **A switch that is on draws its knob in `--accent-contrast`.** On the light theme the knob was the pale ground, 1.46:1 on Sunflower and at most 2.77:1 on the presets. It measures 5.95:1 to 11.24:1 now.
- **The ink on a filled link or button survives an app's reset.** The component rules sit in a cascade layer, so an unlayered `a, button { color: inherit }` put the page's text colour on a picked segment, a picked tile, an active rail row and an accent button, as low as 1.12:1. They take their colour back from the layer.
- **`InfoVersionCard` and `InfoHelpCard` in Vue** opened an empty tab on mount. Their `openUrl` prop had no runtime type in the build, so Vue took the default opener for a factory and called it. The type is spelled out in the Vue package, and a test compiles every component the way the build does.
- **`readmeSoon` takes an empty list.** It used to throw there and calls the button still to come instead.
- **Plugin pages name the companion plugin's real class,** `html.tt-popups-on`. The design language named `html.cc-popups-on`, which nothing sets.
- **The site builds again on a pinned Flutter 3.47.9** instead of whatever stable is.

## 🌐 Translations

- **The fortress speaks all 42 languages of the glossary:** `fortressText(lang)`, `fortressTextEn` and one module per language under `@glimstone/core/fortressLocales/`, with `fill`, `plural` and `listOf` to put names and counts in. A test holds every language to its keys, placeholders and plural forms.
- **German calls what one app may start in another "Berechtigung"**, since "Freigabe" already names network and device shares.

## 4.3.0 - 2026-11-08

A horizontal selector keeps to one row at every width and turns into a dropdown where its labels do not fit. The release also brings `dropIndex` for where a dragged item lands, a tremble of every reorderable list while an item is held, the sign-in card for every app with a login, a quieter OLED look, steadier toasts and a corrected wand glyph.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react` or `@glimstone/vue` at 4.3.0, all at the same number.
- **`pairsOnPhone`** is still accepted and has no effect, so an app can drop it wherever it passes it.
- **A strip that wrapped stays on its row:** its segments share the row by their labels, then show their glyphs alone where every segment has one. After that a strip of one turns into the dropdown with every label whole, and a `many` strip cuts its labels short with the whole label in the bubble. A `many` set that does not fit even then wants the vertical tiles or a list.
- **Selector needs Select's Zag packages** (`@zag-js/select`, `@zag-js/menu` and the adapter), since a strip of one that runs out of room turns into Select. Both are peer dependencies already.
- **The core's measuring changed.** `watchSelectorRows`, `SelectorRows`, `segmentLayout`, `perRowFor`, `SegmentLayout` and `SegmentWidths` are gone. `watchSelectorFit` takes `{ pinWidth, fit, canSqueeze }` and hands over a `SelectorLayout`, `selectorFlex` takes that layout, `measureSegments` returns the one-line widths, `watchSelectorFit` also takes `canList`, `segmentFit` takes a last `list` argument, and `SelectorFit` gains `"list"` and `"truncated"`. Only an app that measures its own selector is affected.
- **Classes:** `.glim-sel--pairs`, `.glim-sel-label--wrap` and `.glim-sel--fit` are gone. `.glim-sel--listed` marks a track that shows its dropdown, and `.glim-sel-list` holds the dropdown.
- **Flutter:** move the git dependency to `ref: v4.3.0`. Nothing changed there.
- **Version:** `GLIMSTONE_VERSION` from `@glimstone/core` reads 4.3.0.
- **Measured boxes:** hand `getBoundingClientRect()` results straight to `dropIndex`, also with `rtl`. A copy into plain objects before the call can go.
- **Strict builds:** `dropIndex` compiles under `noUncheckedIndexedAccess`, so a build with that flag can take it unchanged.
- **A leading-edge comparison of the app's own** can go. The drag hook hands the offset boxes it already measures to `dropIndex(held, slot, others)` instead.
- **Columns:** a loop that counts the columns a held column has passed becomes `dropIndex(held, from, others, { axis: "x", rtl })`. The splice around it stays.
- **Apps that compare centres:** a drag hook that places by the held item's centre or by the pointer over an item's middle hands the held item's box, its place and the others' boxes to `dropIndex` instead, with `axis: "grid"` where the items wrap.
- **Lists of rows:** add `glim-drag-rows` to the own class of every reorderable list whose rows are as wide as the list, beside where `useDragArmed` adds `glim-drag-armed`. Tiles, cards and narrower items need nothing. Drop any local rule that switches a list to `glim-row-wiggle`.
- **The held item:** mark it with `glim-drag-lift`, `aria-grabbed="true"` or `data-held="true"`, and drop any local rule that stops it trembling. A marker of the app's own, such as `data-col-drag="held"`, does not count.
- **Placing by the leading edge:** a drag hook that places items of different sizes by the carried item's centre changes to its leading edge in the direction of travel, measured where it is held, so a wide item can reach both ends of the list.
- **Local overrides:** an app with its own copy of the motion blocks takes `--motion-row-tremble-tilt` and `--motion-row-tremble-lift` at every level and the two `.glim-drag-armed` rules from `tokens.css`. drop the app's own values for `--motion-wiggle-angle` and `--motion-wiggle-dur` at every level. An app with its own copy of the motion blocks takes the new values and the two `.glim-drag-armed > :nth-child` rules from `tokens.css`, and changes `.glim-drag-armed > *` to `.glim-drag-armed > :not(.glim-drag-lift)`. An app's own rule that sizes the logo or anchors the card, such as a 7.5rem box on `.glim-signin-logo` or a top padding on `.glim-signin`, can go. So can a reason line kept in the form at all times to stop the jump, an empty alert with a `min-height` and negative margins. An app that keeps its own copy of the sign-in styles takes the new `.glim-signin` and `.glim-signin-logo` blocks from `tokens.css`.
- **The drag gesture:** call `useDragArmed(list, held !== null)` from `@glimstone/react`, or `useDragArmed(list, () => held.value !== null)` from `@glimstone/vue`, once in the app's own drag hook, beside the code that lifts the item. Then drop `glim-drag-armed` from every list's own `className` or `:class`. An app with its own copy of the hook calls `classList.toggle("glim-drag-armed", held)` after every render instead: in React a `useLayoutEffect` without a dependency list, in Vue a post-flush `watchEffect` with `onUpdated`.
- **The logo:** the call stays as it is. `SignInCard` draws every logo 7.5rem tall and as wide as its shape asks, up to the card's content width. Hand in an image address or an inline `<svg>` with a viewBox. A width and height on the `<svg>`, such as a logo component's `size={64}`, are overridden.
- **The card's place:** `.glim-signin` sets `align-items: flex-start` and `padding: max(1rem, calc((100dvh - var(--window-bar)) / 2 - 14rem)) 1rem 1rem`. `--window-bar` is 0 without a window bar, so a browser page gets plain `100dvh`. The reason line still appears only on a refusal, and the spacing is as it was.
- **Screenshot tests:** a sign-in page shows a taller head, and the card sits near the middle rather than exactly on it.
- **OLED cards:** `tokens.css` no longer sets `--elevation` under OLED, so the dark look's shadow stays. It cannot be seen on black, so a card's `#161616` is its edge, and over a card it still lifts a bubble or a menu off it. An app that keeps its own copy of the OLED blocks removes the `--elevation` line there too, whether it reads `0 0 0 1px #262626` or `0 0 #0000`. A screenshot test of a card under OLED loses the ring.
- **The OLED switch:** pass `refused={oledRefusal(theme)}` to the OLED `Toggle`, where `theme` is the Design picker's choice: `"dark"`, `"light"`, or `"system"` or null for following the device. An app in another language hands in its own words, for example `oledRefusal(theme, { sentence: t("settings.oledLight"), dark: t("theme.dark"), system: t("theme.system"), light: t("theme.light") })`. The English under `settings.oledLight` is "Only with {dark} or {system}. {light} is chosen above."
- **A switch of the app's own:** set `aria-disabled="true"` while `oledSwitchable(theme)` is false, keep the switch focusable and its state as it is, dim the track's fill rather than the whole button, call `shake()` on a press instead of flipping, and show the sentence as its bubble and, on a touch screen, as a line under the row. A native app does the same with its own shake.
- **Toggle beside other things:** with `refused` set, `Toggle` renders the reason line after its frame. A pointer never sees it. On a touch screen it takes a line of its own in a parent that wraps, as `FieldRow` does, so a hand-made row around the switch wants `flex-wrap: wrap`.
- **The sign-in page:** an app's own login page can become a `SignInCard`. The app hands in its logo, its name, its words and the callbacks `onSignIn`, `onPasskey`, `onAskCode` and `onSetPassword`. A name field or "Stay signed in" goes into `fields`, a single sign-on button into `actions`, and a step of the app's own, such as recovery codes or the page after a reset, into `step`.
- **What leaves the page:** a server name under the logo, a pill over the card, a language picker and a version number under the card. Labels stand above their fields in normal case, and every button is full width.
- **The theme before sign-in:** the page follows what the app stored in the browser for accent, theme, OLED, shape and motion, and the system's light or dark when nothing is stored. An app whose first-frame default was "dark" moves it to "system".
- **Toasts:** an app's own `animation-fill-mode: backwards` on a toast can go. A screenshot test that holds toasts sees each line 0.75px taller.
- **Glyph data:** an app that copies `glyphs.json` takes the new `IconAccentSystem` entry. A glyph test that compares the recorded ink with the drawing passes again.

## 🎨 Design

- **"It wraps, it never scrolls" is reversed** to "It keeps to one row, at every width" under "The one horizontal selector". The rules written for wrapping strips (a strip that wraps fills its box, a label wraps only when its box has no room left, the even count per row, the partial last row and the phone's two to a row) are marked reversed, each with what replaces it.
- **Rows tremble by lifting.** At a tile's 2deg the ends of a full-width row swing by about 20px. A list marked `glim-drag-rows` runs the row wiggle of move mode on the tremble's beat instead: 1.5px and .15deg at wild, 1px and .1deg at subtle, 2px and .2deg at storm, nothing at off or under reduced motion.
- **Items of different sizes are placed by the leading edge**, never by the centre, a new line under "Reordering by dragging" and in its checklist. By the centre a wide column held at the table's start could never pass a narrow first column.
- **The tremble while an item is held** is a fixed rule under "Reordering by dragging": every other item of every reorderable list and grid trembles, always, and the held item stays still under the pointer. The section gains a checklist.
- **The tremble is big enough to see.** `--motion-wiggle-angle` and `--motion-wiggle-dur` go from 0.6deg every 280ms to 2deg every 120ms at wild, from 0.3deg every 360ms to 1.4deg every 140ms at subtle, and from 1deg every 220ms to 2.8deg every 100ms at storm. Off stays still. Every second and third item starts half and a third of a beat early, so neighbours tremble out of step.
- **The sign-in logo** stands 7.5rem tall at its own proportions instead of fitting a 4rem square. An upright logo used to get about 42 by 64 pixels and now gets 78 by 120, as tall as a square or a wide one. "The sign-in card" and its checklist name the height.
- **OLED** keeps the dark look's shadow instead of a ring in the border colour, so a card on black has no frame. Rule 43 describes the refusal and gains a checklist.

## ✨ Added

- **`dropIndex`** in `@glimstone/core`: the index a carried item goes to among the others, from plain boxes, along `"x"`, `"y"` or a `"grid"` read line by line, and right to left with `rtl`. "Reordering by dragging" and its checklist point to it.
- **The site:** the tiles and rows on the motion page drop through `dropIndex`, and a contract row checks, in React and Vue, that an item dropped just short of its neighbour's middle goes back and one dropped just past it lands after it.
- **`glim-drag-rows`** and the two dials `--motion-row-tremble-tilt` and `--motion-row-tremble-lift`.
- **The site:** the motion page shows a list of rows beside the tiles, and two contract rows check the row tremble at every lively level and a held item marked by each attribute, in React and Vue.
- **`useDragArmed`** in `@glimstone/react` and `@glimstone/vue`: keeps `glim-drag-armed` on a list while an item is held, also when the list rewrites its own class in between.
- **The site:** the motion page shows a set of tiles to hold, and three contract rows check the tremble, its survival of the list's own class, and its absence at off and under reduced motion, in React and Vue. A unit test holds every level but off to at least 1.2deg at most every 160ms.
- **The site:** the sign-in demo refuses `too-many` with a reason two lines long, and two contract rows check the logo's height and the card's still top edge in React and Vue.
- **`refused` on `Toggle`**, in React and Vue: the sentence that says why the switch cannot be flipped right now. The switch keeps its state and its place in the tab order, `aria-disabled` dims its track, a click or a key shakes it through `glim-shake`, and the sentence is its bubble and its description. On a touch screen it stands as a line under the row.
- **`oledSwitchable`, `oledRefusal` and `oledRefusalEn`** in the core's `theme.ts`: whether OLED can be flipped under a theme choice, and the sentence for the switch with the theme names filled in.
- **The site** shows a refused switch beside a Design picker on the Toggle page, and its own OLED switch refuses under Light.
- **`SignInCard` and `SignInField`**: the logo large above the centred name, the password, the code field when the app asks for one, the passkey where it is offered and "Forgot password?" with the reset form in the same card. Sign in waits for the password, the first empty field takes the focus, and a refused try shakes its button and selects the refused field. The card is 24rem wide and takes a phone's width less 16px either side.
- **`createSignInFlow`, `showRefusal` and `signInTextEn`** in the core, the parts both frameworks share.

## 🔁 Changed

- **Every horizontal strip measures its labels**, not only the pinned and `fit` ones, and drops them for glyphs once they do not fit. A strip of one then shows the dropdown with the chosen value, its segments hidden behind it and still measured, so it comes back once they fit. A `many` strip cuts its labels short, and a label cut short keeps its whole text in the segment's bubble. Decided after strips with long labels showed them cut at 320px.
- **The track carries `contain: inline-size`**, so a row that does not fit gives way inside its box instead of widening a grid or flex parent around it. A hugging strip takes its width from the measurement.
- **A well below the desktop shell hugs its labels as it does on a desktop.** Pinning it to the widest label kept wrapped rows even, which one row does not need.
- **`fit`** shares the row evenly among page tabs. Keeping to one row is every strip's.
- **The site:** the Selector page shows one row at every width in place of the pairs demo, with a strip turning into the dropdown and a `many` strip cut short. The contract `sel-one-row` takes over from `sel-pairs`, and `sel-list` covers the dropdown.

## 🐛 Fixed

- **`dropIndex` with `rtl`** placed real `DOMRect`s wrongly. It mirrored each box with a spread, and a `DOMRect` keeps its sides as getters a spread drops, so the copy had no width or height. It copies the sides by name now.
- **`dropIndex`** no longer reads a list position that may be missing, which `noUncheckedIndexedAccess` reported twice.
- **A held item marked with `aria-grabbed="true"` or `data-held="true"` trembled**, because only `glim-drag-lift` kept it still.
- **The sign-in card** no longer jumps when a refusal appears. It was centred on the page, so each reason above Sign in moved the whole card up by half a line. Its top edge now sits where a card of the usual height starts when centred and stays there, and a reason, the code field or the reset form makes the card grow downwards. Only the refused button moves.
- **Toasts:** the message stands on a 20px line instead of 19.25px, so every toast is a whole number of pixels tall. The toasts stacked beside it sat on a fraction before, and Chromium drew their edges a pixel higher or lower from one paint to the next. Each line of a toast is 0.75px taller.
- **Toasts:** a toast that has come in holds no transform. Its entrance used to leave an identity transform on the card, which made the card the containing block of any fixed element inside it.
- **`IconAccentSystem`**: its ink was recorded as 0.51 and 12.99 where the drawing reaches 0.5 and 13.5, a hundredth off its own viewBox. It reads `[0.5, 0.5, 13, 13]` now.

## 4.2.0 - 2026-11-07

OLED and the system's colour. A switch under the Design picker puts the dark look on true black for OLED and AMOLED screens, and a wand swatch before the accent presets takes the device's own colour wherever the platform has one. The colour engine also keeps every ink it computes at 4.5:1, whatever colour feeds it, so a picked or a system colour reads as well as the presets do.

There are new components too, for the parts apps kept building for themselves: `TextField` and `TextArea`, `FieldRow` and `FieldRowGroup`, `PathField`, `GlyphField`, `Tree`, `Table`, `RowMark`, `GlyphTile`, `ListRow` and `IconButton`, all in React and Vue. `Button`, `Toggle`, `Selector`, `Window`, `Select`, `ContextMenu`, `SidebarRow`, `Card`, `SubCard`, `PasswordField`, `CopyField` and the toasts take the hooks an app kept working around, and a few small bugs are gone.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react` or `@glimstone/vue` at 4.2.0, all at the same number. Nothing is renamed or removed.
- **OLED:** put a `Toggle` labelled OLED under the Design picker, with an info bubble that says it gives true black for OLED and AMOLED screens. Call `applyOled(on)` from `@glimstone/core`, which keeps the choice on the device, and keep it out of any settings a server syncs. `applyCachedAppearance()` applies it at boot, and an app that boots its own way calls `applyOled(storedOled())`. `darkShowing()` and `watchDarkShowing()` tell a settings page whether OLED is in effect.
- **The system colour:** feed the device's colour with `setSystemAccent(hex)`, from Material You on Android, from the desktop's accent in a native shell, or with `watchBrowserAccent(setSystemAccent)` on the plain web. While `systemAccent()` returns a colour, draw a swatch with `IconAccentSystem` first in the accent row and store a click on it as `SYSTEM_ACCENT`, the word `system`, never as the hex. `subscribeSystemAccent()` says when the swatch should come or go.
- **Ink on a fill:** `contrastOn()` and `--accent-contrast` take whichever of white and `#161616` reads better, so Blue, Red, Purple, Orange and Magenta carry near-black ink where they carried white, in the accent and in the rainbow alike. A test of the app's own that expects white on those fills needs the new value.
- **Accent text:** an app stylesheet that defines `--accent-ink` itself should read `--accent-ink-light` and `--accent-ink-dark` first, as `tokens.css` does, or a very pale or very dark accent loses its 4.5:1.
- **`contrastOn`** lives in `contrast.ts` and is still exported from `appearance.ts` and from the package.
- **Fields:** a raw `<input class="glim-input">` can become a `TextField`, and a width class of the app's own can become `width="short"`, `"medium"`, `"wide"` or `"grow"`. A rule of the app's own for `textarea.glim-input` can go.
- **Rows:** a row of the app's own can become a `FieldRow`. The controls inside it drop their `label`, and `Toggle` also drops `hideLabel`, since the row draws the words.
- **A field's focus:** `.glim-input` and `.glim-num-field` no longer show the focus ring (rule 14). If an app restyled a field's focus around the ring, look at it again.
- **Buttons in a flex row:** a `Button` no longer shrinks to an ellipsis. Whatever stands beside it gives way. An app's own `flex` rule for a button still wins, and its own `flex: none` can go.
- **Window feet:** buttons in `.glim-modal-foot` hug their words down to the smallest width floor, 5.5rem, so the row is tighter than it was. The start text wraps before a button drops to the next line, and a foot without room wraps its buttons. An app's own `flex` on `.glim-window-start` can go. A pair that has to match still passes `stage`.
- **Toasts:** a toast is 24rem wide, an action stands under the message, and a path breaks after a slash. On a phone a toast takes the window's width and the newest two show. An app's own rules for the action can go.
- **Key buttons and gaps:** `class="glim-btn-key"` can become `size="key"`, and `<span class="glim-icon-btn-gap">` beside a `v-if` can become `absent`. The classes stay.
- **Toggle in light mode:** the off track is darker, `#8d8d8d`, and holds 3:1 against a card and against its knob. An app that set its own off colour can drop it.
- **Inside a well or a sub-card:** a `Select` trigger and a `Pill` step up one surface, as a field does. A `NumberField` does so in a well too.
- **Toggle in Vue:** an `id`, a data attribute or a listener passed to `Toggle` lands on the switch, not on its frame. `class` and `style` stay on the frame, so a script that went looking for the switch inside the frame can drop that.
- **Selector in Vue:** `update:modelValue` hands a plain id with one choice and a list with `select="many"`, so a cast around the handler can go.
- **Flutter:** move the git dependency to `ref: v4.2.0`. `GlimTheme` gains `toggleOff`, and `GlimTheme.oled` holds the OLED colours, which `glimThemeData(Brightness.dark, oled: true)` uses.
- **Version:** `GLIMSTONE_VERSION` from `@glimstone/core` reads 4.2.0.

## ✨ Added

- **OLED**: `data-oled` on `<html>` puts the dark ramp on a black ground whenever dark shows, chosen or from the system. The surfaces move one step down (card and rail `#161616`, surface2 `#262626`, surface3 `#393939`, border `#262626`), the hover steps keep their place, the shadow becomes a ring and a lit brand tile gets an edge. The text stays as it is. `applyOled`, `storedOled`, `darkShowing`, `watchDarkShowing` and `resolvesDark` are in the new `theme.ts`.
- **The system accent**: the accent setting can be `system`. `setSystemAccent` feeds the device's colour, the core repaints whenever it changes, and the last colour is remembered on the device so the first frame after a reload is already right. `resolveAccent`, `systemAccent` and `subscribeSystemAccent` come with it.
- **The browser as a source**: `watchBrowserAccent`, `browserAccent` and `browserAccentWorks` read CSS `AccentColor` where it carries the system's colour, which is Firefox and Safari. Chromium answers with a fixed colour, so it counts as no source. The file lists the other limits.
- **`contrast.ts`**: `contrastRatio`, `contrastOn`, `accentInks` and `MIN_TEXT_CONTRAST`, the arithmetic behind the 4.5:1.
- **`IconAccentSystem`**: a wand with three sparks for the system colour swatch, drawn for GlimStone.
- **Unit tests for the core**, with `npm test` and in CI: the contrast math with near white, near black, mid grey, saturated blue and yellow, the accent modes, OLED and the browser source.
- **The site** has the OLED switch under the theme picker, the wand swatch in Firefox and Safari, and an OLED column on the palette page.
- **`TextField` and `TextArea`**: a line of text and a few lines of text, borderless and filled, in the widths `short`, `medium`, `wide` and `grow`, with `mono` for a path or a token. `PasswordField`, `CopyField` and `PathField` take the same `width`.
- **`FieldRow`**: the name at the start of a row with an "(i)", its controls together at the end. `Toggle`, `Selector`, `Select`, `TextField`, `TextArea`, `PasswordField`, `NumberField`, `CopyField`, `PathField`, `Slider` and `Combobox` take their accessible name from the row, and `useFieldName` gives an app's own control the same. A click on the name focuses a field or flips a switch. A row with only a value shows it as a pill.
- **`FieldRowGroup`**: rows in it share one column for their names, as wide as the longest, so fields that grow start at one edge. With `columns={2}` the rows stand in two columns that each line up their own names, and a `wide` row spans both.
- **`PathField`**: a path and a button that asks the app for one through a `pick` callback, so GlimStone does not need to know where the folders come from. With less than 20rem of room, or with `compact`, the button shows its glyph alone.
- **`Tree`**: a hierarchy loaded as it opens, with the keys of the WAI-ARIA tree. A folder picker opens one, and it fits any other hierarchy too.
- **`GlyphField`**: a field with a glyph inside it, such as a filter or a search, and `after` for controls inside the box.
- **`Table`**: a short list of facts in columns, from `columns` and `rows`, with a cell of the caller's own and a quiet `more` line.
- **`GlyphTile`**: a small holder for a glyph. It fills with the accent while the row around it is reached.
- **`RowMark`**: the round mark on a row picked for an action on many (rule 39).
- **`ListRow`**: a tile, a name with an "(i)", badges and buttons that come in on hover and focus (rule 6). With a click handler the whole row opens its object, by keyboard too.
- **`IconButton`**: a glyph in a square in every label mode, for a row that keeps its text. `href` makes it a link, `pressed` a button that stays on or off, and `absent` holds the place of a button a row does not have. Everything else with one action stays a `Button` with `variant="icon"`.
- **`Button`** takes `href`, which makes it a link with the button's look, and `before` and `after` (slots in Vue) for a count or a key cap inside it. `size="key"` gives the second height. `compact` and `compactBelow` leave the glyph alone where the words have no room, and a compact button with a count grows to hold it. In React, `Button` and `IconTipButton` pass the other props of a `<button>` on, as they already do in Vue.
- **`Select` with `rows="menu"`**: the open list draws the rows of a `ContextMenu`, so an app that has both shows one kind of menu row. The keys, the wheel and the typing stay the select's. `triggerAttrs` go on the trigger, and `listId` is the open list's id.
- **Menu ids:** `ContextMenu` takes an `id`, a menu item a `subId` for the submenu it opens, and a menu of `MenuBar` an `id` of its own.
- **`SidebarRow`** can go without `href`, which makes it a button. `before` and `after` (slots in Vue) hold a tree's toggle, a meter or a pin, and a click anywhere else still goes to the row. A row with slots is never centred, so they stay in reach in every label mode. `depth` steps a tree's row in by its level, with a smaller glyph and gap, so a deep name keeps its room.
- **`Selector`** takes numeric ids, `attrs` on an item for its segment, and `onPress` (`@press` in Vue), which hears every press, also one on the segment already chosen.
- **`Window`** takes `attrs` on an action for its button, and hands over its card element: `ref` in React, the exposed `card` in Vue.
- **Markup in a notch:** `drawn` in React and the `title` slot in Vue hold a count or an unsaved dot on a `Card` or a `Window`. A window's `title` alone stays its name.
- **A toast's action:** an entry takes `action`, a button such as Undo, under the message. A press runs it and dismisses the toast.
- **`SubCard`** can go without a title.
- **`PasswordField`** exposes its `input` in Vue and takes `eyeAttrs` for the eye.

## 🎨 Design

- **Rule 13: `IconButton` is the one button that stays a glyph in every label mode.** It goes in list rows and dense toolbars only, and rule 38 names it as the ghost that never prints a word.
- **Rule 26: a tree is not a fold.** A fold hides a part of a page, and a tree's rows are the content being walked through.
- **Rule 35: `FieldRow` is the row.** It names the control, and a click on the name reaches it. A `<label>` around the row would do that too, but it breaks a selector's strip.
- **Rule 43: OLED is the dark look on true black, a switch under the Design picker and not a fourth theme.** It counts whenever dark shows, so somebody who follows the system gets black at night without touching it again. It belongs to the screen, so it is kept on the device and never synced.
- **Rule 44: the system's colour is a source for the accent, and a wand swatch stands first wherever there is one.** It is stored as `system`, so one device's wallpaper never travels to another. Where there is no source the swatch is not shown. The wand does not bring back the ninth swatch, because there is nothing in it to edit.
- **Rule 45: every ink the colour engine computes reaches 4.5:1, whatever colour feeds it.** The ink is pushed toward black or white only as far as it needs, so every preset keeps its accent text exactly.

## 🐛 Fixed

- **Ink on five presets:** white on Blue, Red, Purple, Orange and Magenta read at only 2.3 to 3.0:1. They carry `#161616` instead, at 5.9 to 7.7:1.
- **Accent text in a light panel on a dark page:** a `[data-theme="light"]` element inside a dark page took the dark ramp's `--accent-ink`. It gets the light one.
- **`Toggle`** put its attributes on the frame in Vue and took none in React, while an id or a data hook belongs on the switch.
- **`.glim-input` and `.glim-num-field`** showed the global focus ring against rule 14. Focus shows as the fill stepping up the ramp.
- **`Button` in a flex row** shrank to an ellipsis once its words passed the width floor. In a window's foot, beside a long start text, this was easy to hit.
- **`Selector` with `pairsOnPhone`** cut its labels below 600px, and with three rows of segments its pill track went lumpy. The labels wrap and the track takes a card's corners.
- **`Toggle` off in the light theme** was hard to see against a card.
- **`Card` in Vue** added a space after the title.
- **`.glim-input` in a `SubCard`** vanished into its ground, since it only stepped up in a `.glim-well`.
- **A closed `Select`** left an empty box on the body. The box stays, since the machine needs it, but it takes no room.
- **Window:** on a phone, a foot button too wide for the foot now wraps its words onto a second line instead of cutting them off with an ellipsis.

## 4.1.0 - 2026-11-04

Eleven new components for apps that work like a desktop program: a general window, a context menu and a menu bar, a checkbox, key caps and data pills, a password field and a copy field, a meter and a progress bar, and a colour picker, all in React and Vue. Nineteen glyphs tell the kinds of a file apart. A checkbox may now stand in a menu row and among choices that are applied together. A menu opened with the mouse leaves its first row unlit, only a bar whose work runs carries a sheen, and dense lists get a quiet meter and a slim checkbox.

## 🧩 Adopting apps

- **Moving up:** install `@glimstone/core` with `@glimstone/react` or `@glimstone/vue` at 4.1.0, all at the same number. Nothing from 4.0.0 is renamed or removed.
- **Checkboxes:** a `Checkbox` stands under a notice that can be switched off, in a menu row that is on or off, and among choices applied together, such as a window that picks a list's columns. Every other on/off control stays a `Toggle` (rule 39).
- **Dense lists:** put `<Meter quiet size="small">` in a footer line or a list row, and `<Checkbox slim>` in a row or a grid cell. A slim box still takes its `label`, which becomes its accessible name.
- **Meters and bars:** use a `Meter` for a level that stands, such as a disk's, and a `ProgressBar` for work that runs, which is the one of the two that moves.
- **Menus:** an app that hid the ring on a menu's first row with a rule of its own can drop it. An app with a menu of its own calls `focusFirstMenuRow(menu)` from `@glimstone/core` as the menu opens.
- **Flutter:** move the git dependency to `ref: v4.1.0`. Nothing else changes there.
- **Version:** `GLIMSTONE_VERSION` from `@glimstone/core` reads 4.1.0.

## ✨ Added

- **`Window`**, the general window for React and Vue: a notch with the title, a body for anything and a foot that adds Cancel or Close by itself. Windows stack, Escape and Tab belong to the one in front, and focus lands on the first field.
- **`ContextMenu` and `MenuBar`**: a menu at a point and the row of menus in a head bar, with submenus on the body, rows that tick a box and stay open, choices with a tick, key caps, counts and a heading with a pencil. The arrows move between the menus of the bar. The model, the placing and the keys are `menu.ts` in the core.
- **`Checkbox`, `Kbd` and `Pill`**: the drawn box for "Don't show again" and for choices applied together, a key cap, and the quiet data pill of a list row.
- **19 glyphs**: the file kinds a file manager tells apart (`IconFileRaw`, `IconFileDesign`, `IconFilePlaylist`, `IconFilePdf`, `IconFileDoc`, `IconFileSheet`, `IconFileSlides`, `IconBook`, `IconDisc`, `IconFileProgram`, `IconFont`, `IconHash`, `IconMagnet`, `IconCube`, `IconCalendar`, `IconHourglass`), `IconResetArrow` for one row of a colour card, and `IconPayPal` and `IconBitcoin` for the give buttons.
- **`PasswordField` and `CopyField`**: a secret with the reveal eye inside the field, and a value in monospace with a button that copies it and says Copied for a moment. Over plain http the copy falls back to the older way, and where the browser refuses both, the value is selected for Ctrl+C.
- **`Meter` and `ProgressBar`**: a level in two sizes that turns red from a threshold (0.9 unless set), and work toward its end with a sheen while it runs. Paused takes the waiting tone and a failure the fault colour. Without a value the meter shows still stripes and the bar sends a light across its track. The sheen and the light read two new dials, `--motion-progress-sheen-dur` and `--motion-indeterminate-dur`.
- **A quiet meter and a slim checkbox for dense lists.** `quiet` draws a meter with a slim track and a grey fill, for a footer line or a list row, and it takes the accent when the button around it is reached. `slim` draws a checkbox's box alone, without the padding and hover ground, for a row or a grid cell.
- **`ColorPicker`** for React and Vue: the square and the hue bar, a preview with the name the colour proposes, the hex field and Apply, in the page or floating beside its swatch. Mouse, pen, finger and the arrow keys move it. The name is the nearest in OKLab of `COLOR_NAMES_DE`, about ninety German names in the core, or of a list of your own, and it can be switched off.
- **`focusFirstMenuRow`** in the core puts the focus on a menu's first row and keeps it unlit when the pointer opened the menu.
- **The calibration page** on the site draws a desktop prototype's controls beside the Vue components, row by row, the footer meter and the row checkmark among them.

## 🎨 Design

- **Rule 39: a checkbox stands in three places.** Under a notice that can be switched off, in a menu row that is on or off, and among choices that take effect together, such as a column window, a cleanup list or a grid of permissions. A switch there would promise to act the moment it flips. Everywhere else an on/off control is a switch.
- **Rule 41: only a bar whose work runs carries a sheen, and a meter never moves.** A level that stands has no sheen at any motion level, and while it is being read it shows still stripes. In a footer line or a dense list a meter is quiet, so an accent bar on every row does not outshout the names beside it.
- **Rule 42: a menu opened with the pointer shows its focus only once a key is pressed.** The first row holds the focus without a ring or a wash, so it does not read as a choice already made. Opened from the keyboard, the ring shows at once.

## 🔁 Changed

- **`keepTabInside`** is the Tab trap on its own, shared by `trapDialogKeys` and the window stack.
- **The colour picker's square and hue bar** answer the arrow keys and are named sliders, drag with pointer events, so a pen works as well as a mouse or a finger, and the handle shows the colour it stands on. `openColorPickerPopover` gets all of it.

## 4.0.0 - 2026-11-03

GlimStone ships as packages: a core without a framework and one package each for React, Vue and Flutter, all with one version number. The components draw only with `glim-` classes, so an app without Tailwind gets the same pixels.

## 🧩 Adopting apps

- **Nothing changes until an app moves.** The copied files keep working. Moving means installing `@glimstone/core` with `@glimstone/react` and importing from them instead of `./components/…`; Select, Combobox and Slider come from `@glimstone/react/Select` and its siblings.
- **Stored choices:** call `setStoragePrefix("myapp")` (the app's own prefix) at boot, before `applyCachedAppearance()` and `applyStoredLabelModes()`.
- **PayPal window:** its selector's props type is `PaypalSelectorProps`; `SelectorProps` belongs to `Selector`.
- **Button widths:** a button with a glyph may take the next width stage up; check rows that were tight.
- **Flutter:** add `glimstone` as a git dependency with `path: packages/flutter` and `ref: v4.0.0`.
- **Version:** `GLIMSTONE_VERSION` comes from `@glimstone/core`. An app that still copies files takes `packages/core/src/version.ts`.

## ✨ Added

- **`@glimstone/core`, `@glimstone/react`, `@glimstone/vue` and the Dart package `glimstone`.** `reference/` is `packages/core`, `reference/react` is `packages/react`.
- **The Vue package**: every component as a Vue 3 single-file component with `v-model` and `@zag-js/vue`, the engines as composables.
- **The Flutter package**: `GlimTheme`, `GlimShape` and `GlimMetrics` written from `tokens.css`, the glyphs as `GlimGlyphs`, and `GlimButton`.
- **Five components the apps built for themselves**: `Selector` with its tiles, `NumberField`, `SidebarRow`, `EmptyState` and `SubCard`, in React and Vue.
- **The site shows React, Vue and Flutter side by side**, and every contract row runs once per framework.

## 🔁 Changed

- **The logic of every component lives in the core**: `buttonView`, `badgeClassName`, the select's model, the Info tile's version links and update check, the bubble's placement, the dialog's keys.
- **No Tailwind in the components.** Their look is `glim-` classes in `@layer components`, with a reset in `@layer base` standing in for a preflight; `scripts/check-classes.sh` fails on a Tailwind class in a component.

## 🐛 Fixed

- **A badge that acts in ok, fail or warn kept its ground under the pointer.** It mixed in tokens that do not exist and turned transparent.
- **A button keeps its width between text and text with glyph.** Its width stage counts the glyph and its gap, about five characters, so a short label with its glyph no longer outgrows the stage. `widthStage(label, glyph)` takes the second argument. The test for it had put the first label mode back on every reload and compared text with text.

## 3.9.0 - 2026-11-03

Every button with words has a fill, wherever it stands and Cancel included, and every button takes the accent when the pointer or the keyboard reaches it. Under rainbow each button lights up in a colour of its own. A list page drops the Filter, Sort and Search buttons over its list: the cards stand on top, the list below, and sorting, filtering and searching move into the list's header. A notice or a confirmation that can be switched off carries a checkbox for it, the one place a checkbox stands instead of a switch. Six glyphs say what kind of file a row holds, F-Droid joins the brand marks with its own logo, and checking for an update and installing it both wear the two arrows of `IconSync`. A small script finds bare buttons with words in an app's sources.

## 🧩 Adopting apps

- **Buttons with words:** give every button that shows a word a fill, anywhere in the app. That includes every answer in a window's foot, Cancel, Close and Back among them. Keep the ghost kind for glyph-only buttons in toolbars and list rows. A source check keeps them filled.
- **Bare button check:** copy `reference/check-bare-buttons.mjs` beside the web sources and run `node check-bare-buttons.mjs src` in CI. Pass `--bare` and `--worded` if the app's Button spells its bare kind or its label prop differently.
- **Hover tint:** copy the rule 40 block after `.glim-btn-lg` in `reference/tokens.css`, and copy `reference/appearance.ts` and `reference/react/Button.tsx`, `Badge.tsx` and `Toast.tsx` again. An app with its own Button puts `.glim-btn-neutral` or `.glim-btn-subtle` on its surface-filled kinds and `.glim-btn-bare` on its glyph-only buttons without a fill. It calls `takePageHue(el)` when the pointer or the keyboard reaches one of them, for example from one `pointerover` and `focusin` listener at the app's root.
- **Old class names:** an app that calls them `.glim-btn-secondary` and `.glim-btn-ghost` renames them to `.glim-btn-subtle` and `.glim-btn-bare` the next time it copies `tokens.css`.
- **List pages:** take Filter, Sort and Search off the page and off the cards. Sort on a click on the column header, filter through a ▾ in the header, and mark an active filter in the header and in the totals card. Open a floating search inside the list when somebody types there or presses Ctrl+F, and close it on Esc. Keep the actions on many rows where they are seen, in the list's More button or on the row, and leave out the right-click menu and the command palette unless the app already has them. Show the hint line on header hover, once by itself on the first visit, and on a long press under a finger.
- **Notices:** give every notice that can be switched off a "Don't show again" checkbox in the house look, and a confirmation a "Don't ask again" one. Store the choice per kind of notice and offer a way back in Settings.
- **File kinds:** copy `IconFileVideo`, `IconFileAudio`, `IconFileImage`, `IconFileSubtitles`, `IconFileText` and `IconFile` from `reference/glyphs.json` where a list shows what kind of file a row holds, and give an archive `IconArchive`.
- **F-Droid:** copy `FDROID_SVG` from `reference/appMarks.ts`, `.glim-tile-fdroid` from `reference/tokens.css` and `reference/react/ReadmeButton.tsx` again, then give an F-Droid button `brand="fdroid"`.
- **Updates:** give Check for updates, Update now and Update all `IconSync` from `reference/glyphs.json`. Keep `IconUpdate` for a tab or a section about updates.
- **Version:** copy `reference/react/version.ts` again.

## ✨ Added

- **Six glyphs for the kind of a file**, all from Streamline's free set: `IconFileVideo` is a film slate, `IconFileAudio` a music note, `IconFileImage` a landscape, `IconFileSubtitles` a speech bubble with lines, `IconFileText` a paragraph mark and `IconFile` a paperclip for any other file.
- **`reference/check-bare-buttons.mjs`.** It reads every `.tsx` under the folders you give it and fails on a bare `<Button>` that shows words, as children or through a label prop. `--bare` and `--worded` fit it to an app's own names.
- **F-Droid's logo as a brand mark.** `FDROID_SVG` is the 2015 logo from F-Droid's artwork repository in its own greens, with the robot's eyes cut out as real holes so the tile shows through. Its licence, CC BY-SA 3.0 or GPL-3.0-or-later, is noted beside it. `.glim-tile-fdroid` lights the button in the blue of F-Droid's README button, and `ReadmeButton` takes `brand="fdroid"`.
- **`--btn-tint` and the three classes that set it:** `.glim-btn-neutral`, `.glim-btn-subtle` and `.glim-btn-bare` in `tokens.css`.
- **A contract row for the tint**, `button-tint`, with a Playwright test on the site.

## 🎨 Design

- **Rule 38: every button that carries words is filled, anywhere in the app.** An answer in a window's foot without a fill, Cancel included, read as a word next to the one it answers. A ghost button is only for a glyph alone in a toolbar or a list row.
- **Rule 39: a notice that can be switched off has a checkbox.** "Don't show again" under a notice and "Don't ask again" under a confirmation are checkboxes in the house look, the one exception to the switch.
- **Rule 40: every button takes the accent when it is reached for.** A neutral or subtle button mixes 22% of `--btn-tint` into its hovered ground and turns its glyph to the tint, while its words keep the text colour. A bare glyph button turns its glyph to the accent. Keyboard focus looks the same, and a disabled button stays as it is. `--btn-tint` is `--accent-glyph`: the accent itself on the dark theme, and on the light one 55 parts accent to 45 parts black.
- **Under rainbow every button lights up in a colour of its own.** The buttons of a page count through the palette in the order they stand, read when the pointer or the keyboard reaches one, so two buttons side by side never share a colour. A button with its own palette position keeps it. `takePageHue()` counts every button that carries the tint, `.glim-btn-neutral`, `.glim-btn-subtle` and `.glim-btn-bare` as well as `.glim-btn`, so an app's own glyph buttons light up in their own colours too.
- **A list page has two areas, the cards and the list.** No tool button stands above the list, on a card or on a card's edge. Sorting is a click on a column header, filtering a ▾ in the header, and an active filter shows in the header and in the totals card. Typing in the list or Ctrl+F opens a search that floats inside it, and Esc closes it. A hint line on header hover explains this, once by itself on the first visit, and a long press on a header shows it on a touch screen. It names a right-click only in an app that has the menu.
- **Actions on many rows stay where they are seen,** in the list's More button or on the row. The right-click menu and the command palette are not part of the house, so an app without them does not grow them for its lists.

## 🔁 Changed

- **Checking for updates and updating now wear `IconSync`.** The two arrows read as "look again" at button size, where the cloud of `IconUpdate` turned into a smudge. `IconSync` now means "Replicate, synchronise, check for updates, update now" and `IconUpdate` "An updates tab or section".
- **The caption table gives `aktualisieren` and `update` the sync glyph.**
- **The Lists rules no longer put Filter, Sort and Search over the list.**
- **A list page has no Search button.** On a log or an accounts page the search still starts as a button. On a list, typing opens the floating search.
- **`Button`, `Badge` and `Toast` wear the tint classes:** the neutral and subtle tones, a neutral or muted Badge that is a button or a link, and the toast's close cross.
- **The demo button beside the labelled Select has a fill.** "Choose the destination" is a neutral `Button` where it was drawn like a field.
- **The paperclip means a file or an attachment.** `IconFile` wears it, and `IconCookies` borrows it until cookies get a drawing of their own.

## 🐛 Fixed

- **The More menu rule no longer says a list page has no More button.** A list keeps its actions on many rows in its More button, as the Lists section says.

## 3.8.0 - 2026-10-30

Desktop apps get a title bar of their own, and every button and Look selector in the family can now wear a glyph. On Windows and Linux the bar is drawn in the app's look, while macOS keeps its own. The Labels selector gets new glyphs and a Row height selector three of its own. Buttons that only had words get theirs, so the Glyph choice of the label setting reaches them too. Twenty-three glyphs join the assortment, four meanings move off the glyphs they shared, and `IconSignIn` turns so its arrow points into the door. `IconUnlink` and `IconSleep` join the assortment, `IconUpdate` also covers the update check, a passkey sign-in wears `IconKey`, and the Version card shows its numbers without a "v". Bars that change all the time get a class of their own. Select becomes the one dropdown that can do everything. It splits its list into groups with headings, opens submenus beside their rows, carries a glyph per option and takes one of three sizes and four widths. An outside label can name it and a long value can wrap. The wheel steps it while it has focus, it stays busy while an answer is out and shakes when one is refused. It mirrors under a right-to-left language, gives a finger taller rows and keeps still under reduced motion. The design language has a section of its own for it.

## 🧩 Adopting apps

- **Desktop window frame:** make the main window frameless on Windows and Linux and render `reference/react/WindowBar.tsx` only there, with the app's own window calls. Copy the window frame rules from `reference/tokens.css`, mark the frame that holds the rail and the content with `.glim-shell`, and size a full-height shell and anything fixed to the top edge with `--window-bar`.
- **Window glyphs:** copy `reference/react/glyphs.tsx` again, and take `IconWindowMinimise`, `IconWindowMaximise` and `IconWindowRestore` from `reference/glyphs.json` where the app has a title bar.
- **Look glyphs:** copy `IconLabelText`, `IconLabelTextGlyph`, `IconLabelGlyph` and `IconLabelReactive` from `reference/glyphs.json` again and put them on the Labels selector's segments. An app with a Row height selector takes `IconRowCompact`, `IconRowMedium` and `IconRowComfortable` for it.
- **Button glyphs:** copy `IconSignIn` from `reference/glyphs.json` again, and take the new glyphs where the app has those buttons. `reference/glyph-map.md` says which button moves where.
- **Label keys:** point retry, reload and refresh at `IconRetry` and a reset at `IconRefresh`, import and export at `IconImport` and `IconExport`, Done, Confirm and Got it at `IconConfirm`, decline at `IconReject`, apply at `IconApply` and undo at `IconUndo`.
- **Version card:** copy `reference/react/AboutCard.tsx` again. It shows "3.8.0" where the build hands it `v3.8.0`, and an app that prints a version anywhere else drops the "v" there too. The link keeps pointing at the tag.
- **What's new:** give the New button `IconWhatsNew`, with the green dot in front of the glyph.
- **Update check:** give Check for updates `IconUpdate`, and its answer `IconUpToDate` or `IconUpdateAvailable`.
- **Unlink:** copy `IconUnlink` from `reference/glyphs.json` for a button that drops a connection.
- **Sleep:** copy `IconSleep` for spinning a disk down, resting and hibernating, and keep `IconMoon` for the dark look alone.
- **Passkey:** give the button that signs in with a passkey `IconKey`.
- **Charts:** where the person picks the second series' colour, keep that colour and its fill.
- **Bars:** copy `.glim-meter` from `reference/tokens.css` and put it on every bar or meter that changes all the time, beside the class that gives it a height.
- **Tests:** run the end-to-end specs of a list in move mode with reduced motion. An app that checks rule 36 in its own code also reads Tailwind's `has-[…]` variants.
- **Selectors on a phone:** give a selector whose labels run long, such as the Labels selector, a way to set its segments two to a row below 600px: a wrapping strip that stretches its rows, each segment at `flex: 1 0 var(--seg-basis, auto)`, and `--seg-basis: calc(50% - 0.25rem)` under 600px. A label that does not fit its half wraps instead of being cut off.
- **Plugin pages:** gate the GlimStone look of a plugin page on `html.cc-popups-on`, which the companion plugin sets on every page.
- **A dropdown of the app's own** can stay. Check it against `reference/react/Select.tsx` and "The dropdown": its list takes typeahead, its rows are at least 44px on a touch screen, and it closes on the person's wheel or finger rather than on every scroll event, so a page that glides to a focused trigger does not shut the list as it opens.
- **Lists on `DropdownListbox`**, also those that draw their own trigger over it, move to `Select`. A language's flag goes in as the option's `glyph`, and the wheel comes built in. Install `@zag-js/react`, `@zag-js/select` and `@zag-js/menu`, and copy `reference/selectScroll.ts` beside the components folder.
- **A select field of the app's own** becomes `Select`, with `@zag-js/menu` installed. Stacked labels are `width="steady"`, and glyphs are the options' `glyph`. Groups and headings, a `null` value with a placeholder, `busy`, `shake`, `tip` and submenus come with it.
- **Every app:** copy the select rules from `reference/tokens.css` again. The open list is at least 13rem wide, under a narrow trigger too, at most 22rem, scrolls from 24rem and never runs past the window; this reaches the Combobox's list too.
- **Version:** copy `reference/react/version.ts` again.

## ✨ Added

- **The desktop window frame.** `WindowBar` is a strip to drag with minimise, maximise and close, and no mark or name, since the rail shows both. The page and a dialog's scrim start under the 2.5rem bar, so the window can still be moved and closed while a dialog is open. Windows 11's snap layouts do not open on the drawn maximise button.
- **Three window glyphs.** `IconWindowMinimise`, `IconWindowMaximise` and `IconWindowRestore`, drawn on the 14-unit grid and filling it like `IconClose`.
- **Three glyphs for a Row height selector.** `IconRowCompact`, `IconRowMedium` and `IconRowComfortable` are bars across the width, four close together, three, and two far apart.
- **Twenty-three glyphs for buttons that had none**, all from Streamline's free set: `IconRetry`, `IconImport`, `IconExport`, `IconConfirm`, `IconReject`, `IconApply`, `IconUndo`, `IconEmpty`, `IconForgotPassword`, `IconCompact`, `IconKeepBoth`, `IconKeepLeft`, `IconKeepRight`, `IconMerge`, `IconSendTest`, `IconStopAsking`, `IconCookies`, `IconLog`, `IconInstall`, `IconUpdate`, `IconUpToDate`, `IconUpdateAvailable` and `IconWhatsNew`. `IconUpToDate` is the cloud of `IconUpdate` with a tick, for the update check that found nothing new. `IconReject` is the thumb of `IconConfirm` mirrored to point down, and the gift of `IconWhatsNew` has its ribbon drawn as a filled shape instead of a line.
- **`IconUnlink`** for Unlink, drop a connection: Streamline's broken link, a chain with a slash through it like `IconEyeOff`, `IconKeyRevoke` and `IconShieldOff`.
- **`IconSleep`** for Sleep, spin down, rest, hibernate: Streamline's Zzz. Spin down and hibernate move to it from `IconMoon`.
- **`.glim-meter`** carries rule 37's `contain: size layout`, so a bar does not have to spell it out.
- **`check.sh` also reads Tailwind variants.** A `has-[…]` in a component's class list that tests the class or style attribute fails the check like a `:has()` in a stylesheet.
- **Move mode in end-to-end tests.** Playwright waits for a row to hold still before it clicks it, and a wiggling row never does, so those specs run with reduced motion.
- **Groups and headings.** `groups` splits the list into runs with a hairline between them, and a run with a heading is a named group for a screen reader.
- **Submenus.** An entry with `options` of its own opens them beside its row. A list with one runs on Zag's menu machine with radio items, since a listbox cannot nest.
- **Four widths.** `fill`, `steady`, `squeeze` and `hug`.
- **The wheel, built in.** A closed Select with focus steps through every option in list order, skipping disabled ones and stopping at both ends.
- **Three sizes.** `field`, `row` for a list or table row and `inset` inside another field.
- **An outside label and a long value.** `id` names the trigger for a `<label htmlFor>`, `ref` hands the caller its node, and `wrap` lets a value run onto a second line.
- **Glyphs, a placeholder, busy, shake and tip.** An option can carry a glyph, a `null` value shows the placeholder, `busy` keeps the focus and takes no input, each bump of `shake` shakes the trigger once, and `tip` gives a trigger without a label a hover bubble.
- **The framework-free mount takes groups, widths and the wheel.** `reference/select.ts` gets them too; submenus need the React component.
- **Twenty-one contract rows** for Select on the site, each a Playwright test, among them right to left, reduced motion and touch.

## 🎨 Design

- **The label glyphs are redrawn with a disc for the glyph.** Three bars stand for Text, a small disc before two bars for Text and glyph, a large disc for Glyph, and a disc with a pointer arrow for Reactive. `IconLabelGlyph` and `IconLabelReactive` take a viewBox cropped to their ink.
- **A version number has no "v".** The Version card reads "3.8.0" for the app and for GlimStone; the "v" belongs to the tag.
- **The New button wears `IconWhatsNew`.** The green dot stands in front of the glyph and still says whether anything is unseen.
- **A selector with long labels goes two by two on a phone.** Below 600px its segments stand two to a row, so four options make a grid of two by two. With its glyph, "Text and symbol" no longer fits half of a 360px row, and the Labels selector fell into a different layout from its neighbours.
- **A chart's second series keeps a colour the person picked.** The text-colour line without fill stays the rule while nobody has chosen, and a picked colour keeps its fill.

## 🔁 Changed

- **`IconSignIn` is turned half a turn**, so its arrow points into the door while `IconSignOut`'s leaves it. The turn is part of the path, so the ink box and the view box stay as they were.
- **Four meanings get a glyph of their own.** `IconRefresh` marks a reset to the default, and trying again, reloading and refreshing wear `IconRetry`. `IconUpload` and `IconDownload` move files, while `IconImport` and `IconExport` read in and write out. `IconCheck` keeps a test and its success, and `IconConfirm` takes Done, Confirm and Got it.
- **`IconCompressAuto` means Automatic, the app chooses.** The magic wand covers the compression the tool picks and the order an app picks for its providers. The name stays, so apps that generate from the list keep working.
- **Existing glyphs name their new buttons.** The meanings of `IconAdd`, `IconClose`, `IconPencil`, `IconTrash`, `IconPlay`, `IconForward`, `IconKey`, `IconKeyRevoke`, `IconGear`, `IconSliders`, `IconCode`, `IconApp`, `IconShieldOn` and `IconShieldOff` now cover buttons such as Create, Dismiss, Rename, Set password and Variables.
- **`IconUpdate` means Fetch an update, check for one, update now.** The check answers with `IconUpToDate` or `IconUpdateAvailable`.
- **Three meanings widen.** `IconStar` also marks a favourite, such as Community Applications' spotlight and a Favorites tab, `IconCode` also opens a console, and `IconKey` also signs in with a passkey.
- **The caption table gives more meanings their own glyph.** Apply, confirm, check, reset, restore, clear, install, import, export, update, retry and the log no longer share a drawing with a neighbour.
- **A plugin page names `html.cc-popups-on`** as the class that turns its GlimStone look on.
- **The list opens on the side the trigger's text starts from**, and ends where the trigger ends or opens above where that does not fit. It used to take the trigger's exact width.
- **A wheel or a finger moving the page past the open list closes it, as a resize does.** The page's own scroll events do not, since the list follows its trigger.
- **`value` can be `null` and `options` is optional** next to `groups`. Both widen the types, so existing call sites compile as they are.

## 3.7.0 - 2026-10-27

Nine findings from restyling a host's own pages. Two rules keep a live page fast, the tooltip leaves structure alone, the label engine reaches buttons the app does not own, a move mode wiggles, and the glyph set grows by six and redraws its grip. A star marks the default entry and a card's own buttons move to its foot. What's new shows one card per release, and a number field that React hides no longer blanks the page.

## 🧩 Adopting apps

- **Stylesheets:** rewrite every `:has()` that tests `[class…]` or `[style…]` to test a class by name, and give every bar or meter that changes all the time `contain: size layout` and a real height.
- **Tooltips:** copy `reference/tooltip.ts` again. A `title` on a table, a row group, a card or a section stays where it is.
- **Glyphs:** copy `IconGrip` from `reference/glyphs.json` again, and take `IconMove`, `IconCompute` and the four label glyphs where the app has those meanings.
- **Move mode:** copy the `--motion-row-wiggle-*` dials at every level, the keyframe `glim-row-wiggle` and the `.glim-move-mode` rules from `reference/tokens.css`, and put `.glim-move-mode` on a list while its rows can be reordered.
- **Charts:** draw a second series as a line in the text colour without fill.
- **Badges:** move a status that belongs to a name off the picture and into its own badge before the name.
- **Default entry:** copy `IconStar` from `reference/glyphs.json` and put it on the badge that marks the default entry and on the button that makes an entry the default.
- **Cards:** move the buttons that act on a whole card into one row at the card's foot, aligned to the end. Buttons in a row stay where they are.
- **Number fields in React:** render the input inside your own `<span class="glim-num-wrap">`, copy `reference/numberField.ts` again and keep attaching `attachNumberSteppers` to the input. The helper then leaves the input where it is.
- **Version:** copy `reference/react/version.ts` again.

## ✨ Added

- **Rule 36: a `:has()` never tests the `class` or `style` attribute.** Chrome then restyles the whole page whenever a class or an inline style changes anywhere. On a host dashboard that animates its CPU bars through inline styles, rewriting those rules took the total blocking time from 8.4 s to 12 ms. `reference/react/check.sh` now fails on such a `:has()` in `reference/`.
- **Rule 37: a bar that changes all the time is contained.** `contain: size layout` keeps a frame's change inside the bar, where Firefox would otherwise lay out every ancestor again. On the same dashboard that took the blocked time from 140 ms in every second to 0 to 4 ms.
- **The label engine on markup the app does not own.** The glyph is a background layer of the host's button in the button's own ink, the input stays the real control, a renamed input is followed through its own `value` setter, and a caption the table does not know keeps its words. The section carries a table of a host's English and German captions.
- **Move mode.** While a switch keeps a list sortable, its rows wiggle a fraction of a degree, out of step with their neighbours, and the row in hand holds still. Three new motion dials carry it at every level, and nothing moves at `off` or under reduced motion.
- **A grip badge for a row that drags whole**, and a folder picture of three filled shapes that opens under the pointer.
- **`IconStar` for the default.** Tabler's filled star marks the entry that is used when nothing else is named, such as the sign-in a login uses unless another one is picked.
- **Six glyphs.** `IconMove` is `IconMoveUp` turned to point right, `IconCompute` is a calculator, and `IconLabelText`, `IconLabelTextGlyph`, `IconLabelGlyph` and `IconLabelReactive` are the four choices of a Labels selector.

## 🎨 Design

- **A status that belongs to a name is a badge before the name.** It matches the name badge's height and shape and keeps the state's own colour in every colour mode. A shield on the corner of a folder picture, and then on its front, said something only through its shape.
- **A chart's second series is a line in the text colour.** The first keeps the accent and its fill. A paler accent beside it could not be told apart.
- **A card's own buttons stand at its bottom right.** Actions for the whole card, such as "Add storage location" or "Add sign-in", go in one row at the card's foot, aligned to the end, where a window keeps its buttons too. A button that acts on one row stays in that row.

## 🔁 Changed

- **`IconGrip` is two columns of three dots**, the common drag handle, in place of Streamline's `hand-grab`.
- **What's new shows one card per release.** The window lists a card for every release since the one the browser saw before, newest first. Each card is a sub-card with the version as its badge, the release notes always open, and that release's changes grouped by page. The tabs and the button for the notes are gone.
- **The dots cover every release since the last one seen.** Each change belongs to the release that brought it, so an update over several releases marks all of them.
- **Every new feature gets a dot.** Each feature a release lists under Added has an entry. A change that no page shows has its dot in the window only and counts as seen once the window closes.

## 🐛 Fixed

- **A title on structure is no longer turned into a bubble.** `wireTooltips()` took the `title` of anything under the pointer, and on a host dashboard that was the key each tile is saved under, so a pointer resting on a tile while the page started left the tiles empty. It now takes the `title` of controls only.
- **Hiding a number field no longer blanks a React page.** The steppers moved the input into a span of their own, and React later looked for it in its old place when the field went away while its row stayed. A wrap the host draws itself is used as it is, so nothing moves; a bare input is still wrapped as before.

## 3.6.0 - 2026-10-16

GlimStone gets a site, and its components get behaviour contracts: which keys do what, where focus goes and what a screen reader hears, each row tested on every push. Select, Combobox and Slider arrive on Zag's state machines, and ConfirmDialog ships with the hook that gives it Escape and a focus trap. Smaller rules give the Version card one button and the Look settings their glyphs, and cover a phone app's own screen header, the removal of something that keeps state, a narrow web bottom bar and an Info tab in a simple app's Settings.

## 🧩 Adopting apps

- **Select:** replace DropdownListbox with `Select`. Install `@zag-js/react` and `@zag-js/select`, copy `reference/react/Select.tsx` and the select rules from `reference/tokens.css` (`.glim-field-label` through `.glim-select-empty`). A plugin page without React uses `reference/select.ts`.
- **Confirm:** copy `reference/react/useConfirm.tsx` and call `await confirm(question)` where the app has its own hook. The app's own confirm hook or window can then go, or keep only what goes beyond it, such as a phone sheet.
- **Button:** copy `reference/react/Button.tsx` again.
- **Glyphs:** copy `reference/react/glyphs.tsx` again.
- **Version card:** keep one button before "Check for updates". An app that marks its changes shows "New · n", which opens the window on Changes while anything is unseen and on Release notes otherwise; an app without marked changes shows "Release notes" alone. `InfoVersionCard` draws "Release notes" only when `whatsNew` is absent.
- **Look settings:** put `IconThemeSystem` on the System segment of the Design selector, the four corner glyphs on the Corners selector and the four motion glyphs on the Motion selector. Copy them from `reference/glyphs.json`.
- **Removal:** where removing an object would also drop the state it keeps, keep the state and offer deleting it as its own confirmed action.
- **Bottom bar:** below 45rem, show glyphs only in the web bar whatever its axis says, with the page name as `aria-label` and in the tip bubble, and the glyph at 28px.
- **Settings of a simple app:** add an Info tab after App, holding the Version, Help and About cards; the About card leaves General.
- **Version:** copy `reference/react/version.ts` again.

## ✨ Added

- **The site.** [junkerderprovinz.github.io/glimstone](https://junkerderprovinz.github.io/glimstone/) shows every component live under every look a user can pick, with its source, its props read from the code and its rules. It is built from `reference/` itself, so it cannot drift from what an app copies.
- **Behaviour contracts.** Every interactive component has a table of what it does for the keyboard, the focus and a screen reader, following the WAI-ARIA Authoring Practices. Each row is a Playwright test that drives the live component on every push, and the site prints the result beside the row.
- **Select, Combobox and Slider.** Built on Zag, the state machines under Ark UI, which also run without a framework. Select picks from a short list, Combobox filters a long one as somebody types and says so when nothing matches, Slider sets a value on a range and reads it out in words.
- **useConfirm.** The hook ConfirmDialog was always meant to have: a portal, Escape from anywhere, a Tab trap and focus back to the control that asked.
- **Nine glyphs for the Look settings.** `IconThemeSystem`, a ring with one half filled, stands for System beside the moon and the sun. Four frames show the corner shapes Round, Soft, Square and Leaf, and one line that swings further at each step shows the motion levels Off, Subtle, Wild and Storm.
- **Removing something that keeps state keeps the state.** Taking away a sync job leaves its record of how both sides looked at the last run in place; deleting that record is a separate action with its own confirmation. Added again, the job still knows what was in sync.

## 🔁 Changed

- **DropdownListbox is deprecated.** It leaves the trigger to the caller, so it cannot keep focus there or offer typeahead. It stays until every app has moved to Select.
- **A narrow web bar shows glyphs only.** Below 45rem a fifth of a phone holds no page name in German, Greek and many other languages, and a bar that switched by language would look different on the same phone. From 45rem on the axis decides again. A German name such as Wiederherstellung ran into its neighbour.
- **A simple app's Settings get an Info tab.** It is the Info tile of a Settings made of tiles, so it comes last and holds Version, Help and About in that order.
- **The Version card carries one button.** "New · n" opens the window on Changes while something is unseen and on Release notes otherwise, and after an update the window still opens by itself on the notes. The separate "Release notes" button is gone where the app marks its changes.
- **A phone app's native header may name the screen.** It shows the same name as the screen's tab in the bottom bar and does not count as a page heading. On the web, rule 30 stands as it is.

## 🐛 Fixed

- **A busy button says so.** It sets `aria-busy`, so a screen reader hears that it is working instead of only seeing a spinner.
- **The mark's SVG files are valid again.** The master leaves out `x` and `y` where they are 0, and the generator turned the missing value into `NaN`. Renderers fell back to 0, so nothing looked wrong, but three stones in `logo.svg`, both marks and both banners carried an invalid coordinate.

## 3.5.0 - 2026-10-13

What a redesign and a finished login settled, written down so the next app can follow them. The Info tile puts Version first, the Version card gains Release notes and a counting New button, and the Help card a Manual button in the README's yellow. Dropdowns stand beside their labels, every page gets a search button and every picker window has one shape. Pages and windows run the full width, selectors wear their own colours under rainbow, and a fill level sloshes. A new section, "The first way in", gives every app the same password rules, the same reset through the container log and the same line between the owner's browser and a paired phone.

## 🧩 Adopting apps

- **Info tile:** show Version, Help, then About, and remove the What's new card.
- **Version card:** add "Release notes" and, if the app marks its changes, a "New · n" button after it, so "Check for updates" stays last. Both open one window, "New in x.y.z", with the release notes and the changes as two tabs. `InfoVersionCard` takes `onReleaseNotes` and `whatsNew`.
- **What's new:** in the list of changes, replace the switch for the dots, the count line and the two buttons with one toggle that reads "Mark all as seen · n" or "Show all again · n".
- **Help card:** an app with a handbook adds a "Manual" button between Email and the bug report. Pass `manualUrl` to `InfoHelpCard`, or set `brand="docs"` and `markClass="glim-docs-mark"` on your own button, with `MANUAL_SVG` from `appMarks.ts` as its mark. From `reference/tokens.css` take the `--brand-docs` values, `.glim-docs-mark`, `.glim-tile-docs` and the rules that open the book on focus and under a finger.
- **README buttons:** copy the `.glim-readme-btn-mark` and `.glim-readme-btn-text` rules from `reference/tokens.css` again, and the house-mark rules after `.glim-mark-hover`.
- **Selectors:** under rainbow, give each selector on a page its own colour, and offer System beside Dark and Light in the Design selector.
- **Settings rows:** move every dropdown and one-line field beside its label. A list, a text area or a code editor keeps its label above it.
- **Search:** turn every search on a page into a Search button that becomes the field when pressed. The settings search, the command palette and the search in a picker window stay fields.
- **Grids:** take the card away from around a grid of cards.
- **Picker windows:** build every picker window the same way: 48rem wide, groups under an eyebrow, three tiles to a row in `.glim-provider-pick` from `reference/tokens.css`, an open search at the top right and only the way out in the button row. Keep the window's height while a search narrows the tiles.
- **Full width:** remove any width cap from pages and window bodies, settings included, and give a field in a row its own width instead. Put the floating actions in the window's bottom right corner and a window's actions in its foot, at the end of the row.
- **Pairing page:** if the app pairs instances, build the card for this instance from setting rows and pick the relay from one well of four segments.
- **Fill levels:** copy the `--motion-slosh-*` dials at all four motion levels, the `glim-slosh-*` keyframes, the resting rules and the rules inside the no-preference gate. Then put the classes on the vessel and on any bar that shows a fill level.
- **The first way in:** work through the checklist at the end of the section, one line per rule, and keep a test for each that fails without its guard.
- **Login:** put a quiet "Forgot password?" button at the foot of the sign-in form. Show the reset form only once the code is in the container log, and after the reset show the page that lists what it removed.
- **Reset tip:** the code field's (i) names where the log is, how long the code lasts, a log viewer people actually run, and what the reset removes.
- **Phone pairing:** add the card with its one switch under Settings, Security, and answer a refused call from a paired session with the window and its "Sign in here" button.
- **Server:** check the session epoch, the throttles, the JSON-only writes, the allow list for paired sessions, restores and deletes against the section's rules.
- **Version:** copy `reference/react/version.ts` again.

## ✨ Added

- **A new section, "The first way in (password, reset and sessions)".** It sits before "The second way in", and each links to the other. Its rules are grouped by password and session, forgot password, requests and origin, device and phone sessions, group members, restoring the app's own settings, and deleting data.
- **Forgot password, through the container log.** The code is 12 characters, valid for 10 minutes, survives wrong guesses and appears nowhere but the log. The reset ends every other session, turns two-factor authentication off, removes passkeys, revokes tokens and keys and switches phone pairing off, and the page after it says which of these happened.
- **The wording of the reset tip.** It says plainly who can reset: anyone who can read the container log, named in terms the reader recognises.
- **Phone sessions.** The pairing card and its switch, the allow list a paired session is held to, the scrubbed read routes, and the refusal window with "Sign in here".
- **A checklist at the end of "The first way in"**, one line per rule.
- **A manual is a button.** An app with a handbook puts a "Manual" README button between Email and the bug report, with "Open" as its second line. It opens the documentation in the browser and wears the book and the yellow of the README's docs button, deepened on the light theme. `InfoHelpCard` draws it from `manualUrl`.
- **The manual's book.** `IconManual` and `IconManualOpen` join the glyph set. `MANUAL_SVG` in `appMarks.ts` pairs the README's closed book with `IconManualOpen`, so the book opens under the pointer, under a finger and on focus, like the mail button's envelope.
- **Release notes and New on the Version card.** "Release notes" opens a wide window with the notes of the running version. In an app that marks its changes, "New · 5" counts what is still unseen and opens the same window on the list of changes.
- **Rule 35: a dropdown or a one-line field stands beside its label.** A list, a text area or a code editor keeps its label above it.
- **A section on search, "Every other search".** A search on a page starts as a Search button, turns into the field when pressed and turns back once it is left empty. The settings search, the command palette and the search in a picker window stay fields.
- **A section on windows.** A window's content is as wide as the window, and its actions stand in its foot, at the end of the row.
- **A section on the pairing page's cards.** The card for this instance is made of setting rows, and the relay is picked from one well that hugs its four segments.
- **Text inside a picture is outside the type scale.** Text drawn in an illustration or a scene SVG uses the picture's own units, because it scales with the picture.
- **A fill level sloshes.** The liquid in a vessel tilts from wall to wall, a crest runs up the wall it leans toward, and bubbles rise and pop. A bar that shows a fill level sloshes at its end. The motion setting sets how lively it is, and at "off" or under reduced motion the liquid rests level.
- **A packet arriving splashes.** In a transfer flow the liquid kicks up the wall where a packet lands and settles back into its slosh.

## 🎨 Design

- **Every selector wears a colour of its own under rainbow.** The selectors on a page count through the palette in the order they stand, so four selectors in one card show four colours instead of one. This reverses the rule that a selector wears its card's hue.
- **The Design selector offers System** beside Dark and Light, on the web and in a phone app. Without it a choice, once made, could not go back to following the device.
- **A grid of cards stands on the page.** A card around the cards framed the same thing twice.
- **The README button's mark starts 0.875rem from the edge and its text at 3.3125rem.** That is where the README's own buttons put their mark, and the text keeps the same distance from it.
- **Every picker window has one shape.** It has three README tiles to a row on the window's own surface, an open search field at the top right and the way out at the end of the button row. `.glim-provider-pick` lays out the tiles.

## ⚡ Improved

- **"The second way in" points to the password and the reset** it builds on.

## 🔁 Changed

- **Pages and windows run the full width.** Settings pages lose their 880px cap and end at the same edge as the overview and the lists. The floating actions stand in the window's bottom right corner.
- **The What's new card is now a "New · n" button on the Version card.** The release notes are the other tab of its window.
- **The list of changes has one toggle.** "Mark all as seen" and "Show all again" take turns on one button with a count, in place of the switch for the dots, the count line and two buttons.

## 🐛 Fixed

- **The Info tile listed its cards in the wrong order.** The doc and `InfoTile` both put About first. They now read Version, Help, About.

## 3.4.0 - 2026-10-10

The last rounds of the redesign move into the language. Illustrations get their rules, the green dots lead to a change and go when they are clicked, an overview opens on about five cards, and lists, pickers and the rail each gain a few. The reference code is unchanged.

## 🧩 Adopting apps

- **Overview:** show about five cards at first and keep the rest under Customize. Take every count from one function, and let the cards fill each row at one height.
- **Lists:** put Filter, Sort and Search above the list's card and name the card after the chosen tile. Fill a row's glyph tile with the accent while the row is hovered, focused or picked. A list of things that run shows its last fourteen runs as a strip, followed by one status.
- **Navigation:** a page pinned to the rail leaves only its switches and an "Open" row on its settings tile. Give a count in the rail the colours of its entry's glyph.
- **What's new:** put a dot on every link that leads to a change, hide a dot when it is clicked and remember that, and add "Show all again" and "Mark all as seen" to the list.
- **Illustrations:** move everything that travels at one speed, draw the details inside a filled shape as cut-outs in the surface colour, and keep a selector to the plain controls beside a picture that replaces them.
- **Pickers:** show the form in the picker's own window with Back and Save, and show the logos on a picker of brands.
- **Cards in a grid:** keep them compact and at one size, and open their details in a window.
- **Version:** copy `reference/react/version.ts` again.

## ✨ Added

- **Each kind of fact has its kind of picture.** A flow for a path between places, a timeline for what is kept, rings for progress and learning, a vessel for a fill level, a curve over a band for a value against the usual, a net for a group of servers and a scene of stations for a process.
- **A picture that replaces switches is the control.** Every line of the flow is a switch, and "Graphic / Switches" brings back the plain matrix.
- **Everything that travels moves at one speed**, stays visible on the way, and a station it passes answers.
- **Details inside a filled shape are cut-outs** in the colour of the surface behind, so they hold under every accent and under rainbow.
- **A picture reads the app's data** and redraws when the data changes. The app's own mark stands for the app, a station waits in grey until its turn, a scene plays the chosen option, and a status ring becomes a progress ring while work runs.
- **A dot on every link that leads to a change.** The rail entry, the settings tile, the row and the tab on the way say "This way to 2 changes".
- **A click hides a dot.** The change counts as seen, a dot on the way goes once everything behind it has been seen, and the "New" list has "Show all again" and "Mark all as seen".
- **A count in the rail wears its entry's colours**, and the two swap on the active entry.
- **A row's glyph tile fills with the accent** while the row is hovered, focused or picked.
- **The last runs as a strip.** Fourteen squares and one status stand on the right of a row, and the rest moves into the info bubble beside the name.
- **Filter, Sort and Search above the list's card**, whose notch names what the chosen tile shows. Tiles stand centred in their bar and become chips on a phone.
- **The moments of one object on a rail.** A vertical list with the newest at the top and a handle that drags from one to the next.
- **Cards in a grid.** Compact cards of one size, details in a window, and switchable roles as tiles that fill when on and show "Request sent" while they wait.
- **The picker's window shows the form**, and a picker of brands shows their logos.
- **A card of exceptions lists only what differs** and goes when nothing does.
- **"Don't ask again"** in a confirmation for a routine step, with the same switch in the card the setting belongs to.
- **Overview cards count the same way**, fill each row at one height, and two views of one thing share a card with a selector.
- **The sidebar switch works at any time**, and switching a module on pins its page once.

## 🔁 Changed

- **An overview opens on about five cards.** It used to show every card at first, which put the same facts on the page two and three times.
- **A page pinned to the rail is set up there.** Its settings tile keeps the switches and an "Open" row in place of a second copy of the whole page.

## 3.3.0 - 2026-10-08

The reference code follows the rules 3.2.0 wrote down. Under rainbow, text keeps the single accent while glyphs take their position's hue. The tokens carry the five type sizes, filled buttons and clickable badges hover by a colour step instead of `opacity`, and the About card becomes the Info tile with About, Version and Help.

## 🧩 Adopting apps

- **Tokens:** copy `reference/tokens.css` again. Merging by hand, add `--accent-glyph` beside `--accent-ink`, the `:root, [data-theme]` block with `--accent-hover` and `--status-{ok,fail,warn}-hover`, and `--text-status`, `--text-title`, `--text-subline` and `--text-meta` beside `--text-body`, with `--text-heading`, `--text-dense` and `--text-caption` pointing at them. In the three rainbow blocks, replace the `--accent-ink` lines with `--accent-glyph` and add `--accent-hover` to `[data-rainbow] .glim-hue`.
- **Tailwind:** copy `reference/tailwind-theme.css` again. It adds `accentGlyph`, `accentHover` and `status{Ok,Fail,Warn}Hover`, maps the type scale to `text-status`, `text-title`, `text-body`, `text-subline` and `text-meta`, and stops redefining `--color-accentInk` under `.glim-hue`.
- **Glyphs under rainbow:** a line-drawn glyph that should take its position's hue reads `--accent-glyph` or `text-accentGlyph`. Text stays on `--accent-ink`.
- **Buttons:** copy `reference/react/Button.tsx` again, or replace each `hover:opacity-90` in its tone table with `hover:bg-accentHover`, `hover:bg-statusOkHover`, `hover:bg-statusFailHover` or `hover:bg-statusWarnHover`.
- **Badges:** copy `reference/react/Badge.tsx` again. Merging by hand, take its `HOVER_CLASSES` table in place of `hover:opacity-80` on badge buttons and links, and `disabled:pointer-events-none` in place of `disabled:hover:opacity-50`.
- **Info tile:** copy `reference/react/AboutCard.tsx` and render `InfoTile` as the last settings tile, with every version in `rows`, an `updateCheck` and `onBugReport`. Register glyphs for `about.checkUpdates`, `about.upToDate`, `about.updatesFound` and `about.checkFailed`. `AboutCard` still takes its 3.2.0 props and lays them out as the three cards.
- **Version:** copy `reference/react/version.ts` again.

## 🎨 Design

- **The Info tile in the reference.** `InfoTile` renders the About, Version and Help cards in that order, and each is exported on its own as `InfoAboutCard`, `InfoVersionCard` and `InfoHelpCard`.
- **The Version card.** Every version is a row with its name, an optional sub-line and its number, which links to the release page where one exists. "Check for updates" at the bottom turns green with "Up to date", orange with the number of updates, or red with a shake when the check cannot run.
- **The Help card.** The report sentence stands above GitHub, Email with the envelope and a Bug report button with "Download" as its second line.

## ⚡ Improved

- **Filled buttons hover by a colour step.** The accent, ok, danger and warn tones mix 15% toward the theme's text colour, lighter on dark and darker on light. Under rainbow the accent button steps from its own hue.
- **Clickable badges hover the same way.** A badge that is a button or a link steps its own background: a wash mixes 12% of its ink into itself, a neutral badge moves up to surface3, and a heading badge or an icon-only active badge takes the accent's hover step. A muted badge has no background, so its text darkens or lightens to the full text colour.
- **The type scale works as Tailwind utilities.** `reference/tailwind-theme.css` maps every size, and `check.sh` checks the components' size utilities against it.

## 🔁 Changed

- **Rainbow never colours text in the reference either.** `--accent-ink` and `text-accentInk` keep the single accent inside a hued subtree, and `.glim-house-mark` reads `--accent-glyph`, which takes the position.
- **Five type sizes in the tokens.** `--text-heading` resolves to 22px and `--text-dense` and `--text-caption` to 12px. The eyebrow, the info bubble, the colour picker's hex field and small badges move from 11 to 12px.
- **The give row ends the About card** and takes no space below it.

## 3.2.0 - 2026-10-08

A full redesign becomes the standard. Its rules for structure, navigation, lists, page actions, wording, narrow windows, first start and what's new move into the language. Warnings turn orange, the type scale has five sizes, Settings ends in an Info tile, and row buttons, selectors, sub-cards, the settings search and illustrations follow the redesign. The glyph set holds one standard drawing per meaning, 116 of them in `reference/glyphs.json`, and the App tab follows the README's download rows.

## 🧩 Adopting apps

- **Tokens:** copy the `--status-warn-*` values from `reference/tokens.css` again, in all three theme blocks. Move every text to one of the five sizes 12, 13, 14, 16 and 22px.
- **Structure:** replace every fold, accordion and Simple/Advanced switch with sub-cards, cards of their own or a sheet. Remove page headings and info strips, merge one-row cards, and keep each fact and each setting in one place.
- **Buttons:** leave one filled accent button per view, the floating page action or a dialog's main button. Give the accent-filled button a hover step without `brightness()` or `opacity`, and every button a `.97` press.
- **Lists:** show row buttons on hover and focus (always on touch screens), put Filter, Sort and Search in three buttons, and make the whole row the link. Pick rows with the round selection mark, never a checkbox.
- **Navigation:** cut the rail to about five entries and give every module a settings tile with "Also show in the sidebar". Put Sign out above Settings in the rail and the page's main action in the bottom right corner.
- **Settings:** set selectors in settings rows compact at the row's end, and show the settings search only on a second upward push at the top, or with / and Ctrl+K. Replace the About card with an Info tile holding About, Version and Help.
- **Rainbow:** keep accent-coloured text on the single accent inside a hued subtree, and fill a chosen selector segment with its card's hue.
- **Glyphs:** copy `reference/glyphs.json` and `MAIL_SVG` from `reference/appMarks.ts` and generate the app's glyph file from them at the app's own size. Each viewBox is cropped to the ink, so an app that wants air around its glyphs widens it around the centre. Rename components to the names in `reference/glyphs.md` and mark a row in `reference/glyph-map.md` as standard once the app renders its drawing. A Retention tab wears `IconTabRetention` while Prune keeps `IconPrune`, Save wears the new `IconSave` without the Vecteezy attribution, and a mail button shows `IconMail` at rest and `IconMailOpen` under the pointer or a finger.
- **App tab:** put the cards in the README's order, the server or desktop card first, then the phone card, the browser extension, and anything without a README row last. A phone app lists the server before the desktop app.
- **Pairing:** an app whose pairing page lists the found instances under the words moves them to a view of their own with only Add and Cancel.
- **Reference code:** the React reference and `reference/tokens.css` still carry the old type sizes, an `opacity` hover on the accent button, text coloured under rainbow and the About card. They follow in 3.3.0.

## ✨ Added

- **No ellipsis on actions.** Buttons, menu items and options end without "…"; status text and search placeholders keep it.
- **Days spelled out.** *Sonntag, 04:10 Uhr* and *Sunday, 04:10* wherever there is room; pills, logs, charts and fields keep the short form.
- **Cards keep the height of their tallest choice**, so a picture beside switchable text stays put.
- **Overview cards are resizable** in thirds and 20px steps, scroll below their badge and start out all shown.
- **An export names its folder** and file names before it writes, with plain format names.
- **Old page names stay findable** in the settings search, hyphens ignored.
- **App tab cards show their version** as a link to the release.
- **Nothing expands in place** (rule 26). No accordion or "Advanced" fold; a row that used to expand opens a sheet.
- **No Simple/Advanced switch** (rule 27). Everyday things stand on the page, details on the object's page, rare things in their own card and rare actions in the More menu.
- **Every fact once per view, every setting in one home** (rules 28 and 29). Other places link to it; a module's on/off switch is the one exception.
- **No page headings and no info strips** (rules 30 and 31). A page starts with its first card or selector.
- **A card holds at least two rows** (rule 32), and its title names the group instead of repeating a row or the tab.
- **The normal case is quiet** (rule 33): success is a small green dot, coloured pills are for deviations, and a normal state is not shown.
- **Options of one action are asked in its window** (rule 34), not kept on a settings page.
- **A long explanation hides behind a button** beside its control and opens a window.
- **One topic per settings tile.** A topic with enough settings gets its own tile.
- **Navigation and modules** (new section). The rail holds about five entries; a module's page is always a settings tile that "Also show in the sidebar" only adds to the rail; one page renders the same through both doors; a module that is off still answers with an empty state; Sign out stands above Settings in the rail.
- **The phone bar keeps four destinations and More**, which opens the rest as a sheet.
- **The content column** (new section). The content starts at the same x on every page, and settings form pages are capped at 880px.
- **Lists** (new section). Category tiles select instead of hiding, a tile's action covers what it shows, and Filter, Sort and Search are three equal buttons. The whole row opens its object, a row carries only its name and badges in one style, rows share one height, a count badge leads to what it counts, and an optional column appears only while the list is sorted by it.
- **Multi-select like a file manager**, with Ctrl+click, Shift+click and Ctrl+A, and a context menu on right-click.
- **A flat header on an object's page**: glyph, name, one state line, status and actions in one row.
- **Page actions** (new section). The page's main action floats at the bottom right, aligned with the content's edge, never repeated in a card, with 96px of room below the last row. On a phone it shows its glyph above the bottom bar.
- **The More menu** holds rare and dangerous actions and says "More"; two actions are two buttons.
- **Wording** (new section). A button never repeats its row's label; everyday words replace jargon; one word per thing in a glossary; noun titles; one status vocabulary; settings name the window, not the device; a renamed page redirects; Reset is called Reset; parallel options get parallel sentences.
- **The settings search reaches into the bubbles** and every object and storage page, and / or Ctrl+K opens it.
- **Defaults and exceptions** (new section). The default stands once and only the exceptions as rows; changing a default reaches everything that follows it; an inherited value is shown locked with an override and a way back; named presets with Custom replace raw fields.
- **A stored secret is a row** with "Saved" and "Change"; the field appears only while it changes.
- **A schedule is edited from its sentence**, a button that opens the editor in a popover.
- **The overview opens with a status head** of fixed states, and a warning is never rounded up to "all good".
- **A neutral button's glyph takes the button's ink.**
- **Switching something on is one click** and opens no window.
- **Pickers and wizards** (new section). A big picker is one window with groups and a search button at the top right; a wizard names its steps; the app offers what it found before asking to type.
- **A destructive choice preselects the safe option, and a finding offers its fix first.**
- **Narrow windows** (new section). Dialogs become bottom sheets, and switches and short selectors stay in their row.
- **First start and what's new** (new section). First start is a welcome page with three steps to the first backup and no count badges in the rail. After an update glowing green dots mark what changed, listed under "New (n)", and only the latest update's dots show.
- **Pairing is a settings tile of its own**, after Instances.

## 🎨 Design

- **A magnifier with a tick for Integrity.** `IconTabIntegrity` is the search lens with a tick inside instead of a shield, so checking reads as looking closely and never as search.
- **A lifebuoy for Recovery.** `IconTabRecovery` is new: a lifebuoy in one ink for the Recovery tab and rail entry, two thin rings joined by four bands.
- **One drawing per meaning.** Section 4 of `glyphs.md` lists every glyph with its meaning and source, in three groups: actions, navigation and Settings tabs. Most come from Streamline's free set, a few from Font Awesome Free, Material Design Icons, Tabler and the apps' own drawings, and any source needs an open licence.
- **Drawn for GlimStone.** A heavier plus and cross, a check, an open padlock, a shield with a tick and a struck-through one, `</>`, three sliders for General, and mirrored arrows for Jump to the start and Move down one. All are filled shapes on Streamline's 14-unit grid.
- **More meanings with a drawing of their own.** Paste, sort direction, up one folder, health, queued, the time left on a captcha and Resolvers no longer borrow another meaning's glyph.
- **Save is Material Design's floppy.** `IconSave` is `content-save` from Material Design Icons (Apache 2.0). Vecteezy's drawing came under a licence that is not open, and F-Droid lists an app that ships it with the NonFreeAssets anti-feature.
- **An archive box for Retention.** `IconTabRetention` is Font Awesome's `box-archive` and names the place where an app sets how long its backups are kept. `IconPrune`'s shredder means throwing away, so it stays with Prune.
- **The mail pair.** `MAIL_SVG` pairs the standard envelope at rest with Material's open one under the pointer, each in the box cropped to its own ink so the two read the same size.
- **The eye and the shield.** `IconEye` and `IconEyeOff` are Streamline's `visible` and `invisible-1`, and the Security tab wears `shield-1`.
- **Brand marks where they belong.** Buy Me a Coffee's mark stands only on the button that leads there, reCAPTCHA's only where a captcha is the subject.
- **The glyph map is complete.** Every row in `glyph-map.md` names the component each app renders today and whether it is the standard drawing yet, and the file says where each app generates its glyphs.
- **The App tab follows the README.** Its cards stand in the order of the README's four download rows (server, desktop app, phone app, browser extension), and the buttons in a card keep the order of their row. Whatever the README has no row for, such as a bookmarklet, comes last.
- **What the words found gets a view of its own.** After Pair the pairing page shows only the instances on the relay, "Add all n" and a quiet Cancel back to the words, so nobody has to guess which of the page's buttons comes next.
- **Every button gives way on press**, scaling to `.97` on the web as it already did on a phone.
- **Illustrations** (new part of "The motion engine"). SVG with SMIL and Web Animations, no library. An explainer scene uses the real controls and clicks before its result shows, a finished pairing gets a ring and confetti, and a check made of parts checks each in turn.

## ⚡ Improved

- **One filled accent per view** (rule 3). It is the floating action or a dialog's main button, and every button inside a card is secondary.
- **Every button answers hover** (rule 21), the accent-filled one included, through an accent step instead of `brightness()` or `opacity`.
- **The settings search waits for a second push at the top.** The page remembers since when it has rested there, about 250ms, because Chromium scrolls before the wheel event arrives.

## 🔁 Changed

- **Row buttons appear on hover and focus** (rule 6). Touch screens keep them visible, and rule 16 still applies. Replaces "every action on a row is visible at rest".
- **Five type sizes**: 12, 13, 14, 16 and 22px for notch and meta, sub-line, body, emphasised title and status line. Replaces 20, 14, 12 and 11px.
- **Warnings are orange**, `#FF832B` dark and `#ba4e00` light, so yellow only means "act here" or "chosen".
- **Sub-cards group content inside a card** (rule 1): a flat inset group in surface2 at the card radius with a small uppercase title. A card inside a card is still not allowed.
- **Selectors in settings rows stay compact** at the row's end with the label at its start. A selector with the card to itself still spans the card.
- **A chosen selector segment wears its card's hue** under rainbow; the segments own no positions of their own.
- **List selection is the round selection mark**, filled with the accent and a tick, shown once something is selected or on hover. It replaces checkboxes in lists.
- **Illustrations may animate**, some in a loop; reduced motion and the `off` level get a still frame.
- **The About card becomes the Info tile**, the last in Settings, with About, Version (every version as a row with its release link and "Check for updates" at the bottom) and Help (GitHub, Email and a bug report download). No licences page.
- **Rainbow never colours text.** Glyphs, badges, switches, primary buttons and active surfaces take the hue; accent-coloured text keeps the single accent.

## 3.1.0 - 2026-10-01

A settings area with many pages can stand its tabs in a column of tiles beside the content, and the search over all of Settings shows only when somebody scrolls up for it. A button that runs a test shows its verdict on itself, and the closed envelope on the About card's mail button sits in the middle of its button. Phone apps share one pairing page, one scanner and one settings page and answer every press on a touch screen, and a new file maps every glyph to the component each app renders, with one eye for all of them. The design language also says where the switch for automatic updates belongs and which giving windows a phone keeps in the app.

## 🧩 Adopting apps

Copy `reference/react/Button.tsx` and `reference/appMarks.ts` again. Merging by hand, add `ok: "bg-statusOkSolid text-carbon-background hover:opacity-90"` to the button's tone table and `"ok"` to `ButtonTone`, change both viewBoxes of `MAIL_SVG` to `2 2.32 20 19.36` and give its hover `<svg>` `overflow="visible"`. A Test connection button then turns `ok` or `danger` with its answer and changes its word and glyph with it, instead of a coloured word elsewhere in the form. Move a switch for automatic updates to the General tab if it stands anywhere else. An app whose settings strip wraps into several rows moves its tabs into a column of tiles beside the content ("Vertical tiles"), and an app with a search box above its settings pages renders it only after an upward scroll ("The settings search"). An app that pairs a phone with a twelve-word phrase builds the page and the scanner as "Pairing a phone" describes them, and the window that shows the words on the web puts the QR code to their right. A phone app opens its settings from a gear beside the plus, lays them out as "A phone app's settings" describes with one button in its Danger zone, and gives every control a press state: dimmed while held, and a README button lit in its brand colour until the finger lifts. An app that shows or hides a secret uses `IconEye` and `IconEyeOff` as `reference/glyphs.md` draws them, and an app that adds or swaps a glyph updates its row in `reference/glyph-map.md` in the same commit.

## 🎨 Design

- **Vertical tiles, the tab selector's second form.** The same filled tiles and hues as the strip, standing in a column beside the content and sharing its height above a 40px floor, with a name on up to two lines. The column is 12.75rem wide with words and 3.25rem with glyphs, shows glyphs only below 1024px and runs flush with the sidebar's top and bottom. Only the content scrolls, every page has its own address and the last one is remembered, the arrow keys move the focus without opening a page, and a long press reorders the tiles.
- **The settings search appears on the way up.** The bar is not rendered until an upward scroll or wheel tick of more than 6px; a downward one or a page change puts it away, and it stays while it is in use. Its height is added to the scroll position as it arrives, so the page does not jump, and the command palette can summon it.
- **A test button shows its verdict.** The button has an `ok` tone on the solid success colour, the counterpart of `danger`. A button that tests something, such as Test connection, turns green with Connected and a check when the test passes, and red with Not connected and a cross when it fails, and it shakes on a failure like any failed click. The reason for a failure stays as one line above the buttons.
- **The closed envelope sits in the middle of the mail button.** It shared a box with the open envelope, which is taller, so it stood about a twelfth of its height too low. The box is centred on the closed envelope; the open flap rises a little past its top under the pointer, and the envelope still does not jump.
- **Automatic updates stand on the General tab.** The switch that lets the installed app update itself belongs with what concerns the app as a whole, not on the App tab, which offers other ways to get the product.
- **A phone keeps the coffee and crypto windows in the app and sends PayPal to the browser.** The coffee window shows BMAC's widget page in a web view, and a phone app rebuilds the windows in its own toolkit from the same strings and constants as the web.
- **Pairing a phone.** The phrase page has a back badge, title and (i) on one row, a word counter that turns green at twelve, a tall filled field and twelve numbered tiles that fill as the words arrive. Paste, Pair and Scan the QR code stand stacked at full width in rainbow order, Pair shakes when the words are refused, and autocorrect is off in the field so the keyboard cannot swap a word.
- **Looking before joining.** Pair lists the instances the relay announces under "On this relay" before anything is saved, and "Add all" takes the group over. Back closes the connection without joining.
- **The scanner.** A window over the whole screen with the camera picture, a 240px accent frame with the card radius, the hint under it and a quiet Cancel at the end of the bottom row. It asks for the camera in one line first, opens the app's settings once Android stops asking, and reads the code without any Google service.
- **The QR code beside the words.** The window that shows the phrase on the web puts a 128px code to the right of the three rows, which stretch to its height. Below 640px it moves under the words.
- **A phone app's settings.** Language, This device, Appearance, Motion, the other forms of the product, Problems?, About and the Danger zone, in that order and each in its own rainbow position. Language is a row that opens a list of every language with its flag. The device name is what the Instances page shows. Appearance follows an instance until a look is set on the phone, and the switch gives the phone's own look back when it is turned off again.
- **Problems? and the Danger zone.** The report carries the version, platform, language and look and nothing that identifies a person or a server. The Danger zone has one quiet button that removes every server or connection and lets its question do the warning; leaving a group alone stays on the pairing page.
- **A touch screen answers every press.** A control dims while it is held and a README button lights in its brand colour until the finger lifts, so nothing stays lit at rest. A long press on a button counts as a slow tap and opens no link menu.
- **The glyph map.** `reference/glyph-map.md` has one row per meaning for actions, navigation and Settings tabs, with the GlimStone name and the component each app renders. Where two apps draw one meaning differently, the row says which drawing wins once they are aligned. It also says where each app keeps its glyphs.
- **One eye.** `IconEye` is a lens with the pupil cut out, in place of Streamline's glasses, and `IconEyeOff` is the same lens faded under a diagonal bar. A Show phrase button and the reveal toggle in a password field wear the same pair.

## 3.0.0 - 2026-09-27

A major release, because the App tab's tiles make way for the buttons in the family's READMEs: `AppTile` is gone, and so are `.glim-brand-btn`, `--carbon-tile-hover` and the `--brand-*-hover` values an app copied for them.

At rest a README button is grey with the brand's mark; under the pointer it takes the brand's colour, the name moves up for a second line and a sheen crosses once. The About card gives and reports with the same buttons, and every giving window opens with the same appeal. Every horizontal selector spans its card, and a label wraps only when its box has run out of room. The page behind a window is blurred, and the first row of every page stands level with the rail's top edge. On the motion side every level answers every dial, the reference carries seven more animations and the reorder wiggle, and a phone gets its own confirm swell.

## 🧩 Adopting apps

- **Tokens:** copy `reference/tokens.css` again. Merging by hand, remove `--carbon-tile-hover`, `--carbon-tile-hover-ink` and the four `--brand-*-hover` values from all three theme blocks, drop `.glim-brand-btn` with its `.glim-brand-<name>` blocks, and replace the `.group:hover .glim-*-mark` block with the brand tile rules (`.glim-brand-tile`, `.glim-mark-hover`, the `.glim-tile-*` and `.glim-*-mark` classes).
- **New in the tokens:** `.glim-readme-btn` and `.glim-about-give`; motion blocks that declare every dial at every level, with the new keyframes and the `@property` registration of the radius tokens; `--glim-scrim` in all three theme blocks with `--glim-scrim-blur`, `.glim-modal-backdrop` and its `prefers-reduced-transparency` block; `--btn-h-transport` with `.glim-btn-transport`; the light blocks' `--brand-android`, `--brand-docker` and `--brand-unraid-*`; and the accent lines of the `@media (prefers-color-scheme: light)` block.
- **Reference files:** copy `reference/appMarks.ts`, `reference/paypal.ts`, `reference/segmentLayout.ts` and the `reference/react/` folder again. A phone app copies `reference/motionNative.ts` and scales a control that just succeeded to `confirmPeak()` over the first 40 per cent of `confirm`, then back over the rest.
- **App tab:** every way to get the app becomes a `ReadmeButton` with its brand, its parts and its mark's `markClass`. Windows on ARM and the portable build become segments of the Windows button, and an APK's QR code becomes a segment that opens the code in a small window.
- **About card:** `AboutCard` takes `coffeeArt` (`<BrandMark svg={COFFEE_BUTTON_SVG} />`) in place of `coffeeGlyph`, and its mail button takes `MAIL_SVG`.
- **Giving windows:** pass `text.appeal` to `CoffeeDialog`, `PaypalDialog` and `CryptoDonateDialog` from one string per language (`about.donateAppeal`). Give each coin in the crypto window its `tile` colour and ink; a coin disc paints its disc with `var(--mark-ink, <colour>)` and its symbol with `var(--mark-cut, <colour>)`. Where a language's crypto intro used its word for coin, use its word for currency.
- **Selectors:** let every horizontal selector fill its card, except one in a toolbar, which hugs its segments. Call `segmentLayout()` with the room, the pinned width, the gap and each segment's max-content and min-content width, measured again when the box or a segment resizes. With `byContent` set, give the segments `flex: 1 0 auto` and the track `width: 100%` without wrapping; otherwise lay the pinned segments out `perRow` to a row. Put a free value at the end of the row under its steps.
- **Settings:** move the language picker to the top of the Look tab at `--btn-h`, and give the tabs the glyphs from `glyphs.md`, `IconTabEngine` and `IconTabAdvanced` included. An app with play, pause and stop in its head bar gives those squares `glim-btn glim-btn-transport`; no other button uses it.
- **Pages:** take the content's padding off above the first row and keep it at the sides and the bottom. Where a page opens with a card, give that card half the heading badge's height as a top margin, so the badge meets the line instead of being cut off.

## ✨ Added

- **`reference/react/ReadmeButton.tsx`**, with `fitReadmeText` and `BrandMark`, and the `.glim-readme-btn` rules in `reference/tokens.css`. It replaces `AppTile.tsx`, which is gone.
- **`COFFEE_BUTTON_SVG` and `MAIL_SVG` in `reference/appMarks.ts`**: Buy Me a Coffee's README artwork without its yellow ground, and Material's closed and open envelope in one box.
- **Tile colours for the About card's brands**: `.glim-tile-coffee`, `.glim-tile-paypal` and `.glim-tile-bitcoin`, and `.glim-tile-house`, which takes the accent. The resting marks paint through `.glim-paypal-mark`, `.glim-bitcoin-mark`, `.glim-github-mark` and `.glim-house-mark`, which replace `.glim-brand-btn` and its `.glim-brand-<name>` blocks.
- **Seven more animations and the reorder wiggle in `reference/tokens.css`**: `glim-confirm`, `glim-row-in` (`.glim-stagger-row`), `.glim-colour-wipe`, `glim-check-draw`, `glim-content-fade-in`, `glim-tab-slide` and `glim-wiggle` (`.glim-drag-armed`), each on dials declared at every level. The shape morph registers the radius tokens with `@property` and transitions them on `:root.glim-shape-transitions`.
- **A confirm dial for phone apps**: `confirm` and `confirmScale` in `reference/motionNative.ts`, with `confirmPeak()`, carrying the web's `--motion-confirm-*` numbers at every level. A copy or a save that landed swells its control once and settles ("On a phone").
- **`reference/segmentLayout.ts`**: `segmentLayout()` decides whether a selector keeps its pinned widths, spreads its segments by content or wraps into even rows, and `perRowFor()` is the even-rows rule from "A selector that wraps fills its box". It has no imports, so a check can run it in Node.
- **`IconTabEngine` and `IconTabAdvanced`** in glyphs.md. Streamline's dashboard marks a tab about how the app's own background work runs. Material's hammer and wrench marks an Advanced tab, where sliders would read as General beside it.

## 🎨 Design

- **The App tab offers README buttons** ("The App tab"): 10rem by 2.9125rem, the README's 160 by 46.6. At rest a button is surface2 with its mark in its own colours and the name in the middle. Under the pointer it takes the brand's colour, the name moves up for a second line ("Windows" over "x64"), and a sheen crosses it once on `--motion-button-sheen-dur`. A variant is a segment of its button (ARM64 and Portable beside Windows, the QR code beside the APK) and lights up with it.
- **The About card gives and reports with the same buttons**, one line each. Buy Me a Coffee's button wears the vendor's own cup and lettering, as on the README, and the Email button's envelope opens under the pointer. The give row stands a blank line apart from the sentences above and below it.
- **Brand tiles** (new section). Under the pointer a tile fills with its brand's own colour, the same on both themes; its name and mark take white where white reaches 2:1 and `#161616` below that. A part of a mark that lies on another part (eyes, letters, the M on a disc) becomes a cut-out in the tile colour. The crypto window's coin tiles are brand tiles, and the picked coin keeps the accent.
- **Marks keep their own colours at rest on the light theme.** Only a part that all but vanishes on the light tile, under 1.35:1, is deepened. Android, Docker and Unraid wear their brand colours on light again, and Tux has a yellow beak and feet.
- **Every horizontal selector spans the whole width of its card**, at both scales and in both stylings, with the segments sharing the width. A strip sized to its own content left a ragged edge down a card of stacked selectors.
- **A selector in a toolbar keeps its own width** ("The one horizontal selector"). In a row it shares with a search field or buttons, it hugs its segments.
- **A selector label wraps only when its box has no room left.** Where the pinned width would break a long option onto a second line and the options fit side by side at their own widths, each segment gets its own width plus an even share of the rest. A long German option wrapped at the 22rem cap of a three-option well.
- **A free value stands at the end of the row under its steps**, so the steps keep the card's width. A valid value takes the selection away from the steps, a step empties the field, and text that is no value shakes it. The PayPal window's free amount moves under its presets the same way.
- **The first row of every page stands level with the rail's top edge** ("The sidebar"). The Settings tab strip, a row of buttons or a heading starts on the rail's top line, and a page that opens with a card starts at the card's badge.
- **A simple app's Settings page** keeps the brand card in the top left corner and puts Back in the top right one, with the tabs General, Look and App and their cards centred between them.
- **The language picker stands first on the Look tab**, above the shape, and never on a General tab. Language is a user-owned axis like theme and shape, so it sits with them. Its trigger has a field's height, `--btn-h`.
- **Settings tabs have fixed glyphs** (glyphs.md, "Settings tabs"): General Material's tune, Look the colour palette, App the screen with a device beside it, Security the padlock, About the information circle. The cog stays Settings itself and is not reused for General.
- **The page behind a window is blurred and a little darker** (rule 15): a 6px blur through `--glim-scrim-blur` on `.glim-modal-backdrop`, and `--glim-scrim` at .72 on the dark theme and .62 on the light one. A system set to reduce transparency keeps the darkening without the blur.
- **A third button height, for a head bar's transport row only** (rule 19). Play, pause, stop and the quick-settings square beside them are 48px squares with a 24px glyph. Every other button keeps the two heights.
- **The reset at the end of a colour row is the size of a swatch and shows only its glyph**, in every label mode ("The user-owned axes", Accent). A reset that said "Reset to default" took a line of its own.
- **Every giving window opens with the appeal** ("The card's own copy"): "Toss a coin to your knight: it covers part of the costs and keeps the project alive. Everything I build costs nothing and shows no ads." It stands as a paragraph of its own above the window's sentence about how that route pays.
- **The crypto window says "currency"**, so "coin" keeps one meaning on a screen that also tosses one to the knight.

## 🐛 Fixed

- **Every motion level declares every dial.** Storm had no `--motion-control-dur` or `--drag-lift-scale` of its own and subtle no `--drag-lift-scale`, so both quietly ran the lively number. Subtle states `--motion-toast-ease` and off `--motion-pulse-dur` as well, so no level inherits anything.
- **The window entrance and the reactive label are one animation at every level**, read through `--motion-modal-dur`/`--motion-modal-travel` and `--motion-label-*`, instead of fixed numbers per selector that gave storm wild's timing. The window's keyframe ends at `transform: none`, since a leftover `scale(1)` makes the card the containing block of anything fixed inside it.
- **The light theme the system picks wears the same accent as the one chosen by hand.** The `@media (prefers-color-scheme: light)` block still set `--accent` to the old olive `#8E6A00` with white ink and no `--ink-mix`, while `[data-theme="light"]` showed Sunflower.
- **A PayPal SDK that loads without setting its namespace**, as behind a content blocker, rejects instead of resolving to nothing.
- **`reference/paypal.ts` and `AboutCard` typecheck with `noUncheckedIndexedAccess`.**

## 2.9.0 - 2026-09-25

A phone app's motion is a table in the reference now, the same numbers for every app: cards fly in from both sides on every tab and every return to it, a flung page runs past its edge and springs back, and a press gives way under the finger. The coffee and PayPal buttons on the About card open windows in which the donor pays without leaving the app, and PayPal takes monthly and yearly giving too. The App tab is one standard: every other way to get the app as a tile of one shape, only the forms this instance is not, listings that are coming marked as coming, and the APK with a Download button and a code to scan. In round everything somebody presses is a true pill, soft is the default shape, and a fourth shape hides behind square.

## 🧩 Adopting apps with a phone app

Copy `reference/motionNative.ts` as it is and read the level's numbers from `NATIVE_MOTION` instead of a table of your own. Give every tab the arrival line, lists included, and follow "On a phone" under "The motion engine" for the rest: the late-mount rule for rows a list mounts while scrolling, the start for a page that mounts after its tab was focused, and the edge spring with the platform's own overscroll switched off where `edge` is not 0.

## 🧩 Adopting apps

Copy `reference/paypal.ts`, `reference/react/CoffeeDialog.tsx`, `reference/react/PaypalDialog.tsx` and `reference/react/usePaypalButtons.ts`. `AboutCard` takes `onCoffee` and `onPaypal` in place of `coffeeUrl` and `paypalUrl`. Pass the app's horizontal selector to `PaypalDialog` as `renderSelector`. Allow `https://www.paypal.com`, `https://*.paypal.com` and `https://*.paypalobjects.com` for scripts, frames and connections, and `https://buymeacoffee.com` for frames, wherever the app sends a Content-Security-Policy.

## 🧩 Adopting apps with an App tab or a shape picker

Copy `reference/react/AppTile.tsx` and `reference/appMarks.ts`, and the `--brand-android`, `--brand-docker`, `--brand-windows` and `--brand-unraid-*` pairs from all three theme blocks of `reference/tokens.css` together with the `.glim-android-mark`, `.glim-docker-mark`, `.glim-windows-mark` and `.glim-unraid-mark` rules. For the shapes, copy the `:root` and `leaf` blocks of `reference/tokens.css` and `SHAPES_STORED`, `DEFAULT_SHAPE` and `leafTap()` from `reference/appearance.ts`, point buttons, tabs, badges, selector segments and switches at `--radius-pill` instead of `--radius-control`, and call soft "Abgerundet" in German. Build the App tab as "The App tab" in design-language.md describes: the phone card where there is a phone app, and a second card with the desktop app in a container or a server install in the desktop app. An app with only one form gets no App tab. A desktop build passes its shell's browser opener to the tiles as `onLinkClick` and to `AboutCard` as `openUrl`; where the shell opens no popups, the About card's PayPal button opens the donation page in the browser.

## ✨ Added

- **`reference/motionNative.ts`**, the phone's motion levels as numbers with no React Native import: layout and fade durations, the spring's damping, and the arrival, press and edge dials. `springOf()`, `arrivalDelay()`, `arrivalSide()` and `edgeReach()` turn them into what `Animated` takes.
- **The edge spring.** At `wild` a page flung against its top or bottom runs on up to 36 points past it and swings back, at `storm` up to 64, and a faster fling runs further. The lower levels keep Android's own overscroll effect.
- **`reference/react/CoffeeDialog.tsx`**, Buy Me a Coffee's widget inside a house window. The widget page is the one BMAC page that may be framed, and the amount, name, message and card payment all happen in it.
- **`reference/react/PaypalDialog.tsx`**, **`reference/react/usePaypalButtons.ts`** and **`reference/paypal.ts`**: once, monthly or yearly and the amount as house selectors, the free amount to the right of the presets, and under them PayPal's wallet button and its card button, which opens a card form in the window for somebody without a PayPal account.
- **`reference/react/AppTile.tsx`**, the tile for one way to get the app: a link to a file or a listing, a button that does something on the page, or a quiet tile with a "Soon" badge while its listing does not exist. `face` lets a tile show something else, such as the code to scan on the APK tile.
- **`reference/appMarks.ts`**: Google Play, Android, Docker, Unraid, the ZIP, Windows, Apple and Linux as markup with prefixed ids.
- **`leaf`, a hidden fourth shape**: two opposite corners rounded, the other two sharp. Set the shape to square and tap square five more times; `leafTap()` counts, and `SHAPES_STORED` keeps a found leaf across a reload. It is plain per-corner radii, so it looks the same in every browser, desktop shell and phone app.
- **Four colour pairs for single-colour marks.** Android's green, Docker's blue, Windows' blue and Unraid's red gradient each take a deeper value while their tile is lit, since the hover grey carries none of them, and on the light theme one value that holds on both greys.

## 🎨 Design

- **Every tab arrives.** A list is held to the same arrival as a page, since a level that animates some tabs and not others looks broken. Rows a list mounts while somebody scrolls appear without flying in, because the person scrolled to them.
- **A page that mounts after its tab was focused starts its arrival at once** instead of waiting for a focus event that has already fired, which left its cards invisible.
- **Giving happens in the app.** Coffee and PayPal open windows like the crypto one instead of a browser tab. Nothing from either provider loads before its window opens.
- **Recurring giving through one plan per interval.** Each plan costs 1 EUR a unit and the amount is the quantity, so monthly and yearly giving work for any whole amount. Every PayPal funding source but the wallet and the card is off.
- **Round has true pills.** Buttons, tabs, badges, selector segments and switches read `--radius-pill`, so in round they are pills and circles. Cards go from 16 to 20px, fields and panels from 10 to 12px. Soft and square look as they did, because their pill and control radii were already the same.
- **Soft is the default shape.** A stored choice keeps its shape and a fresh install starts on soft. The German name is Abgerundet.
- **"The App tab"** in design-language.md: one tile shape for every way, only the forms this instance is not, only the ways that exist, a coming listing shown as coming, the APK's Download and QR code buttons with a code that fills the tile, a Docker tile that copies its command, the source archive named "Source code.zip", and the version in the phone card's corner.
- **A closed dropdown steps on the wheel only while it has focus** (rule 14), as a number field does. Hovered alone it let the page's scroll change whatever it passed, and in a list with a dropdown on every row that set values nobody chose. `enableSelectScroll()` and `enableWheelStep()` in `reference/selectScroll.ts` check focus.
- **A desktop app's links leave through its shell.** `AppTile` takes `onLinkClick` and `AboutCard` takes `openUrl`, so a desktop build can hand every external link to the system browser. Where the shell opens no popups, the PayPal button opens the donation page there too.

## 2.8.0 - 2026-09-24

Noto Sans becomes the house font, disco glides round the colour wheel instead of jumping, a button's glyph is the size of its words, a selector that wraps fills its box, row actions stay visible, the brand block at the top of the rail is one layout for every app, and a picker tile hovers to a grey instead of white.

## 🧩 Adopting apps

Install `@fontsource-variable/noto-sans`, `-noto-sans-arabic`, `-noto-sans-hebrew` and `-noto-sans-thai`, import the four at the entry point, and copy the `--font-sans` and `--font-cjk` block from `reference/tokens.css`; the body reads `var(--font-sans)` and the app keeps no font list of its own. Copy `--carbon-tile-hover` and `--carbon-tile-hover-ink` into all three theme blocks, hover every brand-mark tile to them, and switch its marks to their light-ground values while hovered. Take the hover-only reveal off row actions. Set the rail's brand block to the sizes in "The sidebar": mark above the name, 104px, name 20px bold in one colour. `hueVars()` takes the palette position instead of a colour, so every `hueVars(rainbowAt(i))` becomes `hueVars(i)`, and `applyRainbow` also writes `--rb-ink-N`. Disco moves out of `appearance.ts` into `reference/disco.ts` and `reference/discoLoop.ts`: copy both, and call `applyDisco(on)` with the stored switch at boot and whenever the switch or the rainbow state changes. For a wrapping selector, give every pinned segment the pinned width as its `min-width` and `flex: 1 0 calc((100% - perRow * gap) / perRow)` in place of `flex: none` and a fixed `width`, work out `perRow` as "The one horizontal selector" describes, and work it out again when the parent resizes. Segments that are not pinned take `flex: 1 0 auto`. The track keeps `width: fit-content; max-width: 100%`. Copy the three `.glim-btn-glyph` size rules from `reference/tokens.css`.

## 🎨 Design

- **Noto Sans is the house font**, shipped with every app, so an interface looks the same on Windows, a Mac, Android and a Linux desktop. It covers Latin, Cyrillic, Greek, Vietnamese and Devanagari, and Noto's own cuts cover Arabic, Hebrew and Thai, all drawn to one design. The files are split by Unicode range, so a German page loads about 200 KB and a script it does not show costs nothing.
- **Chinese, Japanese and Korean are not shipped.** Their Noto cut is used where the system has it installed, chosen by the page's language, and the system font everywhere else. Shipping them would add several megabytes per language.
- **The font stack is one token**, `--font-sans`, so no app keeps a list of its own that quietly wins over the language's.
- **Every action on a row is visible at rest.** Edit and delete stand beside the primary action all the time instead of appearing under the pointer, which a touch screen never has. Rule 6 says so, and the label engine is what keeps a long list calm.
- **The brand block is the same in every app.** The mark stands centred above the app's name at 104px, 44px in the narrow rail, and the name is 20px, bold and in one colour.
- **A picker tile hovers to `#a8a8a8` on the dark theme**, with dark ink and its marks on their light-ground values. White was too loud on a dark page, one step up the ramp too quiet to notice. The light theme keeps surface3. Two new tokens carry it: `--carbon-tile-hover` and `--carbon-tile-hover-ink`.
- **Disco glides.** Every hued element moves along the palette together, round the colour wheel in OKLCH, one colour's worth every 2.4 seconds and a full turn in 19.2. It used to jump one colour a second. One animation frame loop writes the root's colours, so the glide has no jolts and no component renders while it runs. Under reduced motion, or at the `off` level, it steps one colour at a time instead.
- **A hued element points at the root.** `hueVars(i)` sets `--item-hue` to `var(--rb-i)`, and the tints are `color-mix()` of it at the same strengths as before, so a palette edit or a rotation is one write on the root.
- **A button's glyph is the size of its words**, 14px beside 14px text and 16px in the taller key control, down from 20px and 22px. At the old size every button in a row carried a mark heavier than its name, and a row of buttons read as a row of icons. A glyph alone in a button keeps half its box.
- **A selector that wraps fills its box.** The options share each row evenly and no row ends in an empty strip, because a track wider than its rows reads as a box with a hole in it. The rows come out as even as the count allows, so six options that fit four to a row go three and three, and a partial last row stretches its cells instead of keeping the columns. A selector that fits on one row keeps hugging its content. A six-option well with long German labels wrapped after three and left the end of each row empty inside a track as wide as the card.

## 2.7.0 - 2026-09-24

A dragged item floats under the pointer and lands in its gap, with the look in the reference; the mark is laid as a running bond under a new claim; and the storm plays under reduced motion as its exemption intends.

## 🧩 Adopting apps

Copy the drag lift block from `reference/tokens.css` (the `--drag-*` tokens and the classes `.glim-drag-lift`, `.glim-drag-shift` and `.glim-drag-settle`, right after the motion engine) and let the reorder script set each item's `translate` and switch the classes. An app that keeps storm's tokens inside its `no-preference` block moves them out of it.

## ✨ Added

- **A dragged item floats.** It follows the pointer, along the list or on both axes where the items wrap, while the others slide aside, and on release it slides into its gap instead of snapping. Escape slides everything back, a drag never ends in a click, and a scrolling list keeps a few pixels of room so the lift's shadow is not cut off. The look is five tokens and three classes in `reference/tokens.css`, and "Reordering by dragging" in design-language.md has the rules. A settings rail whose tiles only swapped places under a still pointer brought it up.

## 🎨 Design

- **A new mark.** The wall is a running bond of whole stones with stepped ends, where it used to be a square with half stones at the edges, and the one gold stone still sits at its centre. The pale and the dark mark keep the same arrangement of shades.
- **A new claim:** "Set in stone, lit where it counts."

## ⚡ Improved

- Tidied the code comments and log messages.

## 🐛 Fixed

- **Under reduced motion the storm now plays as its exemption intends.** Its tokens sat inside the `no-preference` block, so on a system that asked for less motion the restored animations read durations that did not exist and played nothing. The storm's token block sits outside that block now.

## 2.6.0 - 2026-09-19

Where a window's way out lives is written down, tooltips close when the control under them changes, and the web reference gets the phone's bottom bar axis.

## 🧩 Adopting apps

Copy `reference/react/useTipBubble.tsx`, `reference/tooltip.ts`, `reference/controls.ts` and `reference/react/useLabelMode.ts` again. Nothing changes for an app without a phone bar, because `ControlAxis` and `CONTROL_AXES` still hold the same three axes. An app whose web UI has a phone bar appends `BOTTOM_BAR_AXIS` to its label settings and passes it to `applyStoredLabelModes`.

## ✨ Added

- **The bottom bar's axis is in the web reference.** A web UI with a phone layout has the bar too, so the reference carries its axis as `bottombar`, with its own storage key and a `data-labels-bottombar` attribute. It has a type of its own, `BarAxis`, and stays out of `CONTROL_AXES`, so an app without a bar never lists a row that changes nothing and state it keys by `ControlAxis` is unaffected. The functions that read and write a mode take `LabelAxis`, which covers both, and `applyStoredLabelModes([BOTTOM_BAR_AXIS])` applies the bar's mode at boot, so the bar does not open in `textGlyph` and then switch.

## 🎨 Design

- **A window's way out is a button in its bottom row**, carrying its words and its glyph, and it follows the labelling engine exactly like every other button: text, text with glyph, or glyph alone, whichever the one app-wide setting says. A window whose only answer is "close" keeps that row and that button. A window's way out is the last place that should be an exception to the one setting governing every other control, which is the same point rule 13 makes about the row action.
- **A corner X is a second control, not the first.** It stays optional, and where a window has one it is an ordinary button with a real label that follows the same engine, never a permanent glyph-only square. A window whose footer already answers should not carry one at all, or the same answer is offered twice.
- **The bar's settings row says it only affects the phone layout.** On a desktop viewport there is no bar, so without that note the row looks broken. "The bottom bar" and "The label engine" in design-language.md say so.

## 🐛 Fixed

- **A bubble closes when its trigger is replaced.** `useTipBubble` wraps a disabled control in a box so its explanation stays reachable, and that mounts a new element every time `disabled` flips. The old element went away without a blur or mouseleave, so a bubble that was open at that moment stayed up. The hook now closes on every flip. A button that turned itself off when pressed left one bubble behind each time.
- **Focus opens a bubble only after keyboard input.** A click focuses the control it lands on, and a confirm dialog hands focus back to its opener when it closes, so pressing Cancel opened the opener's bubble where the pointer no longer was. Both engines now remember for the whole page whether a pointer or a key came last, and open on focus only after a key. "The tooltip and info bubble" in design-language.md states both rules.

## 2.5.0 - 2026-09-16

The About card's give row gets its fifth mark, its crypto button drops the coin disc, and button labels stop losing their descenders.

## 🧩 Adopting apps

Pass `mailGlyph` to `AboutCard`, an envelope rather than a paper plane, and hand `cryptoGlyph` a flat Bitcoin letterform instead of a coin disc. The card puts `glim-brand-bitcoin` on that button itself now, so a two-colour coin logo passed there would be flattened to one ink. Copies of `tokens.css` need the two new `line-height: 1.4` lines.

## 🎨 Design

- **The crypto button wears the bare letterform.** Two things ruled the coin disc out, and they are worth keeping apart. A logo drawn in two colours, a filled circle with a white symbol on it, cannot take a brand class at all, because that rule paints every path with one ink and the symbol vanishes into the circle. A disc drawn as one path with the symbol knocked out survives the class and still loses: at 16px beside a coffee cup and a PayPal P it hands the eye the shape of the ground instead of the shape of the letter. The disc keeps the coin tiles in the donation window, where the mark is large, nothing repaints it, and telling eight logos apart is the whole job.
- **The mail button carries a mark like the four beside it.** The card takes a `mailGlyph` and passes it through. Until now that button was the one gap in the card's own rule that every control in those rows wears a mark, and a row where four buttons carry a logo and the fifth carries nothing reads as a missing image rather than as a plainer button.
- **An envelope, not a paper plane, and the label names the thing rather than the act.** "Email" says where the button goes; "Send an email" describes what the reader is about to do, which every button on the card could claim. The plane that usually comes with that wording draws the same idea a second time.

## 🐛 Fixed

- **Button labels lost the bottom of every descender.** `.glim-btn` sets `line-height: 1`, which is right for a fixed-height control and wrong for a label box that hides its overflow: at 0.875rem the line box is 14px while a UI face needs about 18.6, so every p, g, y and j was cut off about 1.7px short. Both label boxes carry their own line height now. Nothing moves, because the button keeps its own height and the extra leading splits evenly above and below the words.

## 2.4.0 - 2026-09-15

Opacity never rides a spring, and the single curve token splits in two because a page may overshoot where a toast may not.

## 🧩 Adopting apps

`--motion-curve` becomes `--motion-page-ease`, plus `--motion-toast-ease` for the toast. Take opacity out of `glim-page-in` and `glim-toast-in` and pair each with `glim-fade-in` on `ease-out`, or give the whole animation a curve that does not spring. Both satisfy the rule.

## 🎨 Design

- **Opacity never rides a spring.** A spring has a control point past 1, so it drives its value through the target and back. For a distance that is the point; for opacity it is meaningless, because the value clamps at 1. The fade finishes early and then sits flat, so the dial set to make an entrance longer makes its fade shorter.
- **Found the hard way, and only half explained.** An adopting app's top level flashed a flat green badge on Firefox/macOS. A four-panel test file walked the change that introduced the spring: the panel with opacity taken off the spring came back clean, the others flickered, though without reproducing the green. So the spring on opacity is a real defect and the green's own cause is still open.
- **Two shapes satisfy the rule, and choosing between them is measured rather than a matter of taste.** A transform-only keyframe paired with `glim-fade-in` is tidier. Keeping the fade in the keyframe and dropping the springing curve is what a NUMEROUS element needs: a two-animation shorthand costs real parse time, and 66 staggered rows took an adopting app's test from passing to 8.8s against a 5s budget. Guard the invariant, never one of the shapes.
- **A page may spring where a toast may not.** A page arriving is free to overshoot. A toast slides in from the screen edge, and a spring carries it back past that edge, which reads as a glitch. They agree again at `storm`, where restraint is the thing being switched off.

## 🐛 Fixed

- **`glim-page-in` and `glim-toast-in` animated opacity on the per-level curve**, so both carried the defect above at the two levels whose curves spring.
- **The quiet levels name no toast curve**, deliberately: asking for less movement is not asking for a different easing, and the shorter duration carries the change. `storm` names both.

## 2.3.0 - 2026-09-15

The phone's bottom bar is written down, with the numbers measured on the app that has one rather than reasoned out in advance.

## ✨ Added

- **A new section, "The bottom bar (the phone's rail)".** On a phone the rail becomes a bar along the bottom, because a rail is reachable with a mouse and a bar with a thumb. Same job as the sidebar, same `aria-current="page"` semantics, different reach. Eleven rules, all settled on a shipping app rather than in advance.
- **The rule that pays for the section, and the mechanism is not the obvious one.** The bar is a card inset from every edge, which means the bar itself goes transparent and the card is drawn behind it. That is the only way the card can be inset while the bar still reserves its full height from the screen above. Give the bar margins instead and it shifts its own glyphs while leaving the reserved space standing.
- **A fixed height, not a floor, and the number is measured.** It started at `min-height: 44`, which every label mode cleared except text-and-glyph, so the bar grew by a couple of points when a SETTING changed, which reads as the page having moved. 48 is the tallest case: 20 for the glyph, 2 for the gap, the caption's line, 5 above and below.
- **It paints the app's own ground.** Android's window background is near-white and showed through around the inset card, measured at `#fafafa` beside a page in `#161616`.
- **One stack per tab, never one across the app.** Android's back gesture is a promise about where you came from, and a single stack breaks it the first time somebody switches tabs mid-task. A tab that goes nowhere is still a stack of one, so it is built like the others.
- **If the main pages should swipe sideways, the bar is a top tab bar moved to the bottom.** A bottom-tab navigator cannot swipe between its pages and a top-tab navigator can. Worth knowing before building the bar twice.

## 🎨 Design

- **A surface that exists in one app and not in the reference gets its own label axis rather than borrowing one.** The bar is the case that established it: always on screen, and the only control carrying four or five words at phone width, so its trade between space and clarity is its own. The axis defaults to following the app-wide setting, so nothing moves for somebody who never opens it. The reference still declares three axes on purpose, because the web has no bar and an axis nothing consumes is worse than no axis.
- **The bar carries no label-mode selector of its own.** The control that sets a mode does not live in the surface it changes.
- **The current tab is filled, never coloured text.** Accent-coloured text is how a link looks, and in this language what is selected is filled. The difference is visible from across a room.
- **Measure the thing you are copying in the app you are copying it into.** One app caps its settings cards to the measured width of its own tab strip. Copied literally into an app whose bar has three tabs instead of seven, that yields a 230px column and every selector inside it stands vertical.

## 2.2.0 - 2026-09-15

One rule about ancestors, and the harder rule that the previous release left behind by stopping where it did.

## 🧩 Adopting apps

Remove every `--motion-page-scale` declaration and take the `scale()` out of your own copy of `glim-page-in`. Nothing else moves: no level name, no attribute, no stored value, and no migration. A locally re-added scale or tilt on that keyframe reproduces the defect this release removes.

## 🎨 Design

- **An ancestor's entrance may translate, never scale or rotate, whenever anything inside it animates.** A translation on an ancestor can be composited independently of its subtree, so the parent's layer moves and the children's stay where they are. A scale or a rotation cannot: the engine has to resample everything underneath through the parent's own matrix, which leaves every animating descendant holding a layer inside a parent being resampled around it. The page keyframe is the case that proves it, and the same rule governs any wrapper an app animates over a list, a card grid or a live indicator.
- **Fixing a bug by making it the non-default is mitigation, not a fix, because a changed default never reaches a stored choice.** 2.1.0 moved the motion default from `wild` to `subtle` and stopped there, so the person who reported the flash met it again the moment they updated, and so did anybody who picks the top level on purpose. That move was right on its own terms, since the top of the range had stopped being polish, and it stays. What it was not is a repair, and it read as one.
- **Distance, duration and curve are the whole set, and three dials are enough to tell the levels apart.** 18px against subtle's 6px, 420ms against 140ms, a spring that overshoots against a plain ease, with `storm` at 34px over 760ms. None of the three asks the compositor to resample anything, which is why the fourth dial could go without the top level falling back to being "the same thing, slower to finish".

## 🐛 Fixed

- **The page entrance scaled the whole route wrapper while its own contents animated.** `glim-page-in` ran `translateY()` and `scale()` together on the element the cards and rows animate inside, so each of those was resampled through the wrapper's matrix on every page change. On Chromium that nesting showed as the page trembling before it settled, which this rule is founded on. **Correction, added after release:** the entry also gave the same cause for a flat green (`#38FF38`) badge flash on Firefox/macOS. That did not hold. The adopting app removed the scale on this basis and the reporter saw no change, and `#38FF38` is rgb(56, 255, 56), two channels exactly equal and one clipped, which is the shape of one wrong byte rather than of uninitialised memory. The green is an observed symptom with an unconfirmed mechanism. The keyframe is a `translateY` alone now.
- **`storm` loses the dial too, and it is the level that could least afford it.** The storm is exempt from the reduced-motion substitutes, which makes it the only level that still animates for somebody whose operating system asked for less motion, so it is the last place in the language that should be resampling a whole page. It keeps its 34px over 760ms on the furthest-overshooting curve, which is what the level was ever about.
- **The motion mechanism bullet named two tokens that have never existed.** `--motion-toast-slide-scale` and `--motion-shake-scale` were listed as the distance and amplitude tokens an intensity redefines; the real ones are `--motion-page-travel`, `--motion-curve` and `--glim-toast-slide` beside the five durations. A reader following that list finds nothing to tune.
- **The README's engine table gave the motion default as `wild`** after it had moved to `subtle`, so the one place an adopting app reads before copying anything disagreed with `DEFAULT_MOTION` and with the design language's own entry.
- **`GLIMSTONE_VERSION` had said `1.16.0` since before 2.0.0.** The number ships beside the reference files precisely so it cannot drift from them, and it drifted anyway: it names no version that was ever cut, so an About card reading it links to a release page that does not exist, which is the exact 404 the file was added to prevent. A release that changes anything in `reference/` bumps it.

## 2.1.0 - 2026-09-15

A second easter egg, the accessibility rule the first one carried reversed for the one case it was wrong about, and two rules from a settings-card report.

## 🧩 Adopting apps

`DEFAULT_MOTION` is `subtle`, not `wild`. If you shipped the old default, migrate any stored value that used to name the top level before you change it, because moving a default is not moving a choice.

## ✨ Added

- **`disco`, the colour engine's own egg: the eight rainbow colours step one position every second**, so every hued element moves to the next colour together while nothing else changes. It animates nothing: no keyframes, no new classes, no compositing layer. It steps the rotation offset rainbow already carried. `applyDisco()`, `discoTap()` and the three constants are in `reference/appearance.ts`.
- **The gesture: turn Rainbow Mode on five times within three seconds of each other.** Only turn-ons count, which halves the clicks and leaves the gesture ending with rainbow ON, the one state where a walking palette is visible at all. A reward that arrives invisible is a bug report waiting to happen.

## 🎨 Design

- **A behaviour-changing easter egg may outrank a preference that protects people from things they did not choose.** Reverses what the storm's own entry said. The three levels a picker offers keep obeying `prefers-reduced-motion` unconditionally, because nobody who set it went looking for them. Five taps on an option already chosen is not a value anybody inherited.
- **Where that exemption lives is the whole design.** In the `reduce` block, which swaps in gentler substitutes rather than switching motion off, and those substitutes are what make the storm a storm. Not in the `no-preference` block, which holds the press and the spinner.
- **Exempting is half of it; restoring is the half that gets forgotten.** The full rule sits in the block the media query replaced, so an exemption alone leaves the element quieter than the substitute it removed. Where its resting state is invisible, it goes entirely and nothing takes its place.
- **Both eggs stop at anything continuous.** Wanting more movement is not wanting something that never stops.
- **A gesture needs a time window when its component motion is ordinary.** Tapping a chosen option is not something anybody does by accident; toggling a mode on and off is how you compare two looks.
- **The default moved to `subtle`, because the top of the range stopped being polish.** Once distance and curve became per-level tokens, `wild` tilted and scaled the whole route wrapper while the cards inside staggered in on their own transforms. One engine painted that as a tremble, another as a green flash. **Correction, added after release:** the tremble follows from that nesting, the green flash does not, and this entry originally named one cause for both. Nobody asked for either; it was what shipped.
- **A per-second writer is what tests whether an app's hue coverage is real.** A hue arrives as an inline style computed during render, so an element only recolours when its component renders again. Subscribe once above the routes. A setting only ever changed on one screen hides every missing subscription until something changes it from elsewhere.
- **A settings card CONFIGURES; the shell OPERATES.** Rule 22. A card that sets something up does not also carry the buttons that act on the live session. On a form with unsaved fields, those are the two controls that throw the form away, and one of them duplicated what the shell already offered.
- **Removing an operation from a card must not remove the CAPABILITY.** The test before deleting such a button is "where does this live once it is gone": another surface, or the action that implies it. Signing every other session out moved into changing the password, which is what somebody changing it out of suspicion assumed was happening.
- **The control that starts an enrolment is named for the act, and every such control is named the same.** *Enable* on one card and *Add passkey* on the next made a reader work out whether the different wording meant a different thing. It does not.
- **A control named that way must carry a glyph**, because the glyph is then what tells two same-worded buttons apart. It is picked from the meaning of the capability, not from the shared verb.
- **That word is a per-language LOOKUP of what the app already says elsewhere**, never a fresh translation, or one language ends up with two words for one act.

## 2.0.0 - 2026-09-14

A major release, because the motion axis renamed a value adopting apps write into the DOM.

## 🧩 Adopting apps

The top motion level is `wild`, not `full` (attribute, selectors, stored value). `ConfirmDialog` no longer takes a `tone`. `bg-black/60` behind a floating window becomes `var(--glim-scrim)`.

## ✨ Added

- **Distance and curve join duration as per-intensity motion tokens** (`--motion-page-travel`, `--motion-page-scale`, `--motion-curve`). Every level used to run the same six-pixel slide at a different speed, so the top one was just "the same thing, sooner". It now travels three times as far, scales in, and rides a curve that overshoots and settles.
- **`storm`, a fourth motion level that no picker lists.** Same keyframes as the other three with bigger numbers: a spring that swings further and takes longer to come to rest. Page entrance 760ms over 34px on `cubic-bezier(.22, 1.94, .45, 1)`, and `springDamping: 0.34` on the phone so both surfaces overshoot alike.
- **The gesture that reveals it: `stormTap()` in `reference/appearance.ts`.** Set the motion to the top level, then tap that same option five more times. It is unreachable from any other level on purpose - tapping "off" five times means somebody is annoyed, not curious.
- **The motion axis ships as code now, not only as tokens and a document**: `Motion`, `MOTION_LEVELS`, `MOTION_STORED`, `DEFAULT_MOTION` and `applyMotion()`. Every adopting app had written the attribute-setting half itself. `MOTION_LEVELS` is what a picker offers and excludes the storm; `MOTION_STORED` is what a saved value may legally be and includes it.
- **A new section, "The second way in (second factor and passkey)".** The two cards a password login can grow, written down as language rather than as one app's feature: what each must carry, and why the explanation around the button matters more than the button.
- **`--status-warn-bg-soft`, with its `bg-statusWarnBgSoft` utility.** The quiet end of the warn family, for a paragraph that explains rather than warns. The family had a base tone and a strong tone and no soft step, so an adopting app's explanation box shipped with a border and no fill at all.
- **`reference/react/UnavailableNotice.tsx`**, the component for a capability the environment forbids - a passkey over a bare IP address, say. A title, the reason in the app's own translated words, and an optional action, instead of a button that is guaranteed to fail.
- **`--glim-scrim`, the darkening behind a floating window**, spent by `.glim-modal-backdrop`. It used to be `bg-black/60` typed into every component that floats a window, so changing it meant finding every place somebody had typed it.
- **The About card's brand colours ship as tokens and classes**: `--brand-coffee`, `--brand-bitcoin`, `--brand-paypal`, `--brand-github`, plus `.glim-brand-btn` and one block per mark. The rule describing them was prose with no values behind it, so two adopting apps derived two different answers from it.
- **`.glim-brand-house`, for the one button on that card that reaches the app's own authors.** It follows the user's accent and rainbow, which a vendor's mark may never do. That was a sentence anybody could forget to act on; it is a class now.
- **`IconSave` is Vecteezy's drawing in every app that speaks this language.** A save button should be the same save button everywhere, which is the whole reason a shared glyph assortment exists.
- **Vecteezy joins as a fifth glyph source, with its attribution obligation written into the generated file's header.** Its Free License asks for a named link rather than a bare credit, and the rule is to assume Free unless a receipt says otherwise.
- **`measure_ink.py`, which measures a glyph's real ink box without a browser.** The sizing rule has always said to measure with `getBBox()` and write the number down, which quietly required a running page.

## 🎨 Design

- **The four motion level names are fixed: `off`, `subtle`, `wild`, `storm`.** They are a wire format rather than wording: they go into the `data-motion` attribute, selectors match on them, and storage holds them. An app that renames one loses the tokens keyed to the old spelling, and a saved value falls back to the default, which looks like the setting resetting itself.
- **A stylesheet rule must name the QUIET levels, never the lively one.** `[data-motion="wild"] .thing` excludes `storm`, which is more motion and wants the livelier treatment rather than none of it. Write `:root:not([data-motion="subtle"]):not([data-motion="off"])` instead, and the rule keeps covering whatever is added above it later.
- **An easter egg that changes behaviour must be switchable back off, and must not become a permanent entry in a settings list.** The first build stored a "found it" flag, so one gesture added a fourth picker option for ever. What keeps it visible is the current state: offered while it is chosen, otherwise only while that screen stays open. So `found` lives in the screen's state, never in storage.
- **Validating a stored value and populating a picker are two different questions.** A saved `storm` is accepted at boot even though nothing offers it, or the gesture would produce a setting that forgets itself on the next reload.
- **A hidden "more animation" level still resolves inside the reduced-motion gate, not beside it.** `storm` sits in the same `@media (prefers-reduced-motion: no-preference)` block as the other three, so a machine whose owner asked the OS for less motion never evaluates a `data-motion` selector at all. That is the one way a secret level could do real harm.
- **A card carries the established NAME of what it offers, not a description of it**: *Two-factor authentication*, not *Second factor*. The test is whether the title works as a noun in somebody's own sentence. A described title makes a reader translate before they can be sure they are in the right place.
- **That name is a per-language lookup rather than a literal translation.** Several languages use the English shorthand, several say "two steps" rather than "two factors", and rendering the English word for word produces a term nobody uses.
- **A control whose value still ACTS while something else is in charge stays, dimmed; one that does nothing at all is removed.** Two rules here had been contradicting each other on exactly that row, so one review round moved it and the next moved it back. They now point at each other.
- **The reason an unavailable capability gives is translated UI copy, never the server's own sentence.** A diagnostic promoted to explanatory prose lands in front of somebody whose interface runs in their language.
- **A data entry that cannot answer is marked, not hidden.** A credential registered through a proxy cannot answer over a bare IP address; hiding it would make a key somebody deliberately created look lost, which is the most alarming thing that surface can imply.
- **Two independent facts under one entry are separated in the markup, never inside the sentences.** Whether the second fact appears is decided outside the app, so a full stop on the first one dangles on every row where the second never comes.
- **Separate cards for separate decisions, and the test is whether there are two decisions rather than whether the topic is the same.** The accent picker and rainbow mode were merged back into one card on exactly that test.
- **What an enrolment owes**, as four rules whose failures each look like success: the status line reads the authority rather than the local step, a secret shown once says so beforehand and is acknowledged rather than dismissed, turning a protection off costs the same proof as using it, and the screen renders one step at a time.
- **A dialog that removes one of several ways names the one that remains.** A confirmation stating only what it destroys makes somebody stop and work out whether anything is left.
- **Button order in a pair is a rule: the control that goes forward sits on the right**, mirrored under RTL. The accent already says which control is primary; the position says it again in glyph-only mode, to a colour-blind reader, and after the palette is switched.
- **Nothing destructive is painted red any more, the confirmation's commit button included.** What warns is the question: an irreversible action opens a window stating the stakes, and somebody who read it has already been told. Spending red on every delete teaches people to read past it by the third time.
- **The scrim behind a floating window is .65 on a dark ground and .55 on a light one.** At .60 the card in front and the page behind sat close enough in value that the eye kept reading the page, which is the one thing a scrim exists to stop.
- **A sentence that FOLLOWS controls gets an extra step of space above it**, never a step below the controls. With even spacing the eye pairs a row of controls with the next sentence instead of the one it belongs to.
- **The give buttons run hosted-page first, wallet last**: coffee, then PayPal, then the crypto window. It reads as a ramp - the routes most people already have an account for, then the one that needs no account at either end.
- **A mark that brings its own GROUND takes no brand class.** A coin disc is a filled circle in the brand's colour with a white symbol on it, so what makes it readable sits inside the mark and is identical on either theme. Flattening it to one ink would be redrawing the logo.
- **A sub-switch is absent while its parent is off, never dimmed**, and whatever else hangs off that mode goes with it. A dimmed sub-switch is something somebody can see, read and reach for that answers nothing, and the reason it is dead sits a row up where nobody looks.
- **"Switched off, not hidden" means the mode's own switch**, which stays visible because it is the control somebody is looking for. It was being read as cover for leaving dependent controls on screen unusable.
- **A control greyed because it is REPORTING stays; one greyed because something else is off goes.** A reset badge with nothing to reset is answering its own question, which is a fact about the thing it acts on rather than about a decision made elsewhere.
- **A glyph whose ink fills three quarters of its declared box needs its measured crop.** Carried through unchanged it renders three quarters the size of every glyph beside it in an identical box, which is the complaint that produced the sizing rules.

## ⚡ Improved

- **`ConfirmDialog` no longer takes a `tone`.** Its only job was picking fault-red or warn-amber for the commit button, and that button now takes its siblings' colour. A prop that decides nothing is worse than no prop, because it reads like a lever.
- **The `no-status-color-on-control` exception is removed rather than relocated.** That dialog carried the one marker in the whole language sanctioning a status colour on a control. There is no carve-out left to explain, so the guard covers this file like every other one.

## 🐛 Fixed

- **Two component rules in `reference/tokens.css` matched nothing on any surface.** The reactive label's overshoot and the modal's rise-and-settle were keyed to `[data-motion="full"]` while `appearance.ts` writes `wild`, so an app adopting both files got neither animation at its top level. Both now cover wild and storm.
- **The language contradicted itself about the top level's name in eight places**, six saying `full` and two saying `wild`. All say `wild`.
- **The toast's travel was the one distance left behind at 12px for every intensity**, under a comment claiming it moved further at the top one - invisible because the animation still ran. It is 24/12/0 now, each value with its RTL twin, because a keyframe cannot be mirrored by a class sweep.
- **`flagEmoji` returned three glyphs for a subdivision code.** It mapped every character it was handed to a regional-indicator symbol, so `es-ct` rendered as Spain's flag, a hyphen, and a second flag. It takes the first two letters now, and a subdivision shows its country's flag.

## 1.9.0 — 2026-09-11

A second way to give, in a window of its own, and the About card written out whole.

## ✨ Added

- **`.glim-nav-row > svg` carries the rail's glyph size: 20px.** A step up from the 16px a glyph takes beside body text, because a rail row is a bigger target with more room around it, and in glyph-only mode the symbol IS the row. One app had the rule in its own stylesheet and the other had none, so its rail showed whatever its icon generator emitted - 14px, a third smaller, on the same screen as its sibling. Reported the way every unwritten rule is, by somebody putting the two side by side. A horizontal selector's tab glyphs take the same 20px, so a settings tab and a nav row never show one symbol at two sizes.


- **`reference/react/CryptoDonateDialog.tsx`, the crypto window.** The coffee button takes a card; this takes what somebody already holds in a wallet. It is a house window rather than a link to somebody else's page: pick a chain, get the address as text and as a QR code, copy it. Nothing leaves the machine, no account is needed and no name is shown at either end, which is why it belongs beside the coffee button and not instead of it. Pure and hookless like `ConfirmDialog`, so the app keeps the state, the portal, Escape and the toast. `renderQr` is a prop because this folder has no dependencies and is not going to grow one: the app hands in the encoder it already owns, and an app with none falls back to address-and-copy, which is still a complete way to give.

- **`AboutCard` takes `onCrypto` and a second give label.** Both give buttons stay in the row under the one sentence that asks for money. A second row further down is the failure to avoid: it reads as a second, unrelated offer, and the card's own rule is that a sentence sits directly above the thing it asks for.

- **The button that opens it wears a WALLET, never a coin and never a currency's own mark.** It stands beside the coffee button under one sentence, and two offers wearing one symbol is the glyph collision every icon table exists to prevent. A brand mark is wrong for a different reason: the window offers several chains, so a Bitcoin symbol names one of them and misleads about the rest. Found by an adopting app's own guard over unreachable label keys, which went red on `about.crypto` the minute the button appeared - the other app shipped the same button glyphless through a full green suite, and it was caught by looking at the screen.

- **The rule the window exists for: a list of addresses is grouped BY CHAIN, never by coin.** One row per address, with the coins it can receive as its subtitle. Written the other way round it produced a "Tether" row offering *BNB, Tron, Solana, Ethereum* above a single `0x…` address, which lives on EVM chains only - so a donor picking Tron would have sent the money into nothing. A coin whose chain there is no address for is simply absent, however popular it is. This gets a rule of its own rather than a note because the failure is silent, total and unreportable: the person it happens to is not a user, they are a stranger who tried to give something away and never writes. The same section makes the address checks a TEST rather than a review step, for the same reason - a typo in a donation address survives every review and no test failure, because nothing in the app ever reads it back.


- **`renderMark` on `CryptoDonateDialog`.** The coins are TILES now, each with its own logo, because a coin is recognised by its mark faster than its name is read and a grid of marks says at a glance what is on offer. The mark is a prop for the same reason the QR encoder is: this folder has no dependencies and no right to hand out somebody else's logo, so the app passes in the marks it is entitled to use.

- **The window joins the label and colour engines.** The tiles answer the app-wide label mode like every other control: the mark alone, the ticker alone, or both. `reactive` deliberately resolves to text-and-glyph here and nowhere else, because reactive means the words appear under the pointer, which is right for a strip of verbs somebody already knows and wrong for a grid of coins somebody is SEARCHING. Each tile and each chain chip owns a palette position, so rainbow mode makes them scannable by colour, and the copy button takes the position of the coin it belongs to. `.glim-hue-icon` tints the mark while the ticker sits beside it and is dropped in glyph mode, where the house rule for an icon-only badge is that only the fill carries colour.

- **`AboutCard` takes `paypalUrl`, `paypalGlyph` and a third give label.** A hosted payment page beside the coffee and the crypto window, drawn only when the app really has one: such a link is usually created once and cannot be renamed afterwards, so the card's own rule applies to routes as well as to sentences. Never offer a control that reaches nowhere.

## 🎨 Design

- **Coin first, chain second, and both are real choices.** A donor thinks "I have USDT", not "I have Ethereum", so the first question is the one they can actually answer; the second is the dangerous one and gets a row of its own rather than a subtitle nobody reads. The safety rule is unchanged in force and sharper in form: **every network a donor can pick carries its OWN address**, so a chain the recipient cannot receive on is unofferable rather than merely discouraged. The chain is switched directly under the address it changes, because a picker one box away from its own effect makes somebody look twice to see whether the address moved. The row is shown even for a coin that has only one, because it is also the line saying which network the address belongs to, and that may not appear and disappear depending on which tile is lit.

- **The answer comes before the question.** The code sits at the top of the window and the picker underneath it. A dialog usually asks before it answers; this one is the other way round, because the code is what the window was opened for, and the picker changes it in place so it never moves off the top.

- **The button that opens the window wears Bitcoin's mark, and an earlier draft of this window argued the opposite.** That draft wanted a neutral wallet drawing, since a currency's symbol names one chain out of eight and misleads about the rest. The argument is sound and the conclusion was wrong: ₿ is the one symbol that reads as "crypto" to somebody who has never held any, the way a floppy disk still reads as "save", and the neutral drawing was correct while saying nothing. What keeps it honest is the window itself, which opens on a grid of every coin on offer. The general rule survives: a brand is passed explicitly at the one call site that means it and is never reachable by pattern.

- **Check the shape of an address list against a table written out by hand**, one that says which wallet each chain must resolve to. Derived from the list it guards, such a check would agree with any mistake in it. Written separately, a chain pointed at the wrong wallet fails immediately, a failure that is otherwise invisible in review because both strings look like addresses.

- **The About card, written out whole: every button carries a mark, and the design-language version comes from the copied file.** Two gaps the card had left implicit, both found by building it. First, **every** control on the card wears a mark - the give routes, the repository and the mail button - because a row where four buttons carry a logo and the fifth does not reads as a missing image rather than as a plainer button; all of them are passed at the call site and none is reachable by pattern, the standing rule for a brand anywhere here. The crypto button is the case that tests it and survives: Bitcoin's mark on a window that offers eight coins, because that symbol reads as "crypto" to somebody who has never held any, kept honest by a window that opens on a grid of all eight. Second, the design-language version is read from the copied `version.ts` and never from a constant beside the card: an adopting app re-copied the engines and not the number, so the card claimed a version that had never been cut, and since every version here links to its own release page the string did not merely read wrong, it opened a 404. Read the RELEASE list, never the changelog. The money sentence now carries up to three buttons in one row rather than two.

- **The crypto window's tiles are square, obey the label engine including reactive, and the code stays black on white.** The tile proportion is the sibling's, a 112px tile with a 56px mark, rather than whatever the mark measured before the tile became a square; `aspect-square` rather than a height, so the grid does not change shape when somebody switches label modes. Reactive is the interesting one: the window used to resolve it to plain text-and-glyph, arguing that a picker is a bad place to hide labels. The argument is good and it is not the component's to make - a control that quietly opts out of a mode somebody chose is the complaint, and the marks are what keep the grid usable without tickers. The hover goes white on the dark theme and every mark on a FILLED tile takes that fill's contrast ink, which is the same contrast rule as the brand buttons above, restated for a surface the engine paints. And the QR code stays black on white in both themes: an inverted code is outside the standard and the scanners that refuse it are the wallet apps a donor is holding. Its white plate takes the card radius, which is safe because the outer four modules are the quiet zone.

- **A brand mark on a neutral button needs an adjusted colour at rest, and the true one only as a fill.** The About card's give-and-report buttons carry their vendors' marks, and the obvious reading — put the published brand colour on the glyph — fails, measurably and in a way that is invisible until somebody looks at both themes. A brand colour is designed against white or against its own fill, so on a neutral button ground each of them dies on one side: measured on an adopting app's two grounds, Bitcoin's `#F7931A` reads 1.5:1 and Buy Me a Coffee's `#FFDD00` reads 1.14:1 on the light theme's `#d1d1d1`, while PayPal's navy and GitHub's near-black fail the same way on the dark theme's `#525252`, against the 3:1 a graphic needs. So the resting mark takes a per-theme ADJUSTED value — the warm brands deepened for the light theme, the dark ones lightened for the dark one — which is the same treatment `--accent-text` already gives the accent for exactly this job, and the same one the crypto window's XRP mark needed. The true colour is spent where it is finally on the ground it was drawn for: as the HOVER FILL, with the mark flipping to that colour's own ink alongside the label, which is the standing rule that a fixed colour on a fill somebody else chose is a contrast nobody can predict. Two implementation notes worth carrying: keep the values in the stylesheet and let the call site name a brand by class, so no page file holds a hex; and set the `fill` on both the `<svg>` and its `path`, because a fill on the parent only reaches paths that declare none of their own — found live, where four marks obeyed and the one whose glyph writes `fill="currentColor"` on the path silently kept the button's ink. **One button on that card is deliberately not a brand**: the one that reaches the product's own authors rather than a third party takes the accent tokens and therefore follows the user's accent and rainbow, which a vendor's mark may never do.

- **An info bubble may be CONDITIONAL, and one explaining a temporary state should be — with the dimming moved off the row it sits in.** Two additions to "The tooltip and info bubble", both from the same live report on an adopting app's accent row, which dims and goes inert while rainbow mode owns the colours. Rule 8 already said every explanation is a bubble; it said nothing about the bubble always being there. A permanent "(i)" is a statement about the control, *this needs explaining*; a control that is fine most of the time and taken over some of the time needs the opposite, an "(i)" that appears exactly while it is taken over. What had been there was a grey line under the row, which is rule 8's own failure mode with a twist: it made the card taller for everybody to answer a question only somebody who had just flipped the rainbow switch was asking. The second half is the one that is invisible until the page is rendered, and it is a trap rather than a preference: `opacity` applies to a whole subtree and a child cannot be less transparent than its parent, so an "(i)" inside the element carrying `opacity: .45` renders at 45% as well. The one element that must stay readable while everything around it recedes becomes the one nobody can read, and it bites precisely when the bubble is the conditional kind, because the row is dimmed in exactly the state the bubble exists for. The fix is mechanical: the dimming moves off the flex container and onto the label and the control group it holds. Same class, two children instead of their parent.

## 🐛 Fixed

- **The neutral and subtle buttons hovered DOWN the surface ramp, against rule 21, which arrived in the same release.** `--carbon-hover-raised` was added in 1.8.0, the rule was written around it and the token table listed it - and `Button.tsx` still sent a surface3 fill and a surface2 fill both to `--carbon-hover`. On the dark ramp that value is `#353535`, **below** surface2's `#393939`, so a filled control hovered with it goes four units darker at the one moment somebody is looking straight at it. The neutral tone now takes `--carbon-hover-raised` and the subtle tone takes `--carbon-surface3`, which is what the rule says.

    An adopting app already had the fix and the language did not, which is the wrong direction for a correction to travel, and nothing here could notice. So `check.sh` gained a fifth check: any class list that FILLS with surface2 or surface3 and hovers to `--carbon-hover` is a failure. It is deliberately narrow, because a bare control on a card - the toast's close button - has no fill of its own and that token is exactly right for it; a blanket ban would flag the one correct use. And the name has to END there, or `hover:bg-carbon-hoverRaised` contains `hover:bg-carbon-hover` and every correct control reports as the mistake. Broken on purpose to prove it fails.

## 1.8.0 — 2026-09-10

The reference components arrive with the CSS they stand on, the label engine reaches the controls that were standing beside it, and hover finally knows which ground it is on.

## ✨ Added

- **`reference/react/check.sh`**, which asks what TypeScript cannot: does every class, themed utility and custom property the components touch actually exist here? It found everything under Fixed below. Then it was broken on purpose to prove it fails - the first version passed while a class was deleted, because a plain substring match let `.glim-btn-chip` answer for a missing `.glim-btn`.

- **`variant="icon"` on the button: the small row action, inside the label engine rather than beside it.** Rule 13 has always said that a copy, reset or delete control standing in a row of its siblings carries an icon and never a text label, and adopting apps built those as badges, which put them outside the one setting that governs what a button shows. Reported as exactly that, about a card whose five row actions ignored the label mode while every other control on the page answered it. **What the variant decides is the SHAPE, not whether the words appear** - and that distinction cost a round to learn. Making them ordinary buttons is the obvious fix and the wrong one: the default mode then prints five verbs where a tidy strip used to be. Resolving to a glyph in EVERY mode is the other obvious fix and is also wrong, and it was rejected in the same words as the defect it was meant to fix, by the same person, about the same card: five controls in one row printed no word while three beside them did, with the app-wide setting on text-plus-glyph. **From outside, a documented exemption and a control that simply ignores the setting look identical.** So in a mode that paints words it is an ordinary button with its label and its width stage; in one that hides them it is the square at `--btn-h` a plain button cannot be, because a plain button hugs its glyph inside its own horizontal padding and a row of those reads as lozenges rather than tiles. Reactive stays out of the square deliberately: it grows on hover, and a fixed width is the one thing that cannot do. What it gains over a badge is everything else the button component owns: the colour engine, the tone table, the busy spinner, one tooltip mechanism, and the wrapper that keeps a disabled control's explanation reachable.

- **A second button height, and there will not be a third.** `--btn-h-key` (2.5rem) with `.glim-btn-key`, for the button a surface exists for: the control that creates the thing the page lists, or one whose press is hard to undo. There was one height until now, and that was right for every button standing in a row of fields, which is almost all of them. It could not answer the button a page is ABOUT, and the question arrived twice in one round about two different controls. The wrong way to supply the answer is to raise `--btn-h`, which puts every control in the house out of line with every field beside it to solve a problem two controls have. Two heights, because two reads as a deliberate difference and three reads as a ladder somebody has to pick a rung from. The step is half a rem for a measured reason: four pixels of difference between neighbours gets reported as a bug and eight does not, and this house has the four-pixel report on file. A key control standing in a field row has to be centred against its neighbours, never top-aligned with them.

- **`--carbon-hover-raised`, the third tier of the hover ramp.** The ramp stopped at `--carbon-surface3`, so the controls filled WITH it - the neutral button, a raised segment - had nowhere to hover to and every one of them reached back DOWN to `--carbon-hover`, a 29-unit drop on the dark ramp. It is one step further from the surface in each theme, which is lighter on dark (`#6f6f6f`) and darker on light (`#c6c6c6`). `brightness()` is not the substitute: a single value can only move one way, and the two themes need opposite directions.

- **`AboutCard` takes `repoGlyph`.** The repository button resolved its mark from the label key like every other button, which meant it could only ever wear the generic link glyph. An app whose repository lives on a forge with a recognisable mark can now hand that mark over, and one whose does not passes nothing and keeps what it had.

- **`reference/react/version.ts` carries the version of the reference files.** An adopting app kept that number as a constant of its own beside its About card, so the number and the files it describes were two things somebody had to change together, and did not: one app's card claimed a number while its copies were two rounds newer. Copy the file with the others and it cannot drift, because it stops being a second place.

- **The number field answers the mouse wheel while it has focus.** Once the browser's own arrows are gone, a number has three ways in: typing, the arrow keys and the two steppers. The wheel is the fourth, and it is the one people reach for on a value they are dialling in rather than typing. The focus condition is the design rather than a caution: a field that answers the wheel on hover alone changes values somebody was only scrolling past, which is exactly why browsers removed that behaviour from the native widget. Non-passive listener and `preventDefault`, so the page does not scroll the field out from under the pointer mid-adjustment. In `reference/numberField.ts`, so an adopting app gets it by attaching the same helper it already attaches.

- **The mouse wheel follows the picker, not the element the platform draws.** Rule 14 has answered the wheel on a closed `<select>` since 1.5.0, and rule 18 says a native control gets replaced rather than persuaded - so an app that has finished following rule 18 has no `<select>` left for the helper to attach to, and the behaviour quietly disappears with the last one. `enableWheelStep` puts it back on a custom listbox's trigger, clamped at both ends rather than wrapping, because one notch too many should not land a value from the other end of the list. It is a real listener attached with `{ passive: false }` and that detail is load-bearing: React registers `onWheel` as passive, so `preventDefault` inside such a handler does nothing but log a warning, and the page scrolls away under the pointer while the value changes.

- **`confirmGlyph` on the confirmation dialog.** The confirm button's meaning changes with the action it confirms, so no fixed key can name its glyph, and without one it was words alone beside a cancel button that had a glyph.

- **`extra` on the confirmation dialog:** a slot under the message for a control the confirming action needs an answer to. It exists because the alternatives are worse: an app that has to ask "and shall I also remove X?" either builds a second dialog of its own, which is how a house ends up with two confirmation windows that look almost alike, or asks afterwards, which is a second question about an action already taken. Keep it to a switch or two; a dialog with a form in it is a page.

## 🎨 Design

- **Rule 21: hover moves UP the surface ramp, and which token that is depends on what the element already sits on.** No fill of its own takes `--carbon-hover`; `--carbon-surface2` takes `--carbon-surface3`; `--carbon-surface3` takes `--carbon-hover-raised`. The three are not interchangeable, and picking the wrong one is invisible in the markup and obvious on the screen: on the dark ramp `--carbon-hover` is `#353535` and sits BELOW `--carbon-surface2`'s `#393939`, so a filled tile hovered with it goes four units darker - it dims at the one moment somebody is looking straight at it. Reported as exactly that on a list of filled tiles that read as having no hover at all. The token table had said "hover on surface2" beside `--carbon-surface3` from the beginning, which proved far too quiet: thirteen places across three apps had it backwards. The third tier is the same defect seven times larger and was found on this language's own About card.

- **Outside a form field, a keyboard focus ring is never traded for a brightness step.** Part of the same rule, because the two mistakes travel together: the tile list that dimmed on hover also carried `focus-visible:outline-none` with `brightness-125` in its place. Once hover is corrected, that brightness step and the hover step read as the same thing, and a person tabbing through a long list cannot see where they are. Rule 14's "focus is a brightness step" stays what it always was, a rule about form fields, and the boundary is written down rather than implied.

- **A glyph alone in a square is half its box** (16px in 32, 20px in 40), not the 20px a glyph beside text takes. 20px is the right answer next to 14px text, where a mark and its label have to read as one control. In a square glyph-only button there is no text to match, so the only proportion available is how much of the frame the ink fills, and 62% of it reads as chunky - reported in those words. Half the box is not a number picked to look right but the proportion the house already had and had never written down: an icon tile in the sibling app is a 32px square carrying a 16px drawing, and those have never drawn a complaint.

- **The rail is a card, not a wall.** Same radius and same ground margin as every other card, background showing around it on all four sides. Reported live on an app whose rail was welded to the window edge while everything else on the page floated, which made the one element that was neither read as window chrome rather than as part of the app. Its surface stays one step apart from the card surface, because it is still navigation; what changes is the shape. No shadow, in a house whose cards have none.

- **A brand mark is passed explicitly and is never reachable by pattern.** Written down because it was asked for and was not there: every other glyph in this language is resolved from a translation key BY MEANING, which is what makes one shape mean one thing in forty-two languages, and a brand is the exception in both directions. Not by pattern, because a rule keyed on "repo" would put GitHub's logo on repository settings that have nothing to do with GitHub, and would follow a project to a different forge and be wrong there. Not omitted either, because a button that opens GitHub wearing a chain link says less than it could, and a familiar mark is found faster than a word is read. The same reasoning already governed the platform marks on a download button and now has one place to be read.

- **Eight accent presets, not five.** The list here had said five for as long as an adopting app had been shipping eight, which is precisely the drift a shared list exists to prevent: two accent rows sat at visibly different lengths, and three colours somebody could pick in one app were simply absent in the next. Orange `#FF832B`, Teal `#3DDBD9` and Magenta `#FF7EB6` join them, taken from the rainbow palette by position so the accent row and the palette row below it draw on one family rather than two. The contrast claim beside the list was re-measured rather than re-worded: as `--accent-ink` on white, the worst of the eight is Sunflower at 4.94:1 and every one clears 4.5:1.

- **`text` mode must never leave a control empty, which is the mirror of a rule the label engine already had.** Hiding the label is guarded in four places; hiding the glyph is the case an app forgets, because the mode that does it is the one everybody assumes is safe. A control whose only child is its glyph renders as a blank box in text mode, with its accessible name intact and nothing on screen at all: nothing fails, no test goes red, and the mode that produced it is the plainest of the four. So the hiding rule takes an exception, written the same way the label's is, for a glyph with no label beside it. Such a glyph is not decoration to be stripped, it is the label, drawn.

- **One control, one tooltip mechanism.** `title` and `data-tip` on the same element is two bubbles saying the same sentence, the second one drawn by the operating system a moment later, at the pointer rather than at the trigger, in a font no rule here reaches. It looks like a rendering fault and gets reported as one. The delegated auto-upgrade this section already described covers a `title` that arrives alone; it cannot rescue an element carrying both, because there is nothing left to upgrade. A framework component that manages its own bubble is the common way in, so the check is a grep rather than a code review.

- **Whichever colour row is not in force is dimmed and inert.** With the rainbow off the accent row decides everything and the palette row decides nothing; with it on, exactly the reverse. A control that stays bright and clickable while nothing reads it appears to do something and does not, and people find that out by using it and seeing no change, which teaches them the setting is broken rather than inactive. Dimming alone is not enough: a click still lands and a picker still opens on a value nothing will read, so the pointer events go too. Reported as one half of this, and the rule states BOTH halves on purpose, because the complaint only ever arrives about the direction somebody happened to try and the other one then gets found again in a year as a new bug.

- **The confirmation dialog's two divider lines are gone.** A rule above the buttons and another under the title is hierarchy drawn with borders, which is the thing most of this document exists to avoid, and it had survived in the language's own window. Reported on an adopting app, and correct there as a rule, not a preference.

- **The header close button is optional.** Pass `closeLabel` and the corner X is drawn as before; leave it out and it is not. Two controls that do the same thing, one of them where a window's close button lives, read as a choice between two answers rather than as one answer offered twice. Nothing changes for an app that keeps passing it.

## 🐛 Fixed

- **The components shipped without the CSS they stand on.** `reference/react/` read thirteen classes and seven tokens defined nowhere in this repository - the button box and its four width stages, the chip and glyph forms, the reactive label, the modal entrance, and the `--btn-h` / `--btn-pad-x` / `--btn-gap` / `--btn-w-*` tokens underneath them. They had been living in one adopting app's own stylesheet all along, so a button copied out of the folder arrived with no height, no padding and no radius. Every file typechecked; the defect was only ever visible on screen. The rules now live in `reference/tokens.css`, under the language's own `glim-` prefix rather than one app's three letters.

- **The motion engine could not reach a single one of its own animations.** The document describes duration tokens redefined per `[data-motion]`; `tokens.css` had none, and wrote every duration into the rule itself. So the three-way switch changed nothing except whatever an adopting app had wired up on its own, and an app that wired up nothing had a setting with three states and no effect. Found by measuring rather than reading: in an adopting app the page entrance ran at 280ms on full, on subtle and on off alike. There are five tokens now, one per animation, redefined at each intensity and consumed by the same keyframes at all three, so the difference between full and subtle is a smaller number and never a different animation. The pulse is the one that does not take a zero: an infinite animation at zero duration is a still element, which is right, but `.glim-live` means "this is happening now" and that has to survive the motion going away, so it stops outright and stays fully opaque, exactly as the reduced-motion block already did. The control-transition token and its `[data-motion]` rules move in from the adopting app that had been carrying them, for the same reason: one setting should reach every transition rather than a list each app keeps in step by hand.

- **The number field's steppers were landing at the edge of the column instead of the edge of the field.** The wrapper the two arrows hang off carried `display: block`, which is correct in a block parent and wrong in the one place the helper is used most: a labelled field is a column flex container, the wrapper is a flex item in it, and the default stretch spreads an item across the cross axis, which in a column is its width. So a 6rem number box in a full-width column produced a full-width wrapper, and the arrows sat at the far right of the row with the field alone on the left. The rule beside it has said "a stepper is part of the field, not a control next to it" since 1.6.0, and the stylesheet agreed with it; the screen did not. It is sized by its content in all three kinds of parent now, which carries one consequence worth stating rather than burying: the width lives on the input and it has to be a definite one.

- **Two utilities were missing from the theme layer.** `bg-statusWarnBgStrong` had no token at all (an opaque warn wash, for a chip on a row that already carries a fill; the translucent one takes that fill's colour through it) and is now defined in all three colour modes. `text-accentText` was `--accent-ink` under an older name.

- **A toast entered from the wrong edge in right-to-left languages**, because its slide distance was a literal inside the keyframes and a keyframe cannot be mirrored by a class sweep. Now a token, mirrored under `[dir="rtl"]`.

- **The card-wide hue reveal in reactive rainbow mode was missing**, so a heading notch would have lit up only while the pointer rested on its own glyph.

## 1.7.0 — 2026-09-07

### ✨ Added

- **The components themselves, as source: [`reference/react/`](reference/react/).** `Button`, `Toggle`, `Card`, `Badge`, `DropdownListbox`, `ConfirmDialog`, `Toast`, `InfoBubble`, `IconTipButton`, `AboutCard`, plus the four hooks they need and the glyph seam. Until now this repository described what a control must look like and left the building of it to each app, and two apps built from the same document produced the same language in two dialects: one calls the switch `Toggle` in its own file, the other calls it `Switch` inside a shared `Field.tsx`; one has `ConfirmDialog`, the other `Confirm`; one has `DropdownListbox`, the other `Choice`; one keeps `Card` in a settings helper, the other in a `Shell.tsx`. Both readings are correct against the prose, which is exactly the problem — a rule written here then has to be applied by hand once per dialect, and a fix in one of them reads from outside as the two apps disagreeing.
- **What the components deliberately do not carry.** No icon set: which mark means "backup now" is the app's own vocabulary, so the assortment stays a specification and an app registers its own resolver once, through `setGlyphResolver`. No translation: every string is a prop. No data: the About card takes its version as a prop rather than reading a health endpoint, so one file serves apps with different ones. Only two paths leave the folder, `../appearance.ts` and `../controls.ts`, and the whole set typechecks in strict mode against nothing but React.

### 🎨 Design

- **The About card gets its order fixed, and the order is the standard.** It had a content list and no arrangement, which is why three adopting apps built three different cards from one section: one led with the sentence, one led with the versions, one put them in a two-column list of labelled fields. The order now: **what this is, then the money with its own button, then the report with its own buttons, then the versions as a footer.** The reason it matters is the pairing — **each sentence sits directly above the thing it asks for**. Three sentences stacked over one row of buttons reads as a form to work through; a sentence with its own button under it reads as one offer, and the card carries two. Asked for as a family rule, so the ORDER and the CONTENT are what standardise, not the markup: a button here is whatever that app's own control system calls a button.

- **One extra step of space above the report sentence, and only above that one.** At even spacing the coffee button sits as close to the sentence below it as to the one it belongs to, and the eye pairs it with the wrong text. A blank line is what separates two paragraphs everywhere else, and that is all this is.

- **A card never names a route no control on it can reach.** The sentence and the buttons under it are one promise. An app with no address of its own says "open an issue" and stops there, rather than inviting a mail that lands in another product's inbox: a contact route that reaches the wrong place is worse than no contact route, because somebody writes and then waits. Learned the other way round first, when a card offered a mail button pointing at a different product's address.

- **In the version footer, only the number is a link.** The word in front of it is not a destination, and underlining it as part of the link makes "Version" read as somewhere to go.

## 1.6.0 — 2026-09-01

### ✨ Added

- **Charts get axes, and the section stops being provisional.** It was extracted from one example and said "no axes, no gridlines, no tick labels" — right for that chart, and it did not survive a second one. The rule that generalises is narrower and more useful: **a chart auto-scaled to its own window owes its reader a number, because height then means "big for you" and nothing else**, and a number that a state can hide is not part of the chart. The first chart kept its peak in a caption beside the plot; the moment that caption became conditional, the picture said nothing and could not be made to. An absolute scale — a percentage, a fixed capacity — still needs no axis.

- **An axis label never gets a column of its own.** The obvious drawing puts the ticks in a strip down the left, which on a settings card costs about a fifth of the width — the plot then starts well inside the heading above it and reads as narrower than everything else in the card, which is exactly how it was reported. Ordinate above the plot, abscissa below it: one line of height each, and the plot spans its container edge to edge. Label the maximum only — the bottom of a bar chart is zero by definition.

- **A chart lives inside the card whose numbers it draws.** A figure and its curve are two readings of one thing; giving the curve its own surface makes them two objects saying the same thing twice. Worth naming because the failure does not look like a card: a plot with a surface colour and a corner radius, sitting as a sibling below the card, IS a second card by every property that makes one.

- **A glyph composed from boxes declares its own drawn extent — the ink rule with the viewBox taken away.** On a platform with no SVG, a glyph is a few filled boxes in its own grid, and deriving the drawing unit from the requested `size` makes `size` mean something different for every glyph: a viewfinder fills its box, a clipboard reaches nine tenths, a plug two thirds. Three buttons in a column then wear three visibly different icons while every size prop is identical. There is no viewBox to crop, so each glyph names its own natural extent and one shared constant decides how much of the box the ink fills. An edge-anchored glyph — corner marks on a viewfinder — is sized by shrinking its FRAME instead, since scaling its units would move the marks off the corners.

- **The number field arrives with working code, not only a rule.** The stepper bullet was rewritten after the first replacement got it wrong; the bullet was right and still shipped nothing an adopting app could copy, which is how a rule described twice in prose got built wrong twice. `reference/numberField.ts` attaches a pair of in-field steppers to a plain `<input type="number">` and returns a teardown, framework-free like the rest of `reference/`; `reference/tokens.css` carries the ground rules beside it. Both halves of the original complaint are in the CSS rather than in a paragraph: the arrows have `background: none` and change only their ink, and `padding-inline-end` keeps the digits from running underneath them. The buttons drive the input's own `stepUp()`/`stepDown()`, so min/max/step live in the markup and nowhere else, and each greys out at its own end. They dispatch `input` and `change` by hand, because `stepUp()` fires neither — a field that saves on change would otherwise save everything except the arrows.

- **A row of colour swatches needs neither a caption nor a ninth swatch to open the picker.** An adopting app's accent row carried a standalone custom-colour trigger, then the word "Voreinstellungen:", then the eight presets. Every one of those eight already opens the same picker, so the ninth swatch offered nothing the row did not already offer while looking like a colour you could select — two controls doing one job, one of them lying about what it is. The caption went for the ordinary reason: a row of coloured discs in a card titled *Accent colour* does not need a word telling you it is a row of colours. **The general form: a label that names what the control obviously is survives because nobody re-reads it, not because anybody needed it.**

- **Every version number on screen links to that version's own release page.** A version string answers "which build is this"; the question straight after it is always "and what changed", and a number nobody can follow makes somebody search a repository for a tag they then retype by hand. Holds for the design-language version beside the app's own, too — GlimStone is a repository with tagged releases like any other. Built from the version rather than written out per release, so a hand-maintained list cannot go stale, and opened in a new tab, because leaving Settings to read a changelog is not what anybody meant by clicking a number.

### 🐞 Fixed

- **A switch that puts something away has to give it back.** "Follow the instance" discarded the local look on the way on and snapshotted the SOURCE's look on the way off, so a round trip through it quietly replaced somebody's own colour and corner shape with the server's — each half defensible alone, destructive together, and nothing on screen ever said "this will discard". Shelve on, restore off, persist the shelf. Snapshotting the resolved look stays right for the first time off, when there is genuinely nothing to give back. **The general form: a switch is a claim that it can be undone, and undone means the thing that was put away comes back — not something that resembles it.**

- **Removing the ninth swatch means the eight have to do BOTH jobs.** 1.7.0 dropped the standalone custom-colour trigger, correctly, and the first implementation replaced it by making every swatch open the picker — which deleted the row's original job without anybody noticing, because opening a picker sets no value at all (it only calls back on interaction). Choosing a preset became impossible. A click selects; a click on the one already selected edits. It costs no extra control, because reaching the editor takes the click that selects. **When one control is removed because another can do its job, check that the survivor still does its own.** A rainbow palette row is the named exception — all eight colours are in force at once, so there is no selected one to click twice.

- **The selected swatch wears the LIVE value, not its own preset.** Once the picker can nudge a preset into something that is no longer a preset, the colour is applied everywhere and drawn nowhere — no swatch matches, none is marked, and there is no way back into the picker that made it. The colour belongs to the nearest preset's slot by plain RGB distance; that slot shows it, stays marked, re-opens the picker on it, and takes the hex as its label, because a preset's name on a circle that is no longer that preset is the one label worse than none.

- **The steppers get rounded corners, and the round trip that produced them is the entry.** The first version shipped chevrons, the second made them solid triangles, and only then did the actual ask surface: the original triangles exactly as they were, only without the dark background. The browser's own spinner was already the right MARK. Every complaint about it — the dark ground of its own, the digits crowded against it — was about everything EXCEPT the shape, and reading "remove the widget" as "design a replacement" cost two rounds redrawing something that had been correct. **When somebody asks for one property of a thing to change, the rest of the thing is the specification.** Rounded with a matched stroke and `stroke-linejoin: round` rather than arcs in the path (three corners, three radii, and the shape stays one triangle anybody can read), with the base path inset by the stroke's half-width so the painted result lands where the sharp version did instead of growing.

- **The number field's steppers are solid triangles, not outlined chevrons.** Shipped in 1.7.0 as two-stroke chevrons, which is the one outlined mark in an icon set made entirely of filled shapes — so it reads as borrowed from another design system, at exactly the size where that is hardest to miss. Reported by the first app to adopt it, in one line: the arrows should be solid triangles so they match the style. Worth recording because it is the SAME objection that removed the OS spinner in the first place, applied one level down to its replacement: **a control does not get to come from somewhere else just because it is small.** A replacement inherits the standard it was built to satisfy.

- **The number-field stepper rule was wrong in the other direction, and is rewritten rather than extended.** The stepper rule as shipped in 1.5.0 said "two square controls flanking the field", in the page's own surface token. That turns one control into three objects standing in a row, and — worse — it re-imports the exact property that made the native spinner wrong: the complaint was never "there are arrows", it was that they arrive *on their own dark background*, crowding the value. Copying that ground onto our own arrows copies the defect in our tokens instead of the OS's. **A stepper is part of the field, not a control next to it**: inside the field's own box, `background: none`, only the ink changing on hover, with the field carrying enough inline padding that the digits never run underneath. The general form is now explicit: a replacement for a removed native widget must not re-import the property that made the original wrong.

## 1.5.0 — 2026-08-31

### ✨ Added

- **The accent is two tokens now, because it was always doing two jobs.** `--accent` is the fill — a badge, a switch track, a primary button — and the ink on top of it is already computed, so the fill needs no adjusting for the theme: Sunflower on a white page with near-black text on it reads perfectly well. The new `--accent-ink` is the other job: the accent used AS a colour that gets read, on the page's own ground. That one does need darkening on a light ground, because gold text on white is unreadable at 11px whichever gold it is. Until now this was ONE token, darkened for the light theme — which reads as a sensible compromise and is not one: it makes the fill wrong in order to fix the text. An adopting app's light theme drew every badge, switch and filled button in olive-brown, and the report was flat: the yellow accent reads very dark in light mode. The general lesson is the one worth carrying: **a token doing two jobs will be wrong for one of them, and the tell is that one of the two consumers keeps getting reported.**
- **`--accent-ink` is DERIVED, not a second colour anybody picks** — `color-mix(in srgb, var(--accent) var(--ink-mix), black)`, where the theme sets `--ink-mix` to `100%` on a dark ground and `55%` on a light one (100% of a colour mixed with black is that colour exactly). The mix factor is a token rather than a literal for a concrete reason: `--ink-mix` is inherited from `<html>`, so every `--accent-ink` in the sheet is ONE declaration that is already correct in both themes. The first cut wrote the literal and needed a light-theme twin beside every rainbow rule — four selectors to keep in step by hand, which is the shape of a rule that drifts. Derived matters twice over: it follows a colour the user chose, which the old fixed light-theme constant never did (it only ever applied to the DEFAULT accent, so a picked yellow stayed unreadable), and it re-resolves on a theme switch that happens after the accent was applied. `applyAccent()` therefore deliberately does not compute it — writing it from JS would freeze it at whichever theme was in force when the colour was picked, which is the bug the split exists to avoid. Measured against white, the palest ground in this palette: Sunflower lands at 4.95:1 and all five accent presets clear 4.5:1; Sunflower also computes to `#8B6C0E`, within a shade of the `#8E6A00` the single token used to be, which is the check that this generalises the old rule rather than replacing it.
- **The trap that comes with it, and it is not obvious: a custom property whose value contains `var()` is substituted where it is DECLARED, not where it is used.** `--accent-ink: var(--accent)` written on `:root` computes against `:root`'s own accent and hands descendants that finished colour — so a `.glim-hue` subtree redefining `--accent` for its position would have taken the hue on every fill and kept the single accent on every piece of accent-coloured text. The rainbow, half applied, which is exactly the failure 1.4.0's position-on-the-container rule was written to end. `--accent-ink` is therefore redeclared inside `[data-rainbow] .glim-hue` (and its light mirror) alongside `--accent` itself. **Anything added beside `--accent` in the theme blocks has to be repeated in the rainbow blocks too** — the same standing note `tailwind-theme.css` already carries for its `@theme` mapping, now true of plain CSS as well.
- **Under Tailwind, `text-accentInk` is the utility**, mapped in `tailwind-theme.css` beside `text-accent` and repeated under the rainbow selectors for the reason above. The rule of thumb that decides which one a place wants, without thinking: if the colour lands on `background`, it is `--accent`; if it lands on `color`, `fill` or `stroke` against the page, it is `--accent-ink`.
- **Never a native number spinner, for the identical reason as the native checkbox.** `<input type="number">` is fine and keeps everything worth keeping — min/max/step, the arrow keys, a phone's numeric keypad — but the two arrows the browser paints beside it come from the OS widget set, on their own background, and the only property that reaches them is `accent-color`, which recolours one part of a control whose geometry, ground and spacing still ignore every token here. Same excuse ("it is a native input"), same answer: the widget goes. Reported live on an adopting app's options page, and the second half of that report is the part worth keeping: they do not merely look wrong, they crowd the value, so a right-aligned field has its digits pressed against a widget from another design system.
- **The recipe names the STANDARD property, not only the WebKit one.** `appearance: textfield` plus `::-webkit-outer-spin-button`/`::-webkit-inner-spin-button { appearance: none }`. Firefox draws its spinner through a different pseudo-element, so a WebKit-only rule leaves those arrows exactly where they were — the same shape of half-fix as any other `-webkit-`-only appearance reset.
- **The label engine — how much of a control's identity is shown: its text, its glyph, or both.** Four modes (`text`, `textGlyph`, `glyph`, `reactive`) across three independent surfaces (`buttons`, `sidebar`, `tabs`), each setting its own `data-labels-*` attribute on the root. Asked for as a real engine rather than a per-app switch, and it earns the name the same way shape, colour and motion do: one input resolves to a token set, and nothing downstream knows which setting produced the value it got. `reference/controls.ts`, framework-free.
- **Three axes rather than one global switch, because the surfaces ask different questions.** A navigation rail reduced to glyphs is a *layout* decision — the rail narrows, the page widens. A button reduced to glyphs is only a *density* preference. One switch would force somebody who wants a compact rail to also accept unlabelled buttons, which is a question they were never asked.
- **Width stages are what make the engine usable, and they come first.** A control keeps the same width in all four modes, so switching mode never reflows the page — which means the width cannot come from what is currently rendered (a lone glyph is narrow) and has to come from the LABEL, present in every mode even when it is only the accessible name. Four stages derived from the label's length in visual units, CJK counting double; pure functions, known before first paint, rather than measurement after layout. **The `reactive` mode exists only because the stages already reserve the label's width** — the words arrive inside a box that was always that size. Build the stages first or do not offer that mode, or it reflows the interface under the pointer.
- **The stage comes from the CURRENT language.** Across a large locale set the same label grows by up to 3.4x — "Clear" becomes "Kijelölés törlése" in Hungarian. A single global stage per control makes every English and Chinese interface pay for the longest translation, permanently.
- **A derived stage is a floor; a group stage is exact.** `groupStage(labels)` is for controls that belong together visually but are rendered by different components, so neither can see the other's label. Both compute it from the same labels rather than one passing a width to the other — they agree in every language without a prop threaded through the markup, and keep agreeing when one of the two words is retranslated. Because it is applied exactly, it pads for the glyph, gap and padding that a text measurement cannot see.
- **A control in a hiding mode drops its gap (`gap: 0`).** A zero-width label is still a flex item, so the container's gap survives it and the glyph sits visibly off-centre in what is supposed to be a square button. Reported as exactly that, and easy to misread as a centring bug in the glyph itself.
- **The shared glyph assortment**, `reference/glyphs.md`: one icon set across every app that speaks this language, so a folder is the same folder in all of them. Names, sources, licences, and the meanings as a contract — an app that needs "delete" uses `IconTrash`, it does not pick a different bin. A list of sources rather than a folder of SVGs, for the same reason this repo ships tokens instead of components: an app generates its own file and can regenerate it, with no vendored artwork to drift.
- **Seven sizing rules, every one of them written down after a live review reported something "too big" or "too small" while every box on screen was already identical.** The headline: **what the eye compares is INK, not the box**, and **ink must be measured, never inferred from the viewBox** — a path's drawn extent and its viewBox have no necessary relationship. Then: normalise by cropping the viewBox rather than editing paths; match a pair on its shared dimension, which is width for two wide glyphs and height for a near-square one beside a wide one; **matching a pair to each other is necessary and not sufficient**, since a pair tuned only against itself can still be the smallest thing in a strip; **detail thinner than the raster disappears and scaling cannot fix it** (one unit of a 14-unit grid is 1.43px in a 20px box, so anything under ~1.5 units merges into its neighbour); and a plus or an X is shorter and thicker than the imported one, with the X drawn as the plus rotated 45° so the pair cannot drift.
- **Reordering by dragging is a rule now, not an app's private invention.** Long press to arm (never a plain touch on a touch screen: it fights the list's own scrolling, and every attempt to tell the two apart by distance or direction gets one of them wrong somewhere), everything wiggles while armed because the wiggle is a MODE indicator about the LIST rather than about the row under the finger, the dragged row lifts with both `elevation` and `z-index` set, and the others move out of the way AS IT PASSES rather than on release, so the gap is always where the row would land. Plus the four things that are only obvious after building it: a drop that lands where it started writes nothing; rows reorder only within their own BAND, or the gesture can express an order the list cannot render and the store cannot hold; the target is computed against MEASURED row boxes, because a group header is taller than a row inside it; and the order is written whole rather than as a diff, so two clients dragging the same list merge orders instead of merging opinions about what moved.
- **When adding a gesture library would mean new NATIVE dependencies in a fragile build, the platform's own primitives are enough** — and the trade belongs in the code rather than in somebody's memory. A reorder gesture is not worth putting a build at risk for.

### 🔧 Changed

- **"Two of these axes hand off to a named engine" is now "most of them."** Motion intensity had already gained one in 1.5.0 without that sentence being updated, and the label engine makes four. The count was wrong before this release, not after it.
- **The version footer becomes an About card, and the old section is replaced rather than extended.** The footer was defensible: one quiet line, fixed to the window, on every settings tab without being implemented per tab. What it could not do only shows once you ask what somebody does NEXT with a version number — they report something, and page chrome has nowhere to put that. The card carries the versions, one sentence inviting a report, and two buttons: the repository, and a `mailto:` with the subject prefilled (no body, because a prefilled body reads as a form to fill in). **It is the one card in this language whose content is prose rather than an info bubble**, and that is a named exception rather than an oversight of rule 8: a bubble hangs an explanation off a control, and this card has no control to explain. Watch for the failure mode where both ship — the card AND the footer are each individually defensible, and together they are one number in two type sizes twelve pixels apart, which is what got reported the moment the card landed. Built across three surfaces of one product in a single round, which is also the check that it generalises.
- **A number field keeps its steppers, drawn by the app.** Dropping the native spinner was right; it also dropped the affordance and was therefore incomplete, which took exactly one release and three words to find out. Two square controls in the page's own tokens, driven by `stepUp()`/`stepDown()` so the range lives in one place, each greyed out at its own end. **The general form: a rule that removes a native widget owes the replacement in the same breath, or the next release is a bug report.**
- **One sizing mechanism instead of two.** The assortment described matching individual pairs with a `translate`/`scale` transform and a shared width constant, alongside the cropped viewBox. The transform is gone. It only ever worked for glyphs already living on the target grid, and every pair needed its own constant that two call sites had to keep in step — a cropped viewBox needs neither, works on a 24-unit icon and a 512-unit one without converting either first, and makes two glyphs agree because they follow the same rule rather than because somebody maintained two numbers. Rule 4 now says so instead of describing the thing it replaced.
- **The assortment carries four sources, not two.** Tabler Icons (MIT, filled variants only — the outline set is their site's default and would break the fill rule) and Material Design Icons (Apache 2.0) join Font Awesome and Simple Icons beside Streamline. **Mixing sets is fine; normalising them is not optional** — four sets means four ideas about how much of a viewBox a drawing should occupy, which is exactly what the sizing rules exist to flatten.
- **New standing warning: transparent padding paths.** Tabler and several Illustrator exports ship a `fill="none"` rectangle covering the whole viewBox. It paints nothing, so it survives an import unnoticed, and it makes every ink measurement report 100% — silently defeating the rule that everything else depends on. Drop it before measuring.
- **The README described two engines and four axes ago.** Its subtitle still said „one shared accent, one shared shape engine“ and the short version still said „the two settings a user actually owns“. Motion gained an engine and so did labels, which makes four, and the axes are six. A design language's front page understating its own scope is worse than a stale changelog entry: it is the file somebody reads to decide whether this covers what they need. The adoption steps gain the two files that had none, including `controls.ts`'s boot call — easy to leave out, and it only shows as a flash on reload.

## 1.4.0 — 2026-08-29

### ✨ Added

- **"The tooltip and info bubble" now says EVERY explanatory text is a bubble — not "usually", not "when it's long".** A short grey sentence under a field is the same debt as a long one and easier to talk yourself into: read once, by one person, on the day it was written, then costing that vertical space forever. If a control needs explaining, the explanation hangs off its "(i)"; if it doesn't, the sentence goes. Reported live and without qualification after an adopting app's browser-extension options page shipped four separate grey sub-captions, each individually defensible and collectively a wall of prose above the controls anyone came for. Names the excuse explicitly: **a surface with no component framework is not an exemption** — that page was hand-written HTML with a stylesheet, which is precisely the reasoning that produced the sub-captions.
- **Rainbow: the position belongs on the CONTAINER, not on the one visible element inside it.** The existing "wiring one set is not the same as wiring the mode" trap says to walk every equal-member set, which is right and is also the version that keeps failing, because "every set" is a list somebody maintains against a growing page. `.glim-hue` rebinds `--accent` for its whole subtree, so a position on a card hands its title badge, switch tracks, buttons and focus ring the same colour with nothing enumerated. An adopting app put the position on the section badge and shipped a mode that coloured eight badges and nothing else — buttons, switches and two whole secondary windows kept the single accent. Moving the call one element outward fixed all of it at once. Nested sets still start their own run at 0 and override the container for their own subtree. Carries the verification rule that would have caught it: measure something that is **not** the element you wired.
- **`openColorPickerPopover()` takes an optional `onClose` callback**, and the reason is a trap worth naming: while the popover is open, the row that owns its trigger must not be re-rendered, because replacing the trigger element strands the popover's own outside-click handler on a node no longer in the page — after which a second click on the new trigger neither closes nor re-opens anything. A caller that redraws its row on a colour change therefore applies the colour live in `onChange` and does the redraw in `onClose`, once. Found building an adopting app's options page, where a reset badge that only appears once the colour has moved, and a diagnostic report naming the current accent, both depend on that redraw. `close()` is now idempotent too, so the callback fires exactly once however the popover was dismissed.
- **"The user-owned axes" now rules out an "Automatic" entry in the language list.** The app resolves the browser/OS locale, maps it onto the nearest locale it has, and preselects that real language with its flag — an "Automatic" / "System" / "Follow browser" option looks like a choice and is an excuse, because it does not answer the question somebody opens the list to ask, and it makes the closed field read "Automatic" while the UI is plainly in German. Reported without qualification on an adopting app's extension options page. The fix is smaller than the entry it removes: the resolution already had to happen to render the first screen, so the only change is showing its result. Carries a corollary for the custom listbox the same section already allows — once a surface builds one, its options may use a real flag sprite instead of the emoji prefix, since the emoji rule exists only because a native `<option>` can hold nothing else.
- **"Switches" now rules out the native checkbox outright.** `<input type="checkbox">` renders the operating system's box, which follows none of the engines — shape, colour, motion — and sits in a GlimStone surface looking pasted in from another program. Same origin, same page, same flat report. Records the excuse that produces it ("this page has no component framework") and why it does not hold: the switch is markup plus CSS and belongs in that surface's own stylesheet. Also names `accent-color` as a non-fix, since it recolours one part of a control whose geometry, knob and transition still ignore everything else here.

## 1.3.0 — 2026-08-26

### ✨ Added

- **"The one horizontal selector" now documents the well at a SECOND, compact scale — one variant with a sizing option, never a second variant.** A page-level picker that appears once (theme, shape, motion) and a picker that repeats a dozen times down the same page (every schedule card's mode picker, a notification-trigger row, a weekday strip) are the same control at two scales. The small one is the same well with the equal-width pinning switched off: segments hug their own content instead of pinning to a shared minimum width, height comes from padding plus line-height, the strip wraps, and the track is `width: fit-content` so it hugs its own segments rather than stretching to a block parent (which also retires the hand-rolled `inline-flex`/`align-self` wrappers the three big call sites carried). Same groove token, radius, idle/active fill, crossfade and keyboard/RTL/disabled behaviour either way.
- **The small selector shares the big one's fill logic, and the rule that forces it: inside a selector, only the chosen segment is a badge.** The compact scale first shipped as a genuine third variant whose idle segments each kept their own visible fill, so the strip read as a groove holding keys. Reversed live: an individually filled idle segment is exactly the per-segment badge an unselected option must not be, and the existing "every tab is a badge, not just the selected one" rule governs the BARE-badge default, whose segments have no enclosure of their own — it does not survive being carried into the well. A user reads the two scales as one control family, so a fill divergence between them gets reported as a bug, not read as a variant's character. Records the collapse itself as the general lesson: two variants whose only remaining difference is a prop that already exists are two chances to drift apart, so reach for a sizing option on the one variant before reaching for a second variant.
- **New trap: a compact selector's groove must contrast against BOTH surfaces it can legally sit on, not just the one it was drawn against.** A page-level picker has one parent to be distinct from; a picker that repeats per card sits directly on a Card's surface in one place and inside a nested well one step deeper in another. Reported live as the new selectors being nowhere to be seen - six of nine call sites were wrapped in a well painted the very token the strip had picked for its own groove, so groove and parent computed to the identical `rgb(232,232,232)` and no enclosure existed on screen. **A zero-delta enclosure is not an enclosure**, and the defect is invisible to any class-presence check: every class name was correct, the component rendered what it was asked for, and the bug exists only as two numbers being equal — it surfaces only when someone measures the two computed backgrounds or looks at it. Documents fixing it at the variant rather than per call site, testing the invariant (groove ≠ parent, groove ≠ idle segment) rather than the value, unifying the big instance onto the same deeper token (which measured as the *stronger* enclosure there too, 1.94:1/1.53:1 against 1.31:1/1.21:1), and the idle-label contrast this costs (4.57:1 dark / 5.12:1 light — AA cleared by 0.08 in dark, so a further deepening needs a text-token change in the same commit).
- **New Badges rule: a square icon badge takes ONE size across the whole app, not one size per role.** The existing "look up the role's existing token" bullet fixes drift within a role; this is what happens once every role is internally consistent and the result is still wrong. An adopting app ran a proper role-based audit — standalone corner pair, badge beside a field, badge in a dense row — measured each role correctly, shipped three stages, and still failed, because all three roles appear at once inside a single expanded card (28/28/32/32/24/24 px side by side, reported twice). **"Internally consistent per role" is not a property a user can perceive**: a user sees one card, roles are an authoring-side abstraction, and a "these may differ because they play different roles" justification is itself evidence the split is wrong. Documents picking the single value by which number changes the fewest pixels and breaks no working alignment, plus a regression test and a written record that the split was tried and rejected, since the per-call-site reasoning behind it is genuinely persuasive and comes back otherwise.
- **The corollary: a dense row absorbs the one badge size by adjusting its own row padding, never by shrinking the badge.** A snapshot row at `py-2.5` around a 24px badge and the same row at `py-1.5` around the 32px badge are both 44px rows — a bigger badge in a list of unchanged density, rather than a list that grew. Anything sized to match a badge without being one (a colour swatch) follows the badge, not the reverse, and a genuinely taller field keeps its own height while the badge centres against it.
- **New Badges rule: a delete badge is not styled differently from the badges beside it** — no red tint, no red hover, and no grey-neutral exemption either. It takes the same hue and treatment as every other badge in its card, with its meaning carried by its glyph, its hover tooltip and the confirmation it opens. Reconciles this explicitly with "Destructive and confirmable actions": that section's fault-colour rule governs the control that actually ends something (the commit button inside the confirmation window, still status-red), not the trigger that opens it. Also names the grey-neutral version as the same mistake in the opposite colour and the easier one to ship by accident — `neutral` is usually a tone exempted from rainbow positions, so a "quiet" delete badge takes no colour-engine position at all and stays grey in every palette while its siblings follow the hue, a rule 9 violation that reads as restraint. Matches the same call already shipped for "Disable"/"Deaktivieren" buttons.
- **The user-owned axes: the language catalogue holds at scale.** One app's catalogue grew from 26 to 42 locales in one sitting by one writer rather than a batch split across parallel agents, with verification hard-checked by a key-parity test plus a per-key raw grep (exactly one match per file — zero means missing, two-plus means a duplicate a test alone may not catch).
- **New Badges rule: a heading badge can be SPLIT into a leading ordinal cell and the card's own name — one pill, two visibly distinct parts — and it earns that only on a page whose cards are a genuine ordered sequence.** Built for a recovery page, where the cards are the numbered steps somebody actually walks in order, so the number is true about the card and would still be true with the badge deleted. Six independent settings cards have no such ordinal, and numbering them would invent a sequence the page doesn't have — the same test the colour engine's own "a badge with no persisted state at all doesn't own a rainbow position" already applies to hue, one register over: a structural signal handed to something with nothing behind it manufactures information rather than carrying it. Explicitly not a general-purpose "put a number on things" device.
- **ONE badge with an internal seam, never a number chip parked beside a heading badge.** The number names *which* step the card is exactly as the title names *what* it is, so it belongs in the same pill. The two-element version was what shipped first and failed in all three predictable ways at once: a 24px circle in the heading row never joined the colour engine (grey in every palette while its own card's notch took a rainbow position), was a second thing to position against rule 20's half-overlap notch, and once that notch went `position: absolute` and left the row it no longer even shared a baseline with the badge it was numbering. Records this as "two variants whose only remaining difference is a prop that already exists are two chances to drift apart" — the selector section's own lesson — at the level of a single control.
- **The mechanics, and the contrast requirement stated as an invariant rather than a value.** The shaded half is the badge's own two colours swapped, not a third colour: the fill mixes the accent 35% toward `--accent-contrast` and the ink flips to the other end of that binary via a new companion token (`--accent-contrast-inv`, with a rainbow-position counterpart rebound in every `.glim-hue` block including reactive mode's resting state); the seam is a logical `border-inline-end` in the label half's ink at 45% so it stays *between* the cells under RTL; the leading cell declares no radius of its own and the pill carries `overflow-hidden`, which is what makes the split correct in all three shape-engine modes without naming any of them. The notch's half-overlap position, hue participation, the `insetStart` override, wrapping and an info bubble in the label are all unchanged. **The two halves must stay distinguishable against EVERY hue in the palette and in both themes** — a seam that reads against one accent colour is not evidence it reads against the other seven. Documents the trap that forced the flip (shading toward the fill's own ink spends contrast that was never in surplus: a 20% mix drops `#1D99F3` from 5.95:1 to 4.23:1, and a custom accent on the contrast function's crossover fails on the first percent) and the live `getComputedStyle` evidence from the deployed build: worst prefix-ink 7.45:1 and worst half-to-half separation 3.38:1 across all eight positions in both themes, plus the ends of the colour space no palette contains (pure white 5.61:1, near-black 8.11:1, crossover grey 11.62:1), reactive resting 10.53:1/9.48:1, and the seam at 1.34–1.56:1 / 2.27–2.69:1 against the two halves. Carries the caveat that the first version of that table was computed from the formula rather than read off the page, and two of its eight figures were wrong.
- **REVERSED one round later: a heading ordinal is its OWN badge beside the name badge, not a shaded cell inside a split pill.** Supersedes the three split-badge entries directly above, which stay in place as the record of what was actually built. Found in a live review of the adopting app's Recovery tab. Two visually separate badges of the same tone, size stage, fill and rainbow position — no seam, no shading, no tint. The content test is untouched (a number still earns its place only where the cards are a genuine ordered sequence), and so is the diagnosis of why the original grey chip failed; what changed is that the answer is two first-class badges instead of one merged box, since every failure of that chip was a property of the chip rather than of two-ness. Positioning moves up a level rather than being split between two absolutely-positioned boxes: the badge gains a flag for the notch's LOOK without its own placement classes, and the caller's `<h2>` becomes the positioned element, so `translateY(-50%)` resolves against the group's real height and a wrapped title still straddles the card edge correctly with no pixel offset anywhere. **The `--accent-contrast-inv` / rainbow inverse-ink token pair documented alongside the split is REMOVED, not deprecated** — the shaded cell was its only consumer — while the "shading a fill toward its own ink has no safe amount" finding is kept as the record of a direction, with the adopting app asserting the token's absence in its own test so it cannot come back silently.
- **Rainbow: a heading notch that owns its own position needs a widened hover target to reach rule 9's reactive reveal.** Rule 20's notch straddles its card's top edge, so the default `.glim-hue` hover/focus target is a thin overlapping strip nobody aims at reliably. The reveal target widens to the notch's own card — hovering or focusing anywhere inside it re-colours the badge — composing with rule 9 rather than replacing it, and scoped by a second marker class that travels only alongside the notch so proximity alone never lights up some other hued element inside the same box.

- **New section: "Two pages that do the same job."** Two list pages managing two kinds of thing are one page rendered twice, and every structural decision has to be made once for both. The drift this catches is invisible to a per-page review — each page is internally coherent every time you look at it, and only somebody switching tabs sees it. Found live in an adopting app whose two structurally-twinned pages had independently grown four disagreements (a feature card above the filter on one and below it on the other, sort inside the popover on one and beside the trigger on the other, three shared controls in three different slots, and one page hand-rolling an expander the other imported). Documents resolving a disagreement by picking one arrangement and MOVING the other page rather than averaging them (with the reason stated: list-operating controls stay adjacent to the list, standalone feature cards go above), that a shared component in a shared slot is what makes the sameness survive, that the two differ only where the domain does, and that the audit is a diff of the two render trees rather than a read of each page.
- **The horizontal selector's scale is chosen by the space the control gets, not by how often it repeats.** A filter menu breaks the existing repetition test: it appears once per page, so the test says use the big pinned scale, but it lives inside a popover a few hundred pixels wide where three segments against the app-wide 200px floor is 600px of content in a 260-420px panel — every option wraps and the control stops being horizontal at all. Repetition was only ever a proxy for available space; where they disagree, space wins, because the app-wide floor exists to make selectors in ordinary page flow match each other and a control in a fixed-width panel was never in that population.
- **New Badges rule: a two-option icon-only pair shows BOTH options, never one badge that cycles.** A single badge showing the current choice asks the user to infer the alternative from a glyph that is not on screen — acceptable for a preference, not for anything with a consequence (the case here decides whether a VM is shut down). Both segments render with only the active one filled. Adds the two constraints that make the pair legible: the glyphs must differ by SILHOUETTE rather than by colour, since an icon-only badge spends its colour on the badge background and the glyph is then the only thing left distinguishing the two at 16px (one round shape against one angular shape, never two members of the same family), and the pair still carries a label — two icons and nothing else is the unlabelled control this document already rules out.
- **New Failure-feedback rule: a failure message's FALLBACK is UI copy, and it is the copy most likely to ship untranslated.** A localisation pass finds labels, headings, hints and button text; it does not find `res.error ?? "Delete failed"`, because a fallback is not copy in anyone's mental model — it is reached only when the server had nothing to say, which is rare in development and common in exactly the failures users report. An audit of one app that had shipped 42 languages for months found 56 such literals across seven files. Documents translating the fallback with the same discipline as the label, keeping the domain in the message where the domain is the useful part, and guarding it with a PARSER rather than a grep: a codebase that documents its history in comments quotes these very strings, so a text scanner flags prose and a mechanical sweep mangles it, while a three-position AST rule found six further defects the hand-written sweep had missed entirely.
- **New Rainbow trap: moving a block of markup is a colour change, and nothing in the code says so.** Once heading positions come from a `nextHue()` counter incremented in render order, the counter's meaning is carried entirely by the physical order of the markup — which makes cut-and-paste, the one edit everybody treats as cosmetic, a silent recolouring of everything below the cut. Gives the mechanical check (does the moved block consume a position, does the block it jumps consume one, does the move change either one's position relative to the counter's other consumers — jumping a hued card over a toolbar that consumes nothing is free, and moving two hued cards TOGETHER is free again) and requires the answer to be written at the call site in the same commit, so nobody generalises "moving cards is fine" out of a case that happened not to bite.

## 1.2.0 — 2026-08-23

### ✨ Added

- **New section: The time picker.** A floating popover replaces native `input type="time"` — two scrollable listbox columns (hours, minutes), no typing. Reuses the tooltip engine's own positioning contract rather than a fourth clamp implementation. Documents two real live-caught dismissal bugs as hazards for the next adopter (a naive capture-phase scroll listener closing the popover on its own internal listbox scroll, and focusing an option before the popover's real position had committed triggering a browser auto-scroll that tripped the same listener).
- **"Saving" now states auto-save is the standing pattern, a manual button the exception.** The optimistic-update + immediate-PATCH + revert-with-`glim-shake` (discrete controls) / debounced-no-revert (continuous text) shape had proven itself across four different Settings cards over several rounds without ever being written down as a rule. Also names the two originally-documented cases where a manual Save button stays legitimate: a genuinely atomic multi-field submission, or a control that triggers an operation rather than persists a preference — extended below by two more.
- **Two more exception shapes that earn a manual Save button**, found on a full-page auto-save sweep: a one-shot write-only "apply this blob" action with no live current value to sync (a wholesale-replace config an unrelated scheduled process reads), and a field whose validity depends on agreeing with a sibling field before the write is even safe (a password-plus-confirm pair). Sharpens the multi-field exception with its actual behavioral tell — does Close genuinely discard the draft, or just hide it — via a worked near-miss that looked like the shape but failed that test and converts to auto-save instead.
- **"Failure feedback" now covers every failable action, not just settings auto-save.** A plain "Verify"/"Delete"/"Save"/"Check now"/"Poll" button with no optimistic value to revert still owes the same two channels on failure: a toast carries the message (never a permanent inline sentence), and the button plays `glim-shake` once. Found and fixed live on an integrity page, where a row of plain action buttons left the raw backend error sitting on the page as permanent text with neither the toast system nor `glim-shake` wired up. Documents four traps found rolling the fix out app-wide: keep a genuine persistent status verdict distinct from a failed-click message, one shake nonce per button (never shared across a button pair), a two-click confirm control must not un-confirm itself on the failure it's reporting, and an onBlur-submit control is a real exception to the key-remount shake mechanism (unmounting a focused element fires blur, which can loop).
- **The one horizontal selector needs one shared minimum width, not just per-strip equal-width sizing.** Per-strip equal-width alone still lets every selector instance in an app converge on its own different widest-label number, so a settings tab strip, a theme picker and a shape picker each read as a differently-sized control. Documents folding a single app-wide `MIN_WIDTH` floor into the same per-segment measurement (`Math.max`, never a cap) — calibrated against one app's live numbers (174px/97px/62px converging on one shared 200px floor) as the worked reference.
- **New rule 20: stacked cards keep one shared vertical rhythm, `gap-10` (40px), including the gap below the tab strip.** A smaller `gap-6`/24px reads as cramped once every card carries its own notch title badge overlapping its top edge. The tab-strip-to-first-card gap reuses the same value rather than a bigger number invented just for that seam.
- **New section: Icon glyphs.** Every icon glyph is a filled solid shape, never a stroked outline — a closed silhouette flips directly (`stroke="none" fill="currentColor"`, same path data), a line glyph (arrow, checkmark, plus, X) needs real filled geometry instead of a thicker stroke, and a structural detail that has to stay thin (a lock's shackle, a slider's track) renders as a thin filled shape rather than a stroke. The info-bubble `(i)` trigger stays the one deliberate exception. First formalized after an icon set turned out to be a stroke/fill mix with no consistent rule behind it.
- **The menu/hamburger glyph is always exactly three horizontal filled bars** — never a sliders/equalizer icon standing in for it, which reads as a different control (adjust a value, not open a menu) to anyone who has seen either convention before.
- **New section: The tab-strip colour rule.** A tab (a horizontal-selector segment or a sidebar destination) carries colour in exactly one place at a time depending on interaction state: idle is colourless, hovering an unselected tab tints its icon (its own rainbow position, or the flat accent where the control has none), and selecting it fills the badge instead while the icon reverts to plain contrast ink. A genuinely different axis from rule 9's colour MODES (normal/rainbow vs. reactive-rest vs. reactive-hover) — this rule routes the same fixed colour to two different visual roles (icon, then badge) as one tab moves through idle → hover → selected, which rule 9's own always-same-target mechanism never had to do. Composes with rule 9's existing `--accent` cascade rather than adding a new one: the fix was moving an icon-tint rule from "unconditional at rest" to hover/focus-only and dropping its rainbow-mode gate, not new state.

### 🐛 Fixed

- **"The tab-strip colour rule" now states the idle-colourless/hover-tints-icon reveal is specific to Reactive mode**, not universal. The first implementation tied the icon's colour to `:hover`/`:focus-within` unconditionally, which left idle tabs colourless in Normal and Rainbow mode too — only Reactive mode was ever meant to rest neutral and reveal on hover. Corrects the rule and the sidebar's own cross-reference to state the mode gate explicitly.
- **"Switches" no longer endorses hiding a row's own label because a heading above already states it.** The old "no second label" bullet actively invited exactly the shortcut that cost one app three separate build-then-reverse cycles (a Rainbow master toggle, a Restore-checks toggle, a weekly-digest toggle) plus a fourth batch caught only by a full-app audit. Replaced with the corrected rule: a switch always shows its own label; `hideLabel` stays legitimate only for a caller that draws the identical text itself in its own layout, never for "a heading further up the page covers it."
- **"The one horizontal selector" now states explicitly that the strip is sized to its own content, never stretched to fill its container** — a horizontal selector's row is a flex container that silently expands to an ancestor's full width the moment nothing opts out (a bare flex child of a column with the default `align-items: stretch`, or a block-level flex row in ordinary flow), which was never previously called out as something to guard against. Documented fix: `display: inline-flex` + `align-self: flex-start` on a wrapper, not a guessed pixel cap — `inline-flex` alone doesn't survive a flex/grid parent, which always blockifies a child regardless of its own declared display. Also documents a related trap in "a second styling: the well" — a well track's equal-width segments built from plain `flex: 1` shares (`flex-basis: 0%`) can silently truncate the widest label once an ancestor stops stretching the strip, because a flex item with a definite (including zero) flex-basis contributes that value, not its own content width, to a shrink-to-fit ancestor's intrinsic-size calculation; the fix is the same real-DOM-measurement-then-pinned-pixel-width mechanism an equal-width bare-badge strip already needs. Found live: two Selectors (a light/dark theme picker, a round/soft/square shape picker) both stretched edge-to-edge across their own card, and fixing that with the wrapper above then truncated the well track's own longer labels until the measurement fix landed too.
- **"The one horizontal selector": unselected tabs are badges too, not bare text.** The existing "the tabs sit on the page as badges" line was read (correctly, by the letter of the earlier draft) as "bare until selected, `bg-carbon-hover` only on actual hover" — which read as unfinished on a settings strip with a dozen mostly-plain-text tabs. Corrected: every tab carries its own quiet fill (`bg-carbon-surface2`) at rest, and every tab in a set is the same width (sized to the longest label), not content-sized.

### 🐛 Fixed

- **The tooltip and info bubble** now states explicitly that a bubble must never be partially clipped by the viewport — not implied by the clamp/flip mechanism already documented, but a stated requirement. Found live: the shipped `InfoBubble`/`SelectorTab`, the exact component v1.1.0's own "Cross-app info-bubble standardisation" entries below call the anointed reference implementation, had in fact never implemented the clamp or the flip at all. Both positioned the bubble by centring it on the trigger and always opening downward, with zero viewport awareness; the gap had simply never been exercised by a trigger near enough to an edge until a long info bubble in Settings overflowed the browser window and part of its text couldn't be read. Fixed by porting `reference/tooltip.ts`'s own `show()` math into a shared, pure, unit-tested function both call sites now invoke from a layout effect, measuring the bubble's real rendered size before it paints. Also found and fixed in the same pass: `.glim-bubble`'s documented `width: max-content` was missing from the app's own shipped CSS despite this file's prior "verbatim" claim — without it, a `position: fixed` box with only `left` set sizes itself via CSS shrink-to-fit (available width = containing-block width minus `left`), so computing a clamped `left` from a measured size and then applying it could change the box's own width and, via rewrapping, height — invalidating the very measurement the position was based on. Confirmed live at a narrow viewport: a bubble shrank from 280px to ~155px wide and grew from ~126px to ~253px tall after being positioned, fitting only by chance in that case. See "The tooltip and info bubble" for the corrected rule text.

## 1.1.0 — 2026-08-22

### ✨ Added

- A fifth motion-engine keyframe, `glim-shake` (`docs/design-language.md`, "The motion engine"; `reference/tokens.css`): a control refusing an action shakes instead of just silently reverting. A toggle switched on then rejected by a real backend precondition (no SSH configured for a feature that needs it, say) needs to visibly say "that didn't work," not just quietly snap back while the real explanation sits in a toast the eye may not be on yet. 360ms `ease-in-out` one-shot `translateX` oscillation, decaying `±4px → ±4px → ±2px → ±2px` through the middle four keyframes back to 0; under `prefers-reduced-motion: reduce` it swaps for a brief opacity pulse instead of nothing, matching every other entrance's reduced-motion substitution. Documented the one real implementation gotcha up front rather than letting it get rediscovered per adopting app: replaying the shake on a repeated identical failure needs a fresh DOM node (key the shaking element on an incrementing per-instance failure counter), not a re-toggled class — an animation already at rest doesn't restart just because its class briefly leaves and returns within the same frame. Named for the gesture, not the first control it shipped on — reach for it anywhere an optimistic UI update has to be undone (a rejected toggle, a form field failing server-side validation after looking locally valid, a drag snapping back because the drop target refused it), not just toggles.
- **The switch knob follows the shape engine too** ("Switches"): round → circle, soft → lightly-rounded square, square → sharp corners, reading the same `--radius-pill` token the track already does instead of a hardcoded `rounded-full`. Lives in the one shared switch component, so every switch in an adopting app picks it up automatically. It was found missing after the track itself had already been shape-correct for a while: a knob this small is exactly the kind of element that's easy to leave circular "because it always has been."
- **A second horizontal-selector styling: the well** ("The one horizontal selector"). The existing default (no wrapping bar, bare badges on the page) is right for a strip of independent, equally-weighted destinations; a small, genuinely exclusive set (three shape options, an on/off/reactive triple) can instead sit inside one shared padded track (`--carbon-surface2` background, `0.2rem` padding/gap, `--radius-control` on the track, flush segments), with the active segment filled and a plain colour crossfade on change — no sliding pill. Documented as an opt-in `variant` on the same component, not a second implementation: same keyboard/RTL/disabled behaviour either way, only the paint differs. First built for a shape picker, adapted from a "segmented row" widget already used the same way elsewhere.
- **New standing principle: a component is wired into both engines AS it's built, not audited in afterward** ("The user-owned axes"). Adopting the shape/colour tokens isn't automatic just because they exist in the reference file — and the gap is easy to miss because a hardcoded value and a token-correct one render identically at the DEFAULT setting, only diverging once someone actually switches shape or accent. Every real instance of this found in an adopting app was a small, low-visibility control (a dismiss "×", a quick-fill button, an ad-hoc status chip) styled in isolation instead of matching its nearest sibling — not a whole new component copied from an old pre-GlimStone one. The rule that actually catches it: before hand-writing a radius or colour value, grep for how the same KIND of control is already styled elsewhere and copy the token; verify by actually toggling the setting, not by reading the class list.
- **The version footer** ("The version footer"): an app's build version + the GlimStone version it targets belongs as one quiet line fixed to the settings window's own corner, visible on every settings tab without per-tab wiring, rather than a card on a single tab or a line competing with the app name in the nav rail. Written after a single-tab-card version was found to only ever be seen by someone who happened to open that one tab.

## 1.0.0 — 2026-08-21

The first public release of the design language: the full rule set, the reference tokens, and the componentry it took to keep the apps that use it consistent with each other.

### ✨ Added

- Initial repository. Extracted the design language out of the app where it had lived as a design document, a stylesheet and an appearance module since 2026-08-06, and merged it with the more complete rule set that had since evolved in the vault-only style guide (rules 9 through 19: three-way colour modes, section badges, content-edge alignment, everything-clickable-is-a-badge, borderless form fields, the window contract, hover-survives-hover, no forced `display`, replace-not-persuade, shared-box grouping — none of which had made it back into the app's copy).
- [`docs/design-language.md`](docs/design-language.md) — the full spec, all nineteen rules, the palette, the name's etymology, componentry (info bubble, horizontal selector, switches, the reveal eye, foreign-host-UI plugins), the two user-owned axes, the rainbow colour-mode system and its three known traps, the token contract, and the adoption steps.
- [`reference/tokens.css`](reference/tokens.css) — framework-free reference tokens and utility classes.
- [`reference/tailwind-theme.css`](reference/tailwind-theme.css) — the optional Tailwind v4 `@theme` mapping layer, split out from the framework-free tokens so a non-Tailwind app can skip it entirely.
- [`reference/appearance.ts`](reference/appearance.ts) — the shape/accent/rainbow logic, genericised from an app's copy (cache key, code comments) so it drops into any adopting app unchanged.
- **The user-owned axes, expanded from two to four.** Theme (light/dark/system, default system) and language now get the same explicit governance as shape and accent: applied once at the app root, never by the page that edits them. The accent's default — Sunflower gold `#FCC419` on first install, before anyone touches the picker — is now stated in prose, not just implied by a table annotation.
- **Right-to-left languages**, promoted from a single aside on the horizontal selector to its own section: logical properties handle most of the mirroring for free, but technical content (paths, URLs, filenames, log lines) stays pinned `dir="ltr"` + `text-align: start` regardless of page direction, and directional icons mirror while symmetric ones don't.
- **Non-Latin scripts**: how the font stack's fallback actually works (per-glyph, not a fixed named list), plus two concrete fixes — CJK letter-spacing reset (the base tightening reads as crowding on full-width glyphs) and a note that `.glim-num`'s tabular-figure feature is a Latin-digit convention with no defined effect on other numeral systems.
- A banner (`.github/assets/`): a running-bond brick wall with one gold-lit block, drawn from a real hand-authored master SVG and recoloured programmatically — the name's own opening line, "a small light in dark masonry," drawn literally. The gold block is the constant core across both theme variants; only the stone tone swaps to keep reading against its background — the same pattern every other logo pair in this house style follows.
- **Named the two existing mechanisms and added a third.** Shape was already called "the shape engine" in passing; formalised that, and named the theme/accent/rainbow mechanism **the colour engine** (one mechanism, three inputs, all resolving to the same handful of tokens). Added **the motion engine** as its own section — it existed as CSS (four keyframes, a `prefers-reduced-motion` block, rule 10) but was never documented as a system with its own timing rationale.
- A short "engines we don't have" note explaining why browser-engine differences (Chromium/Gecko/WebKit) stay out of scope: everything GlimStone does runs through standard CSS media queries and custom properties, which behave identically across engines — engine-specific branching is an application concern, not a design-language one.
- **Repository made public**, with the license and funding files that implies: AGPL-3.0 (name and branding reserved, matching every other own-named product repo), `FUNDING.yml`, a License badge, and the Buy Me a Coffee button top and bottom.
- **Chosen mark: one lit block in a running-bond brick wall** — literal to this document's own opening line. An earlier placeholder (a synthesised 3x3 grid, drafted before a real hand-drawn logo existed, alongside two other concepts — a seal with a sunburst was the other finalist) was later replaced by the user's own real design.
- **Five new sections extracted from real, working code rather than invented:** Badges (four shape registers, named size stages with one canonical source, the pixel-parity-across-element-types discipline, the `font-size: 0` + `vertical-align: middle` trap — generalised from a production badge system, previously only in an app-specific note), Toasts (duration, stacking, hover-pauses-and-preserves-remaining-time, severity-filtered quiet mode, toast-vs-dedicated-surface judgement, from a working toast module), Empty states (the shared `EmptyState` shape, and the zero-items-vs-zero-matches copy distinction), Destructive and confirmable actions (reversible fires immediately, irreversible gets a real modal stating exact stakes, the control is always the fault colour), and Charts, marked provisional since only one example (a speed graph) currently exists.
- A short technique note in `reference/tokens.css`: cap a pill radius against the element's own height (`min(var(--radius-pill), 50%)`) rather than applying the raw token, so a compact badge doesn't over-round into a lozenge. (Later found to be backwards — see Fixed, below.)
- **The type scale**, extracted now that the underlying app is actually consistent: four repeatable steps (20px heading, 14px body, 12px dense, 11px caption — the last covering three treatments of one size, not three sizes), plus an explicit note that a page's one hero figure and any brand-wordmark instance are deliberately *not* part of the scale. Not named an engine: unlike shape/colour/motion, nothing varies it — it's a fixed reference table, the same category as the palette.
- `--text-heading`/`--text-body`/`--text-dense`/`--text-caption` tokens in `reference/tokens.css`; `.glim-eyebrow` and `.glim-bubble` now read `var(--text-caption)` instead of their old separate 10px/11.5px literals.
- Rule 14 gains a scroll-to-cycle behaviour for `<select>` elements: a new [`reference/selectScroll.ts`](reference/selectScroll.ts) (`enableSelectScroll()` / `enableSelectScrollForAll()`) lets a closed dropdown answer the mouse wheel directly, stepping `selectedIndex` and firing a real `change` event without ever opening the native dropdown. The platform default only wires the wheel up once a `<select>` is already open; this closes that gap for values people reach for constantly (a font, a preset, a language) so they don't cost a click first. Framework-free, idempotent, dependency-free like `appearance.ts`. Requested while building a character-set/font-heavy settings surface in an adopting app, where scrolling through options one at a time is the natural gesture.
- A new "The sidebar" section documents the persistent left-rail navigation already live in two apps (brand mark top, vertical icon+label destination list, Settings pinned at the bottom below a spacer, `--carbon-sidebar` as its own surface token, real `aria-current="page"` navigation semantics rather than the ARIA tabs pattern the horizontal selector uses) as GlimStone's own canonical multi-destination pattern for the first time — it existed in two apps' code but nowhere in the design language itself. Also documents the sanctioned lightweight alternative for a genuinely simple, single-workspace app: a small square Settings badge (gear glyph, top-right, `--radius-control` not the pill) instead of a full rail, opening Settings as its own full-page view with no preview or working cards behind it.
- New rule: version numbers belong in Settings, never in a persistent footer — a version string in permanent page chrome is read once and then costs a line forever, the same objection rule 8 already makes about explanatory prose sitting under every control.
- The Language axis (under "The user-owned axes") now documents flag-emoji-prefixed options for the language `<select>` — a new [`reference/flagEmoji.ts`](reference/flagEmoji.ts) (`flagEmoji(isoCode)`) converts an ISO 3166-1 alpha-2 code to its regional-indicator flag emoji by string concatenation alone, so a native `<option>` (which can only ever hold plain text, never an image or CSS background) can still show a flag next to each language name without forcing a custom-built dropdown just to render one. Notes that a component-framework app that already isn't using a native select for other reasons may reasonably build a custom dropdown with a real flag-icon sprite library instead — this is the plain-`<select>`-compatible default, not a mandate to avoid a fancier approach elsewhere.
- New [`reference/colorPicker.ts`](reference/colorPicker.ts) is a saturation/value square + hue bar — real DOM the app owns, extracted from an app's own inline picker. `.glim-picker`/`.glim-picker-sv`/`.glim-picker-hue` in `reference/tokens.css` give it the shared look. `openColorPickerPopover(trigger, hex, onChange)` wraps it in a floating `.glim-picker-popover` anchored to a trigger element (closes on outside click, Escape, scroll or resize) — the recommended default for a compact settings card, where embedding the picker permanently grows the card every time one is added. The bare `colorPicker()` (no popover) is still there for a page with genuinely dedicated, permanent space for exactly one control. The popover also carries a paired `.glim-picker-hex` text field, bidirectionally synced, so a value can be typed or read back exactly, not only dragged.
- New `.glim-tint-hover` on the colour engine: the same rest-quiet/hover-reveals wash `reactive` mode already gave the whole app, now available per-element regardless of the user's own on/reactive setting — for a row of equal-weight ACTIONS (not a persistent selection), permanently washing every member under plain `on` competes with the page instead of accenting it. Its own reveal now reads the stronger `--item-hue-badge` tier (50%), not the list-row `--item-hue-wash` (16%) — a hover reveal is a deliberate, momentary state closer to a badge's own "clearly coloured" bar than a list's "don't overwhelm a column of these" one.
- New `.glim-tint-badge` on the colour engine, alongside a new `--item-hue-badge` tier (50% alpha) in `hueVars()`: for a compact circular badge that needs colour AT REST because it has no checked/active state of its own to fall back on.
- The Language axis's custom-listbox escape hatch (design-language.md, "The user-owned axes" > Language) now documents a follow-up fix for the Windows flag-rendering gap it already accepted as expected: an app that upgraded to a custom listbox (real page DOM, not a native `<select>`) can layer in [`noto-color-emoji-flags`](https://www.npmjs.com/package/noto-color-emoji-flags) (OFL-1.1, a ~800KB COLR-vector subset of Noto Color Emoji containing only flag glyphs) scoped to just the flag span, so Windows shows real pictorial flags too instead of the two-letter fallback tag. Deliberately not Twemoji's own country-flags subset — Twemoji is CC-BY 4.0, which fails the OFL-only asset rule. `reference/flagEmoji.ts`'s own comment updated to point here; the function's output itself (plain regional-indicator codepoints) is unchanged — this is a presentation-layer fix, not a behavioural one.

### 🎨 Design

- This is the first version to carry a token reference table and an explicit utility-class list (`.glim-hue-icon`, `.glim-tint`, `.glim-page-enter`, `.glim-toast`, `.glim-fade`, `.glim-live`) alongside the rules — previously only implicit in the CSS itself.
- Dropped the "private, internal" framing from the README; GlimStone is published for reference and transparency, though still not positioned as a general-purpose design system seeking outside adopters.

### ⚡ Improved

- The sidebar's version-numbers rule is more specific: version numbers live at the very bottom of the Settings destination itself, outside every card — not inside whichever card happens to be last. Tucking it into one particular card made it read as that card's own property instead of the whole app's, and tied its position to wherever that card happens to land if Settings ever gains or reorders cards.
- The Accent axis gains a documented picker layout: presets, the custom colour input, and a reset badge all in **one row, all the same size** (the native colour input no longer reads as a mismatched rectangle glued on after circular swatches), reset pinned to the trailing edge as an icon badge, and every swatch in the row following the shape engine.
- The Language axis's flag-emoji-prefixed plain `<select>` is now explicitly the *default*, not a framework-gated mandate: any adopting app (framework or not) whose language field or option list still reads as cramped after reasonable padding may build a custom button+listbox dropdown instead — a native select's own field height and open-list row padding are effectively unstyleable, and a dozens-of-entries language list is exactly where that stops being cosmetic.
- Rule 13 (everything clickable is a badge) now says explicitly: a small, single-purpose action badge (copy, reset, undo) carries an icon, not a text label — the name lives in `title`/`aria-label` instead, matching how icon-only toggles already work. Primary, sentence-length actions ("Export settings") are unaffected.

### 🐛 Fixed

- `reference/tokens.css` was missing the base `body` rule (background, font stack, letter-spacing) and `* { box-sizing: border-box; }` entirely — dropped during the original extraction from an app's stylesheet. An app following the adoption steps literally would have gotten every component class but not the page-level defaults they assume.
- Generalised the few remaining named references to specific sibling apps (README opener, the info-bubble and horizontal-selector sections) — this document was already meant to be app-agnostic; the wording hadn't fully caught up.
- `.glim-live`'s pulse had no `prefers-reduced-motion` fallback at all — an infinite 2s animation is exactly the category that preference exists for, unlike the one-shot entrances that already degraded correctly. It now renders as a static, fully-opaque dot under reduced motion instead of continuing to pulse.
- [`reference/appearance.ts`](reference/appearance.ts) failed to typecheck under a consumer's stricter TypeScript settings (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) — found while adopting GlimStone into a new strict-mode project. `rainbowAt()` now throws a descriptive error on the (practically unreachable, since `usablePalette()` never lets the palette go empty) case its indexed lookup can't statically prove is defined; `cacheAppearance()` now builds its cached payload with a conditional spread so an absent `rainbow` argument omits the key entirely instead of setting it to `undefined`. Both fixes preserve the exact same runtime behaviour — this is a type-only correctness fix for adopting apps that run with these stricter flags, not a behaviour change.
- [`reference/tokens.css`](reference/tokens.css) never actually implemented the documented "theme defaults to system" behaviour — `docs/design-language.md` states that an unset `data-theme` "follows the OS via `prefers-color-scheme`", but the stylesheet had no `@media (prefers-color-scheme: light)` block at all: the bare `:root` unconditionally applied the dark palette, so any adopting app that never explicitly sets `data-theme` opened dark regardless of the OS's light preference — the exact "opened dark on a light-mode OS nobody asked for" mistake the design language itself warns against. Added the missing media-query tier (`:root:not([data-theme="dark"])` under `@media (prefers-color-scheme: light)`, mirroring the same token values as `[data-theme="light"]`), so an unset theme now genuinely follows the OS in both directions, and an explicit `data-theme="light"`/`"dark"` override still wins regardless of OS preference. Found while wiring a full appearance-settings panel (shape/accent/theme pickers) into a new adopting app.
- The flag-emoji rule overclaimed "renders as a real flag glyph on every modern OS" — verified on Windows and that's wrong: Windows renders the same regional-indicator codepoints as a compact two-letter tag instead of a pictorial flag, a deliberate long-standing Microsoft emoji-font policy, not a rendering bug. macOS, Linux, iOS and Android do show the actual flag. Corrected the claim in both `docs/design-language.md` and `reference/flagEmoji.ts`'s own comment — the mechanism and the recommendation are unchanged, only the "every OS" wording was inaccurate.
- The rainbow mode's active-row highlight silently collapsed to the same flat wash as every other row, in both `on` and `reactive` mode, because `.glim-tint`'s own box-shadow declaration has higher CSS specificity than a typical single-class `.active`-style app rule and always won the cascade — an adopting app's own "this one is selected" class needs to ALSO carry the shared `.glim-active` marker, not just its own app-specific equivalent, for `tokens.css`'s composition rule to engage at all. `[data-rainbow] .glim-tint.glim-active` now covers both `on` and `reactive` (the previous fix, in an earlier reactive-mode pass, only generalised to the mode it happened to be tested against). Found via a real adopting app whose queue never carried `.glim-active` on its own active row.
- The wash opacity (7%) shipped in the first version drew three independent "the mode does nothing when I turn it on" reports from the same adopting app before anyone measured the actual rendered colour rather than eyeballing it — it was applying correctly the whole time, just under the threshold a person registers as change. Raised to 16% (the selected-row soft tint: 14% → 22%).
- `.glim-bubble` previously had its own bespoke, JS-free styling (no arrow, no viewport clamping, no flip) — visibly inconsistent against a sibling app's own tooltip system built on the real thing. It now IS the real thing: same engine, same look.
- The accent-row rule mandated a native `<input type="color">` sized like the preset swatches. That hands control to a browser/OS surface entirely outside the page — a genuinely separate top-level window on some setups, not an inline popover — directly contradicting a standing preference that the colour field stays embedded in the page, and unverifiable in automated testing besides. The picker section now documents ONE layout: every custom colour value (a single accent, or one of a palette's several positions) gets the same trigger — a flat swatch, same size as the presets beside it — that opens the shared popover pre-synced to its value.
- Rainbow's own docs never said the mode has to cover more than the first list it looked like an obvious fit for — an adopting app that wired only its download queue implemented "colours one list," not "rainbow mode," and kept drawing "it doesn't apply" reports no matter how many times that one queue's own mechanics were fixed. New fifth trap: `rainbowColor(i)`/`hueVars()` are already general-purpose: walk every genuine equal-member set in the app (segmented-control segments, icon toggles, anything that isn't the only one of its kind on the page) and wire each one.
- An icon-only badge that owns a rainbow position colours its own background (`.glim-hue` + `.glim-tint`/`.glim-tint-hover`), NOT its glyph — an earlier revision of this rule additionally recoloured the glyph via `.glim-hue-icon`, which read as one colour too many once a real adopting app tried it. `.glim-hue-icon` is still available, but only for a genuinely backgroundless glyph with nothing behind it to wash — not the default pairing for a real badge.
- A real TOGGLE badge (a genuine checked/unchecked state of its own) went through two rounds of idle-background washing (`.glim-tint`, then the stronger `.glim-tint-badge`) and a real adopting app rejected both. The correct behaviour needed no new mechanism — `.glim-hue` alone (unconditional) plus the component's own checked-state fill (`background-color: var(--accent)`) already means nothing shows at rest and the position colour fills solid once checked. `.glim-tint-badge` is still real, just not the default for a toggle — reach for it on a badge with no checked state to fall back on. A badge with no persisted state at all (a momentary action — undo, redo, zoom) doesn't own a rainbow position, full stop: there's no "clicked and stays that way" moment for a fill to attach to, so wiring it in just means faking a rest colour again.
- The horizontal selector's own rainbow behaviour was never specified, so an adopting app washed every segment at rest the same way a list row does — noisy, since the selector's own fill already says which one is picked. Documented: only the SELECTED segment owns a position; inactive segments get neither `.glim-hue` nor `.glim-tint` at all.
- `border-radius: min(var(--radius-pill), 50%)` was documented as the fix for a compact badge over-rounding into a "pointed lozenge." It's the opposite: `50%` resolves per-AXIS (of width, of height) *before* the border-radius overflow algorithm runs, so on any non-square element it hard-codes two different corner radii up front and renders as a visible ellipse, not a pill — confirmed on a live 220×120 test box, an ellipse with the guard, a correct stadium without it. The raw token alone (`border-radius: var(--radius-pill)`) already renders correctly on ANY box, square or not — the browser's own corner-overflow algorithm scales all four corners down together to fit, with no capping needed. Docs and `reference/tokens.css` corrected; never write the `min(…, 50%)` guard, on badges or anywhere else.
- Cross-app info-bubble standardisation: an app's shipped `InfoBubble`/`.glim-bubble` is now the anointed reference implementation for the shared tooltip/info-bubble engine, and this repo's own copy had drifted from it in several real ways — one of them a genuine accessibility regression, not a style preference. `.glim-info-icon:focus-visible` set `outline: none`, actively removing the only visual signal a keyboard user had that the trigger was focused (opacity `.8 → 1` reads identically to plain hover, so it isn't a substitute). Split into its own rule with a real `outline: 2px solid var(--focus-ring); outline-offset: 2px` — the exact treatment every ordinary button and link already gets from this file's base `:focus-visible` rule — plus a new `border-radius: var(--radius-pill)` on the icon itself so that ring traces a circle around the glyph instead of a square. Documented in `docs/design-language.md` as the design language's one deliberate, sole exception to rule 5 ("hierarchy from type and colour, never borders"), stated in both rule 5 and the tooltip section, cross-referencing each other rather than duplicating the reasoning: mouse/hover interaction never shows a border, only keyboard focus does.
- `reference/tokens.css`'s `.glim-bubble` had drifted from its own recipe on five separate properties, verified against that app's real, shipped CSS: `background-color` was the WELL tone (`--carbon-surface2`) instead of the one raised surface every other card-like element reads (`--carbon-surface`) — a floating bubble is a card, not a sunken well. `box-shadow` was a bespoke flat `0 8px 24px rgba(0,0,0,.55)` with no hairline, instead of this file's own `var(--elevation), var(--hairline)` pair — the same recipe `.glim-card`/`.glim-toast` already use — so the bubble was the one surface in the whole language missing its top-light hairline. `padding` was `9px 12px`, corrected to a tighter `7px 10px`. `font-size` was a hardcoded `12.5px` that directly contradicted this same file's own type-scale comment three lines above it (which already claimed the info bubble's text was one of the three treatments `--text-caption` covers) — it now actually reads `var(--text-caption)` (11px), so the comment stops lying about the rule beneath it. `white-space` was `pre-line` (preserves literal `\n`s), corrected to `normal` — every real tip is a single wrapped sentence, not a multi-line block. `border-radius` simplified from a `min(var(--radius-control), 10px)` guard to the plain token — the two have never actually differed under any of the three shipped shapes, so the guard was inert. `.glim-bubble::before`'s and `.glim-bubble--above::before`'s arrow `border-color` now match the corrected background so the arrow still reads as part of the same shape it points from.
- Resolved a standing internal contradiction spanning `docs/design-language.md`, `reference/tokens.css` and `reference/tooltip.ts`: the motion-engine section always said the info bubble gets a 110ms fade, while the tooltip section claimed the opposite ("no transition — an instant display toggle") and the shared engine's own bubble element never actually carried the `.glim-fade` class needed to animate at all — so in production it really was instant, for a different reason than either doc passage gave. `tooltip.ts`'s `bubbleEl()` now applies `glim-fade` to the shared bubble (a CSS animation replays automatically when an element re-enters rendering after `display: none`, so no other change was needed); the tooltip section's prose now agrees with the motion-engine section instead of contradicting it, and states that closing has no fade (asymmetric on purpose — a hover-driven aid should vanish the instant the hover ends).
- `wireTooltips()` had no Escape handler at all — the only way to dismiss an open bubble by keyboard was to blur the trigger, which also gives up your place on the page. Escape now hides the bubble without moving focus, matching that app's own `InfoBubble` component.
- `infoIcon()`'s SVG glyph corrected to the exact markup that app ships: outer ring `r7.1`/`stroke-width 1.2` → `r7`/`1.3`; dot `r1.05` at `cy4.7` → `r0.9` at `cy4.6`; the stem changed from a filled rounded rect (`rect x7.05 y6.8 width1.9 height5 rx.95`) to a round-capped stroked path (`M8 7v4.4`, `stroke-width 1.3`, `stroke-linecap round`) — same three-piece "i" (ring, dot, stem), the real production numbers instead of an approximation of them.
