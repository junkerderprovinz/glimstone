import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { DESKTOP_QUERY, mediaMatches, notifyCardTextEn, subscribeMedia } from "@glimstone/core";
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
import { Glyph } from "../src/glyph";
import { LOOK_AXES, LOOK_GROUPS } from "../src/lookAxes";
import { useLook } from "../src/look";
import { demoNotify } from "../src/notifyData";
import { ADD_PLACES, CHANNELS, CONFLICTS, EVENTS, FOLDERS, INSTANCES, timeUnits, type AddPlace, type Folder, type Instance, type TimeUnit } from "./data";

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

function Instances({ list, place, onRemove }: { list: Instance[]; place: "overview" | "page"; onRemove?: (id: string) => void }) {
  const desktop = useDesktop();
  return (
    <InstanceGroup title="Instances" hint={GROUP_HINT} place={place} hueIndex={0}>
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
          actions={onRemove && !p.own && <ConfirmButton label="Remove" labelKey="remove" onConfirm={() => onRemove(p.id)} />}
          onOpen={p.opens ? () => go(`/instances/${p.id}`) : undefined}
          opensWhole={!desktop}
          hueIndex={i}
        />
      ))}
    </InstanceGroup>
  );
}

interface FolderList {
  folders: Folder[];
  add: (name: string) => void;
  remove: (folder: Folder) => void;
  addPlace: AddPlace;
}

interface NameWindowProps {
  title: string;
  value?: string;
  action: { label: string; labelKey: "add" | "save" };
  onDone: (name: string) => void;
  onClose: () => void;
}

function NameWindow({ title, value = "", action, onDone, onClose }: NameWindowProps) {
  const [name, setName] = useState(value);
  return (
    <Window title={title} text={WINDOW_TEXT} closeOnBackdrop={name === value} actions={[{ ...action, primary: true, disabled: !name.trim(), onClick: () => onDone(name.trim()) }]} onClose={onClose}>
      <FieldRow label="Name">
        <TextField width="medium" value={name} onChange={(e) => setName(e.target.value)} />
      </FieldRow>
    </Window>
  );
}

function Folders({ folders, add, remove, addPlace }: FolderList) {
  const [filter, setFilter] = useState("");
  const [adding, setAdding] = useState(false);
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
        glyph={<Glyph name="IconFolder" />}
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
            remove={{ label: "Remove", labelKey: "remove", onClick: () => remove(f) }}
          />
        ))}
      </ListCard>
      {under && (
        <div className="under">
          <Button label="Add folder" labelKey="add" onClick={open} />
        </div>
      )}
      {adding && <NameWindow title="Add folder" action={{ label: "Add", labelKey: "add" }} onDone={add} onClose={() => setAdding(false)} />}
    </>
  );
}

function AddPlaceCard({ place, onPlace }: { place: AddPlace; onPlace: (place: AddPlace) => void }) {
  return (
    <Card title="Open question" hueIndex={2}>
      <p className="text">Where does Add stand in a list that has entries? The choice below moves it in the list above.</p>
      <Selector label="Where Add stands" items={ADD_PLACES} value={place} onChange={onPlace} activation="manual" />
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
        <FieldRow label="When both sides changed" wide>
          <Selector label="When both sides changed" items={CONFLICTS} value={conflict} onChange={setConflict} activation="manual" size="sm" />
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
        label="Exclusions"
        mono
        rows={3}
        intro="Files and folders, one pattern per line"
        placeholder={"*.tmp\n**/cache/**"}
        hint="*.tmp matches every file with that extension, **/cache/** everything in folders named cache."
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
        {LOOK_AXES.filter((a) => a.group === group && (a.shown?.(look) ?? true)).map(({ id, label, hint, kind, Control }) => (
          <FieldRow key={id} label={label} hint={typeof hint === "function" ? hint(look) : hint} wide={kind === "choice"}>
            {kind === "choice" ? <Control label={label} size="sm" /> : <Control />}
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
  const [backups, setBackups] = useState<string[]>([]);
  const add = () => setBackups((all) => [...all, `Backup ${all.length + 1}`]);
  return (
    <ListCard
      title="Backups"
      empty={backups.length === 0}
      emptyTitle="No backups yet"
      emptyHint="A backup holds the folders, the instances and these settings."
      glyph={<Glyph name="IconArchive" />}
      actions={backups.length === 0 && <Button label="Import" labelKey="import" onClick={add} />}
      onAdd={add}
      addLabel="Add backup"
      hueIndex={0}
    >
      {backups.map((b) => (
        <ListRow key={b} name={b} meta="Today, 10:30" value="48 KB" tile={<Glyph name="IconArchive" />} remove={{ label: "Remove", labelKey: "remove", onClick: () => setBackups((all) => all.filter((x) => x !== b)) }} />
      ))}
    </ListCard>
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
    add: (name) => setFolders((all) => [...all, { name, path: `/data/${name.toLowerCase()}`, size: "0 B" }]),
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
          <NameWindow
            title="Edit instance"
            value={peer.name}
            action={{ label: "Save", labelKey: "save" }}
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
        <Instances list={instances} place="page" onRemove={drop} />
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
                <Instances list={instances} place="page" onRemove={drop} />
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
        <StatusSummary tone="warn" title="The laptop has not answered since yesterday" detail="Everything else is in step." />
        <Instances list={instances} place="overview" />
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
