import { FieldRow, NumberField, TextField } from "@glimstone/solid";

export default function FieldRowShort() {
  return (
    <div style={{ display: "grid", gap: "8px", width: "100%", "max-width": "560px" }}>
      <FieldRow label="Name">
        <TextField value="backup-weekly" />
      </FieldRow>
      <FieldRow label="Folder">
        <TextField width="wide" mono value="/mnt/user/backups" />
      </FieldRow>
      <FieldRow label="Keep for" short>
        <NumberField value={30} min={1} unit="days" />
      </FieldRow>
      <FieldRow label="Copies" short>
        <NumberField value={3} min={1} max={9} />
      </FieldRow>
    </div>
  );
}
