import { useCallback, useEffect, useState } from 'react';

import { getFavoriteMovieIds, toggleFavoriteMovie } from '@/services/favorites';
import { fetchMovieDetails } from '@/services/tmdb';
import type { MovieDetails, UseFavoriteMoviesResult } from '@/types/movie';

export function useFavoriteMovies(): UseFavoriteMoviesResult {
  const [movies, setMovies] = useState<MovieDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    getFavoriteMovieIds()
      .then(async (ids) => {
        if (!active) {
          return;
        }

        if (ids.length === 0) {
          setMovies([]);
          setError(null);
          setIsLoading(false);
          return;
        }

        const results = await Promise.allSettled(
          ids.map((id) => fetchMovieDetails(id, controller.signal))
        );

        if (!active || controller.signal.aborted) {
          return;
        }

        const loadedMovies = results
          .filter(
            (result): result is PromiseFulfilledResult<MovieDetails> =>
              result.status === 'fulfilled'
          )
          .map((result) => result.value);

        setMovies(loadedMovies);
        setError(
          loadedMovies.length === 0
            ? 'No se pudieron cargar tus películas favoritas.'
            : null
        );
        setIsLoading(false);
      })
      .catch(() => {
        if (!active) {
          return;
        }

        setError('No se pudieron cargar tus películas favoritas.');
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

  const removeFavorite = useCallback(async (movieId: number) => {
    await toggleFavoriteMovie(movieId);
    setMovies((current) => current.filter((movie) => movie.id !== movieId));
  }, []);

  return { movies, isLoading, error, refetch, removeFavorite };
}
