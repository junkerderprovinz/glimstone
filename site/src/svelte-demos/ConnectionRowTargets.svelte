<script lang="ts">
  import { EMPTY_ART } from "@glimstone/core";
  import { Card, ConnectionRow, Meter } from "@glimstone/svelte";
  import { ADD_TILES, CONNECTION_TEXT, TARGETS } from "../connectionData";
  import { glyph } from "../svelte/glyph";

  let said = $state("Nothing pressed yet");
</script>

<div style="display: grid; gap: 24px; width: 100%; max-width: 1280px; padding-top: 12px">
  <Card title="Add a target">
    <div class="glim-choice-grid">
      {#each ADD_TILES as t (t.id)}
        <button type="button" class="glim-choice glim-choice--stacked" onclick={() => (said = `Adding: ${t.title}`)}>
          <span class="glim-choice-art" aria-hidden="true">{@html EMPTY_ART[t.art]}</span>
          <span>
            <span class="glim-choice-title">{t.title}</span>
            <span class="glim-choice-sub">{t.sub}</span>
          </span>
        </button>
      {/each}
    </div>
  </Card>
  <Card title="Your targets">
    <div class="glim-connection-list">
      {#each TARGETS as t (t.id)}
        {#snippet more()}
          {#if t.why}<p class="glim-connection-status">{t.why}</p>{/if}
          {#if t.space}<Meter space={t.space} label={`Space on ${t.name}`} />{/if}
        {/snippet}
        <ConnectionRow
          name={t.name}
          mark={typeof t.mark === "string" ? glyph(t.mark) : t.mark}
          status={t.place}
          state={t.state}
          stateLabel={t.stateLabel}
          test={t.test}
          children={t.why || t.space ? more : undefined}
          text={CONNECTION_TEXT}
          onTest={() => (said = `Testing ${t.name}`)}
          onEdit={() => (said = `Editing ${t.name}`)}
          onRemove={() => (said = `Removed ${t.name}`)}
        />
      {/each}
    </div>
    <output>{said}</output>
  </Card>
</div>
