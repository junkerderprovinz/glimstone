import { badgeClassName, type BadgeForm, type BadgeSize } from "@glimstone/core";

export type { BadgeForm, BadgeSize } from "@glimstone/core";

export function tone(shape: BadgeForm): string {
  return badgeClassName({ form: shape });
}
