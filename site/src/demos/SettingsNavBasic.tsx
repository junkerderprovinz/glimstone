import { useState } from "react";
import { Card, SettingsNav } from "@glimstone/react";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { Glyph } from "../glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: <Glyph name={p.glyph} /> })) }));

export default function SettingsNavBasic() {
  const [page, setPage] = useState<string | null>("general");
  return (
    <SettingsNav label="Settings" groups={GROUPS} value={page} onChange={setPage} backHref="#/settings" style={{ width: "100%" }}>
      <Card title={settingsPageLabel(page)}>The {settingsPageLabel(page)} page.</Card>
    </SettingsNav>
  );
}
