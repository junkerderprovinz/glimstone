import { For } from "solid-js";
import { savedSpaceView, type SavedSpacePart, type SavedSpaceText } from "@glimstone/core";

export type { SavedSpacePart, SavedSpaceText } from "@glimstone/core";

// What several save by lying together, such as the servers that share one
// backup store: a bar with what each would take for itself, end to end, and
// under it what they take as one, with the room that stays free hatched. The
// bars repeat the sentence and the list, so a screen reader skips them.
export interface SavedSpaceProps {
  /** Those that share the space, each with the bytes it would take for itself. */
  parts: readonly SavedSpacePart[];
  /** The bytes they take together. */
  together: number;
  /** The sentence, from `componentText(lang).savedSpace`. */
  text?: SavedSpaceText;
}

export function SavedSpace(props: SavedSpaceProps) {
  const view = () => savedSpaceView(props.parts, props.together, props.text);
  return (
    <figure data-glim="SavedSpace" class="glim-saved-space">
      <div aria-hidden="true" class="glim-saved-bars">
        <div class="glim-saved-apart">
          <For each={view().parts}>{(p) => <span style={{ width: p.width }} />}</For>
        </div>
        <div class="glim-saved-together">
          <span style={{ width: view().together }} />
        </div>
      </div>
      <figcaption>
        <p>{view().sentence}</p>
        <ul class="glim-saved-legend">
          <For each={view().parts}>
            {(p) => (
              <li>
                <span>{p.name}</span> <span class="glim-num">{p.size}</span>
              </li>
            )}
          </For>
        </ul>
      </figcaption>
    </figure>
  );
}
