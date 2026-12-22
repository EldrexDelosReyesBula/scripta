export const DEFAULT_PREFERENCES = {
  theme: "system",
  fontSize: 18,
  highContrast: false,
  readingSpacing: false,
  reduceMotion: false,
  inlineChanges: true,
};

export function normalizePreferences(parsed = {}, legacyInlineChanges = null) {
  const source = parsed && typeof parsed === "object" ? parsed : {};
  const inlineChanges =
    typeof source.inlineChanges === "boolean"
      ? source.inlineChanges
      : legacyInlineChanges === false || legacyInlineChanges === "false"
        ? false
        : DEFAULT_PREFERENCES.inlineChanges;

  return {
    ...DEFAULT_PREFERENCES,
    ...source,
    theme: ["system", "light", "dark"].includes(source.theme)
      ? source.theme
      : DEFAULT_PREFERENCES.theme,
    fontSize: Math.min(
      24,
      Math.max(16, Number(source.fontSize) || DEFAULT_PREFERENCES.fontSize),
    ),
    highContrast: Boolean(source.highContrast),
    readingSpacing: Boolean(source.readingSpacing),
    reduceMotion: Boolean(source.reduceMotion),
    inlineChanges,
  };
}
