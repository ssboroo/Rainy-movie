const timestamp = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)[.,](\d{3})$/;

function normalizeTime(value: string) {
  const match = timestamp.exec(value);
  if (!match) throw new Error("Хадмалын хугацааны формат буруу байна.");
  const [, hours = "00", minutes, seconds, milliseconds] = match;
  return `${hours}:${minutes}:${seconds}.${milliseconds}`;
}

export function parseSubtitle(text: string) {
  const normalized = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  if (!normalized || normalized.length > 250_000) throw new Error("Хадмалын файл хоосон эсвэл хэт том байна.");
  const blocks = normalized.split(/\n[ \t]*\n+/);
  if (/^WEBVTT(?:[ \t\n]|$)/.test(blocks[0])) blocks.shift();

  const cues = blocks.flatMap(block => {
    if (/^(NOTE(?:[ \t\n]|$)|STYLE\n|REGION\n)/.test(block)) return [];
    const lines = block.split("\n");
    const index = lines[0].includes("-->") ? 0 : 1;
    const match = /^(\S+)[ \t]+-->[ \t]+(\S+)(?:[ \t]+.*)?$/.exec(lines[index]?.trim() ?? "");
    const text = lines.slice(index + 1).join(" ").trim();
    if (!match || !text) throw new Error("Хадмалын мөр эсвэл хугацаа дутуу байна.");
    const start = normalizeTime(match[1]);
    const end = normalizeTime(match[2]);
    if (timeMs(end) <= timeMs(start)) throw new Error("Хадмалын төгсөх хугацаа эхлэх хугацаанаас хойш байх ёстой.");
    return [{ start, end, text }];
  });
  if (!cues.length || cues.length > 3000) throw new Error("1–3000 хадмал мөртэй файл оруулна уу.");
  return cues;
}

function timeMs(time: string) {
  const [hours, minutes, seconds] = time.split(":").map(Number);
  return (hours * 3600 + minutes * 60 + seconds) * 1000;
}

export function toVtt(cues: ReturnType<typeof parseSubtitle>, lines: string[]) {
  const escape = (line: string) => line.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return "WEBVTT\n\n" + cues.map(({ start, end }, index) => `${start} --> ${end}\n${escape(lines[index])}`).join("\n\n") + "\n";
}
