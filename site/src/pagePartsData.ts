// What the demos of the page parts show: a list of folders, an app's
// instances in every state they can be in, and a strip whose choices explain
// themselves.
import type { InstanceFigure } from "@glimstone/core";

export const WINDOW_TEXT = { cancel: "Cancel", close: "Close" };

export interface DemoFolder {
  name: string;
  size: string;
}

export const FOLDERS: DemoFolder[] = [
  { name: "photos", size: "12 GB" },
  { name: "documents", size: "880 MB" },
  { name: "projects-from-the-old-laptop-and-the-year-before", size: "2.4 GB" },
];

export interface DemoPeer {
  id: string;
  name: string;
  eyebrow: string;
  system?: string;
  facts?: string[];
  figures?: InstanceFigure[];
  state: { tone: "ok" | "neutral" | "warn" | "fail"; label: string };
  /** The way the connection takes. */
  route?: string;
  note?: string;
  problem?: string;
  /** Whether it has a page to open; a phone has none. */
  opens?: boolean;
}

export const GROUP_HINT = "Every device this app runs on. Open leads to its page.";

/** A page with several groups, each under its own heading. */
export const PAGE_GROUPS = [
  { title: "Instances", hint: GROUP_HINT, cards: [{ name: "Tower", eyebrow: "Container" }, { name: "Laptop", eyebrow: "Desktop" }] },
  { title: "Shared repositories", hint: "Places that several of these instances back up to.", cards: [{ name: "Cellar NAS", eyebrow: "SFTP" }] },
];

/** The places a backup goes to, each with fields of its own. */
export const DESTINATIONS = [
  { name: "Cellar NAS", path: "/mnt/backup" },
  { name: "Attic disk", path: "/mnt/attic" },
];

export const PEERS: DemoPeer[] = [
  {
    id: "tower",
    name: "Tower",
    eyebrow: "Container",
    system: "Unraid",
    facts: ["3.3.7", "192.168.1.20:8484"],
    figures: [
      { value: "3", label: "Jobs" },
      { value: "0", label: "Running" },
    ],
    state: { tone: "neutral", label: "This instance" },
    note: "Next run today, 18:00",
    opens: true,
  },
  {
    id: "attic",
    name: "The old server in the attic that nobody has touched since spring",
    eyebrow: "Container",
    state: { tone: "ok", label: "Connected" },
    route: "Direct",
    note: "Last run yesterday, 23:10",
    opens: true,
  },
  {
    id: "laptop",
    name: "Laptop",
    eyebrow: "Desktop app",
    system: "Windows",
    facts: ["3.3.7"],
    state: { tone: "fail", label: "Not reachable" },
    problem: "No answer from 192.168.1.31:8484. Check that the device is on and in the same network.",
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
  },
];

export const HINTED = [
  { id: "newest", label: "Newest", hint: "Keeps the version changed last and moves the other one to the trash." },
  { id: "both", label: "Both", hint: "Keeps both files and adds the device's name to the older one." },
  { id: "ask", label: "Ask me", hint: "Waits until you pick a version yourself.", disabled: true },
];
