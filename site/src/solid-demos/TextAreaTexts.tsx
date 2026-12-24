import { createSignal } from "solid-js";
import { Card, TextArea } from "@glimstone/solid";
import { PATTERNS, patternError } from "../patternData";

export default function TextAreaTexts() {
  const [text, setText] = createSignal("");
  return (
    <div style={{ width: "100%", "max-width": "480px", "padding-top": "12px" }}>
      <Card title={PATTERNS.title}>
        <TextArea label={PATTERNS.label} mono rows={3} placeholder={PATTERNS.example} hint={PATTERNS.hint} error={patternError(text())} value={text()} onInput={(e) => setText(e.currentTarget.value)} />
      </Card>
    </div>
  );
}
