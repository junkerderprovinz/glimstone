import { createSignal } from "solid-js";
import { FieldRow, RegionPicker } from "@glimstone/solid";
import { REGION_LANG, REGION_WANTED, regionDate } from "../regionData";

export default function RegionPickerBasic() {
  const [region, setRegion] = createSignal("");
  return (
    <div style={{ display: "grid", gap: "12px", width: "100%", "max-width": "480px" }}>
      <FieldRow label="Region" hint="How dates, times and numbers are written.">
        <RegionPicker lang={REGION_LANG} wanted={REGION_WANTED} value={region()} onChange={setRegion} />
      </FieldRow>
      <p data-hook="said" style={{ margin: "0", color: "var(--stone-text-sub)" }}>
        {region() || "auto"} {regionDate(region())}
      </p>
    </div>
  );
}
