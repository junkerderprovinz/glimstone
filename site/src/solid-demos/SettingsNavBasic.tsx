import { createSignal } from "solid-js";
import { Card, SettingsNav } from "@glimstone/solid";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { glyph } from "../solid/glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: () => glyph(p.glyph) })) }));

export default function SettingsNavBasic() {
  const [page, setPage] = createSignal<string | null>("general");
  return (
    <SettingsNav label="Settings" groups={GROUPS} value={page()} onChange={setPage} backHref="#/settings" style={{ width: "100%" }}>
      <Card title={settingsPageLabel(page())}>The {settingsPageLabel(page())} page.</Card>
    </SettingsNav>
  );
}
