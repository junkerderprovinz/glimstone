// The sample app syncs folders between a few devices. Nothing here is real.
import { NOTIFY_REDACTED, type InstanceFigure, type NotifyChannel, type UnitChoice } from "@glimstone/core";

export interface Folder {
  name: string;
  path: string;
  size: string;
  /** The largest file it takes. */
  limit?: { amount: number; unit: string };
  hidden?: boolean;
}

export const FOLDERS: Folder[] = [
  { name: "Photos", path: "/data/photos", size: "212 GB" },
  { name: "Documents", path: "/data/documents", size: "880 MB" },
  { name: "Projects from the old laptop and the year before", path: "/data/projects", size: "2.4 GB" },
];

export interface Backup {
  name: string;
  path: string;
  size: string;
}

export const SIZE_UNITS: UnitChoice<string>[] = ["MB", "GB"].map((unit) => ({ value: unit, label: unit }));

export interface Instance {
  id: string;
  name: string;
  eyebrow: string;
  system?: string;
  facts?: string[];
  figures?: InstanceFigure[];
  state: { tone: "ok" | "neutral" | "warn" | "fail"; label: string };
  route?: string;
  note?: string;
  problem?: string;
  /** A phone has no page to open. */
  opens: boolean;
  own?: boolean;
}

export const INSTANCES: Instance[] = [
  {
    id: "tower",
    name: "Tower",
    eyebrow: "Container",
    system: "Unraid",
    facts: ["3.3.7", "192.168.1.20"],
    figures: [
      { value: "3", label: "Folders" },
      { value: "0", label: "Waiting" },
    ],
    state: { tone: "neutral", label: "This instance" },
    note: "Last sync 2 minutes ago",
    opens: true,
    own: true,
  },
  {
    id: "attic",
    name: "The old server in the attic",
    eyebrow: "Container",
    state: { tone: "ok", label: "Connected" },
    route: "Direct",
    note: "Last sync 5 minutes ago",
    opens: true,
  },
  {
    id: "laptop",
    name: "Laptop",
    eyebrow: "Desktop app",
    system: "Windows",
    facts: ["3.3.7"],
    state: { tone: "fail", label: "Not reachable" },
    problem: "No answer since yesterday, 21:40. Check that the laptop is on and has a network.",
    opens: true,
  },
  {
    id: "phone",
    name: "Phone",
    eyebrow: "Android app",
    system: "Android 15",
    facts: ["3.3.6"],
    state: { tone: "ok", label: "Connected" },
    route: "Relay",
    opens: false,
  },
  {
    id: "tablet",
    name: "Tablet",
    eyebrow: "Android app",
    system: "Android 14",
    state: { tone: "warn", label: "Not approved yet" },
    note: "Asked today, 09:12",
    opens: true,
  },
];

export const CHANNELS: NotifyChannel[] = [
  { id: "ntfy", kind: "ntfy", enabled: true, on: "failure", ntfy: { url: "https://ntfy.sh/sample-alerts", token: NOTIFY_REDACTED } },
  { id: "discord", kind: "discord", name: "Team chat", enabled: false, on: "always", discord: { url: "https://discord.com/api/webhooks/1234/********" } },
];

export const EVENTS = [
  { id: "conflict", label: "A file changed on both sides" },
  { id: "away", label: "An instance has not answered for a day" },
];

export const CONFLICTS = [
  { id: "newest", label: "Newest", hint: "Keeps the version changed last and moves the other one to the trash." },
  { id: "both", label: "Both", hint: "Keeps both files and adds the device's name to the older one." },
  { id: "ask", label: "Ask me", hint: "Both versions wait until you pick one." },
];

export type TimeUnit = "minute" | "hour" | "day" | "week";

export const timeUnits = (n: number, units: TimeUnit[]): UnitChoice<TimeUnit>[] => units.map((unit) => ({ value: unit, label: n === 1 ? unit : `${unit}s` }));

export type AddPlace = "card" | "under";

export const ADD_PLACES: { id: AddPlace; label: string; hint: string }[] = [
  { id: "card", label: "On the card", hint: "Add stands at the end of the card's foot, where it also stands while the list is empty." },
  { id: "under", label: "Under the card", hint: "Add stands below the card, as wide as the card is." },
];
