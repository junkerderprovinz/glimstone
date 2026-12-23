<script lang="ts">
  import { Card, TextArea } from "@glimstone/svelte";
  import { PATTERNS, patternError } from "../patternData";

  let text = $state("");
</script>

<div style="width: 100%; max-width: 480px; padding-top: 12px">
  <Card title={PATTERNS.label}>
    <TextArea label={PATTERNS.label} mono rows={3} intro={PATTERNS.intro} placeholder={PATTERNS.example} hint={PATTERNS.hint} error={patternError(text)} bind:value={text} />
  </Card>
</div>
