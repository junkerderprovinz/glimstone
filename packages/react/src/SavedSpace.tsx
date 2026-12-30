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

export function SavedSpace({ parts, together, text }: SavedSpaceProps) {
  const view = savedSpaceView(parts, together, text);
  return (
    <figure data-glim="SavedSpace" className="glim-saved-space">
      <div aria-hidden="true" className="glim-saved-bars">
        <div className="glim-saved-apart">
          {view.parts.map((p) => (
            <span key={p.name} style={{ width: p.width }} />
          ))}
        </div>
        <div className="glim-saved-together">
          <span style={{ width: view.together }} />
        </div>
      </div>
      <figcaption>
        <p>{view.sentence}</p>
        <ul className="glim-saved-legend">
          {view.parts.map((p) => (
            <li key={p.name}>
              <span>{p.name}</span> <span className="glim-num">{p.size}</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
