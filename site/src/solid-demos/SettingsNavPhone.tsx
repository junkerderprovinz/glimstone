import { createSignal } from "solid-js";
import { Card, SettingsNav } from "@glimstone/solid";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { glyph } from "../solid/glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: () => glyph(p.glyph) })) }));

// As narrow as a phone, so the list and the page take turns.
export default function SettingsNavPhone() {
  const [page, setPage] = createSignal<string | null>(null);
  return (
    <SettingsNav label="Settings" groups={GROUPS} value={page()} onChange={setPage} backHref="#/settings" style={{ width: "22rem", "max-width": "100%" }}>
      <Card title={settingsPageLabel(page())}>The {settingsPageLabel(page())} page.</Card>
    </SettingsNav>
  );
}
