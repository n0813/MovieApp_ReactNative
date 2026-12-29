import type {
  Movie,
  MovieDetails,
  MovieEndpoint,
  MovieListResponse,
} from '@/types/movie';

const LANGUAGE = 'es-ES';
const PAGE = 1;

interface TmdbConfig {
  baseUrl: string;
  apiKey: string;
}

function getTmdbConfig(): TmdbConfig {
  const baseUrl = process.env.EXPO_PUBLIC_MOVIE_DB_URL;
  const apiKey = process.env.EXPO_PUBLIC_MOVIE_DB_KEY;

  if (!baseUrl || !apiKey) {
    throw new Error(
      'Faltan las variables de entorno EXPO_PUBLIC_MOVIE_DB_URL o EXPO_PUBLIC_MOVIE_DB_KEY.'
    );
  }

  return { baseUrl, apiKey };
}

async function createTmdbError(response: Response): Promise<Error> {
  let detail = '';

  try {
    const body = (await response.json()) as { status_message?: string };
    if (body.status_message) {
      detail = `: ${body.status_message}`;
    }
  } catch {
    // Ignore JSON parsing errors and keep the generic status message.
  }

  return new Error(`Error al consultar TMDB (${response.status})${detail}`);
}

export async function fetchMovieList(endpoint: MovieEndpoint, signal?: AbortSignal): Promise<Movie[]> {
  const { baseUrl, apiKey } = getTmdbConfig();
  const url = `${baseUrl}/${endpoint}?api_key=${encodeURIComponent(apiKey)}&language=${LANGUAGE}&page=${PAGE}`;
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw await createTmdbError(response);
  }

  const data = (await response.json()) as MovieListResponse;

  if (!Array.isArray(data.results)) {
    throw new Error('Respuesta inválida de TMDB.');
  }

  return data.results;
}

export async function fetchMovieDetails(
  movieId: number,
  signal?: AbortSignal
): Promise<MovieDetails> {
  const { baseUrl, apiKey } = getTmdbConfig();
  const url = `${baseUrl}/${movieId}?api_key=${encodeURIComponent(apiKey)}&language=${LANGUAGE}&append_to_response=credits,videos`;
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw await createTmdbError(response);
  }

  const data = (await response.json()) as MovieDetails;

  if (!data || typeof data !== 'object' || typeof data.id !== 'number') {
    throw new Error('Respuesta inválida de TMDB.');
  }

  return data;
}
