<script lang="ts">
  import { Badge, Card, InstanceCard, RoleToggle } from "@glimstone/svelte";
  import type { RoleState } from "@glimstone/core";
  import { glyph } from "../svelte/glyph";
  import { COLUMN, DEMO_APPS, LAYOUT, OPEN_HINT, PEER, ROLES, ROLES_AT_START, roleLineFor, type RoleKind } from "../instanceCardData";

  // Two apps side by side, each with its own grid: Alpha's cards are as tall as
  // each other and Bravo's as tall as Atlas with its roles. Open and the roles
  // say what they would do.
  let said = $state("Nothing yet");
  let roles = $state({ ...ROLES_AT_START });
  const set = (kind: RoleKind, next: RoleState) => (roles = { ...roles, [kind]: next });
</script>

<div style="width: 100%">
  <div style={LAYOUT}>
    {#each DEMO_APPS as app (app.id)}
      <section data-app={app.id} style={COLUMN}>
        <h3 class="glim-eyebrow">{app.name}</h3>
        <Card title="Instances" hint={OPEN_HINT}>
          <div class="glim-instance-grid">
            {#each app.instances as inst, i (inst.id)}
              {#snippet badges()}
                {#if inst.self}<Badge tone="neutral">This instance</Badge>{:else}<Badge tone="ok">Connected</Badge>{/if}
              {/snippet}
              {#snippet toggles()}
                <div class="glim-role-toggles">
                  {#each ROLES as r (r.kind)}
                    <RoleToggle
                      data-role={r.kind}
                      label={r.label}
                      glyph={glyph(r.glyph)}
                      state={roles[r.kind]}
                      line={roleLineFor(roles[r.kind])}
                      onTurnOn={() => {
                        set(r.kind, "waiting");
                        said = `Asked ${PEER} for ${r.label}`;
                      }}
                      onTurnOff={() => {
                        set(r.kind, "off");
                        said = `${r.label} off`;
                      }}
                    />
                  {/each}
                </div>
              {/snippet}
              <InstanceCard
                data-instance={inst.id}
                logo={glyph(app.logo)}
                name={inst.name}
                eyebrow={inst.eyebrow}
                system={inst.system}
                {badges}
                facts={inst.facts}
                figures={inst.figures}
                note={inst.note}
                onOpen={() => (said = `Opened ${inst.name}`)}
                hueIndex={i}
                children={inst.id === "atlas" ? toggles : undefined}
              />
            {/each}
          </div>
        </Card>
      </section>
    {/each}
  </div>
  <output data-hook="said">{said}</output>
</div>
