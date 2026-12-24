// The field of the text area demo, a list of patterns with its texts.
export const PATTERNS = {
  title: "Exclusions",
  label: "Patterns",
  example: "*.tmp\n**/cache/**",
  hint: "One pattern per line, for files and folders. *.tmp matches every file with that extension, **/cache/** everything in folders named cache.",
};

export const patternError = (text: string) => (text.split("\n").some((l) => l.includes("[") && !l.includes("]")) ? "A bracket is never closed." : undefined);
