import { Code, ContractTable, Demo, H2, PropsTable } from "../ui";

export function ListCardPage() {
  return (
    <>
      <p className="lead">A list on a card, with its rows, its filter, its Add and what it shows while it holds nothing.</p>
      <Demo name="ListCardBasic" />
      <Code
        code={`import { componentText } from "@glimstone/core";
import { GlyphField, ListCard, ListRow } from "@glimstone/react";

<ListCard
  title={t("folders")}
  hint={t("folders.hint")}
  empty={folders.length === 0}
  emptyTitle={t("folders.none")}
  art="empty-shares"
  search={<GlyphField glyph={<IconSearch />} label={t("filter")} value={filter} onChange={onFilter} />}
  noMatch={shown.length === 0 ? t("folders.noMatch") : undefined}
  onAdd={() => setAdding(true)}
  text={componentText(lang).listCard}
>
  {shown.map((f) => <ListRow key={f.id} name={f.name} value={f.size} />)}
</ListCard>
{adding && <AddFolderWindow onClose={() => setAdding(false)} />}`}
      />
      <H2>Rules</H2>
      <ul>
        <li>
          The card never holds the fields of a new entry. Add opens a window with every field the entry has, such as name,
          folder, limit and switch. A window that asks for the name alone sends the person back in for the rest.
        </li>
        <li>
          An empty list shows a moving house picture (<code>art</code>), its title and the buttons that lead out of it. What
          needs explaining goes into <code>hint</code>, the (i) at the card&apos;s title.
        </li>
        <li>
          A filter that matches nothing keeps its field, shows the open box and has no button. Say it with <code>noMatch</code>, in words of
          its own.
        </li>
        <li>
          Where nothing can be added, <code>addRefused</code> greys Add and says why in its bubble.
        </li>
        <li>
          An app whose Add stands elsewhere, such as under the card, leaves <code>onAdd</code> out, and the card draws no
          button.
        </li>
        <li>
          <code>fill</code> makes the card as tall as the room a page in a flex column leaves it. <code>nested</code> makes
          it a sub-card for a place inside another card.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="ListCard" />
      <H2>API</H2>
      <PropsTable of="ListCard" />
    </>
  );
}

export function PageHeadPage() {
  return (
    <>
      <p className="lead">The head of a page in a window that has no sidebar, on a phone above all.</p>
      <Demo name="PageHeadPhone" />
      <Code
        code={`import { componentText } from "@glimstone/core";
import { IconButton, PageHead } from "@glimstone/react";

<PageHead title={t("overview")} logo={<AppLogo />} onSettings={() => go("/settings")} text={componentText(lang).pageHead}>
  <IconButton tip={t("search")} glyph={<IconSearch />} onClick={openSearch} />
</PageHead>

<PageHead title={instance.name} hint={t("instance.hint")} onBack={() => go("/instances")} />`}
      />
      <H2>Rules</H2>
      <ul>
        <li>Every button is a bare glyph: the back button, the tools and the gear.</li>
        <li>A main page wears the logo and the gear. A page opened from another one has the back button in the logo&apos;s place and no gear.</li>
        <li>
          The gear is the glyph the app&apos;s resolver gives for <code>settings</code>. Without a resolver, hand one in as{" "}
          <code>settingsGlyph</code>.
        </li>
        <li>
          The title keeps to one line. The line under it wraps, and takes the warning colour with{" "}
          <code>lineTone=&quot;warn&quot;</code> and the fault colour with <code>lineTone=&quot;fail&quot;</code>.
        </li>
        <li>
          Put it on every page. From 48rem on it is only a heading for a screen reader, since the sidebar names the page
          there. An app whose sidebar appears at another width passes <code>sidebar</code>.
        </li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="PageHead" />
      <H2>API</H2>
      <PropsTable of="PageHead" />
    </>
  );
}

export function SidebarCardPage() {
  return (
    <>
      <p className="lead">The switch at the top of a module&apos;s settings that gives its page an entry in the sidebar.</p>
      <Demo name="SidebarCardPages" />
      <Code
        code={`import { componentText } from "@glimstone/core";
import { SidebarCard } from "@glimstone/react";

<SidebarCard
  checked={pinned}
  onChange={setPinned}
  name={t("folders")}
  onOpen={() => go("/folders")}
  text={componentText(lang).sidebarCard}
>
  <FoldersPage />
</SidebarCard>`}
      />
      <H2>Rules</H2>
      <ul>
        <li>Switching it off never takes the page away. It then stands right here, below the card.</li>
        <li>While the page is in the sidebar, the row with its name leads there, so the page does not show twice.</li>
        <li>The card counts nothing. How many entries the page holds is said on the page.</li>
        <li>
          <code>rows</code> takes further rows. A module with nothing to add leaves them out.
        </li>
        <li>In a window too narrow for the sidebar the card is not drawn, and the page is all there is.</li>
      </ul>
      <H2>Behaviour</H2>
      <ContractTable of="SidebarCard" />
      <H2>API</H2>
      <PropsTable of="SidebarCard" />
    </>
  );
}
