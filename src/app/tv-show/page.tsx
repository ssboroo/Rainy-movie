import TvCatalog, { type TvSearch } from "@/components/tv-catalog";

export default async function ShowPage({ searchParams }: { searchParams: Promise<TvSearch> }) {
  return <TvCatalog kind="show" search={await searchParams}/>;
}
