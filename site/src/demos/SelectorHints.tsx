import { useState } from "react";
import { Selector } from "@glimstone/react";
import { HINTED } from "../pagePartsData";

export default function SelectorHints() {
  const [keep, setKeep] = useState("newest");
  return <Selector label="When both sides changed" items={HINTED} value={keep} onChange={setKeep} activation="manual" />;
}
