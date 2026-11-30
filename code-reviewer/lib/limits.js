// Shared by the browser (instant feedback) and the server (real enforcement).
export const MAX_CHARS = 12000;
export const MIN_CHARS = 10;
export const LANGUAGES = ["Auto-detect", "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "Go", "Rust", "SQL"];
export const FOCUSES = {
  all: "General review",
  bugs: "Bugs and edge cases",
  security: "Security",
  performance: "Performance",
  readability: "Readability",
};

export function validate(code) {
  if (typeof code !== "string" || !code.trim()) return "Paste some code to review.";
  if (code.trim().length < MIN_CHARS) return `Enter at least ${MIN_CHARS} characters of code.`;
  if (code.length > MAX_CHARS) return `Code is too long. The limit is ${MAX_CHARS.toLocaleString("en-US")} characters.`;
  return null;
}
