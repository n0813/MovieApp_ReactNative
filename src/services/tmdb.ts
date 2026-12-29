import type { Movie, MovieEndpoint, MovieListResponse } from '@/types/movie';

const LANGUAGE = 'es-ES';
const PAGE = 1;

export async function fetchMovieList(endpoint: MovieEndpoint, signal?: AbortSignal): Promise<Movie[]> {
  const baseUrl = process.env.EXPO_PUBLIC_MOVIE_DB_URL;
  const apiKey = process.env.EXPO_PUBLIC_MOVIE_DB_KEY;

  if (!baseUrl || !apiKey) {
    throw new Error(
      'Faltan las variables de entorno EXPO_PUBLIC_MOVIE_DB_URL o EXPO_PUBLIC_MOVIE_DB_KEY.'
    );
  }

  const url = `${baseUrl}/${endpoint}?api_key=${encodeURIComponent(apiKey)}&language=${LANGUAGE}&page=${PAGE}`;
  const response = await fetch(url, { signal });

  if (!response.ok) {
    let detail = '';

    try {
      const body = (await response.json()) as { status_message?: string };
      if (body.status_message) {
        detail = `: ${body.status_message}`;
      }
    } catch {
      // Ignore JSON parsing errors and keep the generic status message.
    }

    throw new Error(`Error al consultar TMDB (${response.status})${detail}`);
  }

  const data = (await response.json()) as MovieListResponse;

  if (!Array.isArray(data.results)) {
    throw new Error('Respuesta inválida de TMDB.');
  }

  return data.results;
}
