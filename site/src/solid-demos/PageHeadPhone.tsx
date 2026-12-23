import { createSignal } from "solid-js";
import { IconButton, PageHead } from "@glimstone/solid";
import { Glyph } from "../solid/glyph";

const PHONE = { display: "grid", gap: "24px", width: "100%", "max-width": "358px" } as const;

// The first two take `sidebar={false}`, so a wide window shows them too. The third follows the window.
export default function PageHeadPhone() {
  const [said, setSaid] = createSignal("Nothing yet");
  return (
    <div style={PHONE}>
      <PageHead sidebar={false} title="Overview" logo={<Glyph name="IconBolt" size={36} />} line="Last run 2 hours ago" onSettings={() => setSaid("Settings")} settingsAttrs={{ "data-new-way": "settings" }}>
        <IconButton tip="Search" glyph={<Glyph name="IconSearch" />} onClick={() => setSaid("Search")} />
        <IconButton tip="What's new" glyph={<Glyph name="IconWhatsNew" />} onClick={() => setSaid("What's new")} />
      </PageHead>
      <PageHead sidebar={false} title="The old server in the attic" hint="One of the devices this app runs on." line="Not reachable since yesterday" lineTone="warn" onBack={() => setSaid("Back")}>
        <IconButton tip="Edit" glyph={<Glyph name="IconPencil" />} onClick={() => setSaid("Edit")} />
      </PageHead>
      <div data-head="sidebar">
        <PageHead title="Log" onSettings={() => setSaid("Settings")} />
      </div>
      <output data-hook="said">{said()}</output>
    </div>
  );
}
