import { FieldRow, NumberField, TextField } from "@glimstone/react";

export default function FieldRowShort() {
  return (
    <div style={{ display: "grid", gap: 8, width: "100%", maxWidth: 560 }}>
      <FieldRow label="Name">
        <TextField defaultValue="backup-weekly" />
      </FieldRow>
      <FieldRow label="Folder">
        <TextField width="wide" mono defaultValue="/mnt/user/backups" />
      </FieldRow>
      <FieldRow label="Keep for" short>
        <NumberField defaultValue={30} min={1} unit="days" />
      </FieldRow>
      <FieldRow label="Copies" short>
        <NumberField defaultValue={3} min={1} max={9} />
      </FieldRow>
    </div>
  );
}
