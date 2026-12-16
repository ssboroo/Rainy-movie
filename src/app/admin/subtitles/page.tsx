import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import SubtitleEditor from "@/components/subtitle-editor";

export default async function AdminSubtitles() {
  await requireAdmin();
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-12">
    <Link href="/admin" className="text-sm text-white/65">← Админ</Link>
    <h1 className="mt-6 text-3xl font-extrabold">Монгол хадмал</h1>
    <p className="mt-4 text-sm leading-7 text-white/65">Ашиглах эрхтэй англи SRT эсвэл VTT файлыг оруулна уу. Орчуулгыг шалгаж, хадмалыг өөрийн видео тоглуулагчтай кинонд нийтэлнэ.</p>
    <SubtitleEditor/>
  </main>;
}
