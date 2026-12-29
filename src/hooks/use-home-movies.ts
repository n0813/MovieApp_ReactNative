import { useCallback, useEffect, useState } from 'react';

import { fetchMovieList } from '@/services/tmdb';
import type { HomeMovies, UseHomeMoviesResult } from '@/types/movie';

export function useHomeMovies(): UseHomeMoviesResult {
  const [movies, setMovies] = useState<HomeMovies | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.all([
      fetchMovieList('now_playing', controller.signal),
      fetchMovieList('popular', controller.signal),
      fetchMovieList('top_rated', controller.signal),
      fetchMovieList('upcoming', controller.signal),
    ])
      .then(([nowPlaying, popular, topRated, upcoming]) => {
        if (!active) {
          return;
        }

        setMovies({ nowPlaying, popular, topRated, upcoming });
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) {
          return;
        }

        setError(
          err instanceof Error ? err.message : 'Error inesperado al cargar las películas.'
        );
        setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadToken]);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadToken((token) => token + 1);
  }, []);

  return { movies, isLoading, error, refetch };
}
