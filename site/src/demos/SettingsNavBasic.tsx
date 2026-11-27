import { useState } from "react";
import { SETTINGS_NAV_TEXT, settingsNavReordered } from "@glimstone/core";
import { Button, Card, SettingsNav, useLayout } from "@glimstone/react";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { Glyph } from "../glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: <Glyph name={p.glyph} /> })) }));

export default function SettingsNavBasic() {
  const [page, setPage] = useState<string | null>("general");
  const [order, setOrder] = useState<string[] | null>(null);
  const [layout] = useLayout();
  return (
    <SettingsNav label="Settings" groups={GROUPS} value={page} onChange={setPage} order={order} onReorder={setOrder} backHref="#/settings" style={{ width: "100%" }}>
      <Card title={settingsPageLabel(page)}>
        <p style={{ margin: 0 }}>The {settingsPageLabel(page)} page.</p>
        {layout === "cards" && settingsNavReordered(GROUPS, order) && (
          <div>
            <Button label={SETTINGS_NAV_TEXT.resetOrder} labelKey="reset" onClick={() => setOrder(null)} />
          </div>
        )}
      </Card>
    </SettingsNav>
  );
}
