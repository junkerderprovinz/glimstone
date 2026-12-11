import { useState } from "react";
import { FieldRow, LanguagePicker, RegionPicker } from "@glimstone/react";
import { REGION_LANG, REGION_WANTED } from "../regionData";

export default function LanguagePickerBasic() {
  const [language, setLanguage] = useState("en");
  const [region, setRegion] = useState("");
  return (
    <div style={{ display: "grid", gap: 12, width: "100%", maxWidth: 480 }}>
      <FieldRow label="Language">
        <LanguagePicker value={language} onChange={setLanguage} width="hug" />
      </FieldRow>
      <FieldRow label="Region" hint="How dates, times and numbers are written.">
        <RegionPicker lang={REGION_LANG} wanted={REGION_WANTED} value={region} onChange={setRegion} width="hug" />
      </FieldRow>
      <p data-hook="said" style={{ margin: 0, color: "var(--stone-text-sub)" }}>
        {language}
      </p>
    </div>
  );
}
