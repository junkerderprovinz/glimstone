<script lang="ts">
  import { IconButton, PageHead } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";

  // The first two take `sidebar={false}`, so a wide window shows them too. The third follows the window.
  let said = $state("Nothing yet");
</script>

<div style="display: grid; gap: 24px; width: 100%; max-width: 358px">
  <PageHead sidebar={false} title="Overview" logo={glyph("IconBolt", 36)} line="Last run 2 hours ago" onSettings={() => (said = "Settings")} settingsAttrs={{ "data-new-way": "settings" }}>
    <IconButton tip="Search" glyph={glyph("IconSearch")} onclick={() => (said = "Search")} />
    <IconButton tip="What's new" glyph={glyph("IconWhatsNew")} onclick={() => (said = "What's new")} />
  </PageHead>
  <PageHead sidebar={false} title="The old server in the attic" hint="One of the devices this app runs on." line="Not reachable since yesterday" lineTone="warn" onBack={() => (said = "Back")}>
    <IconButton tip="Edit" glyph={glyph("IconPencil")} onclick={() => (said = "Edit")} />
  </PageHead>
  <div data-head="sidebar">
    <PageHead title="Log" onSettings={() => (said = "Settings")} />
  </div>
  <output data-hook="said">{said}</output>
</div>
