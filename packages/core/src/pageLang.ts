/** The page's language, for sizes and figures written where no language is given. */
export function pageLang(): string | undefined {
  return typeof document === "object" ? document.documentElement.lang || undefined : undefined;
}
