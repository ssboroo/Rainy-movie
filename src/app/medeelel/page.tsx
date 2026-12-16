export default function AboutPage() {
  return <main className="mx-auto min-h-[55vh] max-w-3xl px-5 py-12">
    <h1 className="text-3xl font-extrabold">KINOMON-ийн тухай</h1>
    <p className="mt-4 text-white/75">Кино, цуврал, телевизийн шоуны мэдээллийн сан.</p>
    <h2 className="mt-8 text-xl font-bold">Мэдээллийн эх сурвалж</h2>
    <a href="https://www.themoviedb.org/" className="mt-4 inline-block rounded bg-white p-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" alt="The Movie Database (TMDB)" width="150" height="20"/>
    </a>
    <p className="mt-3 text-sm text-white/65" lang="en">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
  </main>;
}
