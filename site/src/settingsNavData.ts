// The settings navigation demos: the pages of a sync tool's settings in four
// groups. Each framework's demo draws the glyphs its own way.

export interface DemoSettingsPage {
  id: string;
  label: string;
  glyph: string;
  href: string;
}

const page = (id: string, label: string, glyph: string): DemoSettingsPage => ({ id, label, glyph, href: `#/settings/${id}` });

export const SETTINGS_GROUPS: { title: string; items: DemoSettingsPage[] }[] = [
  { title: "App", items: [page("general", "General", "IconTabGeneral"), page("look", "Look", "IconTabLook"), page("notifications", "Notifications", "IconNotifications")] },
  { title: "Sync", items: [page("sync", "Sync", "IconSync"), page("safety", "Safety net", "IconShieldOn"), page("targets", "Targets", "IconServer")] },
  { title: "Access", items: [page("security", "Security", "IconTabSecurity"), page("apps", "Apps", "IconTabApps")] },
  { title: "About", items: [page("info", "Info", "IconInfo")] },
];

export const settingsPageLabel = (id: string | null) => SETTINGS_GROUPS.flatMap((g) => g.items).find((p) => p.id === id)?.label ?? "";
