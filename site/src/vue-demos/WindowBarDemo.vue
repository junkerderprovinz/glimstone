<script setup lang="ts">
import { ref } from "vue";
import { Card, WindowBar } from "@glimstone/vue";

const maximised = ref(false);
const last = ref("Nothing yet");

function toggle() {
  last.value = maximised.value ? "Restored" : "Maximised";
  maximised.value = !maximised.value;
}
</script>

<template>
  <div class="demo-window">
    <WindowBar
      app-name="Example"
      :maximised="maximised"
      :text="{ minimise: 'Minimise', maximise: 'Maximise', restore: 'Restore', close: 'Close' }"
      @minimise="last = 'Minimised'"
      @toggle-maximise="toggle"
      @close="last = 'Closed'"
      @drag-start="last = 'Moving the window'"
    />
    <div class="demo-shell">
      <div class="demo-shell-rail" />
      <div class="demo-shell-page">
        <Card title="Window">
          <p role="status">{{ last }}</p>
        </Card>
      </div>
    </div>
  </div>
</template>
