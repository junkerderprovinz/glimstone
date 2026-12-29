<script lang="ts">
  import { TextButton } from "@glimstone/svelte";

  let shown = $state(0);
</script>

<TextButton label="Show the log" onclick={() => shown++} />
<TextButton label="Read the manual" href="https://github.com/junkerderprovinz/glimstone" newTab />
<TextButton label="Fetching the log" busy />
<span data-hook="shown">Shown {shown} times</span>
