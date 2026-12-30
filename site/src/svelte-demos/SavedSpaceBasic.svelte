<script lang="ts">
  import { SavedSpace } from "@glimstone/svelte";
  import { SERVERS, TOGETHER } from "../savedSpaceData";
</script>

<div style="width: 100%; max-width: 480px">
  <SavedSpace parts={SERVERS} together={TOGETHER} />
</div>
