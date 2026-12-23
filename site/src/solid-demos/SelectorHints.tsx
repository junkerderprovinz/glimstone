import { createSignal } from "solid-js";
import { Selector } from "@glimstone/solid";
import { HINTED } from "../pagePartsData";

export default function SelectorHints() {
  const [keep, setKeep] = createSignal("newest");
  return <Selector label="When both sides changed" items={HINTED} value={keep()} onChange={setKeep} activation="manual" />;
}
