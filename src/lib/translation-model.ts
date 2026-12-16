export function getTranslationModel() {
  const configured = process.env.TRANSLATE_MODEL?.trim();
  return configured && configured !== "openrouter/free" ? configured : "google/gemma-3-27b-it:free";
}
