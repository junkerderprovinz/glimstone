export type BadgeForm = "rounded" | "square" | "pill" | "circle";

/** @deprecated Use `BadgeForm`. Only "circle" has an effect: it makes the badge icon-only. Removed in 5.0.0. */
export type BadgeShape = "pill" | "rounded" | "square" | "circle";

export interface BadgeOptions {
  form?: BadgeForm;
  shape?: BadgeShape;
}
