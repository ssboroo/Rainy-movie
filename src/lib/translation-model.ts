export function getTranslationModel(endpoint = process.env.TRANSLATE_API_URL, configured = process.env.TRANSLATE_MODEL) {
  const model = configured?.trim();
  if (model && model !== "openrouter/free") return model;
  if (endpoint && new URL(endpoint).hostname === "api.cloudflare.com") return "@cf/google/gemma-3-12b-it";
  return "google/gemma-3-27b-it:free";
}
