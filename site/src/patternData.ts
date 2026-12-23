// The field of the text area demo, a list of patterns with its texts.
export const PATTERNS = {
  label: "Exclusions",
  intro: "Files and folders, one pattern per line",
  example: "*.tmp\n**/cache/**",
  hint: "*.tmp matches every file with that extension, **/cache/** everything in folders named cache.",
};

export const patternError = (text: string) => (text.split("\n").some((l) => l.includes("[") && !l.includes("]")) ? "A bracket is never closed." : undefined);
