import { useState } from "react";
import { EMPTY_ART } from "@glimstone/core";
import { Card, ConnectionRow, Meter } from "@glimstone/react";
import { ADD_TILES, CONNECTION_TEXT, TARGETS } from "../connectionData";
import { Glyph } from "../glyph";

export default function ConnectionRowTargets() {
  const [said, setSaid] = useState("Nothing pressed yet");
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 1280, paddingTop: 12 }}>
      <Card title="Add a target">
        <div className="glim-choice-grid">
          {ADD_TILES.map((t) => (
            <button key={t.id} type="button" className="glim-choice glim-choice--stacked" onClick={() => setSaid(`Adding: ${t.title}`)}>
              <span className="glim-choice-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EMPTY_ART[t.art] }} />
              <span>
                <span className="glim-choice-title">{t.title}</span>
                <span className="glim-choice-sub">{t.sub}</span>
              </span>
            </button>
          ))}
        </div>
      </Card>
      <Card title="Your targets">
        <div className="glim-connection-list">
          {TARGETS.map((t) => (
            <ConnectionRow
              key={t.id}
              name={t.name}
              mark={typeof t.mark === "string" ? <Glyph name={t.mark} /> : t.mark}
              status={t.place}
              state={t.state}
              stateLabel={t.stateLabel}
              test={t.test}
              text={CONNECTION_TEXT}
              onTest={() => setSaid(`Testing ${t.name}`)}
              onEdit={() => setSaid(`Editing ${t.name}`)}
              onRemove={() => setSaid(`Removed ${t.name}`)}
            >
              {t.why && <p className="glim-connection-status">{t.why}</p>}
              {t.space && <Meter space={t.space} label={`Space on ${t.name}`} />}
            </ConnectionRow>
          ))}
        </div>
        <output>{said}</output>
      </Card>
    </div>
  );
}
