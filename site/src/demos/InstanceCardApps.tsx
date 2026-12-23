import { useState } from "react";
import { Badge, Card, InstanceCard, RoleToggle } from "@glimstone/react";
import type { RoleState } from "@glimstone/core";
import { Glyph } from "../glyph";
import { DEMO_APPS, OPEN_HINT, PEER, ROLES, ROLES_AT_START, roleLineFor, type RoleKind } from "../instanceCardData";

const LAYOUT = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 24rem), 1fr))", alignItems: "start", gap: 24 } as const;
const COLUMN = { display: "flex", flexDirection: "column", gap: 12, minWidth: 0 } as const;

// Two apps side by side, each with its own grid: Alpha's cards are as tall as
// each other and Bravo's as tall as Atlas with its roles. Open and the roles
// say what they would do.
export default function InstanceCardApps() {
  const [said, setSaid] = useState("Nothing yet");
  const [roles, setRoles] = useState(ROLES_AT_START);
  const set = (kind: RoleKind, state: RoleState) => setRoles((r) => ({ ...r, [kind]: state }));
  return (
    <div style={{ width: "100%" }}>
      <div style={LAYOUT}>
        {DEMO_APPS.map((app) => (
          <section key={app.id} data-app={app.id} style={COLUMN}>
            <h3 className="glim-eyebrow">{app.name}</h3>
            <Card title="Instances" hint={OPEN_HINT}>
              <div className="glim-instance-grid">
                {app.instances.map((inst, i) => (
                  <InstanceCard
                    key={inst.id}
                    data-instance={inst.id}
                    logo={<Glyph name={app.logo} />}
                    name={inst.name}
                    eyebrow={inst.eyebrow}
                    system={inst.system}
                    badges={inst.self ? <Badge tone="neutral">This instance</Badge> : <Badge tone="ok">Connected</Badge>}
                    facts={inst.facts}
                    figures={inst.figures}
                    note={inst.note}
                    onOpen={() => setSaid(`Opened ${inst.name}`)}
                    hueIndex={i}
                  >
                    {inst.id === "atlas" && (
                      <div className="glim-role-toggles">
                        {ROLES.map((r) => (
                          <RoleToggle
                            key={r.kind}
                            data-role={r.kind}
                            label={r.label}
                            glyph={<Glyph name={r.glyph} />}
                            state={roles[r.kind]}
                            line={roleLineFor(roles[r.kind])}
                            onTurnOn={() => {
                              set(r.kind, "waiting");
                              setSaid(`Asked ${PEER} for ${r.label}`);
                            }}
                            onTurnOff={() => {
                              set(r.kind, "off");
                              setSaid(`${r.label} off`);
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </InstanceCard>
                ))}
              </div>
            </Card>
          </section>
        ))}
      </div>
      <output data-hook="said">{said}</output>
    </div>
  );
}
