export type ServerTab = "general" | "keep" | "alerts";

export const SERVER_TABS: { id: ServerTab; label: string }[] = [
  { id: "general", label: "General" },
  { id: "keep", label: "Backups" },
  { id: "alerts", label: "Alerts" },
];

/** What the (i) in the notch says while each tab is open. */
export const SERVER_TAB_HINTS: Record<ServerTab, string> = {
  general: "The address is what the other servers use to reach this one.",
  keep: "A backup older than this is deleted after the next run.",
  alerts: "An alert goes to the channels set up on the Alerts page.",
};

export const SERVER_TEXT = { cancel: "Cancel", close: "Close" };
