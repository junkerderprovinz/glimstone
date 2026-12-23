// Two made-up apps for the instance card demo: Alpha runs jobs on two devices,
// and Bravo keeps backups on two servers, Atlas filling roles for Cellar.
import type { InstanceFigure, RoleState } from "@glimstone/core";

export interface DemoInstance {
  id: string;
  name: string;
  self?: boolean;
  eyebrow: string;
  system?: string;
  facts: string[];
  figures: InstanceFigure[];
  note: string;
}

export interface DemoApp {
  id: string;
  name: string;
  /** The glyph that stands in for the app's logo. */
  logo: string;
  instances: DemoInstance[];
}

export const PEER = "Cellar";

export const OPEN_HINT = "Open leads to the details of an instance.";

export const DEMO_APPS: DemoApp[] = [
  {
    id: "alpha",
    name: "Alpha",
    logo: "IconBolt",
    instances: [
      {
        id: "tower",
        name: "Tower",
        self: true,
        eyebrow: "Container",
        system: "Unraid",
        facts: ["3.3.7", "192.168.1.20:8484"],
        figures: [
          { value: "3", label: "Jobs" },
          { value: "0", label: "Running" },
        ],
        note: "Next run today, 18:00",
      },
      {
        id: "laptop",
        name: "Laptop",
        eyebrow: "Desktop app",
        facts: ["3.3.7", "192.168.1.31:8484"],
        figures: [
          { value: "1", label: "Jobs" },
          { value: "0", label: "Running" },
        ],
        note: "Last run today, 14:30",
      },
    ],
  },
  {
    id: "bravo",
    name: "Bravo",
    logo: "IconCube",
    instances: [
      {
        id: "atlas",
        name: "Atlas",
        self: true,
        eyebrow: "Container",
        system: "Unraid",
        facts: ["10.9.3", "192.168.1.40:8080"],
        figures: [
          { value: "6 / 6", label: "Protected" },
          { value: "0", label: "Anomalies" },
        ],
        note: "Last backup 3 hours ago",
      },
      {
        id: "cellar",
        name: "Cellar",
        eyebrow: "Container",
        system: "Unraid",
        facts: ["10.9.3", "192.168.2.12:8080"],
        figures: [
          { value: "4 / 4", label: "Protected" },
          { value: "0", label: "Anomalies" },
        ],
        note: "Last backup 5 hours ago",
      },
    ],
  },
];

export type RoleKind = "receiver" | "fetcher" | "zfs" | "keeper";

export const ROLES: { kind: RoleKind; label: string; glyph: string }[] = [
  { kind: "receiver", label: "Receiver", glyph: "IconReceiver" },
  { kind: "fetcher", label: "Fetcher", glyph: "IconLatest" },
  { kind: "zfs", label: "ZFS server", glyph: "IconZFS" },
  { kind: "keeper", label: "Key keeper", glyph: "IconKey" },
];

export const ROLES_AT_START: Record<RoleKind, RoleState> = { receiver: "on", fetcher: "off", zfs: "off", keeper: "on" };

export const roleLineFor = (state: RoleState) => (state === "waiting" ? `Waiting for ${PEER}` : `for ${PEER}`);

export const LAYOUT = "display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr)); align-items: start; gap: 24px";
export const COLUMN = "display: flex; flex-direction: column; gap: 24px; min-width: 0";
