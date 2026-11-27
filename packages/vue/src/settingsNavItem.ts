import type { Component } from "vue";

export interface SettingsNavItem {
  /** Stable id, handed back through v-model. */
  id: string;
  label: string;
  /** The page's glyph, muted until the row is chosen or under the pointer. */
  glyph?: Component;
  /** The page's own address, so a modified click opens it beside the current one.
   *  Without one the row is a button. */
  href?: string;
}

export interface SettingsNavGroup {
  /** A short name in sentence case, such as "Sync". */
  title: string;
  items: SettingsNavItem[];
}
