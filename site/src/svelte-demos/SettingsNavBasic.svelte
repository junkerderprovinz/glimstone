<script lang="ts">
  import { SETTINGS_NAV_TEXT, settingsNavReordered } from "@glimstone/core";
  import { Button, Card, SettingsNav, useLayout } from "@glimstone/svelte";
  import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
  import { glyph } from "../svelte/glyph";

  const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: glyph(p.glyph) })) }));
  let page = $state<string | null>("general");
  let order = $state<string[] | null>(null);
  const layout = useLayout();
</script>

<SettingsNav label="Settings" groups={GROUPS} value={page} onChange={(id) => (page = id)} {order} onReorder={(next) => (order = next)} backHref="#/settings" style="width: 100%">
  <Card title={settingsPageLabel(page)}>
    <p style="margin: 0">The {settingsPageLabel(page)} page.</p>
    {#if layout.current === "cards" && settingsNavReordered(GROUPS, order)}
      <div>
        <Button label={SETTINGS_NAV_TEXT.resetOrder} labelKey="reset" onClick={() => (order = null)} />
      </div>
    {/if}
  </Card>
</SettingsNav>
