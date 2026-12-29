import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { MovieDetails } from '@/types/movie';

const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w185';

interface FavoriteMovieRowProps {
  movie: MovieDetails;
  isRemoving?: boolean;
  onPress: () => void;
  onRemove: () => void;
}

export function FavoriteMovieRow({
  movie,
  isRemoving = false,
  onPress,
  onRemove,
}: FavoriteMovieRowProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const posterUri = movie.poster_path ? `${POSTER_BASE_URL}${movie.poster_path}` : null;
  const showFallback = !posterUri || imageFailed;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';
  const rating = movie.vote_average.toFixed(1);

  return (
    <View className="mb-4 flex-row items-center rounded-2xl bg-white p-3 dark:bg-neutral-900">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={movie.title}
        onPress={onPress}
        className="flex-1 flex-row items-center active:opacity-80">
        <View className="h-[120px] w-[80px] overflow-hidden rounded-xl bg-neutral-200 dark:bg-neutral-800">
          {showFallback ? (
            <View className="flex-1 items-center justify-center p-2">
              <Text
                numberOfLines={3}
                className="text-center text-xs font-medium text-neutral-600 dark:text-neutral-300">
                {movie.title}
              </Text>
            </View>
          ) : (
            <Image
              source={{ uri: posterUri }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={200}
              accessibilityLabel={movie.title}
              onError={() => setImageFailed(true)}
            />
          )}
        </View>

        <View className="ml-4 flex-1">
          <Text
            numberOfLines={2}
            className="text-lg font-bold text-black dark:text-white">
            {movie.title}
          </Text>
          <Text className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
            {year} · {rating}
          </Text>
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quitar de favoritos"
        disabled={isRemoving}
        onPress={onRemove}
        className="ml-2 h-11 w-11 items-center justify-center rounded-full bg-rose-50 active:opacity-70 dark:bg-neutral-800">
        <SymbolView
          name={{ ios: 'heart.fill', android: 'favorite', web: 'favorite' }}
          tintColor="#E11D48"
          size={24}
        />
      </Pressable>
    </View>
  );
}
