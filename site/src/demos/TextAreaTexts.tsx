import { useState } from "react";
import { Card, TextArea } from "@glimstone/react";
import { PATTERNS, patternError } from "../patternData";

export default function TextAreaTexts() {
  const [text, setText] = useState("");
  return (
    <div style={{ width: "100%", maxWidth: 480, paddingTop: 12 }}>
      <Card title={PATTERNS.label}>
        <TextArea label={PATTERNS.label} mono rows={3} intro={PATTERNS.intro} placeholder={PATTERNS.example} hint={PATTERNS.hint} error={patternError(text)} value={text} onChange={(e) => setText(e.target.value)} />
      </Card>
    </div>
  );
}
