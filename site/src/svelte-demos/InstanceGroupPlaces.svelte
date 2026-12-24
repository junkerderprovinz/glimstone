<script lang="ts">
  import { Badge, Button, InstanceCard, InstanceGroup, Selector } from "@glimstone/svelte";
  import { glyph } from "../svelte/glyph";
  import { GROUP_HINT, PEERS } from "../pagePartsData";

  const PLACES = [
    { id: "phone" as const, label: "Phone" },
    { id: "wide" as const, label: "Wide window" },
  ];
  let place = $state<"phone" | "wide">("phone");
  let said = $state("Nothing yet");
  let lit = $state(false);
</script>

<div style="display: grid; gap: 24px; width: 100%">
  <div style="display: flex; flex-wrap: wrap; gap: 12px">
    <Selector label="Window" items={PLACES} bind:value={place} activation="manual" inline />
    <Button label="Point at Tower" labelKey={null} onClick={() => (lit = !lit)} />
  </div>
  <InstanceGroup title="Instances" hint={GROUP_HINT} sidebar={place === "wide"}>
    {#each PEERS as p, i (p.id)}
      <InstanceCard
        data-instance={p.id}
        logo={glyph("IconBolt")}
        name={p.name}
        eyebrow={p.eyebrow}
        system={p.system}
        facts={p.facts}
        figures={p.figures}
        problem={p.problem}
        note={p.note}
        onOpen={p.opens ? () => (said = `Opened ${p.id}`) : undefined}
        opensWhole
        lit={lit && p.id === "tower"}
        hueIndex={i}
      >
        {#snippet badges()}
          {#if p.route}<Badge tone="neutral">{p.route}</Badge>{/if}
          <Badge tone={p.state.tone}>{p.state.label}</Badge>
        {/snippet}
      </InstanceCard>
    {/each}
  </InstanceGroup>
  <output data-hook="said">{said}</output>
</div>
