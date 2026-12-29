import { useState } from "react";
import { CopyField, FieldRow, NumberField, PasswordField, Selector, TextField, TimePicker, Toggle } from "@glimstone/react";
import { Combobox } from "@glimstone/react/Combobox";
import { Select } from "@glimstone/react/Select";
import { Slider } from "@glimstone/react/Slider";

const LEVELS = [
  { id: "fast", label: "Fast" },
  { id: "even", label: "Even" },
  { id: "small", label: "Small" },
];
const KEEP = [
  { value: "week", label: "One week" },
  { value: "month", label: "One month" },
  { value: "year", label: "One year" },
];

const ZONES = [
  { value: "vienna", label: "Vienna" },
  { value: "berlin", label: "Berlin" },
];

export default function FieldRowBasic() {
  const [notify, setNotify] = useState(true);
  const [level, setLevel] = useState("even");
  const [keep, setKeep] = useState("month");
  const [volume, setVolume] = useState(40);
  const [zone, setZone] = useState("vienna");
  const [from, setFrom] = useState<string | null>("08:00");
  const [to, setTo] = useState<string | null>("17:00");
  return (
    <div style={{ display: "grid", gap: 8, width: "100%", maxWidth: 560 }}>
      <FieldRow label="Name" hint="Renaming it keeps the backups made so far.">
        <TextField width="medium" defaultValue="backup-weekly" />
      </FieldRow>
      <FieldRow label="Notify">
        <Toggle checked={notify} onChange={setNotify} />
      </FieldRow>
      <FieldRow label="Compression">
        <Selector items={LEVELS} value={level} onChange={setLevel} activation="manual" size="sm" buttonHeight />
      </FieldRow>
      <FieldRow label="Keep">
        <Select options={KEEP} value={keep} onChange={setKeep} />
      </FieldRow>
      <FieldRow label="Password">
        <PasswordField width="medium" />
      </FieldRow>
      <FieldRow label="Copies">
        <NumberField defaultValue={3} min={1} max={9} />
      </FieldRow>
      <FieldRow label="Link">
        <CopyField value="smb://bottich/media" width="wide" />
      </FieldRow>
      <FieldRow label="Token" drawn={<>Token <small>optional</small></>}>
        <TextField width="medium" />
      </FieldRow>
      <FieldRow label="Mirror">
        <TextField width="medium" label="Its own name" />
      </FieldRow>
      <FieldRow label="Address">
        <TextField width="wide" mono defaultValue="smb://bottich/media" />
      </FieldRow>
      <FieldRow label="Share link">
        <TextField width="wide" mono defaultValue="https://bottich/s/3f9a" />
      </FieldRow>
      <FieldRow label="Hours">
        <TimePicker label="From" value={from} onChange={setFrom} minuteStep={15} />
        <TimePicker label="To" value={to} onChange={setTo} minuteStep={15} />
      </FieldRow>
      <FieldRow label="Volume">
        <Slider value={volume} onChange={setVolume} min={0} max={100} format={(v) => (v === 100 ? "Full volume" : `${v}%`)} />
      </FieldRow>
      <FieldRow label="Zone">
        <Combobox options={ZONES} value={zone} onChange={setZone} empty="No match" toggleLabel="Show all zones" />
      </FieldRow>
      <FieldRow label="Last run" value="2 hours ago" />
      <FieldRow label="Failed" value="3" tone="fail" />
    </div>
  );
}
