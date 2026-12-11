import { createSignal } from "solid-js";
import { FieldRow, LanguagePicker, RegionPicker } from "@glimstone/solid";
import { REGION_LANG, REGION_WANTED } from "../regionData";

export default function LanguagePickerBasic() {
  const [language, setLanguage] = createSignal("en");
  const [region, setRegion] = createSignal("");
  return (
    <div style={{ display: "grid", gap: "12px", width: "100%", "max-width": "480px" }}>
      <FieldRow label="Language">
        <LanguagePicker value={language()} onChange={setLanguage} width="hug" />
      </FieldRow>
      <FieldRow label="Region" hint="How dates, times and numbers are written.">
        <RegionPicker lang={REGION_LANG} wanted={REGION_WANTED} value={region()} onChange={setRegion} width="hug" />
      </FieldRow>
      <p data-hook="said" style={{ margin: "0", color: "var(--stone-text-sub)" }}>
        {language()}
      </p>
    </div>
  );
}
