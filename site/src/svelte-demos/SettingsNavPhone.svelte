<script lang="ts">
  import { Card, SettingsNav } from "@glimstone/svelte";
  import { SETTINGS_GROUPS, settingsPageLabel } from "../settingsNavData";
  import { glyph } from "../svelte/glyph";

  const GROUPS = SETTINGS_GROUPS.map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, glyph: glyph(p.glyph) })) }));
  // As narrow as a phone, so the list and the page take turns.
  let page = $state<string | null>(null);
</script>

<SettingsNav label="Settings" groups={GROUPS} value={page} onChange={(id) => (page = id)} backHref="#/settings" style="width: 22rem; max-width: 100%">
  <Card title={settingsPageLabel(page)}>The {settingsPageLabel(page)} page.</Card>
</SettingsNav>
