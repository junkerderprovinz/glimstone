import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { DESKTOP_QUERY, FOLDER_WINDOW_TEXT, mediaMatches, notifyCardTextEn, subscribeMedia } from "@glimstone/core";
import { NOTIFY_PROVIDERS } from "@glimstone/core/notifyProviders";
import {
  Badge,
  Button,
  Card,
  ConfirmButton,
  FieldRow,
  FieldRowGroup,
  GlyphField,
  IconButton,
  InstanceCard,
  InstanceGroup,
  ListCard,
  ListRow,
  NotifyCard,
  PageHead,
  PathField,
  Selector,
  SettingsNav,
  SidebarCard,
  SidebarRow,
  StatusSummary,
  TextArea,
  TextField,
  Toggle,
  UnitField,
  useLabelMode,
  Window,
} from "@glimstone/react";
import { FOLDER_START, browseFolders, makeFolder } from "../src/folderData";
import { Glyph } from "../src/glyph";
import { LOOK_AXES, LOOK_GROUPS } from "../src/lookAxes";
import { useLook } from "../src/look";
import { demoNotify } from "../src/notifyData";
import { ADD_PLACES, CHANNELS, CONFLICTS, EVENTS, FOLDERS, INSTANCES, SIZE_UNITS, timeUnits, type AddPlace, type Backup, type Folder, type Instance, type TimeUnit } from "./data";

const WINDOW_TEXT = { cancel: "Cancel", close: "Close" };
const LOGO = <Glyph name="IconBolt" size={36} />;
const GROUP_HINT = "Every device this app runs on. Open leads to its page.";

const go = (path: string) => {
  location.hash = path;
};

function useRoute() {
  const [route, setRoute] = useState(location.hash.slice(1) || "/");
  useEffect(() => {
    const follow = () => {
      setRoute(location.hash.slice(1) || "/");
      scrollTo(0, 0);
    };
    addEventListener("hashchange", follow);
    return () => removeEventListener("hashchange", follow);
  }, []);
  return route;
}

const followWidth = (changed: () => void) => subscribeMedia(DESKTOP_QUERY, changed);
const useDesktop = () => useSyncExternalStore(followWidth, () => mediaMatches(DESKTOP_QUERY));

function Head({ title, line, children }: { title: string; line?: string; children?: ReactNode }) {
  return (
    <PageHead title={title} logo={LOGO} line={line} settingsHref="#/settings">
      {children}
    </PageHead>
  );
}

function Instances({ list, onRemove }: { list: Instance[]; onRemove: (id: string) => void }) {
  const desktop = useDesktop();
  return (
    <InstanceGroup title="Instances" hint={GROUP_HINT} hueIndex={0}>
      {list.map((p, i) => (
        <InstanceCard
          key={p.id}
          logo={LOGO}
          name={p.name}
          eyebrow={p.eyebrow}
          system={p.system}
          badges={
            <>
              {p.route && <Badge tone="neutral">{p.route}</Badge>}
              <Badge tone={p.state.tone}>{p.state.label}</Badge>
            </>
          }
          facts={p.facts}
          figures={p.figures}
          problem={p.problem}
          note={p.note}
          actions={!p.own && <ConfirmButton label="Remove" labelKey="remove" onConfirm={() => onRemove(p.id)} />}
          onOpen={p.opens ? () => go(`/instances/${p.id}`) : undefined}
          opensWhole={!desktop}
          hueIndex={i}
        />
      ))}
    </InstanceGroup>
  );
}

function InstanceSummary({ list }: { list: Instance[] }) {
  const need = (state: "fail" | "warn", one: string, more: string) => {
    const found = list.filter((p) => p.state.tone === state);
    return {
      count: found.length,
      tone: state,
      label: `${found.length === 1 ? one : more}: ${found.map((p) => p.name).join(", ")}`,
      action: { label: "Open", labelKey: "open", onClick: () => go(found.length === 1 ? `/instances/${found[0]!.id}` : "/instances") },
    };
  };
  const needs = [need("fail", "instance does not answer", "instances do not answer"), need("warn", "instance waits for your approval", "instances wait for your approval")];
  const open = needs[0]!.count + needs[1]!.count;
  return (
    <StatusSummary
      tone={open ? "warn" : "ok"}
      title={open ? `${open} of ${list.length} instances ${open === 1 ? "needs" : "need"} a look` : `All ${list.length} instances answer`}
      detail={open ? "The others answer and are in step." : "Every folder is in step."}
      action={{ label: "All instances", labelKey: null, glyph: <Glyph name="IconServer" />, onClick: () => go("/instances") }}
      needs={needs}
    />
  );
}

interface FolderList {
  folders: Folder[];
  add: (folder: Folder) => void;
  change: (folder: Folder, next: Folder) => void;
  remove: (folder: Folder) => void;
  addPlace: AddPlace;
}

const FOLDER_PICKER = { browse: browseFolders, makeFolder, text: FOLDER_WINDOW_TEXT };

const deleted = () => new Promise<void>((done) => setTimeout(done, 1500));

function FolderWindow({ folder, onDone, onDelete, onClose }: { folder?: Folder; onDone: (folder: Folder) => void; onDelete?: () => void; onClose: () => void }) {
  const [name, setName] = useState(folder?.name ?? "");
  const [path, setPath] = useState(folder?.path ?? FOLDER_START);
  const [limit, setLimit] = useState(folder?.limit ?? { amount: 0, unit: "GB" });
  const [hidden, setHidden] = useState(folder?.hidden ?? false);
  const done = {
    label: folder ? "Save" : "Add",
    labelKey: folder ? ("save" as const) : ("add" as const),
    primary: true,
    disabled: !name.trim() || !path,
    onClick: () => onDone({ name: name.trim(), path, size: folder?.size ?? "0 B", limit, hidden }),
  };
  const remove = { label: "Delete", labelKey: "delete" as const, ask: { question: "Really delete the folder?" }, onClick: () => deleted().then(onDelete) };
  return (
    <Window title={folder ? "Edit folder" : "Add folder"} text={WINDOW_TEXT} closeOnBackdrop={name === (folder?.name ?? "")} actions={onDelete ? [remove, done] : [done]} onClose={onClose}>
      <FieldRowGroup>
        <FieldRow label="Name">
          <TextField value={name} onChange={(e) => setName(e.target.value)} />
        </FieldRow>
        <FieldRow label="Folder">
          <PathField value={path} onChange={setPath} folders={FOLDER_PICKER} text={{ pick: "Browse" }} />
        </FieldRow>
        <FieldRow label="Largest file" hint="Bigger files stay on their device. 0 sets no limit.">
          <UnitField value={limit.amount} onChange={(amount) => setLimit({ ...limit, amount })} unit={limit.unit} onUnitChange={(unit) => setLimit({ ...limit, unit })} units={SIZE_UNITS} unitLabel="Unit" />
        </FieldRow>
        <FieldRow label="Hidden files too">
          <Toggle checked={hidden} onChange={setHidden} />
        </FieldRow>
      </FieldRowGroup>
    </Window>
  );
}

function BackupAddWindow({ onAdd, onClose }: { onAdd: (backup: Backup) => void; onClose: () => void }) {
  const [name, setName] = useState("");
  const [path, setPath] = useState(FOLDER_START);
  const [keep, setKeep] = useState({ amount: 30, unit: "day" as TimeUnit });
  const [versions, setVersions] = useState(true);
  const add = () => onAdd({ name: name.trim(), path, size: "48 KB" });
  return (
    <Window title="Add backup" text={WINDOW_TEXT} closeOnBackdrop={!name} actions={[{ label: "Add", labelKey: "add", primary: true, disabled: !name.trim() || !path, onClick: add }]} onClose={onClose}>
      <FieldRowGroup>
        <FieldRow label="Name">
          <TextField value={name} onChange={(e) => setName(e.target.value)} />
        </FieldRow>
        <FieldRow label="Folder">
          <PathField value={path} onChange={setPath} folders={FOLDER_PICKER} text={{ pick: "Browse" }} />
        </FieldRow>
        <FieldRow label="Keep for" hint="0 keeps it until you remove it.">
          <UnitField value={keep.amount} onChange={(amount) => setKeep({ ...keep, amount })} unit={keep.unit} onUnitChange={(unit) => setKeep({ ...keep, unit })} units={timeUnits(keep.amount, ["day", "week"])} unitLabel="Unit" />
        </FieldRow>
        <FieldRow label="Old versions too">
          <Toggle checked={versions} onChange={setVersions} />
        </FieldRow>
      </FieldRowGroup>
    </Window>
  );
}

function RenameWindow({ value, onDone, onClose }: { value: string; onDone: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(value);
  return (
    <Window title="Edit instance" text={WINDOW_TEXT} closeOnBackdrop={name === value} actions={[{ label: "Save", labelKey: "save", primary: true, disabled: !name.trim(), onClick: () => onDone(name.trim()) }]} onClose={onClose}>
      <FieldRow label="Name">
        <TextField value={name} onChange={(e) => setName(e.target.value)} />
      </FieldRow>
    </Window>
  );
}

function Folders({ folders, add, change, remove, addPlace }: FolderList) {
  const [filter, setFilter] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Folder | null>(null);
  const shown = folders.filter((f) => f.name.toLowerCase().includes(filter.trim().toLowerCase()));
  const open = () => setAdding(true);
  const under = addPlace === "under" && folders.length > 0;
  return (
    <>
      <ListCard
        title="Folders"
        hint="What the devices keep in step."
        empty={folders.length === 0}
        emptyTitle="No folders yet"
        art="empty-shares"
        search={<GlyphField glyph={<Glyph name="IconSearch" />} label="Filter folders" value={filter} onChange={(e) => setFilter(e.target.value)} />}
        noMatch={shown.length === 0 ? "No folder matches" : undefined}
        onAdd={under ? undefined : open}
        addLabel="Add folder"
        hueIndex={1}
      >
        {shown.map((f) => (
          <ListRow
            key={f.name}
            name={f.name}
            meta={f.path}
            tile={<Glyph name="IconFolder" />}
            value={f.size}
            action={{ label: "Edit", labelKey: "edit", glyph: <Glyph name="IconPencil" />, onClick: () => setEditing(f) }}
          />
        ))}
      </ListCard>
      {under && (
        <div className="under">
          <Button label="Add folder" labelKey="add" onClick={open} />
        </div>
      )}
      {adding && <FolderWindow onDone={add} onClose={() => setAdding(false)} />}
      {editing && <FolderWindow folder={editing} onDone={(next) => change(editing, next)} onDelete={() => remove(editing)} onClose={() => setEditing(null)} />}
    </>
  );
}

function AddPlaceCard({ place, onPlace }: { place: AddPlace; onPlace: (place: AddPlace) => void }) {
  return (
    <Card title="Open question" hueIndex={2}>
      <FieldRow label="Where Add stands" hint="In a list that has entries. The choice moves Add in the list above.">
        <Selector items={ADD_PLACES} value={place} onChange={onPlace} activation="manual" size="sm" />
      </FieldRow>
    </Card>
  );
}

function SyncCard() {
  const [conflict, setConflict] = useState("newest");
  const [every, setEvery] = useState({ amount: 15, unit: "minute" as TimeUnit });
  const [keep, setKeep] = useState({ amount: 30, unit: "day" as TimeUnit });
  return (
    <Card title="Sync" hueIndex={2}>
      <FieldRowGroup>
        <FieldRow label="When both sides changed">
          <Selector items={CONFLICTS} value={conflict} onChange={setConflict} activation="manual" size="sm" />
        </FieldRow>
        <FieldRow label="Look for changes every">
          <UnitField value={every.amount} onChange={(amount) => setEvery({ ...every, amount })} unit={every.unit} onUnitChange={(unit) => setEvery({ ...every, unit })} units={timeUnits(every.amount, ["minute", "hour", "day"])} unitLabel="Unit" min={1} />
        </FieldRow>
        <FieldRow label="Keep old versions for" hint="0 keeps none.">
          <UnitField value={keep.amount} onChange={(amount) => setKeep({ ...keep, amount })} unit={keep.unit} onUnitChange={(unit) => setKeep({ ...keep, unit })} units={timeUnits(keep.amount, ["day", "week"])} unitLabel="Unit" />
        </FieldRow>
      </FieldRowGroup>
    </Card>
  );
}

function ExclusionsCard() {
  const [text, setText] = useState("");
  return (
    <Card title="Exclusions" hueIndex={3}>
      <TextArea
        label="Patterns"
        mono
        rows={3}
        placeholder={"*.tmp\n**/cache/**"}
        hint="One pattern per line, for files and folders. *.tmp matches every file with that extension, **/cache/** everything in folders named cache."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
    </Card>
  );
}

function LookCards() {
  const look = useLook();
  return LOOK_GROUPS.map((group, i) => (
    <Card key={group} title={group} hueIndex={i}>
      <FieldRowGroup>
        {LOOK_AXES.filter((a) => a.group === group && (a.shown?.(look) ?? true)).map(({ id, label, hint, Control }) => (
          <FieldRow key={id} label={label} hint={typeof hint === "function" ? hint(look) : hint}>
            <Control size="sm" />
          </FieldRow>
        ))}
      </FieldRowGroup>
    </Card>
  ));
}

function NotificationsPage() {
  const [api] = useState(() => demoNotify(CHANNELS));
  return <NotifyCard api={api} text={notifyCardTextEn} app="Sample" lang="en" providers={NOTIFY_PROVIDERS} events={EVENTS} hueIndex={0} />;
}

function BackupsCard() {
  const [backups, setBackups] = useState<Backup[]>([]);
  const [adding, setAdding] = useState(false);
  const add = (backup: Backup) => setBackups((all) => [...all, backup]);
  return (
    <>
      <ListCard
        title="Backups"
        hint="A backup holds the folders, the instances and these settings."
        empty={backups.length === 0}
        emptyTitle="No backups yet"
        art="empty-backups"
        actions={backups.length === 0 && <Button label="Import" labelKey="import" onClick={() => add({ name: "Before the move", path: FOLDER_START, size: "48 KB" })} />}
        onAdd={() => setAdding(true)}
        addLabel="Add backup"
        hueIndex={0}
      >
        {backups.map((b) => (
          <ListRow key={b.name} name={b.name} meta={b.path} value={b.size} tile={<Glyph name="IconArchive" />} remove={{ label: "Remove", labelKey: "remove", onClick: () => setBackups((all) => all.filter((x) => x !== b)) }} />
        ))}
      </ListCard>
      {adding && <BackupAddWindow onAdd={add} onClose={() => setAdding(false)} />}
    </>
  );
}

const SETTINGS = [
  {
    title: "App",
    items: [
      { id: "general", label: "General", glyph: <Glyph name="IconTabGeneral" /> },
      { id: "look", label: "Look", glyph: <Glyph name="IconTabLook" /> },
      { id: "notifications", label: "Notifications", glyph: <Glyph name="IconNotifications" /> },
    ],
  },
  {
    title: "Pages",
    items: [
      { id: "folders", label: "Folders", glyph: <Glyph name="IconFolder" /> },
      { id: "instances", label: "Instances", glyph: <Glyph name="IconServer" /> },
    ],
  },
].map((g) => ({ ...g, items: g.items.map((p) => ({ ...p, href: `#/settings/${p.id}` })) }));

export function App() {
  const route = useRoute();
  const narrowRail = useLabelMode("sidebar") === "glyph";
  const [folders, setFolders] = useState(FOLDERS);
  const [instances, setInstances] = useState(INSTANCES);
  const [synced, setSynced] = useState("2 minutes ago");
  const [renaming, setRenaming] = useState(false);
  const [pinned, setPinned] = useState({ folders: true, instances: true });
  const [addPlace, setAddPlace] = useState<AddPlace>("card");
  const [, area = "", part] = route.split("/");

  const list: FolderList = {
    folders,
    add: (folder) => setFolders((all) => [...all, folder]),
    change: (folder, next) => setFolders((all) => all.map((f) => (f === folder ? next : f))),
    remove: (folder) => setFolders((all) => all.filter((f) => f !== folder)),
    addPlace,
  };
  const drop = (id: string) => setInstances((all) => all.filter((p) => p.id !== id));
  const places = [
    { path: "", label: "Overview", glyph: "IconDashboard" },
    ...(pinned.folders ? [{ path: "folders", label: "Folders", glyph: "IconFolder" }] : []),
    ...(pinned.instances ? [{ path: "instances", label: "Instances", glyph: "IconServer" }] : []),
  ];

  let page: ReactNode;
  if (area === "folders") {
    page = (
      <>
        <Head title="Folders" />
        <Folders {...list} />
        <AddPlaceCard place={addPlace} onPlace={setAddPlace} />
      </>
    );
  } else if (area === "instances" && part) {
    const peer = instances.find((p) => p.id === part);
    page = (
      <>
        <PageHead title={peer?.name ?? "Instances"} hint="One of the devices this app runs on." line={peer?.state.label} lineTone={peer?.state.tone === "fail" || peer?.state.tone === "warn" ? peer.state.tone : undefined} backHref="#/instances">
          <IconButton tip="Edit" glyph={<Glyph name="IconPencil" />} onClick={() => setRenaming(true)} />
        </PageHead>
        {peer && (
          <Card title="Details" hueIndex={instances.indexOf(peer)}>
            <FieldRow label="Kind" value={peer.eyebrow} />
            {peer.system && <FieldRow label="System" value={peer.system} />}
            {peer.facts?.[0] && <FieldRow label="Version" value={peer.facts[0]} />}
            <FieldRow label="State" value={peer.state.label} />
          </Card>
        )}
        {peer && renaming && (
          <RenameWindow
            value={peer.name}
            onDone={(name) => setInstances((all) => all.map((p) => (p === peer ? { ...p, name } : p)))}
            onClose={() => setRenaming(false)}
          />
        )}
      </>
    );
  } else if (area === "instances") {
    page = (
      <>
        <Head title="Instances" />
        <Instances list={instances} onRemove={drop} />
      </>
    );
  } else if (area === "settings") {
    page = (
      <>
        {!part && <PageHead title="Settings" backHref="#/" />}
        <SettingsNav label="Settings" groups={SETTINGS} value={part ?? null} backHref="#/settings">
          <div className="page">
            {part === "folders" && (
              <SidebarCard checked={pinned.folders} onChange={(on) => setPinned({ ...pinned, folders: on })} name="Folders" onOpen={() => go("/folders")} hueIndex={0}>
                <Folders {...list} />
              </SidebarCard>
            )}
            {part === "folders" && <SyncCard />}
            {part === "folders" && <ExclusionsCard />}
            {part === "instances" && (
              <SidebarCard checked={pinned.instances} onChange={(on) => setPinned({ ...pinned, instances: on })} name="Instances" onOpen={() => go("/instances")} hueIndex={0}>
                <Instances list={instances} onRemove={drop} />
              </SidebarCard>
            )}
            {part === "notifications" && <NotificationsPage />}
            {part === "general" && <BackupsCard />}
            {part === "look" && <LookCards />}
          </div>
        </SettingsNav>
      </>
    );
  } else {
    page = (
      <>
        <Head title="Overview" line={`Last sync ${synced}`}>
          <IconButton tip="Sync now" glyph={<Glyph name="IconRefresh" />} onClick={() => setSynced("just now")} />
        </Head>
        <InstanceSummary list={instances} />
      </>
    );
  }

  return (
    <div className="frame">
      <nav className="rail glim-sidebar" aria-label="Main" data-narrow={narrowRail ? "" : undefined}>
        <div className="brand">
          {LOGO}
          {!narrowRail && "Sample"}
        </div>
        {places.map((p, i) => (
          <SidebarRow key={p.path} label={p.label} glyph={<Glyph name={p.glyph} />} href={`#/${p.path}`} active={area === p.path} hueIndex={i} />
        ))}
        <span className="spacer" />
        <SidebarRow label="Settings" glyph={<Glyph name="IconGear" />} href="#/settings/general" active={area === "settings"} hueIndex={places.length} />
      </nav>
      <main className="page">{page}</main>
      <nav className="bar" aria-label="Main">
        <div className="glim-sidebar">
          {places.map((p) => (
            <a key={p.path} href={`#/${p.path}`} aria-label={p.label} aria-current={area === p.path ? "page" : undefined} className={`glim-nav-row glim-nav-row--centred${area === p.path ? " glim-active" : ""}`}>
              <Glyph name={p.glyph} />
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}
