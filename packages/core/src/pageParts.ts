// The parts an app's pages are put together from: the list card, the head of
// a phone's page and the switch that puts a module's page into the sidebar.

import { en } from "./componentLocales/en.ts";
import type { ComponentWords } from "./componentWords.ts";
import { opensInApp } from "./settingsNav.ts";

export interface ListCardText {
  /** The button that opens the window for a new entry. */
  add: string;
}

export const LIST_CARD_TEXT: ListCardText = en.listCard;

export interface PageHeadText {
  back: string;
  settings: string;
}

export const PAGE_HEAD_TEXT: PageHeadText = en.pageHead;

export interface SidebarCardText {
  title: string;
  /** The switch. */
  label: string;
  /** The button that leads to the page while it stands in the sidebar. */
  open: string;
}

/** The words of a SidebarCard from a language's table; Open is the instance card's. */
export function sidebarCardText(w: ComponentWords): SidebarCardText {
  return { ...w.sidebarCard, open: w.instanceCard.open };
}

export const SIDEBAR_CARD_TEXT: SidebarCardText = sidebarCardText(en);

/** The click of a head's button: a plain one calls the app, a modified one on a link stays the browser's. */
export function headPress(fn?: () => void): ((e: Parameters<typeof opensInApp>[0] & { preventDefault(): void }) => void) | undefined {
  return (
    fn &&
    ((e) => {
      if (!opensInApp(e)) return;
      e.preventDefault();
      fn();
    })
  );
}
