// The connection row demos: a VPN, a cloud drive, a registry and a debrid
// account wearing their catalog marks, the last one a wordmark, and a server
// and a share of the app's own under their glyphs.
// A test reaches the first two and the share and fails on the server, and the
// registry has no test until it is signed in again. The share brings a Mount
// of its own that turns into Unmount. Each framework's demo draws the glyphs
// its own way.
import { connectionPlace, type ConnectionRowText, type ConnectionState, type ConnectionTest, type EmptyArtName, type MeterSpace, type TileMark } from "@glimstone/core";
import { DOWNLOAD_MARKS } from "@glimstone/core/downloadMarks";
import { REGISTRY_MARKS } from "@glimstone/core/registryMarks";
import { STORAGE_MARKS } from "@glimstone/core/storageMarks";
import { VPN_MARKS } from "@glimstone/core/vpnMarks";

export const CONNECTION_TEXT: ConnectionRowText = { test: "Test", edit: "Edit", remove: "Remove" };

export interface DemoConnection {
  id: string;
  name: string;
  /** A catalog mark, or the name of the glyph that stands in for one. */
  mark: TileMark | string;
  status: string;
  /** What the name cannot say, in the (i) beside it. */
  hint?: string;
  /** A badge after the name. */
  badge?: string;
  /** The badge's tone, fail unless it says a plain fact. */
  tone?: "fail" | "neutral";
  /** A second quiet line. */
  more?: string;
  reaches: boolean;
  /** Leaves the Test button out. */
  untested?: boolean;
  /** Offers Mount and Unmount before the row's own buttons. */
  mountable?: boolean;
  /** What goes with the connection, in the bubble of Remove. */
  removeHint?: string;
  /** Offers Sign out, which asks first. */
  signOut?: boolean;
}

export const CONNECTIONS: DemoConnection[] = [
  { id: "mullvad", name: "Mullvad VPN", mark: VPN_MARKS.mullvad, status: "Connected, traffic leaves in Vienna", more: "Used by nightly-backup and photos", removeHint: "nightly-backup and photos lose their way out", reaches: true },
  { id: "nextcloud", name: "Nextcloud", mark: STORAGE_MARKS.nextcloud, status: "Signed in as maria at cloud.example.org", signOut: true, reaches: true },
  { id: "ghcr", name: "GitHub Container Registry", mark: REGISTRY_MARKS.github, status: "Signed in as maria-builds", badge: "Sign-in expired", reaches: false, untested: true },
  { id: "alldebrid", name: "AllDebrid", mark: DOWNLOAD_MARKS.alldebrid, status: "Premium until 12 March", reaches: true },
  { id: "sftp", name: "Backup server", mark: "IconServer", status: "Not tested yet", badge: "Read only", tone: "neutral", reaches: false },
  { id: "media", name: "Media share", mark: "IconFolder", status: "SMB share on 192.168.1.20", hint: "A share is reachable for apps only while it is mounted.", reaches: true, mountable: true },
];

/** A test that takes a moment and comes back with what it found. */
export const testConnection = (c: DemoConnection) =>
  new Promise<ConnectionTest>((done) =>
    setTimeout(() => done(c.reaches ? { tone: "ok", title: "Reached" } : { tone: "danger", title: "Not reached: the server refused the sign-in" }), 400),
  );

export interface DemoMount {
  mounted: boolean;
  busy?: boolean;
}

/** The share's Mount or Unmount, with its glyph by name for each demo to draw. */
export function mountAction(m: DemoMount | undefined) {
  const mounted = m?.mounted ?? false;
  return {
    id: "mount",
    label: mounted ? "Unmount" : "Mount",
    labelKey: mounted ? "unmount" : "mount",
    glyph: mounted ? "IconUnlink" : "IconLink",
    busy: m?.busy,
    tone: mounted ? ("ok" as const) : undefined,
    title: mounted ? "Mounted at /mnt/remotes/media" : undefined,
  };
}

/** Sign out, with its glyph by name, asking in its own words. */
export const SIGN_OUT = { id: "sign-out", label: "Sign out", labelKey: null, glyph: "IconUnlink", ask: { question: "Really sign out?" } };

/** Mounting or unmounting takes a moment too. */
export const toggleMount = (mounted: boolean) => new Promise<boolean>((done) => setTimeout(() => done(!mounted), 400));

// The targets demo: the ways to add a target as tiles, the drive's only where
// the app can register one, and a list of targets, each saying at the top right
// whether it is connected and under its name only where it leads. A space meter
// stands under the targets that report their space, warning at three quarters
// and red from nine tenths.

export interface DemoAddTile {
  id: string;
  art: EmptyArtName;
  title: string;
  sub: string;
}

export const ADD_TILES: DemoAddTile[] = [
  { id: "shares", art: "empty-shares", title: "Share a folder", sub: "Paired devices back up here" },
  { id: "cloud", art: "empty-cloud", title: "Cloud", sub: "Nextcloud, Google Drive and many more" },
  { id: "storage", art: "empty-storage", title: "Object storage", sub: "S3, MinIO or Garage" },
  { id: "server", art: "empty-protocol", title: "Server", sub: "SFTP, SMB or WebDAV" },
  { id: "drives", art: "empty-drives", title: "Drive", sub: "USB disks and removable drives" },
];

export interface DemoTarget {
  id: string;
  name: string;
  /** A catalog mark, or the name of the glyph that stands in for one. */
  mark: TileMark | string;
  state: ConnectionState;
  stateLabel?: string;
  place?: string;
  /** Why a check failed, a quiet line under the place. */
  why?: string;
  space?: MeterSpace;
  /** How the last check came out, which tints Test green once it found the target. */
  test?: ConnectionTest;
}

export const TARGETS: DemoTarget[] = [
  { id: "nextcloud", name: "Nextcloud", mark: STORAGE_MARKS.nextcloud, state: "ok", test: { tone: "ok" }, place: connectionPlace("https://10.234.78.6/remote.php/dav/files/maria"), space: { used: 63e6, total: 100e6 } },
  { id: "opencloud", name: "OpenCloud", mark: STORAGE_MARKS.opencloud, state: "ok", test: { tone: "ok" }, place: connectionPlace("https://10.234.78.7:9200/dav"), space: { used: 64e6, total: 80e6 } },
  { id: "minio", name: "Offsite bucket", mark: STORAGE_MARKS.minio, state: "unchecked", place: connectionPlace("https://s3.example.org/backups"), space: { free: 70e9, total: 1e12 } },
  { id: "old-nas", name: "Old NAS", mark: "IconServer", state: "fail", place: "10.234.78.99", why: "The server could not be reached." },
  { id: "laptop", name: "Maria's laptop", mark: "IconLaptop", state: "warn", stateLabel: "Only through the relay" },
  { id: "sftp", name: "NAS (SFTP)", mark: "IconServer", state: "ok", test: { tone: "ok" }, place: connectionPlace("sftp://10.234.78.3/backups"), space: { used: 1.02e12, total: 1.8e12 } },
];
