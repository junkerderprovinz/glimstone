import { createSignal, For, Show } from "solid-js";
import { EMPTY_ART } from "@glimstone/core";
import { Card, ConnectionRow, Meter } from "@glimstone/solid";
import { ADD_TILES, CONNECTION_TEXT, TARGETS } from "../connectionData";
import { Glyph } from "../solid/glyph";

export default function ConnectionRowTargets() {
  const [said, setSaid] = createSignal("Nothing pressed yet");
  return (
    <div style={{ display: "grid", gap: "24px", width: "100%", "max-width": "1280px", "padding-top": "12px" }}>
      <Card title="Add a target">
        <div class="glim-choice-grid">
          <For each={ADD_TILES}>
            {(t) => (
              <button type="button" class="glim-choice glim-choice--stacked" onClick={() => setSaid(`Adding: ${t.title}`)}>
                <span class="glim-choice-art" aria-hidden="true" innerHTML={EMPTY_ART[t.art]} />
                <span>
                  <span class="glim-choice-title">{t.title}</span>
                  <span class="glim-choice-sub">{t.sub}</span>
                </span>
              </button>
            )}
          </For>
        </div>
      </Card>
      <Card title="Your targets">
        <div class="glim-connection-list">
          <For each={TARGETS}>
            {(t) => (
              <ConnectionRow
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
                <Show when={t.why}>
                  <p class="glim-connection-status">{t.why}</p>
                </Show>
                <Show when={t.space}>{(space) => <Meter space={space()} label={`Space on ${t.name}`} />}</Show>
              </ConnectionRow>
            )}
          </For>
        </div>
        <output>{said()}</output>
      </Card>
    </div>
  );
}
