import TvCatalog, { type TvSearch } from "@/components/tv-catalog";

export default async function SeriesPage({ searchParams }: { searchParams: Promise<TvSearch> }) {
  return <TvCatalog kind="series" search={await searchParams}/>;
}
