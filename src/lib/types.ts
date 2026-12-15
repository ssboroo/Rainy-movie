export type Movie = {
  id: string;
  imdb_id?: string;
  title: string;
  original_title?: string;
  year?: number;
  overview?: string;
  poster?: string;
  background?: string;
  rating?: number;
  genres?: string[];
  type: "movie" | "series";
  runtime?: number;
};

export type Catalog = { title: string; movies: Movie[] };
