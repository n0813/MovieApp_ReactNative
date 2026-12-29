import AsyncStorage from '@react-native-async-storage/async-storage';

export const FAVORITES_STORAGE_KEY = 'favorite_movie_ids:v1';

function parseFavoriteIds(raw: string | null): number[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    const validIds = parsed.filter(
      (value): value is number => typeof value === 'number' && Number.isInteger(value)
    );

    return Array.from(new Set(validIds));
  } catch {
    return [];
  }
}

export async function getFavoriteMovieIds(): Promise<number[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
    return parseFavoriteIds(raw);
  } catch {
    return [];
  }
}

export async function toggleFavoriteMovie(movieId: number): Promise<boolean> {
  const favoriteIds = await getFavoriteMovieIds();
  const isFavorite = favoriteIds.includes(movieId);
  const nextFavoriteIds = isFavorite
    ? favoriteIds.filter((id) => id !== movieId)
    : [...favoriteIds, movieId];

  await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(nextFavoriteIds));

  return !isFavorite;
}
