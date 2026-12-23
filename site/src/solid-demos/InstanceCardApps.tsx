import { createSignal, For, Show } from "solid-js";
import { Badge, Card, InstanceCard, RoleToggle } from "@glimstone/solid";
import type { RoleState } from "@glimstone/core";
import { glyph } from "../solid/glyph";
import { COLUMN, DEMO_APPS, LAYOUT, OPEN_HINT, PEER, ROLES, ROLES_AT_START, roleLineFor, type RoleKind } from "../instanceCardData";

// Two apps side by side, each with its own grid: Alpha's cards are as tall as
// each other and Bravo's as tall as Atlas with its roles. Open and the roles
// say what they would do.
export default function InstanceCardApps() {
  const [said, setSaid] = createSignal("Nothing yet");
  const [roles, setRoles] = createSignal(ROLES_AT_START);
  const set = (kind: RoleKind, state: RoleState) => setRoles((r) => ({ ...r, [kind]: state }));
  return (
    <div style={{ width: "100%" }}>
      <div style={LAYOUT}>
        <For each={DEMO_APPS}>
          {(app) => (
            <section data-app={app.id} style={COLUMN}>
              <h3 class="glim-eyebrow">{app.name}</h3>
              <Card title="Instances" hint={OPEN_HINT}>
                <div class="glim-instance-grid">
                  <For each={app.instances}>
                    {(inst, i) => (
                      <InstanceCard
                        data-instance={inst.id}
                        logo={glyph(app.logo)}
                        name={inst.name}
                        eyebrow={inst.eyebrow}
                        system={inst.system}
                        badges={inst.self ? <Badge tone="neutral">This instance</Badge> : <Badge tone="ok">Connected</Badge>}
                        facts={inst.facts}
                        figures={inst.figures}
                        note={inst.note}
                        onOpen={() => setSaid(`Opened ${inst.name}`)}
                        hueIndex={i()}
                      >
                        <Show when={inst.id === "atlas"}>
                          <div class="glim-role-toggles">
                            <For each={ROLES}>
                              {(r) => (
                                <RoleToggle
                                  data-role={r.kind}
                                  label={r.label}
                                  glyph={glyph(r.glyph)}
                                  state={roles()[r.kind]}
                                  line={roleLineFor(roles()[r.kind])}
                                  onTurnOn={() => {
                                    set(r.kind, "waiting");
                                    setSaid(`Asked ${PEER} for ${r.label}`);
                                  }}
                                  onTurnOff={() => {
                                    set(r.kind, "off");
                                    setSaid(`${r.label} off`);
                                  }}
                                />
                              )}
                            </For>
                          </div>
                        </Show>
                      </InstanceCard>
                    )}
                  </For>
                </div>
              </Card>
            </section>
          )}
        </For>
      </div>
      <output data-hook="said">{said()}</output>
    </div>
  );
}
