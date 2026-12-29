import { useCallback, useEffect, useState } from 'react';

import { getFavoriteMovieIds, toggleFavoriteMovie } from '@/services/favorites';

export interface UseFavoriteResult {
  isFavorite: boolean;
  isLoading: boolean;
  toggleFavorite: () => Promise<void>;
}

export function useFavorite(movieId: number): UseFavoriteResult {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getFavoriteMovieIds()
      .then((ids) => {
        if (!active) {
          return;
        }

        setIsFavorite(ids.includes(movieId));
        setIsLoading(false);
      })
      .catch(() => {
        if (active) {
          setIsFavorite(false);
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [movieId]);

  const toggleFavorite = useCallback(async () => {
    setIsLoading(true);

    try {
      const nextState = await toggleFavoriteMovie(movieId);
      setIsFavorite(nextState);
    } catch {
      // Keep the previous state if persistence fails.
    } finally {
      setIsLoading(false);
    }
  }, [movieId]);

  return { isFavorite, isLoading, toggleFavorite };
}
