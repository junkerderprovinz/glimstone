import { useState, type ReactNode } from "react";
import { Button, ConfirmButton } from "@glimstone/react";

const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 } as const;
const wipe = () => new Promise((r) => setTimeout(r, 900));

export default function ConfirmButtonBasic() {
  const [gone, setGone] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const done = (what: string) => setGone((g) => [...g, what]);
  const scene = (what: string, name: string, said: string, button: ReactNode) =>
    gone.includes(what) ? (
      <div style={row}>
        <span role="note">{said}</span>
        <Button label="Bring it back" labelKey={null} variant="icon" onClick={() => setGone((g) => g.filter((x) => x !== what))} />
      </div>
    ) : (
      <div style={row}>
        <span>{name}</span>
        {button}
      </div>
    );
  return (
    <div style={{ display: "grid", gap: 16, width: 460 }}>
      {scene("location", "Hetzner storage box", "The location is removed.", (
        <ConfirmButton label="Remove location" labelKey="delete" verb="remove" question="Really remove the location?" onConfirm={() => done("location")} />
      ))}
      {scene("container", "Container nginx-proxy", "The container is deleted.", (
        <ConfirmButton label="Delete container" labelKey="delete" aria-label="Delete container nginx-proxy" data-row="nginx-proxy" variant="icon" compact onConfirm={() => done("container")} />
      ))}
      {scene("disk", asking ? "Everything on /dev/sdb is lost for good" : "Disk /dev/sdb, 2 TB", "The disk is wiped.", (
        <ConfirmButton label="Wipe disk" labelKey="delete" verb="wipe" onArm={setAsking} onConfirm={() => wipe().then(() => done("disk"))} />
      ))}
      {scene("settings", "Settings", "Monday's settings are back.", (
        <ConfirmButton label="Go back to Monday's settings" labelKey="overwrite" question="Really?" onConfirm={() => done("settings")} />
      ))}
    </div>
  );
}
