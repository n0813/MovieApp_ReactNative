export type MovieEndpoint = 'now_playing' | 'popular' | 'top_rated' | 'upcoming';

export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  release_date: string;
}

export interface MovieListResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface HomeMovies {
  nowPlaying: Movie[];
  popular: Movie[];
  topRated: Movie[];
  upcoming: Movie[];
}

export interface UseHomeMoviesResult {
  movies: HomeMovies | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}
