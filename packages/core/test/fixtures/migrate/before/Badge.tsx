import { badgeClassName, type BadgeForm, type BadgeShape, type BadgeSize } from "@glimstone/core";

export type { BadgeForm, BadgeShape, BadgeSize } from "@glimstone/core";

export function tone(shape: BadgeShape): string {
  return badgeClassName({ form: shape });
}
