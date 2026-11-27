<script lang="ts">
  import { Card, SettingsNav } from "@glimstone/svelte";
  import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
  import { glyph } from "../svelte/glyph";

  const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: glyph(p.glyph) })) }));
  let page = $state<string | null>("general");
</script>

<SettingsNav label="Settings" groups={GROUPS} value={page} onChange={(id) => (page = id)} backHref="#/settings" style="width: 100%">
  <Card title={settingsPageLabel(page)}>The {settingsPageLabel(page)} page.</Card>
</SettingsNav>
