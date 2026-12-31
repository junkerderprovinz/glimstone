import { Callout, Code, ContractTable, Demo, H2, PropsTable, SourceLink } from "../ui";

export function Head({ file }: { file: string }) {
  return (
    <p style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <SourceLink file={file} />
    </p>
  );
}

export function Usage({ code }: { code: string }) {
  return (
    <>
      <H2>Usage</H2>
      <Code code={code} />
    </>
  );
}

export function ButtonPage() {
  return (
    <>
      <p className="lead">
        Every button in the family, with the label engine built in: words, glyph or both, at a width that never moves.
      </p>
      <Head file="react/Button.tsx" />
      <Demo name="ButtonTones" />
      <Usage code={`import { Button } from "@glimstone/react";\n\n<Button label="Save" labelKey="save" tone="accent" onClick={save} />`} />
      <H2>Compact and key</H2>
      <p>
        <code>compact</code> leaves the glyph alone in a square in every label mode, for a narrow place, and{" "}
        <code>compactBelow</code> does so below a window width in pixels. The label stays the name and the bubble.{" "}
        <code>size="key"</code> is the second height, for the button a surface exists for (rule 19).
      </p>
      <Demo name="ButtonCompact" />
      <H2>Links, and what stands around the words</H2>
      <p>
        <code>href</code> makes it a link with the button's look, and a disabled one is a disabled button.{" "}
        <code>before</code> and <code>after</code>, slots in Vue, hold a count or a key cap inside it. In a flex row a
        button keeps its words and whatever stands beside it gives way.
      </p>
      <Demo name="ButtonRow" />
      <H2>Tones</H2>
      <p>
        <code>accent</code> is the one action a view is for. <code>neutral</code> is the default, <code>subtle</code>{" "}
        sits on a surface that already has a fill, and <code>ok</code>, <code>danger</code> and <code>warn</code> carry a
        state. A background written in <code>className</code> next to a tone wins or loses by stylesheet order, so a
        control that needs another fill gets a new tone instead.
      </p>
      <p>
        Every tone has a fill, because a button with words and no ground reads as text (rule 38). Under the pointer{" "}
        <code>neutral</code> and <code>subtle</code> take <code>--hover</code>, the colour a row or a menu entry lights up in,
        and turn the glyph to <code>--btn-tint</code>, so a grey button does not look flat (rule 40).
      </p>
      <H2>States and variants</H2>
      <Demo name="ButtonStates" />
      <p>
        <code>busy</code> swaps the glyph for a spinner and keeps the label, so the button does not resize while it works.
        Anything that changes, such as the running state or why the button is unavailable, goes into <code>title</code>
        and shows in the bubble, which still reaches a disabled button.
      </p>
      <p>
        <code>icon</code> is a row action among siblings: copy, edit, delete. <code>chip</code> is the small remove
        control inside a pill and shows its glyph in every mode.
      </p>
      <H2>Order in a pair</H2>
      <p>
        The control that goes ahead sits on the right, the one that steps back on the left: Cancel, then Save. Under a
        right-to-left language the pair mirrors with the page.
      </p>
      <H2>Accessibility</H2>
      <ul>
        <li>The label is always the accessible name, also in glyph mode, where it doubles as the tooltip.</li>
        <li>
          <code>labelKey</code> is required, so every call site says which glyph it means or passes <code>null</code>.
        </li>
        <li>
          The focus ring is <code>--focus-ring</code>, measured at 3:1 against the card surface.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Button" />
      <H2>API</H2>
      <PropsTable of="Button" />
    </>
  );
}

export function TogglePage() {
  return (
    <>
      <p className="lead">The switch. Every on/off control is this one, never a native checkbox.</p>
      <Head file="react/Toggle.tsx" />
      <Demo name="ToggleBasic" />
      <Usage code={`import { Toggle } from "@glimstone/react";\n\n<Toggle label="Quiet notifications" checked={quiet} onChange={setQuiet} />`} />
      <H2>Rules</H2>
      <ul>
        <li>
          A native checkbox follows none of the engines and looks pasted in from another program. "This page has no
          framework" is not a reason; the switch is a button and a span.
        </li>
        <li>A sub-switch is absent while its parent is off, not dimmed, and it is never indented.</li>
        <li>A switch shows its own label. A card title above it does not count.</li>
        <li>Switching something on is one click. Its options live on its own page.</li>
        <li>The knob reads the same radius token as the track, so it follows the shape engine too.</li>
      </ul>
      <H2>Refusing for now</H2>
      <p>
        A switch that cannot be flipped right now takes <code>refused</code>, the sentence that says why. OLED does so
        while Light is chosen, since there is no dark to put on black. It keeps its state and its place in the tab order,
        its track dims, and a press shakes it. The sentence is its bubble, and on a touch screen a line under the row.
        Under System the switch stays free, for the device's dark.
      </p>
      <Demo name="ToggleRefused" />
      <Usage code={`import { oledRefusal } from "@glimstone/core";\n\n<Toggle label="OLED" checked={oled} onChange={setOled} refused={oledRefusal(theme)} />`} />
      <H2>Accessibility</H2>
      <ul>
        <li>
          A <code>button</code> with <code>role="switch"</code> and <code>aria-checked</code>.
        </li>
        <li>
          The label is always the accessible name. <code>hideLabel</code> drops only the visible caption, for a row
          that draws the same text right beside it.
        </li>
        <li>
          An <code>id</code>, a data attribute or a listener lands on the switch itself, which is what a script asks for
          its state. A class stays on the frame.
        </li>
        <li>The thumb mirrors under right-to-left.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Toggle" />
      <H2>API</H2>
      <PropsTable of="Toggle" />
    </>
  );
}

export function BadgePage() {
  return (
    <>
      <p className="lead">Status pills, counts, and the filled section heading every card wears.</p>
      <Head file="react/Badge.tsx" />
      <Demo name="BadgeTones" />
      <Usage code={`import { Badge } from "@glimstone/react";\n\n<Badge tone="ok">Settled</Badge>`} />
      <H2>Sizes and shapes</H2>
      <Demo name="BadgeSizes" />
      <p>
        Sizes are named stages, each fixing font size, padding and height together. A button and a span at the same
        stage render pixel-identical. Without a <code>form</code> a badge's corners follow the shape setting. With one
        they keep that form under every setting: <code>rounded</code> a small radius, <code>square</code> none,{" "}
        <code>pill</code> half its height and <code>circle</code> a circle around one glyph. Buttons and controls stay
        rounded, never pills. <code>shape</code> is the older prop and is on its way out: its <code>circle</code> still
        makes an icon-only badge, and its other values change nothing.
      </p>
      <H2>Rules</H2>
      <ul>
        <li>Four state hues in total. Warning is orange, so yellow only ever means "act here" or "chosen".</li>
        <li>A delete badge looks like the badges beside it: no red. The trash glyph and the confirmation say it.</li>
        <li>A square icon badge has one size across the whole app. A dense row adjusts its own padding instead.</li>
        <li>
          Only <code>heading</code> and <code>active</code> take a rainbow position; the other tones are state signals.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Badge" />
      <H2>API</H2>
      <PropsTable of="Badge" />
    </>
  );
}

export function CardPage() {
  return (
    <>
      <p className="lead">The one raised surface, and the one place a section heading is drawn.</p>
      <Head file="react/Card.tsx" />
      <Demo name="CardBasic" />
      <Usage code={`import { Card } from "@glimstone/react";\n\n<Card title="Schedule" hint="A run missed while the server was off starts once it is back.">\n  ...\n</Card>`} />
      <H2>The heading notch</H2>
      <p>
        The title is a filled badge that straddles the card's top edge. The <code>hint</code> becomes an "(i)" inside it,
        because grey prose under a heading is read once and then costs space forever.
      </p>
      <H2>Without cards</H2>
      <p>
        Under the layout setting's Without cards a card draws no fill, no lift and no light edge and stands on the
        ground. Its notch badge stays as the mark of its section, and its padding and the room between cards stay with
        it. Its fields take a well's deeper steps there.
      </p>
      <H2>Markup in the notch</H2>
      <p>
        <code>drawn</code> in React and the <code>title</code> slot in Vue hold a count or an unsaved dot beside the
        words.
      </p>
      <Demo name="CardTitleSlot" />
      <H2>Rainbow positions</H2>
      <Demo name="CardRainbow" />
      <p>
        With a <code>hueIndex</code> the card sets <code>--accent</code> once for everything inside it. Turn the rainbow
        on under Look to see each card take its own colour. Moving a card in the markup moves its colour too, so a
        reorder is a colour change.
      </p>
      <H2>Rules</H2>
      <ul>
        <li>One raised level. Never a card inside a card; a nested card drops its surface and side padding.</li>
        <li>Hierarchy comes from type size and colour step, not from borders.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Card" />
      <H2>API</H2>
      <PropsTable of="Card" />
    </>
  );
}

export function ConfirmDialogPage() {
  return (
    <>
      <p className="lead">The window for a question whose answer needs more than a yes, such as a switch under it.</p>
      <Head file="react/ConfirmDialog.tsx" />
      <Demo name="ConfirmDelete" />
      <p>With <code>picture</code> the question leads under a picture of what is about to happen, as in a <code>Window</code>.</p>
      <Demo name="ConfirmPicture" />
      <p>With <code>size="large"</code> the files or jobs the question is about have room under it.</p>
      <Demo name="ConfirmList" />
      <Usage
        code={`import { useConfirm } from "@glimstone/react";

const { confirm, confirmDialog } = useConfirm({ title: "Confirm", cancel: "Cancel", confirm: "Confirm" });

const extra = <Toggle label="Also delete the files on the target" checked={alsoFiles} onChange={setAlsoFiles} />;
if (await confirm("Delete the snapshot from 14 October?", { confirmLabel: "Delete", confirmAsk: { verb: "delete" }, extra })) remove();
return <>... {confirmDialog}</>;`}
      />
      <p>
        ConfirmDialog holds no state and never touches the document. <code>useConfirm</code> beside it owns the portal,
        Escape, the Tab trap and the way back to the control that asked, so an app calls <code>confirm()</code> the way
        it would call <code>window.confirm()</code>, only with await. <SourceLink file="react/useConfirm.tsx" />
      </p>
      <H2>When to ask</H2>
      <ul>
        <li>
          A bare yes or no never opens a window: the button that starts the action asks on its second press
          (ConfirmButton). The window is for a question that needs a choice of its own.
        </li>
        <li>Reversible actions do not ask. A question in front of an undo teaches people to press through questions.</li>
        <li>An irreversible one states the stakes: the count and the size of what goes, not "Are you sure?".</li>
        <li>A destructive choice preselects the safe option.</li>
        <li>
          Work that the answer starts goes in <code>run</code>. The question keeps the busy ring until it is done, so the
          window under it does not show in between.
        </li>
        <li>
          At rest neither button is red and neither is recommended, since the sentence is the warning. For what cannot be
          undone, <code>confirmAsk</code> makes Confirm the window&apos;s main button in the accent, and it asks once more,
          red with its draining fill, like a ConfirmButton.
        </li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>
          <code>role="dialog"</code> with <code>aria-modal</code>, labelled by its title and described by its message.
        </li>
        <li>Cancel takes focus when the window opens. A click on the backdrop cancels.</li>
        <li>
          <code>closeLabel</code> adds a corner close only when asked, since one beside Cancel reads as a second choice.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ConfirmDialog" />
      <H2>API</H2>
      <PropsTable of="ConfirmDialog" />
    </>
  );
}

export function InfoBubblePage() {
  return (
    <>
      <p className="lead">
        The "(i)" beside a control. Every explanation lives here, never as grey text under a field.
      </p>
      <Head file="react/InfoBubble.tsx" />
      <Demo name="InfoBubbleBasic" />
      <Usage code={`<InfoBubble tip="Reads every file back from the target and compares it." />`} />
      <H2>Rules</H2>
      <ul>
        <li>One bubble element for the whole page, rendered into the body, so nothing can clip it.</li>
        <li>It never runs past the window edge. It clamps sideways and flips above when there is no room below.</li>
        <li>Hover and keyboard focus open it. A press, Escape or a scroll close it.</li>
        <li>An explanation too long for a bubble goes behind a button that opens a window.</li>
        <li>A bubble may be conditional: one that explains a temporary state appears only while that state holds.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="InfoBubble" />
      <H2>API</H2>
      <PropsTable of="InfoBubble" />
    </>
  );
}

export function IconTipPage() {
  return (
    <>
      <p className="lead">An icon-only button whose name shows in the house bubble instead of the browser's balloon.</p>
      <Head file="react/IconTipButton.tsx" />
      <Demo name="IconTipBasic" />
      <Usage code={`<IconTipButton tip="Move up" onClick={up}>\n  <IconMoveUp />\n</IconTipButton>`} />
      <H2>When to use it</H2>
      <p>
        For a bare glyph in a box the caller sizes, such as the arrows on a sortable row. It has no tone, no width stage
        and no place in the label engine. Everything with words is a <a href="#/components/button">Button</a>.
      </p>
      <H2>Behaviour</H2>
      <ContractTable of="IconTipButton" />
      <H2>API</H2>
      <PropsTable of="IconTipButton" />
    </>
  );
}

export function TextButtonPage() {
  return (
    <>
      <p className="lead">Bare words that act, for what a person seldom needs.</p>
      <Head file="react/TextButton.tsx" />
      <Demo name="TextButtonBasic" />
      <Usage code={`<TextButton label="Show the log" onClick={showLog} />\n<TextButton label="Read the manual" href={manual} newTab />`} />
      <H2>When to use it</H2>
      <p>
        As the last line of a form or under a card, for a way out few people take, such as "Forgot password?" on the
        sign-in card. An action people come for is a <a href="#/components/button">Button</a>.
      </p>
      <H2>Behaviour</H2>
      <ContractTable of="TextButton" />
      <H2>API</H2>
      <PropsTable of="TextButton" />
    </>
  );
}

export function ToastPage() {
  return (
    <>
      <p className="lead">Short notices in a fixed corner. They stack, pause under the pointer, and leave on their own.</p>
      <Head file="react/Toast.tsx" />
      <Demo name="ToastDemo" />
      <Usage
        code={`import { addToast } from "@glimstone/core";

setToasts((list) => addToast(list, { id, message: "Settings saved.", severity: "success" }, Date.now()));`}
      />
      <H2>Rules</H2>
      <ul>
        <li>Four seconds, then gone. A toast is a notice, not a to-do list.</li>
        <li>
          A toast with an <code>action</code> stays until it is dismissed or the action is pressed, so somebody who reads
          slowly does not lose the Undo.
        </li>
        <li>Toasts stack instead of replacing each other, and each can be dismissed on its own.</li>
        <li>Hover or focus pauses the countdown and keeps the time that was left.</li>
        <li>Quiet mode hides routine successes, never warnings or failures.</li>
        <li>The severity shows in the glyph's colour only, never as a coloured rail on the card.</li>
        <li>
          An entry's <code>action</code> is a filled button such as Undo, under the message. A press runs it and dismisses
          the toast.
        </li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>
          The viewport keeps two live regions in the page for good, and a new toast's message is read out through them.
          A failure goes through the alert and interrupts the screen reader. Every other toast goes through the status
          and waits for a pause. The card itself has no role.
        </li>
        <li>The stack sits in the bottom corner on the end side, so it follows the writing direction.</li>
      </ul>
      <H2>Announcing without a toast</H2>
      <p>
        <code>announce(text)</code> in the core has the screen reader say something that has no element of its own, such
        as "3 rows selected". It writes into the same live regions, and adds them to the page in an app without a
        viewport. <code>announce(text, "assertive")</code> interrupts and is for failures alone.
      </p>
      <Demo name="AnnounceDemo" />
      <Code code={`import { announce } from "@glimstone/core";

announce(t("rowsSelected", { count }));`} />
      <H2>Behaviour</H2>
      <ContractTable of="Toast" />
      <ContractTable of="announce" />
      <H2>API</H2>
      <PropsTable of="ToastViewport" />
    </>
  );
}

export function WindowBarPage() {
  return (
    <>
      <p className="lead">
        A desktop app's own title bar on Windows and Linux: a strip to drag and three buttons, in the app's look rather
        than the system's.
      </p>
      <Head file="react/WindowBar.tsx" />
      <Demo name="WindowBarDemo" />
      <Usage
        code={`<WindowBar
  appName="Example"
  maximised={maximised}
  text={{ minimise: t("window.minimise"), maximise: t("window.maximise"), restore: t("window.restore"), close: t("window.close") }}
  onMinimise={minimise}
  onToggleMaximise={toggleMaximise}
  onClose={close}
  onDragStart={startDrag}
/>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          Minimise, maximise or restore, and close. No mark, no name and no menu: the rail right below already shows
          them.
        </li>
        <li>Close hovers grey like its neighbours. It hides or quits the way the native button does.</li>
        <li>
          The bar is fixed to the top. <code>body</code> starts under it, a scrim stops under it, and the frame that
          holds the rail and the page keeps its gutter below it, so the rail and the first card stand on one line.
        </li>
        <li>A press drags the window once it moves, and a double click maximises or restores.</li>
        <li>macOS and KDE Plasma on Wayland keep the system's title bar, and a browser never shows this one.</li>
        <li>
          Windows 11's snap layouts do not open on this maximise button. Snapping to a screen edge still works.
        </li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>
          The bar is a <code>header</code> named after the app, since it shows no name of its own.
        </li>
        <li>Each button is named after its action, and the name shows in the house bubble on hover and on focus.</li>
        <li>The focus ring is drawn on the square, not around the full-height button.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="WindowBar" />
      <H2>API</H2>
      <PropsTable of="WindowBar" />
    </>
  );
}

export function SelectorPage() {
  return (
    <>
      <p className="lead">
        The one horizontal selector: tabs, filter bars, segmented controls and pickers are the same control, and its
        second form stands the tabs on their side as a column of tiles.
      </p>
      <Head file="react/Selector.tsx" />
      <Demo name="SelectorTabs" />
      <Usage
        code={`import { Selector } from "@glimstone/react";

<Selector label="Settings pages" items={pages} value={page} onChange={setPage} size="lg" variant="chip" hueOffset={0} />`}
      />
      <H2>One or many, auto or manual</H2>
      <Demo name="SelectorPickers" />
      <p>
        With <code>select="one"</code> the strip is a tab list and the arrow keys choose as they move. A strip that
        saves a setting takes <code>activation="manual"</code> and becomes a radio group: the arrows move the focus and
        Space, Enter or a click chooses. <code>select="many"</code> makes every segment a toggle button.
      </p>
      <p>
        A caption such as "Show" is a plain span beside the strip, never a <code>label</code> around it: a label around
        several segments hands its clicks to the first one.
      </p>
      <H2>One row at every width</H2>
      <p>
        A selector never wraps and never scrolls, and a label never takes a second line. Where the segments do not fit
        at their pinned width they share the row by their labels. Where the labels do not fit either, a strip with a
        glyph on every segment drops the glyphs and keeps the words. Where the words do not fit alone it shows the
        glyphs instead, the whole label staying the segment's name and its bubble. Any other strip of one turns into
        the dropdown, showing the chosen value with every label whole in its list, and comes back as segments once they
        fit. A <code>select="many"</code> strip cuts its long labels short instead, with the whole label in the bubble,
        since a dropdown holds one value. Narrow the window to see it. An inline strip in a box sized by its content,
        such as the Range strip in its <code>inline-flex</code> wrapper, lays out by its labels and gives the box its
        width.
      </p>
      <Demo name="SelectorOneRow" />
      <H2>A choice that explains itself</H2>
      <p>
        An item's <code>hint</code> puts an (i) after its label, for a choice whose effect a word cannot carry. On the
        chosen segment it takes the ink of the fill. It is no tab stop of its own: with the keyboard the segment opens the
        bubble. Where the label is hidden or the segment is off, the segment's own bubble says the hint.
      </p>
      <Demo name="SelectorHints" />
      <H2>Numbers, hooks and presses</H2>
      <p>
        An item's <code>id</code> may be a number, and it comes back as one. <code>attrs</code> puts attributes on the
        item's own segment, such as a data hook. <code>onPress</code>, <code>@press</code> in Vue, hears every press and
        every arrow key that chooses, before the choice changes, also one on the segment already chosen.
      </p>
      <Demo name="SelectorSteps" />
      <H2>Two stylings, two scales</H2>
      <ul>
        <li>
          <code>chip</code> is the bare strip, every segment a quiet badge at rest. <code>well</code> sets the segments in
          one groove, and only the chosen one is filled.
        </li>
        <li>
          <code>equalWidth</code> gives every segment the width of the longest label, for page-level pickers and page
          tabs. Without it the segments hug their labels.
        </li>
        <li>
          The strip is as wide as its segments and never stretches over its card, so <code>inline</code> has no effect
          and <code>fit</code> means <code>equalWidth</code>. <code>pairsOnPhone</code> went in 5.0.0, and <code>glimstone-migrate</code> drops it.
        </li>
      </ul>
      <H2>Colour</H2>
      <p>
        The chosen segment is filled with the accent, with its words in the fill's ink, as on the main button. Under
        rainbow a selector that sets a value fills its chosen segment in one colour, its place among the page's
        selectors. A tab strip, given a <code>hueOffset</code>, keeps a colour per tab: an idle tab's glyph rests grey
        and shows the tab's colour under the pointer, and the chosen tab is filled with it.
      </p>
      <H2>Vertical tiles</H2>
      <Demo name="SelectorTiles" left />
      <p>
        <code>orientation="vertical"</code> stands the tabs in a column of tiles. A tile with an <code>href</code> is a
        link to its own address, so it opens in a new tab on a modified click; a plain click calls <code>onChange</code>.
        The tiles share the column's height above a 40px floor, a long name takes a second line, and the column follows
        the rail's label mode and shows glyphs alone below 1024px. The pages of a settings area are not tiles: they are
        the <a href="#/components/settings-nav">SettingsNav</a>.
      </p>
      <p>
        The arrow keys only move the focus here, since a tile with an address makes a history entry. Enter, Space or a
        click chooses. A tile with nothing behind it yet is dimmed with <code>dim</code>, not hidden.
      </p>
      <H2>Accessibility</H2>
      <ul>
        <li>The strip is one tab stop with a roving tabindex; the arrows follow the reading direction.</li>
        <li>A disabled segment is skipped by the arrows and keeps its reason as its description.</li>
        <li>In a mode that hides the words, the label stays the accessible name and shows in the bubble.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Selector" />
      <H2>API</H2>
      <PropsTable of="Selector" />
    </>
  );
}

export function RateFieldPage() {
  return (
    <>
      <p className="lead">
        A speed limit with its unit inside the field. The arrows climb from KB/s into MB/s and back, and an empty field
        is no limit. In an app that shows speeds in bits it reads in Mbit/s.
      </p>
      <Head file="react/RateField.tsx" />
      <Demo name="RateFieldBasic" />
      <Usage
        code={`import { RateField } from "@glimstone/react";
import { componentText } from "@glimstone/core";

<RateField
  value={settings.limitKb}
  onChange={(limitKb) => save({ limitKb })}
  speed={look.speed}
  timetable={settings.timetable}
  onPlain={() => save({ timetable: undefined })}
  text={componentText(lang).rateField}
/>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          The value is whole KB/s, and 0 is no limit. The app turns it into its own form, such as rclone's{" "}
          <code>750k</code> or <code>2M</code>.
        </li>
        <li>
          Below one megabyte the field reads in KB/s, from there in MB/s. Nobody picks a unit: the arrows go 10, 20 up to
          100, then by 50 to 950, then 1 MB/s, 1.5, and so on, and back down the same way.
        </li>
        <li>
          With <code>speed="bits"</code> the field counts in Mbit/s from 0.1 up, and the value stays in KB/s. The choice
          comes from <a href="#/components/speed-unit-choice">SpeedUnitChoice</a>.
        </li>
        <li>An amount typed counts in the unit shown and stays as typed until the field is left. Then it reads in the unit that fits.</li>
        <li>The unit stands inside the field against the arrows, as a NumberField's <code>unit</code> does. An empty field shows No limit in its place.</li>
        <li>
          A limit that changes with the time of day, such as rclone's <code>08:00,8M 23:00,off</code>, cannot be
          stepped. The field shows it as written and offers one limit in its place.
        </li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>It is a native spinbutton, and the unit is part of its description, so a screen reader says the amount and then the unit.</li>
        <li>The arrows are hidden from screen readers and out of the tab order, as on a NumberField.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="RateField" />
      <H2>API</H2>
      <PropsTable of="RateField" />
    </>
  );
}

export function UnitFieldPage() {
  return (
    <>
      <p className="lead">
        A number with the unit it counts in, both set inside one field, for a duration such as 30 seconds or 5
        minutes.
      </p>
      <Head file="react/UnitField.tsx" />
      <Demo name="UnitFieldBasic" />
      <Usage
        code={`import { FieldRow, UnitField } from "@glimstone/react";

<FieldRow label={t("limits.time")}>
  <UnitField
    value={limit.amount}
    onChange={(amount) => save({ ...limit, amount })}
    unit={limit.unit}
    onUnitChange={(unit) => save({ ...limit, unit })}
    units={["s", "m", "h"].map((value) => ({ value, label: t("units." + value) }))}
    unitLabel={t("units.label")}
    min={1}
  />
</FieldRow>`}
      />
      <H2>In a group</H2>
      <p>
        The number fields of a group share one width, with a unit to pick or without. On a phone they stand either all
        beside their names or all under them.
      </p>
      <Demo name="UnitFieldGroup" />
      <H2>Rules</H2>
      <ul>
        <li>
          Use it where a person thinks in more than one unit. A number that always counts the same thing is a
          NumberField with a <code>unit</code>, and a transfer limit is a RateField.
        </li>
        <li>The app hands in the units and their labels, so they can follow the number: 1 minute, 5 minutes.</li>
        <li>It has no arrows to step the number, since they would stand right beside the dropdown&apos;s own. The arrow keys step it, and so does the wheel while the field has focus.</li>
        <li>Picking a unit keeps the number, so 5 seconds become 5 minutes. The app converts to whatever it stores.</li>
        <li>
          The field is as wide with seconds as with days. In a group of rows the plain number fields take its width, so
          their ends line up.
        </li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>The number is a native spinbutton named by its row, and the unit picked is part of its description.</li>
        <li>The unit is a Select with a name of its own from <code>unitLabel</code>. It is one Tab after the number and opens and picks by keyboard as every Select does.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="UnitField" />
      <H2>API</H2>
      <PropsTable of="UnitField" />
    </>
  );
}

export function NumberFieldPage() {
  return (
    <>
      <p className="lead">A number input with its two arrows inside the field, in place of the browser's spinner.</p>
      <Head file="react/NumberField.tsx" />
      <Demo name="NumberFieldBasic" />
      <Usage
        code={`import { NumberField } from "@glimstone/react";\n\n<NumberField min={1} max={30} value={keep} onChange={(e) => setKeep(e.target.valueAsNumber)} />\n<NumberField min={1} max={365} unit="days" value={overdue} onChange={(e) => setOverdue(e.target.valueAsNumber)} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          The browser's spinner is an OS widget on its own ground. These arrows have no ground at all; only their ink
          changes on hover, and the digits never run under them.
        </li>
        <li>Each arrow greys out at its own end. A control that looks pressable and does nothing is worse.</li>
        <li>The wheel steps the value only while the field has focus, so scrolling past a field never changes it.</li>
        <li>
          The range lives on the input alone: the arrows, the arrow keys and the wheel all go through{" "}
          <code>stepUp()</code>.
        </li>
        <li>The width belongs to the input and has to be definite, since the arrows sit against its end.</li>
        <li>
          A <code>unit</code> such as days stands inside the field in front of the arrows, in the quieter ink, so the
          number reads first. Such a field is 9rem wide, and in a FieldRowGroup every number field takes that width, so
          the fields of a card line up. An empty field with a placeholder shows the placeholder where the unit was.
        </li>
        <li>Under a mouse the arrows are one column at the field's end, two halves with a hover ground each, and the digits roll in from the side they count towards.</li>
        <li>Under a finger the arrows sit side by side, each the field's full height.</li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>
          It stays a native <code>input type="number"</code>: a spinbutton with its range, the arrow keys and a phone's
          number pad.
        </li>
        <li>The arrows are hidden from screen readers and out of the tab order, since the input already does their job.</li>
        <li>The unit is part of the field's description, so a screen reader says the number and then the unit.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="NumberField" />
      <H2>API</H2>
      <PropsTable of="NumberField" />
    </>
  );
}

export function SidebarRowPage() {
  return (
    <>
      <p className="lead">One destination of the navigation rail: a glyph, a name and, where it has one, a count.</p>
      <Head file="react/SidebarRow.tsx" />
      <Demo name="SidebarRail" />
      <Usage
        code={`import { SidebarRow } from "@glimstone/react";\n\n<SidebarRow label="Backups" glyph={<IconArchive />} href="/backups" active={here} hueIndex={1} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          The rail is real navigation, so a row is a link marked <code>aria-current="page"</code>, not a tab. The rail
          itself, with its brand block and its groups, belongs to the app.
        </li>
        <li>
          The active row is filled with the accent, with its name in the fill's ink. Nothing else marks it: no bar
          beside it, no border.
        </li>
        <li>
          An idle row's glyph rests grey and takes its colour, the accent or its rainbow position, under the pointer. On
          the active row the glyph reads the fill's ink.
        </li>
        <li>
          The rail has a label mode of its own. Glyph mode narrows the rail to <code>--rail-narrow</code>; reactive keeps
          the full width and slides the name back in.
        </li>
        <li>A count wears its row's colours, and on the active row the two swap.</li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>The name stays the link's name in every mode, and shows in the bubble where it is hidden.</li>
        <li>A count is read in words, such as "3 need attention"; the bare figure is hidden from screen readers.</li>
      </ul>
      <H2>Without a link, and with more in the row</H2>
      <p>
        Without an <code>href</code> the row is a button. <code>before</code> and <code>after</code>, slots in Vue, hold a
        tree's toggle, a meter, free space or a pin. A control there answers on its own, and a click anywhere else still
        goes to the row. A row with slots is never centred, so they stay in reach in every label mode.{" "}
        <code>depth</code> steps a tree's row in by its level, with a smaller glyph and gap, so a deep name keeps its
        room.
      </p>
      <Demo name="SidebarSlots" />
      <H2>Behaviour</H2>
      <ContractTable of="SidebarRow" />
      <H2>API</H2>
      <PropsTable of="SidebarRow" />
    </>
  );
}

export function SettingsNavPage() {
  return (
    <>
      <p className="lead">
        The pages of a settings area beside the page: tiles in the person's order with cards, a light list in groups
        without them.
      </p>
      <Head file="react/SettingsNav.tsx" />
      <Demo name="SettingsNavBasic" left />
      <Usage
        code={`import { SettingsNav } from "@glimstone/react";

const groups = [
  { title: "App", items: [{ id: "general", label: "General", glyph: <IconTabGeneral />, href: "/settings/general" }] },
  { title: "About", items: [{ id: "info", label: "Info", glyph: <IconInfo />, href: "/settings/info" }] },
];

<SettingsNav label="Settings" groups={groups} value={page} onChange={setPage} order={order} onReorder={setOrder} backHref="/settings">
  {pageContent}
</SettingsNav>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          The pages have a column of their own beside the page. It starts at the column's top with its first page, with
          no heading and no search above it, and stays there while the page scrolls. Its first page lines up with the
          edge of the page's first card, and it stands 2rem from the page, as far as the rail stands from it.
        </li>
        <li>
          The page grows to 1100px (<code>--page-settings-width</code>) and stays beside the list, so a control never
          stands far from its label. Another page of labels and controls gets the same width from{" "}
          <code>.glim-settings-column</code>.
        </li>
        <li>A glyph is muted at rest and takes its colour under the pointer.</li>
      </ul>
      <H2>With cards</H2>
      <ul>
        <li>
          Each page is a tile with a card's surface, its lift and its light edge, 48px high and 8px from the next, with
          no group titles. It hovers as a tile does, and the chosen one is filled with the accent and keeps its lift.
        </li>
        <li>
          With <code>onReorder</code> the person puts them in an order of their own: hold a tile and drag it, or move it
          with Alt and the up or down arrow. <code>order</code> hands the stored order back, and a page it does not
          know yet goes in after the page before it.
        </li>
        <li>
          Offer "Reset tile order" (<code>text.resetOrder</code>) beside the layout setting while{" "}
          <code>settingsNavReordered()</code> is true, and clear the order when it is pressed.
        </li>
      </ul>
      <H2>Without cards</H2>
      <ul>
        <li>
          A row is a 16px glyph and a word, 36px high, and the rows are rail rows, <code>.glim-nav-row</code> with{" "}
          <code>.glim-active</code>, so the chosen page looks exactly like the chosen destination in the rail.
        </li>
        <li>
          A group's title is short, in sentence case and muted. It names the group, so it is not a heading. The groups
          keep the app's order, and nothing can be dragged.
        </li>
      </ul>
      <H2>On a phone</H2>
      <p>
        Below 36rem of its own width the pages and the page take turns. With no page chosen the tiles stand across the
        width with cards, and the groups stand as cards without them, and every page ends in a chevron. A row opens its page, and the page starts with a back link to the list, which calls{" "}
        <code>onChange</code> with <code>null</code>. The link stands 16px above the page, room for the badge of a first
        card. On a wider screen an app opens the page that was open last instead
        of the bare list.
      </p>
      <Demo name="SettingsNavPhone" left />
      <H2>Links or a callback</H2>
      <p>
        With an <code>href</code> a row is a link to the page's own address, so a modified click opens it beside the
        current page and a bookmark lands on it. A plain click calls <code>onChange</code>, <code>v-model</code> in Vue,
        for the app's router. Left without <code>onChange</code> the rows are plain links. Without an <code>href</code> a
        row is a button.
      </p>
      <H2>Accessibility</H2>
      <ul>
        <li>
          The pages are a navigation named by <code>label</code>. Without cards each group is a group named by its
          title.
        </li>
        <li>The chosen page carries <code>aria-current="page"</code>.</li>
        <li>
          A tile that can be moved names its keys in <code>aria-keyshortcuts</code>, and after a move a screen reader
          hears its new place (<code>text.moved</code>).
        </li>
        <li>The chevrons are hidden from screen readers. The back link is named by the label.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="SettingsNav" />
      <H2>API</H2>
      <PropsTable of="SettingsNav" />
    </>
  );
}

export function EmptyStatePage() {
  return (
    <>
      <p className="lead">What a list, table or panel shows when it holds nothing.</p>
      <Head file="react/EmptyState.tsx" />
      <Demo name="EmptyStateBasic" />
      <Usage
        code={`import { EmptyState } from "@glimstone/react";\n\n<EmptyState art="empty-backups" title="No backups yet" action={<Button label="Add a backup" labelKey="add" />} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>An empty list gets a deliberate state, never blank space.</li>
        <li>
          <code>art</code> names a house picture that fits what is missing, 160px tall and in motion while motion is on.{" "}
          <code>glyph</code> is only for a page no house picture fits.
        </li>
        <li>
          "Nothing here yet" and "nothing matches the filter" take the same shape with different words. Calling the
          first one "No results" sends people looking for a filter that was never set.
        </li>
        <li>The hint is one line on a page that is empty as a whole. The button carries words, so it is filled like every other.</li>
        <li>
          Inside a card it takes <code>nested</code> and drops its own surface, since a card never holds another card.
        </li>
        <li>
          Nested, it is compact and of one height, so every empty card on a page stands as tall as the next. It draws no
          hint there, since what needs explaining goes into the (i) at the card's title (rule 55).
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="EmptyState" />
      <H2>API</H2>
      <PropsTable of="EmptyState" />
    </>
  );
}

export function NoticePage() {
  return (
    <>
      <p className="lead">
        A sentence inside a card on the soft wash of a state hue, one button under it at most, and a cross that takes it
        away.
      </p>
      <Head file="react/Notice.tsx" />
      <Demo name="NoticeTones" />
      <Usage
        code={`import { componentText } from "@glimstone/core";
import { Button, Notice, useDismissed } from "@glimstone/react";

const [dismissed, setDismissed] = useDismissed("no-password");

{!authEnabled && !dismissed && (
  <Notice
    tone="warn"
    action={<Button label={t("setPassword")} labelKey={null} tone="subtle" onClick={openPasswordField} />}
    onDismiss={() => setDismissed(true)}
    text={componentText(lang).notice}
  >
    {t("noPasswordWarning")}
  </Notice>
)}`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          A notice tells somebody something about the card it stands in. What explains a control is a bubble, what has
          just happened is a toast, and a card with nothing to show is an empty state.
        </li>
        <li>
          The tone is a state hue on its quiet wash: neutral, the default, for something to know, warn for a risk somebody
          may choose to live with, fail for something broken and ok for something worth saying once. There is no yellow
          notice, since yellow means "act here".
        </li>
        <li>A sentence or two in the text colour, and one button under it at most, filled like every button with words.</li>
        <li>
          Every notice that stands in a card can be dismissed (rule 57). Pass <code>onDismiss</code>, and the cross stands
          at the end of the first line. A failure that asks for something to be done now and a notice that belongs to
          something still running take no cross, since they go once the matter is done.
        </li>
        <li>
          Put it straight into the card's column. The column's gap spaces it, and the fold closes that gap when it goes.
        </li>
      </ul>
      <H2>Keeping it dismissed, and the way back</H2>
      <p>
        <code>useDismissed(key)</code> keeps the answer on the device as <code>{"<prefix>-notice-<key>"}</code>, with the
        prefix the app passes to <code>setStoragePrefix</code> at boot and a key for each kind of notice. A notice about a
        state carries the state in its key, so a new case shows again. React and Solid get a value and its setter, Vue a
        writable ref and Svelte a box with <code>current</code>. Where the browser refuses storage, the notice stays away
        while the page is open.
      </p>
      <p>
        Whatever can be dismissed needs a way back. Under Appearance or General every app offers "Show hidden notices
        again", <code>componentText(lang).notice.restore</code>, which calls <code>restoreNotices()</code>.{" "}
        <code>dismissedNoticeCount()</code> lets the button rest while nothing is hidden. Dismiss the notice below and
        reload the page: it stays away until the button brings it back.
      </p>
      <Demo name="NoticeKept" />
      <H2>When it goes</H2>
      <p>
        A notice that goes folds away. It fades while its height and the gap after it close, so what stood under it moves
        up instead of jumping. The fold takes <code>--motion-content-dur</code> and does not run at <code>off</code> or
        under reduced motion. A notice that goes with its card or its page goes at once.
      </p>
      <H2>Accessibility</H2>
      <ul>
        <li>
          The cross is a button in a 24px box, named "Dismiss notice" from <code>componentText(lang).notice</code> in 42
          languages.
        </li>
        <li>
          It comes after the button in the reading order, so a screen reader hears the sentence, the button and then the
          way out. Tab reaches it, and Enter or Space presses it.
        </li>
        <li>The notice has no live role. It is part of the card, and a screen reader reads it with the card.</li>
        <li>Under the contrast step the notice draws its edge, and in a Windows contrast theme it takes a border.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Notice" />
      <H2>API</H2>
      <PropsTable of="Notice" />
    </>
  );
}

export function RunStripPage() {
  return (
    <>
      <p className="lead">The last ten runs of a job as a row of small pills, oldest on the left, right before the row's More button.</p>
      <Head file="react/RunStrip.tsx" />
      <Demo name="RunStripBasic" />
      <Usage
        code={`import { ListRow, RunLegend, RunStrip } from "@glimstone/react";
import { componentText } from "@glimstone/core";

const words = componentText(lang).runs;

{jobs.map((job) => (
  <ListRow key={job.id} name={job.name} runs={<RunStrip runs={job.lastRuns} text={words} />} action={run} menu={more} />
))}
<RunLegend stopped={jobs.some((job) => job.lastRuns.includes("stopped"))} text={words} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          It stands in the row's <code>runs</code> place, right before More, 16px from it. It sits at the end of the row
          because it belongs to the job, as the buttons do.
        </li>
        <li>
          A run is green when it worked, red when it failed, orange when it left a warning and grey when somebody stopped
          it. The newest is on the right in every language.
        </li>
        <li>
          A job that has run fewer than ten times fills the front with faint grey pills without a border. The strip keeps
          its length, so the strips of a list line up.
        </li>
        <li>
          One legend under the list says what the colours mean and in which order they read. It names the grey of a stopped
          run only where a strip shows one.
        </li>
        <li>On a phone the strip steps aside and leaves its room to the name. The history page shows the runs there.</li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>The strip is one image to a screen reader, named by what it counts, such as "the last ten runs, newest on the right: 8 worked, 2 failed".</li>
        <li>The pills fill with the status colours in a Windows contrast theme too, since they carry the meaning.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="RunStrip" />
      <H2>API</H2>
      <PropsTable of="RunStrip" />
      <PropsTable of="RunLegend" />
    </>
  );
}

export function RunsBandPage() {
  return (
    <>
      <p className="lead">A month of runs at a glance at the top of a history, with a column a day and the failures on top in red.</p>
      <Head file="react/RunsBand.tsx" />
      <Demo name="RunsBandBasic" />
      <Usage
        code={`import { RunsBand } from "@glimstone/react";
import { componentText } from "@glimstone/core";

<RunsBand days={history.perDay(30)} latest={history.latest?.started} text={componentText(lang).runs} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          Its head says how many runs the window holds, how many of them failed and when the last one ran. The failed
          count is left out while nothing failed.
        </li>
        <li>
          Each column is one day, scaled to the busiest day of the window. The failed runs sit on top in red, the rest
          under them in the accent, and a day without runs keeps a short grey stub so the rhythm of the days stays
          readable.
        </li>
        <li>Today stands in a frame of the accent and ends the dates. A date shows every seven days, and none so close to today that it would crowd its label.</li>
        <li>Each column carries its day and its runs as a tip, for an app that shows it on hover.</li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>The head says in words what the columns show, so the chart itself is hidden from screen readers.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="RunsBand" />
      <H2>API</H2>
      <PropsTable of="RunsBand" />
    </>
  );
}

export function RunDaysPage() {
  return (
    <>
      <p className="lead">A history of runs as one list a day, newest first, where quiet runs fold away on a busy day.</p>
      <Head file="react/RunDays.tsx" />
      <Demo name="RunDaysBasic" />
      <Usage
        code={`import { RunDays } from "@glimstone/react";
import { componentText } from "@glimstone/core";

<RunDays runs={history.runs} withToday={!search} onOpen={(run) => openRun(run.id)} text={componentText(lang).runs} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>Each day has its name, its date and how many runs it holds. Today and yesterday go by name, the rest of the week by weekday.</li>
        <li>
          A run gets a row with a dot in its state's colour, the job's name, what it did, how long it took and when it
          started. A warning in what it did is set in orange, and a failure says what went wrong in red.
        </li>
        <li>
          With more than five quiet runs, a day folds them into one row. A quiet run worked and changed nothing. The row opens
          them on a press, and the runs that changed something keep their own rows.
        </li>
        <li>
          With <code>withToday</code> an empty today stands first and says nothing has run yet. A list narrowed by a search
          leaves it off.
        </li>
        <li>On a phone what a run did moves under its name, and the row keeps its time at the end.</li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>Each day is a heading of the third level, so a screen reader can jump from day to day.</li>
        <li>Every run is a button that opens it, and the fold row says whether it is open.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="RunDays" />
      <H2>API</H2>
      <PropsTable of="RunDays" />
    </>
  );
}

export function StatusSummaryPage() {
  return (
    <>
      <p className="lead">The top of an overview: one sentence on how things stand, and only what waits for the person.</p>
      <Head file="react/StatusSummary.tsx" />
      <Demo name="StatusSummaryBasic" />
      <Usage
        code={`import { StatusSummary } from "@glimstone/react";

<StatusSummary
  tone={failed > 0 ? "fail" : conflicts > 0 ? "warn" : "ok"}
  title={headline}
  detail={t("lastAndNext", { last, next })}
  needs={[
    { count: conflicts, label: t("conflictsWait", { count: conflicts }), action: { label: t("resolve"), labelKey: "resolve", onClick: openConflicts } },
    { count: failed, tone: "fail", label: t("failedRuns", { count: failed }), action: { label: t("showRun"), labelKey: null, onClick: openHistory } },
  ]}
/>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          It takes the place of a grid of tiles that count. An overview says how things stand in one sentence and lists
          only what needs attention (rule 33).
        </li>
        <li>
          Each need is a count with what it counts and the button that takes care of it, such as "2 conflicts wait for
          your decision" with Resolve. The whole row leads there as well.
        </li>
        <li>A need that counts zero is left out. With nothing waiting, the sentence stands alone as one calm line.</li>
        <li>
          <code>action</code> leads to the page that holds everything the sentence is about, such as All instances on an
          overview that sums the instances up.
        </li>
        <li>
          A summary that says all is well while something still waits shows the warning's mark. A warning is never
          rounded up to all good.
        </li>
        <li>
          It stands on the page above the cards, with no card around the sentence. The needs share one card, and their
          counts take the state's wash, orange for what waits and red for what failed.
        </li>
        <li>The sentence carries no heading level, since a page has no heading (rule 30).</li>
      </ul>
      <H2>Tiles</H2>
      <p>
        With <code>tiles</code> the summary is one card, and each need is a large tile beside the sentence, for an
        overview whose few counts are its point. While nothing waits, the <code>calm</code> tiles stand in their place,
        such as the jobs in order and the last run.
      </p>
      <Demo name="StatusSummaryTiles" />
      <ul>
        <li>A tile is its figure, what it counts and its action, and the whole tile is the button. A calm tile without an action carries a note instead.</li>
        <li>The tiles take the state's wash: red for what failed, orange for what waits, blue for a note, green for what is in order.</li>
        <li>
          The head draws no ring or meter. The mark beside the sentence already says how things stand, and the tiles
          count, so a ring would say it a third time.
        </li>
        <li>On a narrow card the tiles move under the sentence and share its width.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="StatusSummary" />
      <H2>API</H2>
      <PropsTable of="StatusSummary" />
    </>
  );
}

export function FortressPage() {
  return (
    <>
      <p className="lead">
        The fortress in an app's Instances tab: its own instances first, a switch that shows the other apps of the
        fortress with their permissions, and the windows to join with the phrase, leave, remove an instance and show or
        change the phrase.
      </p>
      <Head file="react/Fortress.tsx" />
      <Demo name="FortressBasic" />
      <Usage
        code={`import { Fortress, InstanceCard } from "@glimstone/react";
import { fortressText } from "@glimstone/core";

<Fortress
  text={fortressText(lang)}
  lang={lang}
  app={{ id: "alpha", name: "Alpha", logo }}
  joined={status.joined}
  apps={status.otherApps}
  permissions={status.permissions}
  pairedWith={status.pairedDevices}
  phrasePassword
  hueStart={ownCards.length}
  onJoin={(words) => api.join(words)}
  onRemove={(id) => api.remove(id)}
  onShowPhrase={(password) => api.phrase(password)}
  onChangePhrase={() => api.changePhrase()}
  removed={status.removedSinceChange}
  onPermission={(id, on) => api.permission(id, on)}
>
  {(remove) => ownCards.map((c, i) => <InstanceCard key={c.id} {...c} hueIndex={i} />)}
</Fortress>`}
      />
      <H2>In the pairing settings</H2>
      <p>
        Changing the phrase and leaving the fortress are rare, so they stand in one card of the app's pairing settings
        and nowhere else. <code>FortressPairing</code> is that card, each button behind a window that says what it does.
      </p>
      <Demo name="FortressPairing" />
      <Usage
        code={`import { FortressPairing } from "@glimstone/react";

<FortressPairing
  text={fortressText(lang)}
  lang={lang}
  app={{ id: "alpha", name: "Alpha" }}
  pairedWith={status.pairedDevices}
  onLeave={() => api.leave()}
  onChangePhrase={() => api.changePhrase()}
/>`}
      />
      <H2>In the fortress by pairing</H2>
      <p>
        Where pairing puts every device in the fortress, the app steps out instead of leaving and keeps its place.
        With <code>onStepOut</code> the card's row says whether it is in and offers Leave fortress, which asks once more
        on the second press. While <code>steppedOut</code>, the row and the empty place in the Instances tab offer
        Rejoin, which brings it back without the phrase.
      </p>
      <Demo name="FortressStepOut" />
      <Usage
        code={`<FortressPairing
  text={fortressText(lang)}
  lang={lang}
  app={{ id: "alpha", name: "Alpha" }}
  steppedOut={status.steppedOut}
  onStepOut={() => api.stepOut()}
  onRejoin={() => api.rejoin()}
/>

<Fortress {...props} joined={status.joined} steppedOut={status.steppedOut} onRejoin={() => api.rejoin()} />`}
      />
      <H2>A pairing page of its own</H2>
      <p>
        An app whose pairing page carries the fortress shows the phrase once, on a phrase card at the top, where{" "}
        <code>FortressPhraseRow</code> holds Show phrase and Change. The <code>FortressPairing</code> card below keeps
        Leave, and <code>FortressSwitchRow</code> in its <code>after</code> makes the switch for the other apps its
        second row, under a hairline. <code>Fortress</code> then gets <code>hideSwitch</code> and no{" "}
        <code>onShowPhrase</code>, so its corner stays empty, and it can draw the other apps with the cards of the
        app's Instances tab through <code>renderApp</code>. <code>phraseQr</code> puts what a phone needs besides the
        words into the code, such as the address of an own relay.
      </p>
      <Demo name="FortressSettings" />
      <Usage
        code={`import { Card, Fortress, FortressPairing, FortressPhraseRow, FortressSwitchRow } from "@glimstone/react";

<Card title={t("pairingPhrase")}>
  <FortressPhraseRow
    text={fortressText(lang)}
    lang={lang}
    app={{ id: "alpha", name: "Alpha" }}
    onShowPhrase={(password) => api.phrase(password)}
    onChangePhrase={() => api.changePhrase()}
  />
</Card>
<FortressPairing
  text={fortressText(lang)}
  lang={lang}
  app={{ id: "alpha", name: "Alpha" }}
  onLeave={() => api.leave()}
  after={<FortressSwitchRow text={fortressText(lang)} lang={lang} apps={status.apps} on={showOthers} onChange={setShowOthers} />}
/>
<Fortress {...fortress} hideSwitch showOthers={showOthers} onShowOthers={setShowOthers} />`}
      />
      <H2>Outside a fortress</H2>
      <p>
        An app in no fortress keeps its own cards and shows an empty place beside them, with the one way in in the
        corner: the phrase. Paste it into the first field and it spreads over all twelve.
      </p>
      <Demo name="FortressOut" />
      <H2>Removed by another app</H2>
      <p>
        Any member can remove an instance of another app, from the end of its row. Once that happens to this app, the
        empty place says so, and once the phrase has changed, the new one brings it back.
      </p>
      <Demo name="FortressRemovedHere" />
      <H2>Opening a member from anywhere</H2>
      <p>
        Open works for every member that has <code>open</code>, wherever it runs. The app passes <code>onOpen</code>,
        which gets the app and the instance and opens it through the fortress, and a card with several instances gives
        every row that opens its own quiet Open. A member that has no <code>open</code> offers nothing and says nothing
        in its place. When the fortress refuses, the app's toast says why with <code>openRefusalText(text, code)</code>,
        in the same words as the kit's page. Two members that claim the same app on the same device carry{" "}
        <code>doubt</code> and the end of their id as <code>print</code>: the card warns with Named twice, and Open
        asks first, naming that end of the id. An app that draws the other apps in cards of its own shows{" "}
        <code>FortressDoubtWindow</code> before it opens one of them.
      </p>
      <Demo name="FortressOpen" />
      <Usage
        code={`import { Fortress, FortressStatusWindow } from "@glimstone/react";
import { openRefusalText } from "@glimstone/core";

<Fortress
  {...props}
  onOpen={async (app, instance) => {
    if (instance.form === "plugin") return showStatus(app, instance);
    const answer = await api.open(instance.id);
    if (answer.refused) notify(openRefusalText(text, answer.refused), "error");
    else window.open(answer.path, "_blank", "noopener");
  }}
/>`}
      />
      <H2>The status of a plugin</H2>
      <p>
        An Unraid plugin has no pages of its own outside Unraid, and those need Unraid's own sign-in, so they never go
        through the fortress. Open shows <code>FortressStatusWindow</code> instead: its state, what needs the person,
        running work, what comes next, the newest ten log lines and, for a plugin, where its settings are. The app hands in the report
        and the log with their times already formatted. Empty sections are left out, and while the report comes or when
        it does not, the window says so calmly.
      </p>
      <Demo name="FortressStatus" />
      <H2>The kind of an instance</H2>
      <p>
        An instance card names its kind and system in the eyebrow and wears the app's logo, as every card of the app
        does (<a href="#/components/instance-card">InstanceCard</a>). <code>KindGlyph</code> draws the kind where every
        row is the same app, such as on the tile of a pairing bar: a container, a server, a desktop app, a phone or a
        browser extension. <code>instanceKindOf(word)</code> turns the word an app reports, android and mobile included,
        into a kind. The drawings themselves are in <code>@glimstone/core/kindGlyph</code>, so a phone app draws the
        same five.
      </p>
      <H2>Without a framework</H2>
      <p>
        A page without React or Vue, such as an Unraid plugin's settings, draws the fortress with{" "}
        <code>packages/core/vanilla/fortress-card.js</code> and its stylesheet, which the plugins copy unchanged. One call,{" "}
        <code>GlimFortressCard.mount(element, adapter, {"{ lang, app }"})</code>, draws the card with joining by the phrase,
        leaving and the switch for the other apps, then a card per other app with Remove, and Open as the status window for
        a plugin. The adapter answers each step from the app's server and the card does the rest: the windows, the texts in
        every language of the glossary, and a fresh state every 20 seconds. An app that cannot keep the phrase names the
        apps where it changes. What only the app knows, such as what its own work does while it is out, comes in its own
        words as <code>hints</code> in the state, each line with an optional button that runs something or opens the window
        for the phrase.
      </p>
      <Demo name="FortressVanilla" />
      <H2>Words</H2>
      <p>
        <code>fortressText(lang)</code> hands out the words in every language of the glossary, and each language is its
        own module under <code>@glimstone/core/fortressLocales/</code> for an app that knows its language at build time.
        The sentences that are the app's own, such as what a permission allows, come in with the data.
      </p>
      <H2>Rules</H2>
      <ul>
        <li>The fortress has no tab of its own. It lives in the Instances tab, which shows this app's instances first.</li>
        <li>The other apps and the permissions show only once the switch is on, and the switch is kept per device.</li>
        <li>An app joins with the phrase and nothing else. There is no field for an address anywhere.</li>
        <li>Show phrase stands in the corner as the one filled button. Changing the phrase and leaving the fortress live in the pairing settings and nowhere else.</li>
        <li>The phrase shows in one place on a page. Where the pairing settings show it, the corner of the fortress holds nothing.</li>
        <li>The phrase shows beside a QR code of its words, so a phone takes it by camera.</li>
        <li>Every card owns a rainbow position, so its buttons and switches take its hue.</li>
        <li>Permissions are on until switched off, one switch per pair. A refused switch shakes and stays as it was.</li>
        <li>The phrase shows only after the app's password where the app has one.</li>
        <li>Open is there for every member that can be opened, from any device. One that cannot shows no button and no note.</li>
        <li>A plugin opens as its status, never as Unraid's page through the fortress.</li>
        <li>Two members with the same name on the same device get a warning, and Open asks by the end of the id before it opens.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Fortress" />
      <H2>API</H2>
      <PropsTable of="Fortress" />
      <H2>FortressPairing</H2>
      <PropsTable of="FortressPairing" />
      <H2>KindGlyph</H2>
      <PropsTable of="KindGlyph" />
      <H2>FortressAppCard</H2>
      <PropsTable of="FortressAppCard" />
      <H2>FortressDoubtWindow</H2>
      <PropsTable of="FortressDoubtWindow" />
      <H2>FortressStatusWindow</H2>
      <PropsTable of="FortressStatusWindow" />
    </>
  );
}

export function NotifyCardPage() {
  return (
    <>
      <p className="lead">
        The settings card "Notifications" of an app on the kit's notify package: one tile per channel, the catalog's
        picker to add one, and each kind's form in a window. The app hands in three calls and its event kinds.
      </p>
      <Head file="react/NotifyCard.tsx" />
      <Demo name="NotifyCardBasic" />
      <Usage
        code={`import { NotifyCard } from "@glimstone/vue";
import { notifyCardText } from "@glimstone/core/notifyCardTexts";
import { NOTIFY_PROVIDERS } from "@glimstone/core/notifyProviders";

const api = {
  load: () => get("/api/notify"),
  save: (config) => post("/api/notify", config),
  test: (channel) => post("/api/notify/test", { channel }),
};

<NotifyCard
  :api="api"
  :text="notifyCardText(lang)"
  app="CastleParcel"
  :lang="lang"
  :providers="NOTIFY_PROVIDERS"
  :events="[{ id: 'upload', label: t('notify.upload') }]"
  :notify="toast"
/>`}
      />
      <H2>The three calls</H2>
      <p>
        <code>load</code> answers the stored config as the kit's <code>Redacted</code> hands it out, every secret as{" "}
        <code>********</code>, with whatever the app keeps beside the channels. <code>save</code> gets that config back
        with the changed channels and answers <code>{"{ ok: true }"}</code>, or <code>{"{ ok: false, problems }"}</code>{" "}
        with the kit's problems, which the card puts under their fields. <code>test</code> sends one channel as it stands,
        saved or not, and answers <code>{"{ ok: true }"}</code> or the kit's result code. A <code>message</code> in either
        answer is the app's own words and wins over the card's.
      </p>
      <H2>Rules</H2>
      <ul>
        <li>One row per channel, with its mark, the name over where it sends and when, and its switch, Test, Edit and Remove.</li>
        <li>
          The switch saves on the flip and snaps back when the kit refuses. A channel the kit cannot use yet opens its form
          with the reason under the field.
        </li>
        <li>
          A form saves with Save, and its Test sends what stands in the form. A refusal keeps the form open with the reason
          under the field it is about.
        </li>
        <li>A stored secret is never shown. Its field stays empty and keeps it, and a changed address asks for it again.</li>
        <li>Remove asks first, by the channel's name, and nothing about it is red.</li>
        <li>
          The app names the event kinds it sends. Every box starts ticked, and a channel with every box ticked also gets the
          kinds the app adds later.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="NotifyCard" />
      <H2>API</H2>
      <PropsTable of="NotifyCard" />
    </>
  );
}

export function AutoBackupCardPage() {
  return (
    <>
      <p className="lead">
        The settings card "Automatic backups": a status band with the switch and the copies kept, the schedule in three
        tiles, the folder, and a band that says what locks the copies. The app stores all of it and hands in the calls.
      </p>
      <Head file="react/AutoBackupCard.tsx" />
      <Demo name="AutoBackupCardBasic" />
      <Usage
        code={`import { AutoBackupCard, Button } from "@glimstone/react";
import { componentText } from "@glimstone/core";

<AutoBackupCard
  value={settings.autoBackup}
  onChange={(autoBackup) => save({ autoBackup })}
  locked={backups.locked}
  credentials={backups.credentials}
  onCredentials={(credentials) => save({ credentials })}
  latest={backups.latest}
  stored={backups.files.length}
  text={componentText(lang).autoBackupCard}
  app="CastleParcel"
  lang={lang}
  pickFolder={(current) => openFolderPicker(current)}
  folderPlaceholder={backups.folder}
  failures={backups.failures}
>
  <Button label="Export settings" labelKey="export" onClick={exportSettings} />
  <Button label="Import settings" labelKey="import" onClick={importSettings} />
</AutoBackupCard>`}
      />
      <H2>The status band</H2>
      <p>
        The switch opens the card, beside what it is doing: "Backs up automatically" or "Automatic backups are off".
        The line under it says how long ago the newest copy was made and, while the switch is on, when the next one is
        due. <code>stored</code> is how many copies the folder holds, and the bar at the end has a pill for each copy
        kept: filled for those there, dashed for the next one. Past thirty copies the bar stays thirty pills long and
        fills in proportion.
      </p>
      <H2>The password</H2>
      <p>
        The band at the bottom says what locks the copies. The password is the app's own, set in the sign-in card, so
        this card only reads it: <code>locked</code> says whether there is one. With one the band reads "Protected by a
        password". Without one it reads "No password", and its line names the sign-in card. An app that sets the
        password elsewhere, such as in an <code>AppPasswordCard</code>, puts that place into{" "}
        <code>text.passwordPlace</code>.
      </p>
      <Demo name="AutoBackupCardOpen" />
      <H2>The credentials</H2>
      <p>
        With <code>onCredentials</code> the band holds a switch that takes the stored credentials into backups and
        exports, and <code>credentials</code> is its state. Its line says whether they go in or stay out. They only go
        in locked, so the switch stands off and says why while no password is set, or while the app leaves the copies
        unlocked. An app with its own key has them locked already, and the switch works without a password.
      </p>
      <H2>An app with its own key</H2>
      <p>
        An app that locks the copies with a key of its own leaves <code>locked</code> out. The band then says the
        copies are locked by the app and why. A schedule without <code>at</code> has no
        time tile, for an app that backs up on its own clock every few days.
      </p>
      <Demo name="AutoBackupCardSealed" />
      <H2>Copies without a lock</H2>
      <p>
        An app that leaves the copies unlocked sets <code>sealed={"{false}"}</code> and leaves <code>locked</code>{" "}
        out. The band then takes the warning tint, reads Not locked, and says why the folder matters. <code>folderError</code> is the app's reason a folder cannot stand, and it stays under the folder field
        until the app takes it back.
      </p>
      <Demo name="AutoBackupCardUnlocked" />
      <H2>Rules</H2>
      <ul>
        <li>The card looks the same in every app. The app hands in its words and its calls, never a layout.</li>
        <li>While the switch is off, the tiles and the folder are gone. The status band and the password band stay, since the password and the credentials lock an export by hand too.</li>
        <li>
          The schedule saves as it changes, so <code>onChange</code> fires with every edit and the app saves it as{" "}
          "Saving" in the design language says. A count only reaches it once it is a whole number in range.
        </li>
        <li>The folder may stay empty. The placeholder shows where the copies go then.</li>
        <li>The failures are the app's own words, each a line under the status band.</li>
        <li>The app's own buttons, such as Export and Import, stand alone at the card's end, with no heading and no line above them.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="AutoBackupCard" />
      <H2>API</H2>
      <PropsTable of="AutoBackupCard" />
    </>
  );
}

export function ConflictSidesPage() {
  return (
    <>
      <p className="lead">
        The two versions of a file that changed on both sides of a sync, next to each other, each with its own Keep.
        The newer side is lit and what differs is marked, so the choice takes a glance.
      </p>
      <Head file="react/ConflictSides.tsx" />
      <Demo name="ConflictSidesBasic" />
      <Demo name="ConflictSidesUnknown" />
      <Usage
        code={`import { ConflictSides } from "@glimstone/react";
import { componentText } from "@glimstone/core";

<ConflictSides
  left={{ size: c.left.size, modified: new Date(c.left.mod), name: c.left.name, place: job.left }}
  right={{ size: c.right.size, modified: new Date(c.right.mod), name: c.right.name, place: job.right }}
  busy={deciding}
  disabled={!idle}
  text={componentText(lang).conflictSides}
  lang={lang}
  onKeep={(keep) => decide(c, keep)}
/>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>The app names the file, the job and why it conflicts above the sides. The sides hold only what tells the two versions apart.</li>
        <li>Each side ends in its own Keep this one, and the bubble names the side it keeps. The newer side's button takes the accent, the other one stays neutral.</li>
        <li>Only the newer side wears the accent's soft tint and the Newer badge. Two sides changed at the same moment have neither.</li>
        <li>A size or a date that differs from the other side's is marked in the accent at 24%, without an underline, so the eye lands on the difference first.</li>
        <li>A size the app does not know yet, such as a download's before it starts, reads Not known yet in the quieter ink and is never marked as differing. The app leaves <code>size</code> out for it.</li>
        <li>What a Keep sends to the trash stands centred under the two, and Keep both files under it, since it sends nothing there.</li>
        <li>Side by side from a tablet's width on, one under the other on a phone.</li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>Each side is a region named by its label, so Keep this one is heard inside the side it keeps.</li>
        <li>A marked value is a <code>mark</code>, which a screen reader can announce as highlighted.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ConflictSides" />
      <H2>API</H2>
      <PropsTable of="ConflictSides" />
    </>
  );
}

export function BackupCardPage() {
  return (
    <>
      <p className="lead">
        The settings card "Settings backup": Export writes every setting to one file, locked with a password if one is
        typed, and Import puts such a file back after asking. The app builds and reads the file.
      </p>
      <Head file="react/BackupCard.tsx" />
      <Demo name="BackupCardBasic" />
      <Usage
        code={`import { BackupCard } from "@glimstone/react";
import { BackupPasswordError, componentText } from "@glimstone/core";

<BackupCard
  text={componentText(lang).backupCard}
  app="CastleParcel"
  onExport={(password) => get("/api/backup", { password })}
  onImport={async (file, password) => {
    const res = await post("/api/restore", { file: file.text, password });
    if (res.status === 423) throw new BackupPasswordError();
    location.reload();
  }}
  locked={(file) => JSON.parse(file.text).locked === true}
/>`}
      />
      <H2>The file</H2>
      <p>
        <code>onExport</code> gets the password, empty when none was typed, and answers with the file's contents. The card
        saves them under the app's name and the day, such as <code>castleparcel-2026-12-09.json</code>, unless{" "}
        <code>fileName</code> names it. An app that saves the file itself answers with nothing.
      </p>
      <p>
        Import picks a file and hands it to <code>onImport</code> as its name and text once the question is answered. When{" "}
        <code>locked</code> says the file has a password, the window asks for it. A <code>BackupPasswordError</code> from{" "}
        <code>onImport</code> brings the window back with the password field, and any other rejection's message stands
        under the buttons.
      </p>
      <H2>Sealed files and a check before the import</H2>
      <p>
        With <code>sealable</code> the export window offers to seal the file with the app's key. Sealed, the password
        field goes, <code>onExport</code> hears an empty password and <code>{"{ sealed: true }"}</code>, and a Blob is
        saved with the ending <code>.sealed</code>. A Blob of type <code>application/zip</code> is saved as{" "}
        <code>.zip</code>. A picked file comes with <code>data</code>, the file itself, so an archive reaches the app
        whole, and <code>accept</code> can offer <code>.zip</code> and <code>.sealed</code>.
      </p>
      <p>
        <code>locked</code> may answer the words of another secret in place of <code>true</code>, such as the key of the
        instance that sealed the file. With <code>check</code>, the app reads the file first and answers what it holds, a
        line each. The window shows the lines and imports only once that is confirmed.
      </p>
      <Demo name="BackupCardChecked" />
      <H2>Rules</H2>
      <ul>
        <li>Export and Import are neutral and share one line at the card's end. The page's one accent button is its own.</li>
        <li>The password is optional. Typed, it is asked for twice, and Export waits until both agree.</li>
        <li>Import always asks first, naming the file, since the settings it replaces are gone afterwards. With a check it asks once, over the report.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="BackupCard" />
      <H2>API</H2>
      <PropsTable of="BackupCard" />
    </>
  );
}

export function RelayCardPage() {
  return (
    <>
      <p className="lead">
        The settings card "Relay" of an app on the ParleyPort kit: which relay carries a group of paired instances between
        networks, whether it answers, and today's traffic. Everything else, from setup to what the relay sees, waits in
        one window behind Info &amp; setup. The app keeps the setting and passes it in.
      </p>
      <Head file="react/RelayCard.tsx" />
      <Demo name="RelayCardBasic" />
      <Usage
        code={`import { RelayCard } from "@glimstone/vue";
import { relayFormOf, relayModeOf } from "@glimstone/core";
import { relayCardText } from "@glimstone/core/relayCardTexts";

const form = computed(() => relayFormOf(relay));

<RelayCard
  :text="relayCardText(lang)"
  app="ArrowLoop"
  :lang="lang"
  :form="form"
  :address="relay.relayUrl"
  @update:address="(url) => saveLater({ relayUrl: url })"
  :proxy="relay.proxy"
  @update:proxy="(proxy) => saveLater({ proxy })"
  :connected="relay.connected"
  :grouped="group.active"
  :checking="relay.checking"
  :usage="relay.usage"
  :can-serve="relay.canServe"
  :on-pick="(picked) => save({ mode: relayModeOf(picked), serve: picked === 'instance' })"
  :on-refresh="recheck"
/>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          A badge in the top right corner of the picture, inside its padding, says whether the relay answers. Before it,
          one badge per way the reached members' files take, from <code>routes</code>, in the colours of the pairing bars.
          The picture comes first in the card, and a sentence under it says the state in words, naming the host of an own
          ParleyPort.
        </li>
        <li>
          Three ways in one picker: ParleyPort, a self-hosted ParleyPort, or this instance. The last one stands there only
          when the others can reach this instance. Under the picker the card says what the picked way is.
        </li>
        <li>
          One line under that says whether a limit applies. Members that reach each other directly have none on any way.
          On ParleyPort, while files go through the relay, it is today's traffic with a short meter against the daily
          limit. A self-hosted one shows the same once its owner sets a limit there. Everyone shares the project's
          relay, so it carries up to 5 MB/s and 2 GB a day for each group and 15 TB a month for all groups together.
          The app's documentation is the place to say so.
        </li>
        <li>
          The self-hosted way asks for an address. Left empty, the field says Address missing and the badge No
          connection. An address without TLS gets a warning notice, since the relay key then travels in the clear. Its
          cross dismisses it for that address, and another address without TLS shows it again.
        </li>
        <li>
          An app that passes <code>onProxy</code> also offers a SOCKS5 proxy under the address, for reaching the own
          relay through Tor or another proxy. An (i) beside its label says so and that it may stay empty. The card
          reports what is typed, and the app keeps it and dials through it.
        </li>
        <li>
          Check again and Info &amp; setup stand side by side at the foot, both subtle. Check again shows its busy ring
          while <code>checking</code> is set.
        </li>
        <li>
          The window behind Info &amp; setup is named after the way and shows everything at once. The way with its mark
          spans the top, and under it stand two groups, Info and Setup, side by side and Info first on a phone. Info has
          how a message travels, the encryption and what the relay sees and does not see. Setup has the steps for the way and what to check. On the
          self-hosted way the first step carries the Docker command with a Copy button, <code>ownRelay</code> if the app
          hands in its own.
        </li>
        <li>On a wide card the picture and the controls stand side by side. On a narrow one the picture comes first.</li>
      </ul>
      <H2>Without a proxy</H2>
      <p>
        An app that takes no proxy leaves out <code>onProxy</code>, and the self-hosted way asks for its address alone.
        Here the others cannot reach the instance either, so the picker offers two ways.
      </p>
      <Demo name="RelayCardDirect" />
      <H2>The address of this instance</H2>
      <p>
        The others can only switch to an instance whose address from outside they are told, and an app opened at home
        knows none but its local one. Pass <code>onServeAddress</code>, and This instance asks for it. Pass the address
        the page was opened at as <code>serveAddress</code> when it can be reached from outside, and an empty string
        otherwise. Until there is one, the card shows the relay the group is on.
      </p>
      <Demo name="RelayCardServes" />
      <H2>While another instance is the relay</H2>
      <p>
        An instance whose group is served by another one calls over that one first, whichever ParleyPort is picked. Pass
        its name as <code>follows</code>, and the picture, the words and the window speak of it instead of ParleyPort and
        its limit. The picker keeps the picked way, and This instance always speaks for itself.
      </p>
      <Demo name="RelayCardFollows" />
      <H2>Behaviour</H2>
      <ContractTable of="RelayCard" />
      <H2>API</H2>
      <PropsTable of="RelayCard" />
    </>
  );
}

export function EncryptionCardPage() {
  return (
    <>
      <p className="lead">
        The settings card "Encryption" of an app that encrypts what it keeps: a band that says whether it does, and the
        recovery codes that open the settings when the password is gone.
      </p>
      <Head file="react/EncryptionCard.tsx" />
      <Demo name="EncryptionCardBasic" />
      <Usage
        code={`import { EncryptionCard } from "@glimstone/react";
import { componentText } from "@glimstone/core";

<EncryptionCard
  encryption={{ sealed: key.sealed, readable: key.readable, codes: key.codes }}
  passwordSet={me.password}
  signedOff={me.via === "noSignIn"}
  onNewCodes={async (password) => {
    const r = await post("/api/key/codes", { password });
    if (r.status === 403) return "wrongPassword";
    if (r.status === 429) return "throttled";
    return (await r.json()).codes;
  }}
  notify={toast}
  text={componentText(lang).encryptionCard}
  app="Bravo"
/>`}
      />
      <H2>The band</H2>
      <p>
        <code>encryption.sealed</code> says that a password encrypts what the app keeps, and <code>readable</code> that
        the app's key still lies in the settings folder in clear. The band wears the accent only when both are as they
        should be. <code>passwordSet</code> tells an app whose password has not encrypted anything yet, because nobody
        has signed in with it since, from one without a password. The line then asks for one sign-in.
      </p>
      <Demo name="EncryptionCardStates" />
      <H2>The recovery codes</H2>
      <p>
        <code>onNewCodes</code> makes the codes and hands them over, and the window shows them once. It answers{" "}
        <code>null</code> when nothing was made and the app has already said why, such as a password question that was
        cancelled. A rejection's message goes to <code>notify</code> and shakes the button. The download saves{" "}
        <code>bravo-codes.txt</code> with one code a line. A desktop window that asks where to save hands in{" "}
        <code>onDownload</code>.
      </p>
      <p>
        With the sign-in off (<code>signedOff</code>) nobody is signed in, so the button opens a field for the current
        password under the row, and <code>onNewCodes</code> gets what was typed. It answers{" "}
        <code>"wrongPassword"</code> for a wrong one and <code>"throttled"</code> after too many tries, and the field
        says so. Signed in, it gets nothing. The last demo above takes the password <code>bravo</code>.
      </p>
      <H2>A picture and the app's own rows</H2>
      <p>
        <code>picture</code> takes a picture that shows what the password opens, above the band. What else belongs to
        the subject, such as the encryption of the app's backups, comes as <code>FieldRow</code>s inside the card, so
        it needs no card of its own. In Vue the picture is the slot <code>picture</code>.
      </p>
      <Demo name="EncryptionCardPicture" />
      <H2>Rules</H2>
      <ul>
        <li>New codes end the old ones, so the button asks for a second press as long as there are any.</li>
        <li>The codes' window closes only through "I've saved them" and its X, never by a press beside it.</li>
        <li>Without encryption the codes are gone, since there is nothing for them to open.</li>
        <li>While the sign-in is off (<code>signedOff</code>) new codes ask for the current password in the card, never in a window of their own.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="EncryptionCard" />
      <H2>API</H2>
      <PropsTable of="EncryptionCard" />
    </>
  );
}

export function AppPasswordCardPage() {
  return (
    <>
      <p className="lead">
        The settings card "Password" of an app without a sign-in, such as a desktop window. The password encrypts what
        the app keeps, and the card sets, changes and removes it.
      </p>
      <Head file="react/AppPasswordCard.tsx" />
      <Demo name="AppPasswordCardBasic" />
      <Usage
        code={`import { AppPasswordCard } from "@glimstone/react";
import { componentText } from "@glimstone/core";

<AppPasswordCard
  passwordSet={key.sealed}
  onPassword={async (current, next) => {
    const r = await put("/api/key/password", { current, next });
    if (r.error === "wrongPassword") return "wrongPassword";
    if (r.error) throw new Error(t("errors." + r.error));
  }}
  notify={toast}
  text={componentText(lang).appPasswordCard}
  app="Bravo"
/>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>An app with a sign-in takes the password row of SignInTile. This one is for an app that nobody signs in to.</li>
        <li>
          <code>onPassword</code> gets the current password and the new one. The current one is empty while there is
          none, and the new one is empty to remove it.
        </li>
        <li>
          It answers <code>"wrongPassword"</code> when the current password does not match, which stands under that field.
          Any other refusal is a rejection, and its message goes to <code>notify</code>.
        </li>
        <li>A new password is typed twice. A short one is taken, with a quiet line that a longer one is harder to guess.</li>
        <li>Removing it says what is readable again afterwards and asks for the current password.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="AppPasswordCard" />
      <H2>API</H2>
      <PropsTable of="AppPasswordCard" />
    </>
  );
}

export function SignInTilePage() {
  return (
    <>
      <p className="lead">
        The settings tile "Sign-in" of an app on the kit's sign-in: one card with the ways in, which are the password,
        two-factor and the passkeys, and a card each for the sessions, API tokens, sign-in services and accounts.
      </p>
      <Head file="react/SignInTile.tsx" />
      <Demo name="SignInTileBasic" />
      <Usage
        code={`import { SignInReauthWindow, SignInTile } from "@glimstone/react";
import { createSignInApi, takeSignInCode } from "@glimstone/core";
import { IDENTITY_PROVIDERS } from "@glimstone/core/identityProviders";

const api = createSignInApi({ root: "/files/" });
const arrived = takeSignInCode();

<SignInTile
  api={api}
  text={t.signInTile}
  lang={lang}
  providers={IDENTITY_PROVIDERS}
  returnTo="/files/settings/sign-in"
  arrived={arrived}
  notify={toast}
/>
<SignInReauthWindow api={api} text={t.signInReauth} />`}
      />
      <H2>The client</H2>
      <p>
        <code>createSignInApi()</code> speaks the kit's contract, <code>/api/signin/v1</code>, below the app's root, so
        an app under <code>/files/</code> names that root once. Every call answers with its value or with the kit's
        code as it came, and the app turns a code into its own words (<code>signInErrorText()</code>). The tile reads
        what it shows through the client and reads again after every change, wherever it came from.
        <code>signInCardHandlers()</code> gives <code>SignInCard</code> its handlers from the same client.
      </p>
      <H2>Without a password</H2>
      <p>
        While the app is open, everyone who reaches it is an admin. The sign-in card is empty and offers the first
        password, and the buttons for two-factor and passkeys beside it say in their bubble that they wait for it.
      </p>
      <Demo name="SignInTileOpen" />
      <H2>An account from a sign-in service</H2>
      <p>
        An account that signs in through a sign-in service has no password here. The empty card says where it signs
        in, and the buttons for two-factor and passkeys point to the service, while its API tokens work as for anyone.
      </p>
      <Demo name="SignInTileService" />
      <H2>Without a sign-in</H2>
      <p>
        On a home network the sign-in can be more bother than help. An app that names itself with <code>app</code> gets
        the switch "Require sign-in", as long as its kit answers <code>settings.signIn</code>. Turning it off asks for
        the password. From then on everyone comes in as the owner, with <code>via</code> set to <code>noSignIn</code>,
        and the switch and the password are all that is left. Passkeys, tokens and services wait for a sign-in, while
        the password also guards what the app encrypts, so whoever knows it can change it at any time.
      </p>
      <p>
        What else belongs to signing in, such as the address people reach the app at, goes into the same card: the
        tile's children are <code>FieldRow</code>s that stand after its own switches.
      </p>
      <Demo name="SignInTileSwitch" />
      <p>
        The encryption belongs with the password that opens the app, so its card stands right under the sign-in card.
        The app hands it in as <code>belowSignIn</code> (in Vue the slot <code>below-sign-in</code>) with the hue after
        the sign-in card's, and the lists after it move one hue on.
      </p>
      <Demo name="SignInTileEncryption" />
      <p>
        Where a recovery code opens the encrypted settings and also signs in without the password or the phone, both
        cards take <code>oneSetOfCodes</code>. The codes then stand in the encryption card alone.
      </p>
      <Demo name="SignInTileOneSet" />
      <H2>Rules</H2>
      <ul>
        <li>
          Settings that belong together share one card. The ways in stand on the card "Sign-in", and a single switch
          never gets a card of its own.
        </li>
        <li>
          The question before sensitive changes and the switch for the sign-in stand in one group under the ways in,
          with the app's own rows after them.
        </li>
        <li>
          A way in gets its row once it is set up. Until then it is a button in the card's foot, and a card with
          nothing set up is an empty card with three buttons. A button that waits for a password, or whose way in
          belongs to the sign-in service, is greyed and says why in its bubble.
        </li>
        <li>
          A list with nothing in it, such as no sign-in service yet, shows the empty state over its button. One that
          waits for a password shows the same empty state with its own picture and words (rule 55).
        </li>
        <li>
          Switches save on the flip, the question before sensitive changes too, and snap back with a shake when the
          kit refuses. A sign-in service turns on with its passed test sign-in, the one exception.
        </li>
        <li>
          Removing the password names what goes with it. A passkey, a token, a service or an account goes only after
          a question that names it. Nothing that removes, blocks or switches off is red.
        </li>
        <li>
          Passkeys are offered only where the address allows them. Elsewhere Add a passkey is left out and the (i) at
          the title says why. The passkeys made for another address stay listed with the address they answer on.
        </li>
        <li>
          Without a sign-in service the card is one row with "Add a sign-in service". The picker takes the catalog,
          with the tile for any other service last, and the form's quiet line says that the service decides who gets
          in. The test sign-in reports under the form and in its button's bubble, never in the foot's start.
        </li>
        <li>
          Secrets shown once, the recovery codes and a new token, leave only through their acknowledgement.
        </li>
        <li>
          <code>SignInReauthWindow</code> stands once beside the tiles. When a change wants a fresh sign-in, it asks
          for the password and the change runs again. Cancel answers <code>reauthCancelled</code>, which the tile takes without a toast. Without the
          window the client answers <code>signInAgain</code>.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="SignInTile" />
      <H2>API</H2>
      <PropsTable of="SignInTile" />
      <H2>The password question</H2>
      <PropsTable of="SignInReauthWindow" />
    </>
  );
}

export function SignInCardPage() {
  return (
    <>
      <p className="lead">
        The way into an app with a login: its logo and name, the password with the browser's passkeys in it, a code
        when the server asks for one, a sign-in service, and the reset form in the same card.
      </p>
      <Head file="react/SignInCard.tsx" />
      <Demo name="SignInCardBasic" />
      <Usage
        code={`import { SignInCard } from "@glimstone/react";
import { componentText, signInCardHandlers } from "@glimstone/core";
import { IDENTITY_PROVIDERS } from "@glimstone/core/identityProviders";

const pw = componentText(lang).passwordField;

<SignInCard
  logo="/logo.svg"
  appName="GlimStone"
  text={{ ...text, confirmPassword: pw.confirm, mismatch: pw.mismatch, show: pw.show, hide: pw.hide }}
  reset
  minPassword={offer.minPassword}
  service={{ name: t("signInWith", { name: pocket.name }), mark: IDENTITY_PROVIDERS.entries.find((e) => e.id === pocket.provider)?.mark }}
  onService={() => location.assign(api.serviceAddress(pocket.id, "/"))}
  error={arrived && t("arrived." + arrived)}
  {...signInCardHandlers(api, { words: t.signInTile, onSignedIn: () => router.go("/") })}
/>`}
      />
      <H2>Slots</H2>
      <p>
        <code>fields</code> stand above the password, such as a name and a switch to stay signed in. <code>actions</code>{" "}
        stand under Sign in and the passkey, such as a second way in through a single sign-on. <code>step</code> takes
        the forms' place for a step the app runs itself, such as recovery codes or the page after a reset. In Vue they
        are slots of the same names. <code>SignInField</code> gives a field of the app's own the label above it.
      </p>
      <Demo name="SignInCardSlots" />
      <H2>A first password</H2>
      <p>
        On a page where somebody chooses a password, such as the one behind an invitation, <code>newPassword</code> asks
        for it twice. <code>onSignIn</code> gets it once both fields agree, and a short one brings the reset form's
        quiet line.
      </p>
      <Demo name="SignInCardInvite" />
      <H2>Rules</H2>
      <ul>
        <li>The logo stands 7.5rem tall at its own proportions with the name under it, centred in the card. No server name, no pill above the card.</li>
        <li>Labels stand above their fields, in normal case. The first empty field has the focus when the card opens.</li>
        <li>Sign in stays disabled until the password field holds something. Every button is as wide as the fields.</li>
        <li>
          At most two buttons: Sign in, and the sign-in service's with its mark from the catalog. Passkeys come through
          the browser's offer in the password field (<code>onPasskeyOffer</code>), so the card draws no passkey button.
        </li>
        <li>"Forgot password?" is a plain link and the card's last line, with no underline, also under the pointer and the focus.</li>
        <li>
          The reset form's Confirm password, its mismatch and the eye take a PasswordField's words from{" "}
          <code>componentText(lang).passwordField</code>, so both read alike in all 42 languages.
        </li>
        <li>
          A refused try shakes the button that sent it and selects the refused field. At motion off and under reduced
          motion nothing moves, and the reason above the button says it alone.
        </li>
        <li>The accent, theme, shape and motion the app stored in the browser apply before anybody is signed in.</li>
        <li>No language picker and no version number on the page. It follows the system theme.</li>
        <li>
          The card is 24rem wide, and on a phone it fills the width with 16px either side. Its top edge stays where it is when a
          reason, the code field or the reset form makes it taller.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="SignInCard" />
      <H2>API</H2>
      <PropsTable of="SignInCard" />
    </>
  );
}

export function SignInScenePage() {
  return (
    <>
      <p className="lead">
        Four looks for the sign-in page and the field to pick one with: the plain card, and three pictures made of the
        app's own logo. The person picks one on the Look page of the settings, and the app remembers it in the browser.
      </p>
      <Head file="react/SignInSceneChoice.tsx" />
      <Demo name="SignInSceneChoiceBasic" />
      <Usage
        code={`import { FieldRow, SignInCard, SignInSceneChoice } from "@glimstone/react";
import { componentText, signInScene, storageKey, type SignInMark } from "@glimstone/core";
import logo from "./logo.svg?raw";

export const MARK: SignInMark = {
  svg: logo,
  middle: [414, 480],
  colours: ["#10243f", "#1d4370", "#2f6bb0", "#5d9be0", "#f2c65a"],
};

const KEY = storageKey("signInScene");
const [scene, setScene] = useState(() => signInScene(localStorage.getItem(KEY)));

const text = componentText(lang).signInScene;

<FieldRow label={text.label}>
  <SignInSceneChoice
    value={scene}
    mark={MARK}
    text={text}
    onChange={(next) => { setScene(next); localStorage.setItem(KEY, next); }}
  />
</FieldRow>

<SignInCard scene={scene} mark={MARK} logo="/logo.svg" appName="CashCalibur" text={signInText} {...handlers} />`}
      />
      <H2>What an app brings</H2>
      <p>One <code>SignInMark</code>, used for the picker and the card alike. The picker stands on the Look page and the card on the sign-in page, so read the stored choice where the card is drawn as well. The card still wants its <code>logo</code>, which the plain screen shows.</p>
      <ul>
        <li><code>svg</code> is the logo as markup, with a <code>viewBox</code>. For the paper cut, mark the parts that are to lie as sheets above the rest: <code>data-sheet="1"</code> for the lowest of them, <code>"2"</code> for the next one up, and so on. Parts without it make up the bottom sheet, and a logo without any is one sheet.</li>
        <li><code>middle</code> is the centre of the logo's round or shield-shaped body, in the units of the <code>viewBox</code>. Measure the body without what sticks out of it, such as a sword tip. A logo where nothing sticks out needs no <code>middle</code>.</li>
        <li><code>colours</code> are five colours of the app, each as <code>#rrggbb</code>: four shades of its main colour from dark to light for the paper and the glass, and as the fifth a gold or another metal, which lies right around the logo.</li>
        <li>The font Bree Serif, for the name, for example with <code>import "@fontsource/bree-serif"</code>. Without it the name stands in the house font.</li>
      </ul>
      <H2>Rules</H2>
      <ul>
        <li>The particles are chosen until the person picks another. An app without a <code>mark</code> shows the plain card.</li>
        <li>The logo never moves under the pointer. Only what surrounds it does.</li>
        <li>Nothing of a picture lies over the form, and beside a picture the form has no card around it.</li>
        <li>The logo stands on the left and the form on the right in every language. Below 700 pixels the form stands under the logo.</li>
        <li>The outermost sheet of paper is the page's own ground, in light, dark and OLED.</li>
        <li><code>--motion-signin-reach</code> says how far the picture answers the pointer. At off it is a still picture.</li>
        <li>After three minutes without a key or a movement of the pointer the picture rests until the next one.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="SignInSceneChoice" />
      <H2>API</H2>
      <PropsTable of="SignInSceneChoice" />
    </>
  );
}

export function EntryCardsPage() {
  return (
    <>
      <p className="lead">
        Entries that each hold several fields, such as one indexer or one profile, as a card each under the card they
        belong to.
      </p>
      <Head file="react/EntryCards.tsx" />
      <Demo name="EntryCardsBasic" />
      <Usage
        code={`import { EntryCard, EntryCards } from "@glimstone/react";\n\n<Card title="Indexers" hueIndex={2}>...</Card>\n<EntryCards>\n  <EntryCard label="Public tracker" hueIndex={2} end={<IconButton tip="Remove indexer" ... />}>\n    ...\n  </EntryCard>\n</EntryCards>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          A card never holds another card (rule 1). Where a list's every entry is a set of fields, each entry becomes
          a card of its own and stands under the card it belongs to, as wide as that card.
        </li>
        <li>
          An entry's card has no badge in a notch. Its label is the plain line a{" "}
          <a href="#/components/sub-card">SubCard</a> has, so the entries read as part of the card above.
        </li>
        <li>
          <code>end</code>, a slot in Vue, holds what belongs to the whole entry, such as Remove, at the end of the
          label's line.
        </li>
        <li>
          Give each entry the <code>hueIndex</code> of the card it belongs to, so the cards share one hue.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="EntryCards" />
      <H2>API</H2>
      <PropsTable of="EntryCard" />
    </>
  );
}

export function SubCardPage() {
  return (
    <>
      <p className="lead">
        A titled group inside a card: filled with cards, lying on the card without them, and its title a plain line
        either way.
      </p>
      <Head file="react/SubCard.tsx" />
      <Demo name="SubCardBasic" />
      <p>
        A column of row tiles inside a sub-card reads on either look: with cards its resting tiles step up one surface
        off the fill, and without cards they rest on the card as they would anywhere.
      </p>
      <Demo name="SubCardTiles" />
      <p>
        A window or a sheet is one card already, so a sub-card in it has no fill. Its title and the room above it part
        the groups, and a line parts the entries of a list.
      </p>
      <Demo name="SubCardWindow" />
      <Usage
        code={`import { SubCard } from "@glimstone/react";\n\n<Card title="Snapshots">\n  <SubCard title="Retention">...</SubCard>\n</Card>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          A card never holds another card, and the card is the only raised surface (rule 1). Where a card lists things
          that each need to be seen as one, each becomes a sub-card, drawn by the layout setting on the root.
        </li>
        <li>
          With cards, the default, it is filled in the second surface at the nested corner, and its title is a plain
          line at the top of the fill, with no badge in a notch, so it never reads as a card inside a card. Quiet buttons, bare segments and resting tiles inside it step up one surface, and
          its fields take a well's deeper steps.
        </li>
        <li>
          Without cards it has no fill, no radius and no shadow, its title is plain text at the 15px section size,
          weight 600, and everything inside takes the card's own steps.
        </li>
        <li>It replaces a fold-out. What used to hide behind a chevron stays in view.</li>
        <li>
          <code>end</code>, a slot in Vue, holds what belongs to the whole group, such as its switch: at the end of the
          title's line, with cards and without. A group that needs no
          name goes without one.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="SubCard" />
      <H2>API</H2>
      <PropsTable of="SubCard" />
    </>
  );
}

export function WindowPage() {
  return (
    <>
      <p className="lead">
        The window for everything that is more than a question: a form, a list to pick from, a tool. A notch with its
        title, a body that scrolls on its own and a foot with the answers at its end.
      </p>
      <Head file="react/Window.tsx" />
      <Demo name="WindowColumns" />
      <p>
        A window that asks leads with a picture of what is about to happen, then the question, one quieter line and an
        (i) for the rest. An option that goes with the answer stands in the foot.
      </p>
      <Demo name="WindowPicture" />
      <Usage
        code={`import { Window } from "@glimstone/react";

{open && (
  <Window
    title="Columns"
    size="wide"
    text={{ cancel: t("cancel"), close: t("close") }}
    start="Drag a column's header to move it"
    actions={[{ label: t("apply"), labelKey: "apply", primary: true, onClick: apply }]}
    onClose={() => setOpen(false)}
  >
    ...
  </Window>
)}`}
      />
      <H2>The way out</H2>
      <p>
        Every window can be left from its foot. When none of its actions is a way out, the window adds one before them:
        Cancel when an action goes forward, Close when the window only shows something. An action that already leaves,
        such as Got it, says so with <code>wayOut</code>, and then nothing is added.
      </p>
      <p>
        An action closes the window once it has run. One that changes something in view, such as a reset, returns{" "}
        <code>false</code> and the window stays for a second look.
      </p>
      <H2>An action that asks</H2>
      <p>
        An action that cannot be undone takes <code>ask</code>. Its first press turns the foot button into the question, as a
        ConfirmButton does, and the second runs it. When <code>onClick</code> returns a promise, the question stays with the
        busy ring until it settles. Then the window closes, or stays if the answer was <code>false</code>. Where the
        question has no room beside the other buttons, as on a phone, it lies over the row while it asks, so the second press
        lands on the same spot.
      </p>
      <Demo name="WindowAskFoot" />
      <H2>A full foot</H2>
      <p>
        Foot buttons hug their words down to the smallest width floor, so a start text and three buttons, or four buttons,
        stand on one line in a normal window.
      </p>
      <Demo name="WindowBusyFoot" />
      <H2>Tabs</H2>
      <p>
        A window with more fields than fit at once splits them with <code>WindowTabs</code>. The strip stands on top and
        the open tab's fields under it. The window's <code>hint</code> changes with the tab, so the (i) in the notch
        explains the fields in view. On a wide screen a short tab keeps some height, and the window does not jump when it
        follows a long one.
      </p>
      <Demo name="WindowTabsBasic" />
      <Usage
        code={`<Window title={server.name} hint={hints[tab]} text={words} onClose={close}>
  <WindowTabs items={tabs} label={t("server.settings")} value={tab} onChange={setTab}>
    {tab === "general" ? <General /> : <Backups />}
  </WindowTabs>
</Window>`}
      />
      <H2>Hooks</H2>
      <p>
        An action's <code>attrs</code> go on its foot button. <code>ref</code> in React and the exposed{" "}
        <code>card</code> in Vue hand over the card element, for a caller that measures it or looks for something inside.
        A long <code>start</code> wraps, and the buttons keep their words beside it. <code>drawn</code> in React and the{" "}
        <code>title</code> slot in Vue hold a count in the notch, and <code>title</code> alone stays the window's name.
      </p>
      <Demo name="WindowHooks" />
      <H2>Rules</H2>
      <ul>
        <li>The content is as wide as the window, and the answers stand at the end of the foot, the forward one last.</li>
        <li>
          <code>start</code> holds one quiet line at the start of the foot, such as where the work carries on. A link out
          of the app goes there too.
        </li>
        <li>
          Three widths: <code>normal</code> for a question or a form, <code>wide</code> for a list and <code>full</code>{" "}
          for a tool that needs the screen.
        </li>
        <li>Windows stack. Escape and Tab belong to the one in front, and a press beside an open menu closes only the menu.</li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>
          <code>role="dialog"</code> with <code>aria-modal</code>, named by its notch.
        </li>
        <li>Focus lands on the first field, so typing can start at once, or on the forward action when there is no field.</li>
        <li>When the window closes, focus goes back to the control that opened it.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Window" />
      <ContractTable of="WindowTabs" />
      <H2>API</H2>
      <PropsTable of="Window" />
      <H2>WindowTabs</H2>
      <PropsTable of="WindowTabs" />
    </>
  );
}

export function PickerWindowPage() {
  return (
    <>
      <p className="lead">
        The window for a big pick: storage providers, registries, the channels a message goes out on. The app hands
        over its list and gets back the id of the tile somebody chose. The tiles, the search and the keys come with it.
      </p>
      <Head file="react/PickerWindow.tsx" />
      <Demo name="PickerWindowChannels" />
      <Usage
        code={`import { PickerWindow } from "@glimstone/react";
import { SERVICE_MARKS } from "@glimstone/core/serviceMarks";

{open && (
  <PickerWindow
    title="Add a channel"
    hint="Every message goes out through all the services you add."
    groups={[{ id: "services", title: "Services" }, { id: "standards", title: "Email and webhooks" }]}
    items={[
      { id: "gotify", label: "Gotify", group: "services", mark: SERVICE_MARKS.gotify },
      { id: "healthchecks", label: "Healthchecks.io", group: "services", mark: SERVICE_MARKS.healthchecks, hint: t("healthchecksHint") },
      { id: "smtp", label: "Email", group: "standards", mark: <IconMail />, terms: ["mail"] },
    ]}
    text={{ search: "Search services", none: "Nothing matches “{query}”.", clear: t("clear"), close: t("close"), cancel: t("cancel"), back: t("back") }}
    onPick={(id) => { setOpen(false); addChannel(id); }}
    onClose={() => setOpen(false)}
  />
)}`}
      />
      <H2>What the app passes in</H2>
      <ul>
        <li>
          <code>items</code>: one entry per tile, with its <code>id</code>, the short <code>label</code> it shows, and
          where it applies a <code>sub</code> for the second line under the pointer, a <code>group</code>, a{" "}
          <code>hint</code> for its info bubble or a <code>tip</code> for a tooltip without one, the <code>terms</code>{" "}
          the search should also find it by, and <code>last</code> for the tile that takes anything.
        </li>
        <li>
          <code>mark</code>: a brand's mark from <code>@glimstone/core/serviceMarks</code>, or any other{" "}
          <code>{"{ svg, tile, ink }"}</code>, lights the tile in that brand's colour. One of the app's own glyphs
          lights it in the accent, as it does for email and webhooks, which belong to nobody.
        </li>
        <li>
          <code>groups</code>: the eyebrows, in the order they stand. Without groups the tiles stand together.
        </li>
        <li>
          <code>text</code>: every word, so the window speaks the app's language, Cancel and Back included for the
          form. <code>none</code> takes{" "}
          <code>{"{query}"}</code> and should name the tile that takes anything.
        </li>
      </ul>
      <H2>A form after the pick</H2>
      <p>
        When a pick needs a few fields first, the app passes them as <code>children</code> and its buttons in{" "}
        <code>actions</code>. The form takes the tiles' place at the same width, and Cancel and Back
        join the foot. Back calls <code>onBack</code>, and the tiles come back with the search as it was. A press beside
        the window leaves a form open, so nothing typed is lost. An action such as Test connection can show{" "}
        <code>busy</code> while it runs and turn <code>ok</code> or <code>danger</code> with <code>tone</code> when it
        knows, and its <code>title</code> says how it came out.
      </p>
      <Demo name="PickerWindowForm" />
      <H2>Groups that rate, tiles that wait</H2>
      <p>
        A group can say how well it suits the job with a <code>badge</code> and explain itself with a <code>hint</code>,
        both in its eyebrow's line. A tile with a <code>status</code> stays in view with that word as its second line,
        and neither a click nor the keys pick it, so the reader learns the option exists and what it waits for. Pass the
        last pick as <code>selected</code>, and Back from its form finds that tile marked and in focus. A brand's mark
        can bring a <code>hover</code> drawing for the lit tile and a <code>className</code> for its box.
      </p>
      <Demo name="PickerWindowStates" />
      <H2>A small pick</H2>
      <p>
        The window draws no search by default. The tiles are read rather than searched, so it opens with the focus on
        the first tile, a letter typed on a tile narrows nothing, and the arrows and Enter pick as usual. A list of
        some forty brands can ask for one with <code>search</code>.
      </p>
      <Demo name="PickerWindowOffice" />
      <H2>The tiles' room</H2>
      <p>
        A picker's tiles stand 4.375rem tall, half again as tall as a README button, with the mark grown to 2.5 by 2rem
        so a brand reads at a glance. Where the screen is 68rem wide or more, the window grows to 64rem and holds four
        tiles to a row. The first group's eyebrow is hidden, since the notch already says what the tiles are, unless it
        carries a badge or an (i); the groups after it keep theirs. The tiles have 24px of room on every side: under
        the notch's badge, at both sides, above the buttons and under them.
      </p>
      <H2>The marks</H2>
      <p>
        <code>SERVICE_MARKS</code> holds the marks of the common notification services, each as markup with the colour
        its tile lights up in. The app picks the one it means by id, so the window never guesses a logo from a name.
        Their sources and licences travel with the package in <code>service-marks/</code>, and{" "}
        <code>scripts/gen_service_marks.py</code> writes them.
      </p>
      <H2>A catalog</H2>
      <p>
        Where several apps pick from the same kind of provider, the list lives in GlimStone as a catalog: each provider
        with its id, its name, what kind of thing it is, its group, the words a search finds it by, and its mark. The app
        passes the ids it can reach and the titles of the groups in its language, and <code>catalogPicker</code> hands
        back the tiles and groups for the window, the groups in the catalog's order and the empty ones left out. A
        provider without a brand of its own names a glyph by meaning, which the app draws. What the app needs to connect
        to a provider stays with the app, joined by the same id. The storage catalog below offers every provider it has.
      </p>
      <Demo name="PickerWindowStorage" />
      <Usage
        code={`import { catalogPicker } from "@glimstone/core";
import { STORAGE_PROVIDERS } from "@glimstone/core/storageProviders";

const { items, groups } = catalogPicker(STORAGE_PROVIDERS, {
  ids: ["nextcloud", "gdrive", "b2", "minio", "s3", "sftp", "smb", "webdav"],
  titles: { cloud: t("clouds"), storage: t("buckets"), protocol: t("servers"), layered: t("layered") },
  glyph: (provider) => <Glyph name={provider.glyph} />,
  lang,
  // A name that is a word, such as "Windows share" under SMB, comes in the app's language.
  own: (provider) =>
    provider.word ? { label: t(\`provider.\${provider.id}\`), sub: provider.kind && t(\`provider.\${provider.id}Kind\`) } : undefined,
});

<PickerWindow title={t("addStorage")} items={items} groups={groups} text={text} onPick={connect} onClose={close} />`}
      />
      <p>
        <code>STORAGE_PROVIDERS</code> holds clouds, bucket stores, protocols and the targets built on another target,
        in that order. Brand names stay as their owners write them, and a name marked as a <code>word</code> is the
        app's to translate. Every mark's source and licence is in <code>storage-marks/</code>, and{" "}
        <code>scripts/gen_storage_marks.py</code> writes them.
      </p>
      <p>
        <code>NOTIFY_PROVIDERS</code> in <code>@glimstone/core/notifyProviders</code> holds the notification services,
        then email and webhooks, and wears the marks of <code>SERVICE_MARKS</code>. The channel windows above pick from
        it: they pass the ids they send to, a hint per tile through <code>own</code>, and the webhook's tooltip with{" "}
        <code>last</code>, since it takes anything. A service reached only through Shoutrrr, such as Telegram, is a word
        the Shoutrrr tile is found by rather than a tile of its own.
      </p>
      <p>
        <code>MCP_PROVIDERS</code> in <code>@glimstone/core/mcpProviders</code> holds the AI apps that connect to an
        app's MCP server: chat apps, apps for local models, chats in the browser, editors, VS Code extensions, tools in
        the terminal and automation, in that order. Other client takes any address, so the app marks it{" "}
        <code>last</code>.
      </p>
      <Demo name="PickerWindowMcpClients" />
      <p>
        <code>REGISTRY_PROVIDERS</code> in <code>@glimstone/core/registryProviders</code> holds the container
        registries: the public ones, then those a cloud hands out per account, then those people run themselves, with
        Other registry last. The host to sign in to is the app's, and comes in through <code>own</code> as the tile's
        second line. GitLab, Quay, Gitea and Harbor bring a <code>hover</code> drawing in one colour, since their logos
        melt into one shape on the lit tile. The sources of both sets are in <code>mcp-marks/</code> and{" "}
        <code>registry-marks/</code>.
      </p>
      <Demo name="PickerWindowRegistries" />
      <p>
        <code>VPN_PROVIDERS</code> in <code>@glimstone/core/vpnProviders</code> holds the VPN providers that hand out
        WireGuard, then those that keep it inside their own app. The window below offers them all: a provider of the
        second group waits in view with a <code>status</code>, so nobody searches for it in vain, and the own WireGuard
        configuration, a <code>word</code> to translate, stands last.
      </p>
      <Demo name="PickerWindowVpn" />
      <p>
        <code>DOWNLOAD_PROVIDERS</code> in <code>@glimstone/core/downloadProviders</code> holds the debrid services,
        which unlock the links of many hosters with one account, then the file hosters an app signs in to with a client
        of its own. A hoster's id is the domain its logins are filed under, and its other domains, such as{" "}
        <code>rg.to</code>, are words its tile is found by. Each group's title here carries its own (i). The marks of both
        catalogs travel with their sources and licences in <code>vpn-marks/</code> and <code>download-marks/</code>.
      </p>
      <Demo name="PickerWindowDownload" />
      <p>
        <code>CAPTCHA_PROVIDERS</code> in <code>@glimstone/core/captchaProviders</code> holds the paid services an app
        hands a captcha to before it asks a person. Their keys unlock no link, so they stand in a catalog of their own,
        and the order they are tried in stays with the app.
      </p>
      <Demo name="PickerWindowCaptcha" />
      <p>
        <code>TRANSFER_PROVIDERS</code> in <code>@glimstone/core/transferProviders</code> holds the services that send a
        file as a link, which an app fetches without an account. The domains their links are written with, such as{" "}
        <code>we.tl</code>, are words their tiles are found by. A cloud drive's shared link belongs to the storage catalog.
        The marks travel with their sources and licences in <code>captcha-marks/</code> and <code>transfer-marks/</code>.
      </p>
      <Demo name="PickerWindowTransfer" />
      <p>
        <code>IDENTITY_PROVIDERS</code> in <code>@glimstone/core/identityProviders</code> holds the services an app hands
        its login to over OpenID Connect, each of them one that people run on their own server. The catalog has no tile
        for an issuer it does not know: the window below adds Other sign-in service itself and marks it <code>last</code>.
        Keycloak brings a <code>hover</code> drawing in one colour. The sources are in <code>identity-marks/</code>.
      </p>
      <Demo name="PickerWindowIdentity" />
      <H2>Rules</H2>
      <ul>
        <li>The tiles stand in their groups, each in alphabetical order for the page's language, with the tile that takes anything last.</li>
        <li>The search stands open at the top end. It finds a tile by its name, its id and its own words, across every group at once.</li>
        <li>While a query narrows the tiles, the window keeps its height, so the field does not move away from the eye.</li>
        <li>Under the pointer a brand's tile fills with the brand's colour, and any other tile with the accent.</li>
        <li>Opened from a card, the window wears the card's rainbow colour, as a list opened from it does.</li>
        <li>While the tiles show, the foot holds only the way out. What follows a pick is the app's: it closes the window, or shows the tile's form in it.</li>
      </ul>
      <H2>Keyboard</H2>
      <ul>
        <li>The first tile has the focus when the window opens. With a search, the search has it instead, ArrowDown goes to the first tile, and Enter picks the only tile a query leaves.</li>
        <li>The arrows move across the grid, up and down to the nearest tile in the next row, and up from the first row back to the search. Home and End go to the first and the last tile.</li>
        <li>Escape empties the search first, and closes the window once the search is empty.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="PickerWindow" />
      <H2>API</H2>
      <PropsTable of="PickerWindow" />
    </>
  );
}

export function ActionColumnPage() {
  return (
    <>
      <p className="lead">
        A button that opens into its choices, such as the ways to add something. Each choice is a button of its own, and
        they stand in a column over the one that was pressed.
      </p>
      <Head file="react/ActionColumn.tsx" />
      <Demo name="ActionColumnAdd" />
      <Usage
        code={`import { ActionColumn, type ColumnEntry } from "@glimstone/react";

const entries: ColumnEntry[] = [
  { id: "import", label: "Import a file", glyph: <IconUpload />, onSelect: () => { setOpen(false); importFile(); } },
  { id: "folder", label: "Folder", glyph: <IconFolder />, onSelect: () => { setOpen(false); addFolder(); } },
];

<Button ref={add} label="Add" tone="accent" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(true)} />
{open && (
  <ActionColumn label="Add" entries={entries} anchor={add.current} text={{ cancel: "Cancel" }} onClose={() => setOpen(false)} />
)}`}
      />
      <H2>Where it stands</H2>
      <ul>
        <li>Cancel covers the button itself, and the choices rise from there. The one people use most comes last in the list, so it stands nearest to the button.</li>
        <li>A button in the upper half of the window opens downwards, and its last entry still stands nearest to it.</li>
        <li>The column lines up with the button's edge on the side of the page it is nearer to.</li>
      </ul>
      <H2>Behaviour</H2>
      <ul>
        <li>
          An entry with a <code>reason</code> shows it under its words and cannot be chosen.
        </li>
        <li>
          <code>onClose</code> runs only when nothing was chosen. An entry's <code>onSelect</code> therefore takes the
          column off the page itself, as <code>setOpen(false)</code> does above. The focus is already back on the button
          when it runs, so a window it opens gives the focus back to the button when it closes.
        </li>
      </ul>
      <ContractTable of="ActionColumn" />
      <H2>API</H2>
      <PropsTable of="ActionColumn" />
    </>
  );
}

export function ContextMenuPage() {
  return (
    <>
      <p className="lead">
        A menu at a point: a right-click on a row, a More button, or one menu of the bar. Its rows can carry a glyph, a
        key, a count, a box to tick or a submenu.
      </p>
      <Head file="react/ContextMenu.tsx" />
      <Demo name="ContextMenuRows" />
      <Usage
        code={`import { ContextMenu, type MenuEntry } from "@glimstone/react";

const items: MenuEntry[] = [
  { label: "Open", glyph: <IconFolderOpen />, shortcut: "Enter", onSelect: open },
  "-",
  { label: "Sort by", sub: sorts.map((s) => ({ label: s, radio: true, checked: sort === s, onSelect: () => setSort(s) })) },
  { label: "Show hidden files", checked: hidden, onSelect: () => setHidden(!hidden) },
];

{at && <ContextMenu x={at.x} y={at.y} items={items} onClose={() => setAt(null)} />}`}
      />
      <H2>What a row can be</H2>
      <ul>
        <li>
          A plain row runs its action and closes the menu. A row without a glyph keeps the glyph's room, so every label
          starts at one edge.
        </li>
        <li>
          A row with <code>checked</code> is on or off. It shows a box where its glyph would be and leaves the menu open,
          so several can be ticked in a row.
        </li>
        <li>
          With <code>radio</code> as well it is one choice among several: it keeps its glyph, the current choice is ticked
          at the end, and choosing closes the menu.
        </li>
        <li>
          <code>shortcut</code> shows the key that does the same, and <code>count</code> a figure at the end.{" "}
          <code>color</code> puts a dot where the glyph would be.
        </li>
        <li>
          <code>sub</code> opens its rows beside the row, one level deep. The submenu is a menu of its own on the body, so
          the first menu's scrolling cannot cut it off.
        </li>
        <li>
          A heading groups the rows under it. With <code>edit</code> it carries a pencil for a group people keep
          themselves, such as bookmarks.
        </li>
        <li>
          Separators at either end, twice in a row or right under a heading are dropped, so a menu put together from parts
          needs no care.
        </li>
      </ul>
      <H2>Rules</H2>
      <ul>
        <li>One menu is open at a time. Opening another closes the first.</li>
        <li>
          It stays inside the window: near an edge it moves back in by its own size, and a submenu opens on the other side
          when there is no room.
        </li>
        <li>A menu over a window closes before the window does: Escape and a press beside it reach the menu first.</li>
        <li>
          Opened with the pointer, the first row holds the focus without showing it: no ring and no wash until a key is
          pressed in the menu. Opened from the keyboard, the ring shows at once.
        </li>
        <li>
          A row that deletes looks like every other row: no separator above it and no red (rule 54). The confirmation it
          opens carries the warning.
        </li>
        <li>
          Opened from a button at a row's end, it takes <code>end</code> and the point from{" "}
          <code>menuPointUnder()</code>, so it lines up with the button's end edge and reaches back over the row.
        </li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>
          <code>role="menu"</code> with <code>menuitem</code>, <code>menuitemcheckbox</code> and{" "}
          <code>menuitemradio</code> rows. A box or a tick is drawn, and the state is in <code>aria-checked</code>.
        </li>
        <li>
          The arrows move through the rows and skip disabled ones. Right opens a submenu and left closes it, mirrored under
          right to left.
        </li>
        <li>
          A choice or Escape gives the focus back to where it was, or to <code>opener</code>.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ContextMenu" />
      <H2>API</H2>
      <PropsTable of="ContextMenu" />
    </>
  );
}

export function MenuBarPage() {
  return (
    <>
      <p className="lead">
        The row of menus in a desktop-style app's head bar, which moves between its menus the way a desktop program does.
      </p>
      <Head file="react/MenuBar.tsx" />
      <Demo name="MenuBarDemo" />
      <Usage
        code={`import { MenuBar, type MenuBarHandle } from "@glimstone/react";

const bar = useRef<MenuBarHandle>(null);
// F10 is the app's key, so the app opens the first menu itself.
onKey("F10", () => bar.current?.open(0));

<MenuBar ref={bar} label="Menu" menus={[{ label: "File", items: fileItems }, { label: "Edit", items: editItems }]} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>Each word opens its menu below it. The rows are the same as a ContextMenu's.</li>
        <li>Delete stands in its menu like any other entry, with no separator above it and no red (rule 54).</li>
        <li>While a menu is open, the pointer on another word opens that one instead, and so do left and right.</li>
        <li>Clicking the open menu's word closes it.</li>
        <li>
          On a narrow screen the bar gives way to one button that lists every menu under its own heading. That button
          belongs to the app.
        </li>
      </ul>
      <H2>Accessibility</H2>
      <ul>
        <li>
          <code>role="menubar"</code> named by its label, one tab stop. Each word is a <code>menuitem</code> with{" "}
          <code>aria-haspopup</code> and <code>aria-expanded</code>.
        </li>
        <li>Left and right move between the words, and down or Enter opens a menu with the focus on its first row.</li>
        <li>Escape closes the menu and puts the focus back on its word.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="MenuBar" />
      <H2>API</H2>
      <PropsTable of="MenuBar" />
    </>
  );
}

export function CheckboxPage() {
  return (
    <>
      <p className="lead">The box for the few places where a switch is the wrong answer.</p>
      <Head file="react/Checkbox.tsx" />
      <Demo name="CheckboxBasic" />
      <Usage
        code={`import { Checkbox } from "@glimstone/react";\n\n<Checkbox label="Don't show again" checked={again} onChange={setAgain} />`}
      />
      <H2>When to use it</H2>
      <ul>
        <li>
          Under a notice that can be switched off, as "Don't show again" (rule 39). A switch there looks like a setting
          that strayed into the notice.
        </li>
        <li>
          In a column of choices that are applied together, such as which columns a list shows, and in a menu row that is
          on or off.
        </li>
        <li>
          Every setting stays a <a href="#/components/toggle">Toggle</a>.
        </li>
      </ul>
      <H2>Rules</H2>
      <ul>
        <li>Drawn, never the system's box. It reads the control radius, held small enough to stay a box.</li>
        <li>Ticked, it fills with the accent and the tick draws itself in the accent's contrast ink. A locked box is grey with a grey tick.</li>
        <li>The whole row is the target, the words as well as the box.</li>
      </ul>
      <H2>Slim</H2>
      <p>
        <code>slim</code> draws the box alone, without the padding and the hover ground, for a row or a cell of a dense
        list whose choices are applied together, such as the files a cleanup removes. The row around it gives the hover,
        and the label is the box's accessible name.
      </p>
      <Demo name="CheckboxSlim" />
      <H2>Behaviour</H2>
      <ContractTable of="Checkbox" />
      <H2>API</H2>
      <PropsTable of="Checkbox" />
    </>
  );
}

export function KbdPage() {
  return (
    <>
      <p className="lead">A key or a key combination, as it is written on the keys. The name is short for keyboard, after the <code>&lt;kbd&gt;</code> element it draws.</p>
      <Head file="react/Kbd.tsx" />
      <Demo name="KbdBasic" />
      <Usage code={`import { Kbd } from "@glimstone/react";\n\n<Kbd>Ctrl+K</Kbd>`} />
      <H2>Rules</H2>
      <ul>
        <li>The words are the app's own, so a German app writes Strg and Entf.</li>
        <li>It is set in the app's type, not the browser's monospace, and sits on the third surface.</li>
        <li>A menu row draws its key with it, at the end of the row.</li>
      </ul>
      <H2>API</H2>
      <PropsTable of="Kbd" />
    </>
  );
}

export function PillPage() {
  return (
    <>
      <p className="lead">One value of a list row: a size, a date or what the row is doing.</p>
      <Head file="react/Pill.tsx" />
      <Demo name="PillTones" />
      <Usage code={`import { Pill } from "@glimstone/react";\n\n<Pill className="glim-num">4.2 GB</Pill>\n<Pill tone="ok">Done</Pill>`} />
      <H2>A pill or a badge</H2>
      <p>
        A <a href="#/components/badge">Badge</a> says something about a row and is coloured to be seen. A pill is one of
        the row's values and stays quiet, so a column of them reads as one column. A state washes it in its colour over
        the second surface, and the words keep the body ink.
      </p>
      <H2>Rules</H2>
      <ul>
        <li>
          <code>glim-num</code> lines figures up, so sizes and percentages in a column do not jitter.
        </li>
        <li>
          <code>state</code> lifts a word that says what the row is doing. <code>ok</code>, <code>warn</code> and{" "}
          <code>fail</code> are the state colours and nothing else.
        </li>
      </ul>
      <H2>In a well</H2>
      <p>
        In a <code>glim-well</code> a pill steps up one surface, so it does not vanish into the ground, and a state
        keeps its wash. A <a href="#/components/sub-card">SubCard</a> has no ground, so a pill in it stays as it is on
        the card.
      </p>
      <Demo name="PillWell" />
      <H2>Behaviour</H2>
      <ContractTable of="Pill" />
      <H2>API</H2>
      <PropsTable of="Pill" />
    </>
  );
}

export function PasswordFieldPage() {
  return (
    <>
      <p className="lead">A field for a secret, with the eye that shows it inside the field.</p>
      <Head file="react/PasswordField.tsx" />
      <Demo name="PasswordFieldBasic" />
      <Usage
        code={`import { PasswordField } from "@glimstone/react";\n\n<PasswordField aria-label={t("password")} value={pw} onChange={(e) => setPw(e.target.value)} text={{ show: t("show"), hide: t("hide") }} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>The eye is a bare glyph in the field's trailing padding, neutral and never the accent. It means look, not act.</li>
        <li>Once the secret shows, a stroke draws itself through the eye. A typed secret stands in dots a little larger and further apart than the font's.</li>
        <li>
          The field is as wide as a plain field in the same column, or takes <code>width</code>. In Vue a template ref
          reaches the input as <code>input</code>, and <code>eyeAttrs</code> go on the eye.
        </li>
        <li>Edge's own eye is switched off, so there is only one.</li>
        <li>
          A secret that is already stored is a row with Change, not an empty field on every visit ("The reveal eye" in the
          design language).
        </li>
      </ul>
      <H2>A new password, typed twice</H2>
      <Demo name="PasswordFieldConfirm" />
      <Code
        code={`<PasswordField\n  confirm\n  onConfirmedChange={setConfirmed}\n  value={pw}\n  onChange={(e) => setPw(e.target.value)}\n  text={componentText(lang).passwordField}\n/>\n<Button label={t("setPassword")} disabled={!confirmed} onClick={save} />`}
      />
      <ul>
        <li>
          With <code>confirm</code>, a second field with its own label stands under the first from the start, and
          empties when the first is emptied. A slip of the finger then never becomes a password nobody can sign in
          with. Where the password may stay empty, <code>optional</code> lets two empty fields agree.
        </li>
        <li>The empty second field asks for the password again in words, so it never reads as a secret already typed.</li>
        <li>
          While the second field holds something other than the first, a line under it says the passwords do not match.
          The field carries <code>aria-invalid</code>, the line is its description and a screen reader hears it politely.
        </li>
        <li>
          The action that sets the password waits for <code>onConfirmedChange</code> to say true:{" "}
          <code>@confirmed-change</code> in Vue.
        </li>
        <li>
          Both fields fill in as <code>new-password</code>, so a password manager offers a new one, and the second field
          keeps the first one's width.
        </li>
        <li>
          The label, the line and the eye's words come in all 42 languages from <code>componentText(lang).passwordField</code>.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="PasswordField" />
      <H2>API</H2>
      <PropsTable of="PasswordField" />
    </>
  );
}

export function TextFieldPage() {
  return (
    <>
      <p className="lead">A line of text and a few lines of text, borderless and filled.</p>
      <Head file="react/TextField.tsx" />
      <Demo name="TextFieldBasic" />
      <Usage
        code={`import { TextArea, TextField } from "@glimstone/react";

<TextField label={t("name")} width="wide" value={name} onChange={(e) => setName(e.target.value)} />
<TextArea label={t("notes")} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>Focus never draws a ring. The fill and the caret say where the typing goes (rule 14).</li>
        <li>
          A field beside its name stands in a <a href="#/components/field-row">FieldRow</a>, which names it (rule 35).
          A text area keeps its name above it, because it needs the column's width.
        </li>
        <li>A text area starts three lines tall and grows with its text up to ten, then scrolls. It has no grip in its corner.</li>
        <li>
          Four widths and the column: <code>short</code> for a port or a time, <code>medium</code> for a word,{" "}
          <code>wide</code> for a line of text, <code>grow</code> for what a row has left, and <code>fill</code> for the
          whole column. <code>PasswordField</code>, <code>CopyField</code> and <code>PathField</code> take the same{" "}
          <code>width</code>, and any other wrapper the class <code>glim-field--wide</code> and its siblings.
        </li>
        <li>
          <code>mono</code> sets a path or a token in monospace.
        </li>
      </ul>
      <H2>What goes into a text area</H2>
      <p>
        A field for several lines rarely explains itself. The <code>placeholder</code> shows an example while it is
        empty, and <code>hint</code> says the rest. The label then stands over the field with the hint in the (i) beside
        it. Keep the label to a word or two, such as Patterns.
      </p>
      <Demo name="TextAreaTexts" />
      <H2>A value the field cannot take</H2>
      <p>
        <code>error</code> on a <code>TextField</code>, a <code>TextArea</code>, a <code>PasswordField</code> or a{" "}
        <code>NumberField</code> says why its value cannot stand, such as a port above 65535 or an empty name. The field
        takes the fault wash and <code>aria-invalid</code>, and a line under it says why, as the last of its descriptions.
        It stays until the value is fixed, and the focus stays in the field meanwhile. An app's own field draws the same
        line with <code>FieldError</code>.
      </p>
      <p>
        It answers a value, not an action. An action that fails, a save the server refused or a target that is gone,
        answers with a toast and a shake of the control that sent it ("Failure feedback" in the design language).
      </p>
      <Demo name="FieldErrors" />
      <H2>Behaviour</H2>
      <ContractTable of="TextField" />
      <ContractTable of="fieldError" />
      <H2>API</H2>
      <PropsTable of="TextField" />
      <H2>TextArea</H2>
      <PropsTable of="TextArea" />
    </>
  );
}

export function FieldRowPage() {
  return (
    <>
      <p className="lead">One labelled row of a card or a window: the name at its start, the control at its end.</p>
      <Head file="react/FieldRow.tsx" />
      <Demo name="FieldRowBasic" />
      <Usage
        code={`import { FieldRow, Toggle } from "@glimstone/react";

<FieldRow label={t("notify")} hint={t("notifyHint")}>
  <Toggle checked={notify} onChange={setNotify} />
</FieldRow>
<FieldRow label={t("lastRun")} value={lastRun} />`}
      />
      <p>A control can take its own row away, as a reset does once there is nothing left to reset.</p>
      <Demo name="FieldRowReset" />
      <H2>A short number</H2>
      <p>
        A row with <code>short</code> holds a number of a few digits. Its field stays narrow while the others share the
        width of the widest, since "30 days" in a field as wide as a path looks as if something were missing.
      </p>
      <Demo name="FieldRowShort" />
      <H2>A group of rows</H2>
      <p>
        <code>FieldRowGroup</code> gives the rows in it one column for their names, as wide as the longest, so fields
        that grow start at one edge. The rows stand directly in it. Below 600px they wrap on their own again.
      </p>
      <Demo name="FieldRowGroup" />
      <p>
        <code>columns={2}</code> sets two columns of rows side by side, each lining up its own names, and{" "}
        <code>wide</code> lets a row span both.
      </p>
      <Demo name="FieldRowColumns" />
      <H2>Rules</H2>
      <ul>
        <li>
          The label names the control, so <code>Toggle</code>, <code>Selector</code>, <code>Select</code>,{" "}
          <code>TextField</code>, <code>TextArea</code>, <code>GlyphField</code>, <code>PasswordField</code>,{" "}
          <code>NumberField</code>, <code>CopyField</code>, <code>PathField</code>, <code>Slider</code> and{" "}
          <code>Combobox</code> need no <code>label</code> of their own there. An app's own
          control asks <code>useFieldName</code> for it.
        </li>
        <li>A field that takes text fills what the name leaves, up to 24rem and short of a 9rem column for the names, so the fields of a card start on one line. A short field keeps its width.</li>
        <li>Only where a name and the smallest field do not fit side by side does the field drop under the name, and there it takes the whole line.</li>
        <li>A row with a switch is one target: a press anywhere on it flips the switch.</li>
        <li>Several controls stand together at the row's end, and in a FieldRowGroup one with <code>width="grow"</code> takes all the room the names leave.</li>
        <li>On a phone the fields of a group stand either all beside their names or all under them.</li>
        <li>A click on the label focuses a field and flips a switch, as a real label does. A selector stays as it is.</li>
        <li>
          <code>hint</code> is the "(i)" beside the name (rule 8). Words in other markup, such as a quiet "optional", go
          into <code>drawn</code> in React and the <code>label</code> slot in Vue; the <code>label</code> stays the name.
        </li>
        <li>
          With only a <code>value</code> the row shows it as a <a href="#/components/pill">Pill</a>, in its{" "}
          <code>tone</code>.
        </li>
        <li>Where the row is too narrow for both, the control moves under the name and keeps the row's end (rule 35).</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="FieldRow" />
      <H2>API</H2>
      <PropsTable of="FieldRow" />
    </>
  );
}

export function PathFieldPage() {
  return (
    <>
      <p className="lead">A path to type, and a button beside it that asks the app for one.</p>
      <Head file="react/PathField.tsx" />
      <Demo name="PathFieldBasic" />
      <Usage
        code={`import { PathField } from "@glimstone/react";

<PathField label={t("target")} value={path} onChange={setPath} pick={openFolderPicker} text={{ pick: t("choose") }} />`}
      />
      <H2>The picker is the app's</H2>
      <p>
        GlimStone does not know where an app's folders come from. <code>pick</code> is handed the path in the field and
        answers with a path, or with nothing when the person left, and it may take its time. Most apps open a{" "}
        <a href="#/components/window">Window</a> with a <a href="#/components/tree">Tree</a>, as this demo does.
      </p>
      <p>
        An app that can list its folders passes <code>folders</code> instead, and the button opens the house{" "}
        <a href="#/components/folder-window">FolderWindow</a> at the path in the field, as the Backups row does.
      </p>
      <H2>Rules</H2>
      <ul>
        <li>The path is set in monospace, and the field takes the focus back once the picker has answered.</li>
        <li>The button is an ordinary icon button that follows the label mode. <code>glyph</code> swaps the open folder for a file.</li>
        <li>With less than 20rem of room, or with <code>compact</code>, the button shows its glyph alone and leaves the room to the path.</li>
        <li><code>error</code> draws the same line a text field does, under the field and its button.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="PathField" />
      <H2>API</H2>
      <PropsTable of="PathField" />
    </>
  );
}

export function FolderWindowPage() {
  return (
    <>
      <p className="lead">
        The window for a folder that has to exist, walked to instead of typed, so a typo cannot turn into a job that
        copies nothing. The app lists its folders, and the window hands back the one somebody stands in.
      </p>
      <Head file="react/FolderWindow.tsx" />
      <Demo name="FolderWindowBasic" />
      <Usage
        code={`import { FolderWindow } from "@glimstone/react";
import { componentText } from "@glimstone/core";

{open && (
  <FolderWindow
    path={field}
    browse={(path, hidden) => api.get("/folders", { path, hidden })}
    makeFolder={(parent, name) => api.post("/folders", { parent, name }).then((r) => r.path)}
    places={drives.map((d) => ({ path: d.path, label: d.label, mark: <IconDrive />, whole: !d.attached }))}
    showHidden={showHidden}
    onShowHiddenChange={setShowHidden}
    text={componentText(lang).folderWindow}
    onPick={(path) => { setOpen(false); setField(path); }}
    onClose={() => setOpen(false)}
  />
)}`}
      />
      <H2>What the app passes in</H2>
      <ul>
        <li>
          <code>browse</code> lists one folder: its <code>path</code>, the <code>parent</code> one level up, its{" "}
          <code>entries</code> and, where the app names the start of a path otherwise, how it reads as{" "}
          <code>shown</code>. An empty path asks for the top of the tree. A rejection's message is shown as it is, and a
          rejection with <code>FolderNoAnswer</code> names the place that did not answer and offers Try again.
        </li>
        <li>
          <code>makeFolder</code> makes one folder and answers with its path. Without it there is no New folder row.
        </li>
        <li>
          <code>places</code> are the drives and remotes the tree cannot be walked to, as tiles above the search. A
          place marked <code>whole</code>, such as a drive that is not plugged in, is handed over as it is. A path on a
          place known by an id, such as <code>nas:</code>, reads by the place's label in the band.
        </li>
        <li>
          <code>showHidden</code> turns on the switch at the start of the foot. The app keeps its state, usually for
          every folder window at once, and hears each flip in <code>onShowHiddenChange</code>.
        </li>
      </ul>
      <H2>Rules</H2>
      <ul>
        <li>
          The Selected band on top names the folder the button would hand over. Every folder on its way is a link that
          opens it, and the last one stands bold.
        </li>
        <li>
          The window wears a card's frame and notch. The search heads the list, 28px above it like every other part, and
          narrows the open folder. It empties when another folder opens.
        </li>
        <li>One level up leads the list and New folder ends it, so the list reads top to bottom like the tree.</li>
        <li>
          While a folder is read, the band names it at once and the list says so, so the folder just left never passes
          for the new one. Use this folder waits meanwhile, and at the top of the tree.
        </li>
        <li>A start that cannot be listed, often a path from another machine, opens the top instead of an error.</li>
      </ul>
      <p>
        A <a href="#/components/path-field">PathField</a> opens the window by itself when it is given{" "}
        <code>folders</code> in place of <code>pick</code>.
      </p>
      <H2>Behaviour</H2>
      <ContractTable of="FolderWindow" />
      <H2>API</H2>
      <PropsTable of="FolderWindow" />
    </>
  );
}

export function TreePage() {
  return (
    <>
      <p className="lead">A hierarchy to walk through, such as the folders of a picker, loaded as it opens.</p>
      <Head file="react/Tree.tsx" />
      <Demo name="TreeBasic" />
      <Usage
        code={`import { Tree } from "@glimstone/react";

<Tree label={t("folders")} load={listFolder} defaultOpen={["/mnt"]} value={chosen} onChange={setChosen} onActivate={take} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          <code>load</code> is asked for the children of a row the first time it opens, and for the top with{" "}
          <code>null</code>. It may be async, and a list that failed is asked for again on the next opening.
        </li>
        <li>
          This is the one thing that opens in place (rule 26), because the rows are what it is for: a fold hides a part of
          a page, and a tree's rows are the content being walked through.
        </li>
        <li>The chosen row is filled with the accent. Double click and Enter report the row as acted on, for a picker that takes it at once.</li>
        <li>A row gets the glyph it names, and <code>openGlyph</code> while it is open.</li>
        <li>It draws no ground of its own, so it goes into a <code>glim-well</code> or a card as it is.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Tree" />
      <H2>API</H2>
      <PropsTable of="Tree" />
    </>
  );
}

export function RowMarkPage() {
  return (
    <>
      <p className="lead">The round mark on a row picked for an action on many.</p>
      <Head file="react/RowMark.tsx" />
      <Demo name="RowMarkBasic" />
      <Usage code={`import { RowMark } from "@glimstone/react";\n\n<RowMark on={picked.has(file.id)} />`} />
      <H2>Rules</H2>
      <ul>
        <li>
          Picking rows for a bulk action is this mark, never a <a href="#/components/checkbox">Checkbox</a> (rule 39).
          Round, so the two do not read as one control.
        </li>
        <li>Show it once something in the list is picked or while the pointer is over the row, in the glyph's place.</li>
        <li>On, it fills with <code>--accent</code>, so in a row with a rainbow position it takes that hue.</li>
        <li>The mark is a picture. The row says it is picked, with <code>aria-selected</code>.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="RowMark" />
      <H2>API</H2>
      <PropsTable of="RowMark" />
    </>
  );
}

export function ListGroupPage() {
  return (
    <>
      <p className="lead">A heading in a list that gathers the items below it: it folds them away, says how they stand and starts them together.</p>
      <Head file="react/ListGroupHead.tsx" />
      <Demo name="ListGroupBasic" />
      <Usage
        code={`import { groupRows, moveRows, dropRows, reorderList } from "@glimstone/core";
import { ListGroupHead, ListRow } from "@glimstone/react";

const rows = groupRows(items, groups, folded);
// reorderList(list, { hold: true, takes, onMove, onDrop, onRest }) moves the rows

<ul ref={list}>
  {rows.map((row) =>
    row.kind === "head" ? (
      <ListGroupHead name={group.name} items={states} folded={folded.has(group.id)} onFold={fold} hue={group.hue} action={run} menu={more} />
    ) : (
      <li><ListRow name={row.id} /></li>
    ),
  )}
</ul>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>The heading is one of the list's own items, so it is held and carried like the rest and takes its items along.</li>
        <li>A press arms the drag by holding still, with the mouse too, so a short click on a row stays a click.</li>
        <li>An item let go on a heading goes to the top of that group, and the heading rings in its hue while the item is over it.</li>
        <li>An item that rests on a folded heading for half a second opens the group.</li>
        <li>A group with a colour of its own wears it with the rainbow look off too, through <code>glim-hue-own</code>.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ListGroupHead" />
      <H2>API</H2>
      <PropsTable of="ListGroupHead" />
    </>
  );
}

export function HueChoicePage() {
  return (
    <>
      <p className="lead">The colour of an item somebody marks: none, one of the palette's eight, or one mixed in the colour picker.</p>
      <Head file="react/HueChoice.tsx" />
      <Demo name="HueChoiceBasic" />
      <Usage code={`import { HueChoice } from "@glimstone/react";

<HueChoice label={t("colour")} value={group.hue} onChange={setHue} />`} />
      <H2>Rules</H2>
      <ul>
        <li>The palette discs take the palette's own variables, so they follow the colour mode and a palette picked under Look.</li>
        <li>A palette colour is stored by its name, a mixed one as <code>#rrggbb</code>. <code>hueStyle</code> turns either into the hue variables of the item that wears it.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="HueChoice" />
      <H2>API</H2>
      <PropsTable of="HueChoice" />
    </>
  );
}

export function AccentChoicePage() {
  return (
    <>
      <p className="lead">The accent of the Look page: the device's own colour, the eight presets as examples, or a colour of one's own from the colour picker.</p>
      <Head file="react/AccentChoice.tsx" />
      <Demo name="AccentChoiceBasic" />
      <Usage code={`import { AccentChoice } from "@glimstone/react";

<AccentChoice label={t("accent")} value={look.accent} onChange={setAccent} />`} />
      <H2>Rules</H2>
      <ul>
        <li>The presets are fixed examples. A press chooses one, and the way back to the default is a press on Sunflower, so the row has no reset.</li>
        <li>A colour of one's own comes from the swatch after the presets, which opens the colour picker and then shows and names that colour.</li>
        <li>The wand stands first only where the app hands the core a colour with <code>setSystemAccent()</code>, and choosing it stores the word <code>system</code>.</li>
        <li>The value is what <code>applyAccent()</code> takes, so the app stores it and applies it as it did before.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="AccentChoice" />
      <H2>API</H2>
      <PropsTable of="AccentChoice" />
    </>
  );
}

export function ColorChoicePage() {
  return (
    <>
      <p className="lead">A colour an app lets somebody change from its own default, such as a line of a speed graph. One swatch opens the colour picker, and Reset colour brings the default back.</p>
      <Head file="react/ColorChoice.tsx" />
      <Demo name="ColorChoiceBasic" />
      <Usage code={`import { ColorChoice, FieldRow } from "@glimstone/react";

<FieldRow label={t("downloadLine")}>
  <ColorChoice defaultValue="#1d99f3" value={graph.download} onChange={(download) => save({ download })} />
</FieldRow>`} />
      <H2>Rules</H2>
      <ul>
        <li>It stands in a <code>FieldRow</code> and takes the row's label as the swatch's name, with the colour after it.</li>
        <li>The setting holds nothing while the default stands. Applying the default in the picker hands back nothing too, so a default the app changes later reaches everybody who never chose a colour.</li>
        <li>Reset colour shows only while another colour is in force. A button that does nothing would sit beside every untouched swatch.</li>
        <li>For a line of a graph, take <code>LineColorChoice</code>, the same row of swatches as the accent. For a colour from the palette, with no colour as a choice, take <code>HueChoice</code>. For the accent and the ground tone, take <code>AccentChoice</code> and <code>ToneChoice</code>.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ColorChoice" />
      <H2>API</H2>
      <PropsTable of="ColorChoice" />
    </>
  );
}

export function LineColorChoicePage() {
  return (
    <>
      <p className="lead">The colour of one line of a graph, picked in the same row as the accent: the line's default as a ring, the eight presets, and a colour of one's own.</p>
      <Head file="react/LineColorChoice.tsx" />
      <Demo name="LineColorChoiceBasic" />
      <Usage code={`import { FieldRow, LineColorChoice } from "@glimstone/react";

<FieldRow label={t("downloadLine")}>
  <LineColorChoice label={t("downloadLine")} defaultValue={lines.download} value={graph.download} onChange={(download) => save({ download })} />
</FieldRow>`} />
      <H2>Rules</H2>
      <ul>
        <li>The first swatch is the line's default, drawn as a ring in its colour, since that colour is often one of the presets beside it.</li>
        <li>The setting holds nothing while the default stands, and the ring hands back nothing. Applying the default in the picker does the same, so a default the app changes later reaches everybody who never chose a colour.</li>
        <li>Each line of a graph gets a row of its own, one under the other, with its label before it as the accent row has.</li>
        <li>For one colour that has no presets worth offering, take <code>ColorChoice</code>.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="LineColorChoice" />
      <H2>API</H2>
      <PropsTable of="LineColorChoice" />
    </>
  );
}

export function ToneChoicePage() {
  return (
    <>
      <p className="lead">The ground tone of the Look page: the hue every surface leans toward. It follows the accent until one of the eight presets or a colour of one's own is picked.</p>
      <Head file="react/ToneChoice.tsx" />
      <Demo name="ToneChoiceBasic" />
      <Usage code={`import { ToneChoice } from "@glimstone/react";
import { applyTone } from "@glimstone/core";

<ToneChoice label={t("tone")} value={look.tone} onChange={(tone) => { setTone(tone); applyTone(tone); }} />`} />
      <H2>Rules</H2>
      <ul>
        <li>The ring stands first and is the accent. While it is checked the stone follows the accent, so a new accent tints the surfaces with it.</li>
        <li>A preset or a colour of one's own gives the stone that hue and leaves the accent alone, so a yellow accent can sit on blue-grey stone.</li>
        <li>The strength is a setting of its own, <code>applyToneStrength()</code> with neutral, soft or strong, drawn as a selector beside the row. Neutral leaves the stone grey whatever the tone.</li>
        <li>The text keeps its contrast on every tone at every strength. The tint changes the hue and leaves the lightness where it was.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ToneChoice" />
      <H2>API</H2>
      <PropsTable of="ToneChoice" />
    </>
  );
}

export function LanguagePickerPage() {
  return (
    <>
      <p className="lead">The language of the Look page, first on the tab: every language the app speaks, each by its own name and with its flag.</p>
      <Head file="react/LanguagePicker.tsx" />
      <Demo name="LanguagePickerBasic" />
      <Usage code={`import { LANGUAGES } from "@glimstone/core";
import { LanguagePicker } from "@glimstone/react";
import "@glimstone/core/flags.css";

// An app with fewer dictionaries than GlimStone passes the ones it has.
const languages = LANGUAGES.filter((language) => language.value in dictionaries);
<FieldRow label={t("language")}>
  <LanguagePicker languages={languages} value={lang} onChange={setLang} width="hug" />
</FieldRow>
<FieldRow label={text.label} hint={text.hint}>
  <RegionPicker lang={locale} text={text} value={look.region} onChange={setRegion} width="hug" />
</FieldRow>`} />
      <H2>Rules</H2>
      <ul>
        <li>The list has no Automatic entry. The app resolves the browser's language to the nearest one it speaks before its first screen and passes that, so the field always names the language on screen.</li>
        <li>Each language is named in its own words, so somebody who cannot read the screen still finds theirs. Catalan, Galician and Basque carry the flags of their regions instead of Spain's.</li>
        <li>Language and region stand one under the other and take the same width: both as wide as what they show with <code>width="hug"</code>, or both the select field's width.</li>
        <li>The flags are flag-icons' drawings through <code>@glimstone/core/flags.css</code>, one file a flag, the same sheet as the region's. Without it each flag stays its emoji, which Windows draws as two letters.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="LanguagePicker" />
      <H2>API</H2>
      <PropsTable of="LanguagePicker" />
    </>
  );
}

export function RegionPickerPage() {
  return (
    <>
      <p className="lead">The region of the Look page: the country whose way of writing dates, times and numbers the app follows, apart from the language it speaks.</p>
      <Head file="react/RegionPicker.tsx" />
      <Demo name="RegionPickerBasic" />
      <Usage code={`import { RegionPicker } from "@glimstone/react";
import { componentText, regionLocale } from "@glimstone/core";
import "@glimstone/core/flags.css";

const text = componentText(lang).region;
<FieldRow label={text.label} hint={text.hint}>
  <RegionPicker lang="en-GB" text={text} value={look.region} onChange={setRegion} />
</FieldRow>

// Everything that formats or sorts keys on the locale, not the language.
const locale = regionLocale("en-GB", look.region);`} />
      <H2>Rules</H2>
      <ul>
        <li>Automatic stands first and is in force while the setting is untouched. It names the country it found: the first browser language in the app's language that names one, else the country of the app's own locale for that language.</li>
        <li>The language list has no Automatic entry, and this one does: a region that follows the browser changes when the browser does, a country picked by hand never does.</li>
        <li>A cache keyed on the language keys on the locale too, or a sorted list or a formatter keeps the old region after a change.</li>
        <li>Every country has its flag, and Automatic carries the flag of the country it found. The drawings are flag-icons', one file a flag, through <code>@glimstone/core/flags.css</code>. Without that sheet each flag stays its emoji, which Windows draws as two letters.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="RegionPicker" />
      <H2>API</H2>
      <PropsTable of="RegionPicker" />
    </>
  );
}

export function SpeedUnitChoicePage() {
  return (
    <>
      <p className="lead">The choice between MB/s and Mbit/s, for the look card, directly under the language.</p>
      <Head file="react/SpeedUnitChoice.tsx" />
      <Demo name="SpeedUnitChoiceBasic" />
      <Usage code={`import { RateField, SpeedUnitChoice } from "@glimstone/react";
import { componentText, formatRate } from "@glimstone/core";

const text = componentText(lang);
<SpeedUnitChoice value={look.speed} onChange={setSpeed} text={text.speedUnit} />

// Every speed and every limit takes the choice, and the limit is KB/s either way.
formatRate(job.bytesPerSecond, locale, look.speed);
<RateField speed={look.speed} value={limitKb} onChange={setLimitKb} text={text.rateField} />`} />
      <H2>Rules</H2>
      <ul>
        <li>The app keeps the choice with its other look settings and starts on bytes. An app that shows no speed leaves the row out.</li>
        <li>Mbit/s is written alike in every language and counts in steps of 1000. The megabyte is written as the language writes it, such as Mo/s in French, and counts in steps of 1024.</li>
        <li>The size of a file or a disk stays in bytes, whatever the choice.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="SpeedUnitChoice" />
      <H2>API</H2>
      <PropsTable of="SpeedUnitChoice" />
    </>
  );
}

export function ListRowPage() {
  return (
    <>
      <p className="lead">One row of a list: its tile and name, its badges, and at its end one quiet action and a More button for the rest.</p>
      <Head file="react/ListRow.tsx" />
      <Demo name="ListRowBasic" />
      <Usage
        code={`import { ListRow, Pill } from "@glimstone/react";

<ListRow
  name={job.name}
  tip={job.note}
  onClick={() => open(job)}
  tile={<IconFolder />}
  badges={<Pill>{job.size}</Pill>}
  status={job.failed ? { tone: "fail", label: t("failed") } : undefined}
  action={{ label: t("run"), labelKey: "run", onClick: () => run(job) }}
  menu={{
    label: t("more"),
    items: [
      { label: t("pause"), glyph: <IconPause />, onSelect: () => pause(job) },
      { label: t("edit"), glyph: <IconPencil />, onSelect: () => edit(job) },
      { label: t("delete"), glyph: <IconTrash />, onSelect: () => askToDelete(job) },
    ],
  }}
/>`}
      />
      <H2>States</H2>
      <p>
        A row that runs shows a dot in the accent that pulses while the motion setting allows it. A row that rests, such
        as one that is paused, not run yet or waiting for a drive, shows a quiet dot, and an (i) beside the words says why
        where that helps. The action's bubble says what it does, and a greyed action says why it is greyed. On a narrow row
        the badges and the status move to a line of their own under the name instead of going.
      </p>
      <Demo name="ListRowStates" />
      <H2>Delete in view</H2>
      <p>
        In a list whose rows people remove all the time, such as downloads or collected links, Delete also stands in view
        as a glyph between the action and the More button. It takes the action's quiet fill and never the fault
        colour, and the confirmation it opens says what goes. <code>remove</code> takes the same shape as{" "}
        <code>action</code>.
      </p>
      <Demo name="ListRowRemove" />
      <H2>In a window</H2>
      <p>
        In a window, a toast, a popover, a hover card and a floating panel the buttons around the More button stand on a
        fill, and a bare glyph among them hardly reads as a button. There it wears the action's fill, at rest and on the
        lit row, and fills with the accent under the pointer as the action does.
      </p>
      <Demo name="ListRowWindow" />
      <H2>Rules</H2>
      <ul>
        <li>
          A row shows one action, the one people come for, as a quiet button. Every other action goes into the menu of
          the More button at its end. Both stay in view, with a mouse and on a touch screen alike (rule 6).
        </li>
        <li>
          The More button is a glyph with "More" as its tip and its name, since every row repeats it. It stands bare on a
          card and on the action's fill in a window (rule 38). Its menu lines up with the button's end edge.
        </li>
        <li>
          Delete is an entry of that menu like the others: no separator above it and no red (rule 54). It opens the
          confirmation, which says what goes. Where rows are removed all the time, <code>remove</code> keeps Delete in
          view as a glyph between the action and the More button, in the same quiet fill.
        </li>
        <li>
          How the row stands is a <code>status</code>: a small mark in the state colour with neutral words. A row that is
          fine shows nothing. A job's last runs go in <code>runs</code> as a <code>RunStrip</code>, just before the More
          button.
        </li>
        <li>The whole row lights up under the pointer, and the tile fills with the accent ("Lists").</li>
        <li>A click handler makes the whole row the way into its object, with Enter and Space. A press on one of its buttons, its menu or its "(i)" stays there.</li>
        <li>
          <code>actions</code> holds a control of the row's own, such as its switch, and it stays in view as well.
          Buttons go in <code>action</code> and <code>menu</code>.
        </li>
        <li>Rows in a list share one height, so a long name ends in an ellipsis.</li>
        <li>Below 600px the badges go and the name keeps the room. Below 640px the action shows its glyph alone.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ListRow" />
      <H2>API</H2>
      <PropsTable of="ListRow" />
    </>
  );
}

export function ConnectionRowPage() {
  return (
    <>
      <p className="lead">A service or an account the app is connected to, as one compact row with its logo, its state and its buttons.</p>
      <Head file="react/ConnectionRow.tsx" />
      <Demo name="ConnectionRowBasic" stacked />
      <Usage
        code={`import { ConnectionRow } from "@glimstone/react";
import { VPN_MARKS } from "@glimstone/core/vpnMarks";

<ConnectionRow
  name={vpn.name}
  mark={VPN_MARKS[vpn.provider] ?? <IconShield />}
  status={t("vpn.leavesIn", { place: vpn.place })}
  test={{ busy: testing, tone: verdict && (verdict.ok ? "ok" : "danger"), title: verdict?.said }}
  actions={[{ id: "mount", label: t("mount"), labelKey: "mount", glyph: <IconLink />, busy: mounting, onClick: mount }]}
  text={{ test: t("test"), edit: t("edit"), remove: t("remove") }}
  onTest={test}
  onEdit={edit}
  onRemove={remove}
  removeAsk={{}}
  removeHint={t("vpn.usedBy", { jobs: vpn.jobs.join(", ") })}
/>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          The tile at the start is as tall as the row. A brand's mark from a catalog stands on its own colour, as its
          tile in a picker does under the pointer, and one of the app's glyphs stands on the accent.
        </li>
        <li>
          <code>status</code> is one quiet line, such as who is signed in or where the traffic leaves. A state that is
          not the normal case goes in <code>badges</code>, a slot in Vue, after the name (rule 33). A badge takes the
          buttons' height and keeps a ground no button has, so it never passes for one. The children, the default slot
          in Vue, add more quiet lines.
        </li>
        <li>
          Test, Edit and Remove stand at the end in that order, each only where its handler is passed, and show their
          glyphs alone below 640px. They wear the package's check, pencil and bin, whatever the app's resolver would give
          for their keys. They stand as buttons of their own rather than in a More menu (rule 6), because the
          outcome of a test has to be seen.
        </li>
        <li>
          <code>test</code> works like a window's test action: <code>busy</code> while it runs, then <code>tone</code>{" "}
          <code>ok</code> or <code>danger</code> and a <code>title</code> with what it found. The label stays, so the
          button keeps its width, and a check or a cross says the outcome without the colour. A failed test shakes the
          button ("Failure feedback").
        </li>
        <li>
          <code>actions</code> adds buttons of the app's own, such as Mount and Unmount for a remote share, to the same
          row. Each brings its <code>label</code>, <code>labelKey</code> and <code>glyph</code>, as a window's action
          does, and reports on itself like the test, with <code>busy</code>, <code>tone</code> and <code>title</code>.
          They stand first, in the order given, so Test, Edit and Remove keep their places at the end, and below 640px
          they show their glyphs alone too. <code>labelKeys</code> stays for the three built-in buttons. Vue takes the
          same prop rather than a slot, so the row keeps the order, the narrow rule and the outcome glyphs for every
          button in all four packages.
        </li>
        <li>
          <code>removeAsk</code> makes Remove ask on the first press (rule 58), and <code>removeHint</code> says in its
          bubble what goes with the connection. An empty <code>removeAsk</code> asks "Really remove?", and{" "}
          <code>question</code> takes the app's own words. An action of the app's asks the same way with{" "}
          <code>ask</code>, such as Sign out.
        </li>
        <li>
          Rows stand in a card one under the other. The row has the well's surface and no shadow, so a card holds as many
          as it needs (rule 1).
        </li>
      </ul>
      <H2>Targets</H2>
      <p>
        A page of storage targets offers the ways to add one as tiles above a list of what is saved. Each row says
        whether it is connected and where it leads, and a target that reports its space shows how full it is.
      </p>
      <Demo name="ConnectionRowTargets" stacked />
      <Usage
        code={`import { componentText, connectionPlace, EMPTY_ART } from "@glimstone/core";
import { ConnectionRow, Meter } from "@glimstone/react";

const words = componentText(lang);

<div className="glim-choice-grid">
  <button type="button" className="glim-choice glim-choice--stacked" onClick={addCloud}>
    <span className="glim-choice-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EMPTY_ART["empty-cloud"] }} />
    <span>
      <span className="glim-choice-title">{t("cloud")}</span>
      <span className="glim-choice-sub">{t("cloudSub")}</span>
    </span>
  </button>
</div>

<div className="glim-connection-list">
  <ConnectionRow
    name={target.name}
    mark={STORAGE_MARKS[target.provider] ?? <IconServer />}
    status={connectionPlace(target.url)}
    state={check.ok ? "ok" : check.unchecked ? "unchecked" : "fail"}
    stateText={words.connectionRow}
    test={{ busy: checking, tone: check.ok ? "ok" : undefined }}
    text={{ test: t("test"), edit: t("edit"), remove: t("remove") }}
    onTest={test}
    onEdit={edit}
    onRemove={remove}
  >
    {usage && <Meter space={usage} label={t("spaceOn", { name: target.name })} text={words.spaceMeter} />}
  </ConnectionRow>
</div>`}
      />
      <ul>
        <li>
          <code>state</code> puts a badge at the top right: <code>ok</code> says Connected, <code>unchecked</code> Not
          checked, <code>fail</code> Not connected, and <code>warn</code> a limit the app names in{" "}
          <code>stateLabel</code>, such as Only through the relay. <code>stateText</code> takes the words from{" "}
          <code>componentText(lang).connectionRow</code>. A badge of the app's own in <code>badges</code> stands before
          it. Once a check has found the target, <code>test.tone</code> <code>"ok"</code> turns Test green as well.
        </li>
        <li>
          <code>status</code> says only where the target leads. <code>connectionPlace()</code> cuts an address down to
          its host and port, so two rows are told apart at a glance. Raw settings never go in a row. Why a check failed
          goes in a quiet line of its own under it.
        </li>
        <li>
          A target that knows its space passes a space <a href="#/components/meter">Meter</a> as a child, which says what
          is used and what is free under the bar.
        </li>
        <li>
          Rows in <code>.glim-connection-list</code> stand at least 7rem tall with their content in the middle, so a row
          without a space meter is as tall as one with it and the colour bands at the start line up down the card.
        </li>
        <li>
          The ways to add a target are stacked choice tiles in a <code>.glim-choice-grid</code>: a{" "}
          <code>button.glim-choice.glim-choice--stacked</code> each, with its house picture from <code>EMPTY_ART</code>{" "}
          (<code>empty-shares</code>, <code>empty-cloud</code>, <code>empty-storage</code>, <code>empty-protocol</code>{" "}
          and <code>empty-drives</code>) over its title and one line. The drive's tile stands only where the app can
          register a drive, as on Windows.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ConnectionRow" />
      <H2>API</H2>
      <PropsTable of="ConnectionRow" />
    </>
  );
}

export function IconButtonPage() {
  return (
    <>
      <p className="lead">A glyph in a square, in every label mode, for a row that keeps its text.</p>
      <Head file="react/IconButton.tsx" />
      <Demo name="IconButtonBasic" />
      <Usage code={`import { IconButton } from "@glimstone/react";\n\n<IconButton tip={t("copy")} glyph={<IconCopy />} onClick={copy} />`} />
      <H2>When to use it</H2>
      <ul>
        <li>
          For the buttons of a list row or a dense toolbar, where words would push out the row's own text. Every other
          button with one action stays a <a href="#/components/button">Button</a> with <code>variant="icon"</code>,
          which follows the label mode (rule 13).
        </li>
        <li>
          It has no ground. The glyph takes the accent under the pointer and the square stays clear (rules 38 and 40).
        </li>
        <li>
          <code>href</code> makes it a link in the same square. <code>pressed</code> makes it a button that stays on or
          off, which the accent washes while it is on.
        </li>
        <li>
          <code>absent</code> holds the place of a button a row does not have, so the others stay where they are in
          every row.
        </li>
        <li>
          <a href="#/components/icon-tip-button">IconTipButton</a> stays the bare control for a box the caller draws itself.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="IconButton" />
      <H2>API</H2>
      <PropsTable of="IconButton" />
    </>
  );
}

export function GlyphFieldPage() {
  return (
    <>
      <p className="lead">A field with a glyph inside it, such as a filter or a search.</p>
      <Head file="react/GlyphField.tsx" />
      <Demo name="GlyphFieldBasic" />
      <Usage code={`import { GlyphField } from "@glimstone/react";\n\n<GlyphField label={t("filter")} glyph={<IconSearch />} value={query} onChange={(e) => setQuery(e.target.value)} />`} />
      <H2>Rules</H2>
      <ul>
        <li>The box is the field: it is filled, it steps up the ramp while the field has focus, and a click on the glyph reaches the field (rule 14).</li>
        <li>
          <code>after</code>, a slot in Vue, holds controls inside the box, such as a clear button. They stay out of the
          field's name.
        </li>
        <li>It takes the widths of a text field, and a FieldRow names it.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="GlyphField" />
      <H2>API</H2>
      <PropsTable of="GlyphField" />
    </>
  );
}

export function GlyphTilePage() {
  return (
    <>
      <p className="lead">A small holder for a glyph at the start of a row or beside a name.</p>
      <Head file="react/GlyphTile.tsx" />
      <Demo name="GlyphTileBasic" />
      <Usage code={`import { GlyphTile } from "@glimstone/react";\n\n<GlyphTile glyph={<IconFolder />} />`} />
      <H2>Rules</H2>
      <ul>
        <li>The glyph takes the accent, and <code>quiet</code> takes it off for a file among folders.</li>
        <li><code>ground</code> sets it on the third surface, for a place where a bare glyph gets lost.</li>
        <li>It fills with the accent while <code>active</code>, and while a row, button or link around it is reached ("Lists").</li>
        <li>It is a picture, so the words beside it name the row.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="GlyphTile" />
      <H2>API</H2>
      <PropsTable of="GlyphTile" />
    </>
  );
}

export function TablePage() {
  return (
    <>
      <p className="lead">A short list of facts in columns, inside a card or a window.</p>
      <Head file="react/Table.tsx" />
      <Demo name="TableBasic" />
      <Usage
        code={`import { Table } from "@glimstone/react";

<Table label={t("largest")} columns={[{ key: "name", label: t("name") }, { key: "size", label: t("size"), end: true }]} rows={files} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>It holds a few facts to read. A list a person works through is a list of <a href="#/components/list-row">rows</a> ("Lists").</li>
        <li>Rows are parted by hairlines at low opacity, and there is no box around them (rule 5).</li>
        <li><code>end</code> sets a column of figures at the end with digits that line up (rule 7).</li>
        <li><code>tone</code> is <code>muted</code> for a quiet column and <code>accent</code> for what changes.</li>
        <li><code>more</code> is one quiet line under the last row, such as how many more there are.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Table" />
      <H2>API</H2>
      <PropsTable of="Table" />
    </>
  );
}

export function InstanceCardPage() {
  return (
    <>
      <p className="lead">One instance of an app as a card, the same in every app that has an Instances page.</p>
      <Head file="react/InstanceCard.tsx" />
      <Demo name="InstanceCardApps" />
      <Usage
        code={`import { componentText } from "@glimstone/core";
import { Badge, InstanceCard, InstanceGroup, RoleToggle } from "@glimstone/react";

<InstanceGroup title={t("instances")} hint={t("instances.openHint")} hueIndex={0}>
  {instances.map((inst, i) => (
    <InstanceCard
      key={inst.id}
      logo={<AppLogo />}
      name={inst.device}
      eyebrow={t(\`kind.\${inst.kind}\`)}
      system={inst.system}
      badges={inst.self ? <Badge tone="neutral">{t("thisInstance")}</Badge> : <Badge tone="ok">{t("connected")}</Badge>}
      facts={[inst.version, inst.address]}
      figures={[{ value: String(inst.jobs), label: t("jobs") }]}
      note={t("nextRun", { at: inst.nextRun })}
      problem={inst.error}
      onOpen={() => openDetails(inst.id)}
      text={componentText(lang).instanceCard}
      hueIndex={i}
    />
  ))}
</InstanceGroup>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          The cards stand on the Instances page. An overview sums them up in a{" "}
          <a href="#/components/status-summary">StatusSummary</a>, which names only the instances that need a look.
        </li>
        <li>
          In a wide window each card stands alone. On a phone <code>InstanceGroup</code> puts them into one card whose badge
          says Instances, or Other instances where the instance showing the page is not among them, and holds the (i) that
          explains Open.
        </li>
        <li>
          Leave out what an instance cannot tell. An older one has no system or version, one that is off no figures, and a
          phone no Open. What went wrong goes into <code>problem</code>, in up to three rows.
        </li>
        <li>
          On a phone <code>opensWhole</code> opens the instance from anywhere on its card. <code>lit</code> marks the card
          whose place in a drawing of the network is pointed at.
        </li>
        <li>Every card of an app wears the app&apos;s logo, the cards of the other instances too. The kind glyph belongs to the pairing bars.</li>
        <li>
          The logo stands on a tile filled with the accent, in rainbow mode with the card&apos;s own hue. Hand in a one-colour{" "}
          <code>&lt;svg&gt;</code> drawn in <code>currentColor</code>, and it turns black or white, whichever reads on the
          tile. A logo given as an address keeps its own colours.
        </li>
        <li>
          The eyebrow names the kind and the system, such as &quot;Container · Unraid&quot;. Where the system is unknown it
          names the kind alone.
        </li>
        <li>The facts are the version and the address. The figures are the app&apos;s own, a few of them.</li>
        <li>
          The foot holds one line, the one that matters most, and one Open, which leads to the details. Lists such as jobs
          or past runs live behind Open, not on the card.
        </li>
        <li>
          A card is as tall as its content. The cards of one app stand in one <code>glim-instance-grid</code>, and side by
          side every card takes the height of the tallest. In a single column each keeps its own. Each app has a grid of its
          own, so no app&apos;s height reaches another.
        </li>
        <li>Badges: This instance on the card of the instance showing the page, the state on the others.</li>
        <li>It looks the same on the web and in the phone app, whose words and eyebrow come from the core.</li>
      </ul>
      <H2>In every state</H2>
      <p>
        The same instances on an overview and on their own page: this one, one so old that it names neither system nor
        version, one that does not answer, and a phone.
      </p>
      <Demo name="InstanceGroupPlaces" />
      <p>
        On a page with several groups, give each one <code>headed</code>. Its title then stands over its cards, with
        its (i) beside it.
      </p>
      <Demo name="InstanceGroupHeaded" />
      <H2>Roles on a card</H2>
      <p>
        Where one instance fills roles for another, the card holds a <code>RoleToggle</code> for each in a{" "}
        <code>glim-role-toggles</code> row, which wraps on a narrow screen. A role that is on is filled in the card&apos;s
        accent with its glyph and a short line of the app&apos;s, such as &quot;for Cellar&quot;. One that is off is
        outlined and says Off. Pressing a role that is off calls <code>onTurnOn</code>, where the app opens its own setup and
        then shows the role as waiting until the other instance allows it. Pressing one that is on asks &quot;Really switch
        off?&quot; and only the second press calls <code>onTurnOff</code>. Escape or a press elsewhere lets it rest. Where
        only the other instance can turn a role on, the app says so from <code>onTurnOn</code>.
      </p>
      <H2>Behaviour</H2>
      <ContractTable of="InstanceCard" />
      <ContractTable of="InstanceGroup" />
      <ContractTable of="RoleToggle" />
      <H2>API</H2>
      <PropsTable of="InstanceCard" />
      <H2>InstanceGroup</H2>
      <PropsTable of="InstanceGroup" />
      <H2>RoleToggle</H2>
      <PropsTable of="RoleToggle" />
    </>
  );
}

export function ConfirmButtonPage() {
  return (
    <>
      <p className="lead">A button for an action that cannot be undone, which asks by itself on the first press.</p>
      <Head file="react/ConfirmButton.tsx" />
      <Demo name="ConfirmButtonBasic" />
      <Usage
        code={`import { componentText } from "@glimstone/core";
import { ConfirmButton } from "@glimstone/react";

<ConfirmButton label={t("delete")} labelKey="delete" text={componentText(lang).confirmButton} onConfirm={deleteBackup} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          Nobody types a name to confirm. At rest the button looks like the buttons around it and takes colour only under
          the pointer. The first press turns the words into the question, &quot;Really delete?&quot;, in the danger hue,
          and the second press does it.
        </li>
        <li>
          <code>tone=&quot;accent&quot;</code> is for the main button of a window, such as the commit of an import preview.
          Among quiet buttons it takes <code>subtle</code>.
        </li>
        <li>
          Only an action that cannot be undone asks: deleting, removing what holds data, overwriting, wiping a disk. What
          can be undone happens on the first press.
        </li>
        <li>
          The verb picks the question: <code>delete</code>, <code>remove</code>, <code>overwrite</code> or <code>wipe</code>,
          in every language GlimStone carries. A question of the app&apos;s own goes in <code>question</code>.
        </li>
        <li>
          It falls back by itself after four seconds, on Escape and when focus or a press goes elsewhere, so a stray click
          later never fires it.
        </li>
        <li>
          When <code>onConfirm</code> returns a promise, the question stays with the busy ring until it settles, so the button
          never shows its resting words over work that goes on.
        </li>
        <li>It replaces a confirm window with a typed name, and a switch that asks the same thing a second time.</li>
      </ul>
      <H2>Its width</H2>
      <p>
        At rest a confirm button is as wide as its own glyph and words, so a short verb never stands in a wide box. It
        grows to show the question while it asks and shrinks back once it rests. It drops the floor of its width stage
        down to the smallest one, as the answers in a window&apos;s foot do. In the reactive mode it keeps the floor, so
        its words still open inside a box that was always their size.
      </p>
      <H2>Behaviour</H2>
      <ContractTable of="ConfirmButton" />
      <H2>API</H2>
      <PropsTable of="ConfirmButton" />
    </>
  );
}

export function CopyFieldPage() {
  return (
    <>
      <p className="lead">A value to copy rather than type: a token, a path, an address.</p>
      <Head file="react/CopyField.tsx" />
      <Demo name="CopyFieldBasic" />
      <Usage
        code={`import { CopyField } from "@glimstone/react";\n\n<CopyField label={t("token")} value={token} text={{ copy: t("copy"), copied: t("copied") }} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>The value is set in monospace and stays selectable, so a part of it can be copied by hand.</li>
        <li>The button says Copied with a tick for a moment, and a screen reader hears it from a status line.</li>
        <li>
          The Clipboard API needs a secure context. Over plain http on the local network the copy takes the older way, and
          where the browser refuses both, the value is selected so Ctrl+C works.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="CopyField" />
      <H2>API</H2>
      <PropsTable of="CopyField" />
    </>
  );
}

export function CryptoDonateDialogPage() {
  return (
    <>
      <p className="lead">The window for giving from a crypto wallet: the address on top, the currency and its network underneath.</p>
      <Head file="react/CryptoDonateDialog.tsx" />
      <Demo name="CryptoDonateDialogBasic" />
      <p>The windows for Buy Me a Coffee and PayPal have their logo at the head as well.</p>
      <Demo name="GivingWindows" />
      <Usage
        code={`import { CryptoDonateDialog } from "@glimstone/react";

<CryptoDonateDialog coins={coins} coin={coin} network={network} onPick={pick} text={text} renderQr={qr} renderMark={mark} onCopy={copy} onClose={close} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>Every network carries its own address, so a chain without a wallet behind it cannot be offered.</li>
        <li>The currencies and the networks are drawn as buttons: the neutral button's fill and edge at rest, the currency's own colour once chosen.</li>
        <li>The picked currency's mark leads the window on a band in its colour, and the code follows it with no text between them.</li>
        <li>Under the pointer a currency lights up in its own colour and keeps it once chosen.</li>
        <li>The address stands above its text as a QR code, dark on white in every theme.</li>
        <li>A currency whose id names one of the core's marks wears it above its ticker. <code>renderQr</code> and <code>renderMark</code> draw an app's own instead.</li>
      </ul>
      <ContractTable of="CryptoDonateDialog" />
    </>
  );
}

export function MeterPage() {
  return (
    <>
      <p className="lead">A level that stands, such as how full a disk is.</p>
      <Head file="react/Meter.tsx" />
      <Demo name="MeterLevels" />
      <Usage
        code={`import { Meter } from "@glimstone/react";\n\n<Meter size="small" value={used / total} label={disk.name} valueText={t("freeOf", { free, total })} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          <code>small</code> sits beside a row's name, as in a rail of disks. <code>medium</code> is as wide as its column.
        </li>
        <li>
          From <code>threshold</code> on, 0.9 unless set, the fill takes the fault colour. A nearly full disk is a problem
          to see from across the room.
        </li>
        <li>
          Nothing moves on a meter. It shows a level that stands, so it has no sheen, and without a value the track shows
          still stripes. A light that travels belongs to a <a href="#/components/progress-bar">ProgressBar</a>, where
          something runs. The space meter is the one exception, since a fill level sloshes at its end.
        </li>
        <li>In the active row of a rail it takes the row's contrast ink.</li>
        <li>The track is contained (rule 37), so a meter that changes all the time lays out nothing around it.</li>
      </ul>
      <H2>Quiet</H2>
      <p>
        <code>quiet</code> is the meter for a footer line or a dense list, where an accent bar on every row would outshout
        the names beside it: a slim track on the second surface and a grey fill. Inside a button it takes the accent while
        the button is reached, and the threshold still turns it red.
      </p>
      <Demo name="MeterQuiet" />
      <H2>Space</H2>
      <p>
        <code>space</code> takes the bytes of a disk or a storage, its <code>total</code> with <code>used</code> or{" "}
        <code>free</code>, and turns the meter into an 8px bar with what is used under its start and what is free of the
        whole under its end, written in the page's language. It warns from three quarters, <code>warnAt</code> to move
        that, and turns red from nine tenths. <code>text</code> takes the two lines from{" "}
        <code>componentText(lang).spaceMeter</code>. Its end sloshes like every fill level, and it rests level at off.
      </p>
      <Demo name="MeterSpace" />
      <H2>Behaviour</H2>
      <ContractTable of="Meter" />
      <H2>API</H2>
      <PropsTable of="Meter" />
    </>
  );
}

export function SavedSpacePage() {
  return (
    <>
      <p className="lead">What several save by lying together, such as the servers that share one backup store.</p>
      <Head file="react/SavedSpace.tsx" />
      <Demo name="SavedSpaceBasic" />
      <Usage
        code={`import { SavedSpace } from "@glimstone/react";

<SavedSpace parts={store.servers} together={store.bytes} text={words.savedSpace} />`}
      />
      <p>
        The upper bar holds what each would take for itself, end to end. The lower one is what they take together, and the
        hatched rest is the room that stays free. The sentence says the same in figures, in the page's language, and{" "}
        <code>text</code> takes its words from <code>componentText(lang).savedSpace</code>.
      </p>
      <p>
        How full a disk is belongs in a <a href="#/components/meter">Meter</a>. Until the figures are read, the app shows a
        line of its own in this place.
      </p>
      <H2>Behaviour</H2>
      <ContractTable of="SavedSpace" />
      <H2>API</H2>
      <PropsTable of="SavedSpace" />
    </>
  );
}

export function ProgressBarPage() {
  return (
    <>
      <p className="lead">Work that moves toward its end, with a sheen while it runs.</p>
      <Head file="react/ProgressBar.tsx" />
      <Demo name="ProgressBarStates" />
      <Usage
        code={`import { ProgressBar } from "@glimstone/react";\n\n<ProgressBar value={done / total} label={t("copying")} paused={job.paused} failed={job.failed} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          The sheen runs only while the work does. It stops when the work is paused, done or failed, and a{" "}
          <a href="#/components/meter">Meter</a> never has one.
        </li>
        <li>Paused takes the waiting tone and failed the fault colour, so the state hues stay four (rule 4).</li>
        <li>
          The sheen reads <code>--motion-progress-sheen-dur</code> and the light of a bar without a value{" "}
          <code>--motion-indeterminate-dur</code>. Both stop at "off" and under reduced motion.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ProgressBar" />
      <H2>API</H2>
      <PropsTable of="ProgressBar" />
    </>
  );
}

export function ColorPickerPage() {
  return (
    <>
      <p className="lead">
        The colour picker as a component: a square and a hue bar, a preview with the name the colour proposes, the hex
        field and Apply.
      </p>
      <Head file="react/ColorPicker.tsx" />
      <Demo name="ColorPickerSwatch" />
      <Usage
        code={`import { ColorPicker } from "@glimstone/react";

<button className="swatch" style={{ background: hex }} onClick={(e) => setAnchor(e.currentTarget)} />
{anchor && (
  <ColorPicker
    value={hex}
    anchor={anchor}
    text={{ apply: t("apply"), hex: t("hex"), area: t("saturationBrightness"), hue: t("hue") }}
    onApply={(hex, name) => save(hex, name)}
    onClose={() => setAnchor(null)}
  />
)}`}
      />
      <H2>Floating or in the page</H2>
      <p>
        With an <code>anchor</code> the picker floats beside the control that opened it, below it or above where there is
        no room. It is the document's one open menu, so Escape and a click beside it close the picker before a window under
        it. Without an anchor it sits in the page, for a settings page with room for it.
      </p>
      <Demo name="ColorPickerInline" />
      <H2>Without a framework</H2>
      <p>
        A page without a framework, such as a browser extension's popup or a plugin page, calls{" "}
        <code>mountColorPicker(host, options)</code> from the core, also <code>GlimStone.mountColorPicker</code> in the
        plugin bundle's <code>glimstone.js</code>. It draws the same picker, element for element, and takes the
        component's props as options: <code>value</code>, <code>anchor</code>, <code>names</code>, <code>swatches</code>,{" "}
        <code>text</code>, <code>onApply</code> and <code>onInput</code>, and <code>onCancel</code> for Escape or a click
        beside it. A floating picker goes into <code>document.body</code> or the open dialog. It returns{" "}
        <code>setValue</code>, <code>getValue</code>, <code>focus</code> and <code>destroy</code>.
      </p>
      <Demo name="ColorPickerVanilla" />
      <Usage
        code={`<script src="include/glimstone/glimstone.js"></script>
<script>
  swatch.addEventListener("click", () => {
    GlimStone.mountColorPicker(document.body, {
      value: swatch.dataset.colour,
      anchor: swatch,
      onApply: (hex, name) => save(hex, name),
    });
  });
</script>`}
      />
      <H2>The name</H2>
      <p>
        The name is the nearest entry of a list, measured in OKLab, where distances follow what the eye sees.{" "}
        <code>COLOR_NAMES_DE</code> in the core holds about ninety German names and is the default. <code>names</code>{" "}
        takes another list of <code>[name, hex]</code> pairs, and <code>false</code> shows none. The name goes to{" "}
        <code>onApply</code> with the colour, so a label can start out named.
      </p>
      <H2>Rules</H2>
      <ul>
        <li>
          Nothing changes before Apply. <code>onInput</code> reports every step for a live preview elsewhere.
        </li>
        <li>Mouse, pen and finger drag the same way and keep dragging past the square's edge.</li>
        <li>
          The page's eight rainbow colours stand under the hue bar as ready colours, and <code>swatches</code> names
          others or, with <code>false</code>, none. Where the browser can take a colour from the screen, an eyedropper
          stands beside the hex field.
        </li>
        <li>
          The arrow keys move the colour, Shift in bigger steps. On the square left and right are saturation, up and down
          brightness. Home and End go to the ends of the hue bar.
        </li>
        <li>
          Never a native <code>{`<input type="color">`}</code>, which can open a window of its own outside the page ("The
          user-owned axes" in the design language).
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ColorPicker" />
      <H2>API</H2>
      <PropsTable of="ColorPicker" />
    </>
  );
}
