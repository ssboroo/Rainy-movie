"use client";

import { useState } from "react";

export default function SubtitleEditor() {
  const [file, setFile] = useState<File>();
  const [vtt, setVtt] = useState("");
  const [slug, setSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState<{ source: string; offset: number; output: string }>();

  async function translate() {
    if (!file || busy) return;
    setBusy(true);
    try {
      const source = progress?.source ?? await file.text();
      let offset: number | null = progress?.offset ?? 0;
      let output = progress?.output ?? "WEBVTT\n\n";
      while (offset !== null) {
        setStatus(`${offset} мөр орчуулагдсан. Боловсруулж байна…`);
        const response = await fetch("/api/subtitles/translate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subtitle: source, offset })
        });
        const data: { error?: string; vtt: string; offset: number | null } = await response.json();
        if (!response.ok) throw new Error(data.error);
        output += data.vtt.replace(/^WEBVTT\n\n/, "") + "\n";
        offset = data.offset;
        setProgress(offset === null ? undefined : { source, offset, output });
      }
      setVtt(output);
      setStatus("Орчуулга бэлэн. Нийтлэхээс өмнө шалгана уу.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Орчуулга амжилтгүй."); }
    finally { setBusy(false); }
  }

  async function publish() {
    setBusy(true);
    try {
      const response = await fetch("/api/subtitles/translate", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, vtt })
      });
      const data: { error?: string; vtt: string; offset: number | null } = await response.json();
      if (!response.ok) throw new Error(data.error);
      setStatus("Монгол хадмал нийтлэгдлээ.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Нийтлэхэд алдаа гарлаа."); }
    finally { setBusy(false); }
  }

  return <div className="mt-6 grid gap-4">
    <label className="grid gap-2 text-sm">Англи хадмал
      <input type="file" accept=".srt,.vtt" disabled={busy} onChange={event => {
        setFile(event.target.files?.[0]); setProgress(undefined); setVtt(""); setStatus("");
      }}/>
    </label>
    <button disabled={!file || busy} onClick={translate} className="w-fit rounded-lg bg-[#e50914] px-4 py-2 font-bold disabled:opacity-50">{progress ? "Үргэлжлүүлэх" : "Орчуулах"}</button>
    {vtt && <>
      <label className="grid gap-2 text-sm">Монгол WebVTT
        <textarea rows={12} value={vtt} onChange={event => setVtt(event.target.value)} className="rounded-lg border border-white/20 p-3 font-mono"/>
      </label>
      <label className="grid gap-2 text-sm">Киноны холбоосын нэр (/kino/ дараах хэсэг)
        <input value={slug} onChange={event => setSlug(event.target.value)} className="rounded-lg border border-white/20 p-3"/>
      </label>
      <button disabled={!slug.trim() || busy} onClick={publish} className="w-fit rounded-lg bg-[#e50914] px-4 py-2 font-bold disabled:opacity-50">Нийтлэх</button>
    </>}
    <p role="status" className="text-sm text-white/75">{status}</p>
  </div>;
}
