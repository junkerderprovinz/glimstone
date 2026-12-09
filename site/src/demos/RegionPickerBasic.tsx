import { useState } from "react";
import { FieldRow, RegionPicker } from "@glimstone/react";
import { REGION_LANG, REGION_WANTED, regionDate } from "../regionData";

export default function RegionPickerBasic() {
  const [region, setRegion] = useState("");
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 480 }}>
      <FieldRow label="Region" hint="How dates, times and numbers are written.">
        <RegionPicker lang={REGION_LANG} wanted={REGION_WANTED} value={region} onChange={setRegion} />
      </FieldRow>
      <p data-hook="said" style={{ margin: 0, color: "var(--stone-text-sub)" }}>
        {region || "auto"} {regionDate(region)}
      </p>
    </div>
  );
}
