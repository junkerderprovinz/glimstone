<script lang="ts">
  import { Card, WindowBar } from "@glimstone/svelte";

  let maximised = $state(false);
  let last = $state("Nothing yet");
</script>

<div class="demo-window">
  <WindowBar
    appName="Example"
    {maximised}
    text={{ minimise: "Minimise", maximise: "Maximise", restore: "Restore", close: "Close" }}
    onMinimise={() => (last = "Minimised")}
    onToggleMaximise={() => {
      last = maximised ? "Restored" : "Maximised";
      maximised = !maximised;
    }}
    onClose={() => (last = "Closed")}
    onDragStart={() => (last = "Moving the window")}
  />
  <div class="demo-shell">
    <div class="demo-shell-rail"></div>
    <div class="demo-shell-page">
      <Card title="Window">
        <p role="status">{last}</p>
      </Card>
    </div>
  </div>
</div>
