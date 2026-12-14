// The office suite picker demos: three tiles, few enough to take in at a
// glance, so the window goes without a search.
import type { PickItem, PickerText } from "@glimstone/core";
import { OFFICE_MARKS } from "@glimstone/core/officeMarks";

export const OFFICE_ITEMS: PickItem<never>[] = [
  { id: "collabora", label: "Collabora Online", mark: OFFICE_MARKS.collabora },
  { id: "eurooffice", label: "Euro Office", mark: OFFICE_MARKS.eurooffice },
  { id: "onlyoffice", label: "ONLYOFFICE", mark: OFFICE_MARKS.onlyoffice },
];

export const OFFICE_TEXT: PickerText = {
  search: "Search suites",
  none: "Nothing matches “{query}”.",
  clear: "Clear the search",
  close: "Close",
  cancel: "Cancel",
  back: "Back",
};

const NAMES = new Map(OFFICE_ITEMS.map((i) => [i.id, i.label]));

/** The suite picked last, for the line beside the demo's button. */
export const officeLine = (picked: string | null) => (picked ? `Picked: ${NAMES.get(picked) ?? picked}` : "No suite yet");
