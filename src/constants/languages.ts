/** Supported course languages using the database's locale-style values. */
export const LANGUAGES = {
  Japanese: "ja",
  English: "en",
} as const;

/** A language currently supported by an iManabu course. */
export type Language = (typeof LANGUAGES)[keyof typeof LANGUAGES];

