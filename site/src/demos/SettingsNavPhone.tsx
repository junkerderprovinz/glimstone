import { useState } from "react";
import { Card, SettingsNav } from "@glimstone/react";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { Glyph } from "../glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: <Glyph name={p.glyph} /> })) }));

// As narrow as a phone, so the list and the page take turns.
export default function SettingsNavPhone() {
  const [page, setPage] = useState<string | null>(null);
  return (
    <SettingsNav label="Settings" groups={GROUPS} value={page} onChange={setPage} backHref="#/settings" style={{ width: "22rem", maxWidth: "100%" }}>
      <Card title={settingsPageLabel(page)}>The {settingsPageLabel(page)} page.</Card>
    </SettingsNav>
  );
}
