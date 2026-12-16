import Link from "next/link";
import AdminQueue from "@/components/admin-queue";
export const dynamic = "force-dynamic";
export default function AdminPage() { return <main className="mx-auto min-h-screen max-w-5xl px-4 py-10"><Link href="/" className="text-sm text-white/45">← Нүүр</Link><h1 className="mb-2 mt-5 text-3xl font-black">Киноны хяналтын самбар</h1><p className="mb-8 text-sm text-white/45">Нийтлэхийн өмнө Монгол гарчиг, тайлбарыг шалгана.</p><Link href="/admin/subtitles" className="mb-6 inline-block rounded-lg border border-white/20 px-4 py-2 text-sm font-bold">Монгол хадмал</Link><AdminQueue/></main>; }
