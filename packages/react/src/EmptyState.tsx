import { EMPTY_ART, type EmptyArtName } from "@glimstone/core";
import type { ReactNode } from "react";

/**
 * What a list, table or panel shows when it holds nothing: a house picture and
 * a title in the muted ink, and an optional action. "Nothing
 * here yet" and "nothing matches the filter" take the same shape with different
 * words, so somebody is not sent looking for a filter that was never set.
 */
export function EmptyState({
  glyph,
  art,
  title,
  hint,
  action,
  nested = false,
}: {
  /** The page's own glyph, where no house picture fits. */
  glyph?: ReactNode;
  /** The house picture, which moves while motion is on. */
  art?: EmptyArtName;
  /** What is missing, such as "No backups yet" or "No backups match the filter". */
  title: string;
  /** One line on how to get there, on an empty page. A card (`nested`) draws none: what needs explaining goes into the (i) at its title. */
  hint?: string;
  /** A Button that gets out of the empty state, such as "Add a backup" or "Clear the filter". */
  action?: ReactNode;
  /** It stands inside a card, which already provides the surface. */
  nested?: boolean;
}) {
  return (
    <div data-glim="EmptyState" data-glim-title={title} className={nested ? "glim-empty" : "glim-card glim-empty"}>
      {art ? (
        <span className="glim-empty-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EMPTY_ART[art] }} />
      ) : (
        glyph && (
          <span className="glim-empty-glyph" aria-hidden="true">
            {glyph}
          </span>
        )
      )}
      <p className="glim-empty-title">{title}</p>
      {hint && !nested && <p className="glim-empty-hint">{hint}</p>}
      {action}
    </div>
  );
}
