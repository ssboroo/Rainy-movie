function doPost(event) {
  function json(value) {
    return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
  }

  try {
    const expected = PropertiesService.getScriptProperties().getProperty("KINOMON_TOKEN");
    const request = JSON.parse(event.postData.contents);
    if (!expected || request.token !== expected) return json({ ok: false, error: "Unauthorized" });
    if (typeof request.text !== "string" || !request.text.trim() || request.text.length > 5000) {
      return json({ ok: false, error: "Invalid synopsis" });
    }

    const translation = LanguageApp.translate(request.text, "en", "mn");
    return json({ ok: true, translation });
  } catch (_) {
    return json({ ok: false, error: "Translation unavailable" });
  }
}

function testMongolian() {
  const result = LanguageApp.translate("A detective returns home to solve an old case.", "en", "mn");
  if (!/[А-Яа-яЁёӨөҮү]/.test(result)) throw new Error("Mongolian translation was not returned");
  console.log(result);
}
