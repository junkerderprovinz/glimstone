import { createSignal, Show } from "solid-js";
import { SETTINGS_NAV_TEXT, settingsNavReordered } from "@glimstone/core";
import { Button, Card, SettingsNav, useLayout } from "@glimstone/solid";
import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
import { glyph } from "../solid/glyph";

const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: () => glyph(p.glyph) })) }));

export default function SettingsNavBasic() {
  const [page, setPage] = createSignal<string | null>("general");
  const [order, setOrder] = createSignal<string[] | null>(null);
  const [layout] = useLayout();
  return (
    <SettingsNav label="Settings" groups={GROUPS} value={page()} onChange={setPage} order={order()} onReorder={setOrder} backHref="#/settings" style={{ width: "100%" }}>
      <Card title={settingsPageLabel(page())}>
        <p style={{ margin: 0 }}>The {settingsPageLabel(page())} page.</p>
        <Show when={layout() === "cards" && settingsNavReordered(GROUPS, order())}>
          <div>
            <Button label={SETTINGS_NAV_TEXT.resetOrder} labelKey="reset" onClick={() => setOrder(null)} />
          </div>
        </Show>
      </Card>
    </SettingsNav>
  );
}
