import vanillaSource from "@glimstone/core/select.ts?raw";
import { CONTRACTS } from "../contracts";
import { Callout, Code, ContractTable, Demo, FRAMEWORKS, H2, PropsTable, results, SourceLink } from "../ui";

function ZagNote({ file }: { file: string }) {
  return (
    <>
      <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <SourceLink file={file} />
      </p>
      <Callout>
        Built on <a href="https://zagjs.com">Zag</a>: a state machine owns the behaviour (keys, focus, ARIA, dismissal,
        positioning), GlimStone owns the look through the <code>.glim-select-*</code> and <code>.glim-slider-*</code>{" "}
        rules in tokens.css. The machine runs with React and without a framework.
      </Callout>
    </>
  );
}

export function SelectPage() {
  return (
    <>
      <p className="lead">
        The one dropdown. It picks one value from a short list, in groups with headings and submenus where the list
        needs them.
      </p>
      <ZagNote file="react/Select.tsx" />
      <Demo name="SelectZag" />
      <Code
        code={`import { Select } from "@glimstone/react/Select";

<Select label="Time zone" options={zones} value={zone} onChange={setZone} />`}
      />
      <H2>Groups and glyphs</H2>
      <p>
        <code>groups</code> splits the list into runs with a hairline between them. A run with a heading is a named
        group for a screen reader too. An option can carry a glyph; once one does, every row keeps room for one, so the
        labels line up.
      </p>
      <Demo name="SelectGroups" />
      <Code
        code={`<Select
  label="Audio format"
  value={format}
  onChange={setFormat}
  groups={[
    { entries: [auto] },
    { entries: [opus, aac, mp3] },
    { heading: "Convert to", entries: [flac, wav] },
  ]}
/>`}
      />
      <H2>Hooks</H2>
      <p>
        <code>triggerAttrs</code> go on the trigger, such as a data hook that says the value in force, and{" "}
        <code>listId</code> is the open list's id.
      </p>
      <H2>In a well</H2>
      <p>
        In a <code>glim-well</code>, as in a <a href="#/components/sub-card">SubCard</a> on a card, the trigger takes the
        ground of the fields beside it.
      </p>
      <Demo name="SelectWell" />
      <H2>Menu rows</H2>
      <p>
        <code>rows="menu"</code> draws the list with the rows of a <a href="#/components/context-menu">ContextMenu</a>,
        so an app that has both shows one kind of menu row: the glyph's room in every row, the wash on the value in force
        and the tick at the end. The keys, the wheel and the typing stay those of the select.
      </p>
      <Demo name="SelectMenuRows" />
      <H2>Submenus</H2>
      <p>
        An entry with <code>options</code> of its own opens them beside its row, for a list too long to show flat. A
        listbox cannot nest, so a list with a submenu runs on Zag's menu machine with radio items. The keys, the wheel
        and the look stay the same.
      </p>
      <Demo name="SelectSubmenu" />
      <H2>Widths</H2>
      <p>
        <code>fill</code> takes its line like a text field. <code>steady</code> is as wide as the longest option, so
        choosing never moves what stands beside it. <code>squeeze</code> is steady where there is room and gives way down
        to a few letters and an ellipsis where there is not. <code>hug</code> fits the value on show. The open list shows
        every option in full in all four.
      </p>
      <Demo name="SelectWidths" />
      <H2>Sizes</H2>
      <p>
        <code>field</code> stands among text fields at their height and type. <code>row</code> keeps that height in
        small type, for a list or table row and beside a compact field. <code>inset</code> sits inside another field,
        such as a search box's scope, and is smaller than one. The smaller two default to <code>steady</code>. The open
        list is never narrower than 13rem, under a small trigger too, so its rows stay readable.
      </p>
      <Demo name="SelectSizes" />
      <H2>An outside label and a long value</H2>
      <p>
        <code>id</code> lets a <code>&lt;label htmlFor&gt;</code> of the row name the trigger, and <code>ref</code> hands
        the caller its node, to give it the focus. <code>wrap</code> lets a value whose end matters, such as a path,
        run onto a second line instead of ending in an ellipsis.
      </p>
      <Demo name="SelectLabelled" />
      <H2>Placeholder, busy and refused</H2>
      <p>
        A <code>null</code> value shows the placeholder and ticks nothing. While <code>busy</code>, the trigger keeps its
        focus and takes no input. Each bump of <code>shake</code> shakes it once, for a value the server refused. Pick
        AllDebrid to see it.
      </p>
      <Demo name="SelectStates" />
      <H2>Without a framework</H2>
      <p>
        The same machine and the same rules, mounted into an empty element. This is how an Unraid plugin page uses it.
        Groups, headings, the widths and the wheel come along; submenus need the React component.
      </p>
      <Demo name="SelectVanilla" />
      <Code code={vanillaSource} />
      <H2>Rules</H2>
      <ul>
        <li>The closed select is a field at field height, so it never stands taller than the inputs beside it.</li>
        <li>In a settings row the label stands at the row's start; pass hideLabel and the name stays for screen readers.</li>
        <li>
          With focus on the closed trigger, the mouse wheel steps through the options, skipping disabled ones and
          stopping at both ends. Hovering alone changes nothing.
        </li>
        <li>The list opens over the trigger with the chosen row where the value stood, its words on the value's, and grows out of that row. With submenus it is the row whose submenu holds the value.</li>
        <li>A scroll or a resize outside the open list closes it.</li>
        <li>A list longer than a screen is a <a href="#/components/combobox">Combobox</a>.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Select" />
      <H2>API</H2>
      <PropsTable of="Select" />
    </>
  );
}

export function ComboboxPage() {
  return (
    <>
      <p className="lead">
        A field that filters a long list while somebody types, for lists too long for a select: containers, time zones,
        languages.
      </p>
      <ZagNote file="react/Combobox.tsx" />
      <Demo name="ComboboxZag" />
      <H2>Rules</H2>
      <ul>
        <li>A search that finds nothing says so in the list. A list that vanishes reads as a broken field.</li>
        <li>While somebody types, each entry sets apart the part that matches, and the rest stands quieter.</li>
        <li>Focus stays in the field while the arrows move through the list.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Combobox" />
      <H2>API</H2>
      <PropsTable of="Combobox" />
    </>
  );
}

export function MultiSelectPage() {
  return (
    <>
      <p className="lead">
        A field that picks several choices from a list and keeps them as tags, such as the kinds of file a job takes or
        the days a backup runs.
      </p>
      <ZagNote file="react/MultiSelect.tsx" />
      <Demo name="MultiSelectZag" />
      <Demo name="MultiSelectShort" />
      <Code
        code={`import { MultiSelect } from "@glimstone/react/MultiSelect";

<MultiSelect label="File kinds" options={kinds} value={picked} onChange={setPicked} placeholder="Pick file kinds" />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>Each pick stands in the field as a tag with its own remove mark, in the look of a TagsInput.</li>
        <li>A pick keeps the list open for the next one, and picking a chosen entry again puts it back.</li>
        <li>
          A list of seven choices or fewer takes no typing and answers like a Select: the arrows walk it and Space picks.
          A longer list filters while somebody types, and a search that finds nothing says so.
        </li>
        <li>Backspace in an empty field removes the last tag, and removing a tag leaves focus in the field.</li>
        <li>
          <code>searchAfter</code> moves the point where the search appears, and <code>text</code> passes the words of
          another language.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="MultiSelect" />
      <H2>API</H2>
      <PropsTable of="MultiSelect" />
    </>
  );
}

export function SliderPage() {
  return (
    <>
      <p className="lead">A value on a range, for numbers people adjust rather than type.</p>
      <ZagNote file="react/Slider.tsx" />
      <Demo name="SliderZag" />
      <H2>Rules</H2>
      <ul>
        <li>The value stands beside the label in words ("30 days", not "30"), and a screen reader hears the same words.</li>
        <li>While the thumb is dragged, its value stands in a bubble over it.</li>
        <li>
          The track is a band, and the thumb has the band&apos;s rounded shape. The value keeps room for its longest words,
          so it never runs into the band and the band keeps its length while the thumb moves.
        </li>
        <li>Where the exact number matters, pair the slider with a number field.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="Slider" />
      <H2>API</H2>
      <PropsTable of="Slider" />
    </>
  );
}

export function BehaviourGuide() {
  return (
    <>
      <p className="lead">
        The look is half a component. The other half is what it does when somebody presses a key, clicks outside or
        listens with a screen reader. GlimStone writes that half down as a contract and tests it.
      </p>
      <H2>Contracts</H2>
      <p>
        Every interactive component has a behaviour table: which keys do what, where focus goes, what closes it and what
        a screen reader hears. The tables follow the WAI-ARIA Authoring Practices, the W3C's reference for these
        patterns, so GlimStone does not invent keyboard rules of its own.
      </p>
      <H2>Tests</H2>
      <p>
        Each row is a Playwright test that drives the live demo on this site, on every push. The table shows the result
        of the run this site was built from, so a promise a component does not keep is visible on its own page.
      </p>
      <table className="props">
        <thead>
          <tr>
            <th>Component</th>
            <th>Rows</th>
            {FRAMEWORKS.map((f) => (
              <th key={f.id}>{f.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Object.entries(CONTRACTS).map(([name, c]) => (
            <tr key={name}>
              <td className="pname">{name}</td>
              <td>{c.rows.length}</td>
              {FRAMEWORKS.map((f) => {
                const tested = c.rows.filter((r) => results?.rows[r.id]?.[f.id]);
                const pass = tested.filter((r) => results!.rows[r.id][f.id]!.ok).length;
                return (
                  <td key={f.id}>
                    {tested.length === 0 ? (
                      <span className="tested none">-</span>
                    ) : (
                      <span className={`tested ${pass === tested.length ? "pass" : "fail"}`}>
                        {pass} / {tested.length}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <H2>React and Vue</H2>
      <p>
        Every component has a twin of the same name in both packages, with the same props, defaults, events and markup.
        A unit test compares the two packages' exports and props on every run, and the row below compares what each
        demo draws.
      </p>
      <ContractTable of="twins" />
      <H2>Target size</H2>
      <p>
        Every target meets{" "}
        <a href="https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html">Target Size (Minimum)</a> of WCAG
        2.2, measured on every demo page in both frameworks.
      </p>
      <ContractTable of="targetSize" />
      <H2>Zag for the hard parts</H2>
      <p>
        Simple controls such as the switch and the button stay hand-written. Components whose behaviour is hard to get
        right (select, combobox, slider, and later menus and date pickers) run on Zag's state machines, and GlimStone
        styles them through the data attributes Zag sets. Zag also runs without a framework, so the Unraid plugins get
        the same behaviour as the React apps.
      </p>
    </>
  );
}
