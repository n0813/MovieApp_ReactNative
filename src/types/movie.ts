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

export interface MovieGenre {
  id: number;
  name: string;
}

export interface MovieCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface MovieVideo {
  id: string;
  key: string;
  site: string;
  type: string;
  name: string;
}

export interface MovieCredits {
  cast: MovieCastMember[];
}

export interface MovieVideos {
  results: MovieVideo[];
}

export interface MovieDetails extends Movie {
  original_title: string;
  budget: number;
  genres: MovieGenre[];
  credits?: MovieCredits;
  videos?: MovieVideos;
}

export interface UseMovieDetailsResult {
  movie: MovieDetails | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export interface FavoriteMovieRow {
  movie: MovieDetails;
  isRemoving?: boolean;
}

export interface UseFavoriteMoviesResult {
  movies: MovieDetails[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  removeFavorite: (movieId: number) => Promise<void>;
}
