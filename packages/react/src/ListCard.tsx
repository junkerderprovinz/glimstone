import type { ReactNode } from "react";
import { LIST_CARD_TEXT, type EmptyArtName, type ListCardText } from "@glimstone/core";
import { Button } from "./Button.tsx";
import { Card } from "./Card.tsx";
import { EmptyState } from "./EmptyState.tsx";
import { SubCard } from "./SubCard.tsx";

// A list on a card: its rows with the buttons at the foot, or, while it holds
// nothing, the empty state and the same buttons. The card never holds the
// fields of a new entry; Add opens a window that asks for them.

export interface ListCardProps {
  /** The list's name, on the card's badge. */
  title: string;
  /** What the list is for, drawn as an "(i)" beside the title. */
  hint?: string;
  /** One control for the whole list, at the end of the card's top edge. */
  action?: ReactNode;
  /** The list holds nothing yet. The card then shows its empty state alone, without rows or search. */
  empty: boolean;
  /** What is missing, such as "No folders yet". */
  emptyTitle: string;
  /** One line under it on how to get there. */
  emptyHint?: string;
  /** The list's own glyph over the empty state. */
  glyph?: ReactNode;
  /** House picture of the empty state, in place of the glyph. */
  art?: EmptyArtName;
  /** The field that filters the list, above its rows. */
  search?: ReactNode;
  /** Says that the search found none of the entries, such as "No folder matches". The search stays, and no button leads out of it. */
  noMatch?: string;
  /** Opens the window that asks for a new entry's fields. Without it the card draws no Add, for a list whose Add stands elsewhere. */
  onAdd?: () => void;
  /** The words on Add where the list has better ones, such as "Add folder". */
  addLabel?: string;
  /** Why nothing can be added. Greys Add and stands in its bubble. */
  addRefused?: string;
  /** Buttons before Add, such as Import. */
  actions?: ReactNode;
  /** Fills the height its page leaves, with the buttons at the bottom. */
  fill?: boolean;
  /** It lies on a card already, where it is a sub-card. */
  nested?: boolean;
  /** The card's position in the rainbow, counted over the cards on the page. */
  hueIndex?: number;
  /** The word on Add, in the app's language; componentText(lang).listCard. */
  text?: ListCardText;
  /** The rows. */
  children?: ReactNode;
}

export function ListCard({ title, hint, action, empty, emptyTitle, emptyHint, glyph, art, search, noMatch, onAdd, addLabel, addRefused, actions, fill, nested, hueIndex, text = LIST_CARD_TEXT, children }: ListCardProps) {
  const lost = !empty && !!noMatch;
  const body = (
    <>
      {empty ? (
        <EmptyState nested glyph={glyph} art={art} title={emptyTitle} hint={emptyHint} />
      ) : (
        <>
          {search}
          {lost ? <EmptyState nested glyph={glyph} title={noMatch} /> : children}
        </>
      )}
      {(actions || onAdd) && !lost && (
        <div className="glim-empty-foot">
          {actions}
          {onAdd && <Button label={addLabel ?? text.add} labelKey="add" disabled={!!addRefused} title={addRefused} onClick={onAdd} />}
        </div>
      )}
    </>
  );
  if (nested) {
    return (
      <SubCard title={title} hint={hint} end={action}>
        {body}
      </SubCard>
    );
  }
  return (
    <Card data-glim="ListCard" data-fill={fill ? "" : undefined} title={title} hint={hint} action={action} hueIndex={hueIndex}>
      {body}
    </Card>
  );
}
