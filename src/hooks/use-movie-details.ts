import { useCallback, useEffect, useState } from 'react';

import { fetchMovieDetails } from '@/services/tmdb';
import type { MovieDetails, UseMovieDetailsResult } from '@/types/movie';

export function useMovieDetails(movieId: number | null): UseMovieDetailsResult {
  const isValidMovieId = movieId !== null && Number.isInteger(movieId) && movieId > 0;
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [isLoading, setIsLoading] = useState(isValidMovieId);
  const [error, setError] = useState<string | null>(
    isValidMovieId ? null : 'El identificador de la película no es válido.'
  );
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!isValidMovieId || movieId === null) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    fetchMovieDetails(movieId, controller.signal)
      .then((detail) => {
        if (!active) {
          return;
        }

        setMovie(detail);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) {
          return;
        }

        setError(
          err instanceof Error ? err.message : 'Error inesperado al cargar la película.'
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isValidMovieId, movieId, reloadToken]);

  const refetch = useCallback(() => {
    if (!isValidMovieId) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setReloadToken((token) => token + 1);
  }, [isValidMovieId]);

  return { movie, isLoading, error, refetch };
}
