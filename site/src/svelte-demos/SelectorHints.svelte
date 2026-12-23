<script lang="ts">
  import { Selector } from "@glimstone/svelte";
  import { HINTED } from "../pagePartsData";

  let keep = $state("newest");
</script>

<Selector label="When both sides changed" items={HINTED} bind:value={keep} activation="manual" />
