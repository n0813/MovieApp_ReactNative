import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useRef } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { FavoriteMovieRow } from '@/components/favorite-movie-row';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFavoriteMovies } from '@/hooks/use-favorite-movies';

export default function FavoritesScreen() {
  const { movies, isLoading, error, refetch, removeFavorite } = useFavoriteMovies();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const activityColor = colorScheme === 'dark' ? '#ffffff' : '#000000';
  const isFirstFocus = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }

      refetch();
    }, [refetch])
  );

  const handleRemove = (movieId: number) => {
    void removeFavorite(movieId).catch(() => undefined);
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className="flex-1 bg-[#F5F5F5] dark:bg-neutral-950">
      <Text className="px-4 pb-2 pt-3 text-4xl font-bold text-black dark:text-white">
        Favoritos
      </Text>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={activityColor} />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="mb-4 text-center text-base text-neutral-700 dark:text-neutral-300">
            {error}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reintentar"
            onPress={refetch}
            className="rounded-full bg-black px-6 py-3 active:opacity-70 dark:bg-white">
            <Text className="text-base font-semibold text-white dark:text-black">
              Reintentar
            </Text>
          </Pressable>
        </View>
      ) : movies.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <SymbolView
            name={{ ios: 'heart', android: 'favorite_border', web: 'favorite_border' }}
            tintColor={activityColor}
            size={64}
          />
          <Text className="mt-4 text-center text-xl font-semibold text-black dark:text-white">
            Aún no tienes favoritos
          </Text>
          <Text className="mt-2 text-center text-base text-neutral-600 dark:text-neutral-300">
            Toca el corazón en el detalle de una película para agregarla aquí.
          </Text>
        </View>
      ) : (
        <FlatList
          data={movies}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: insets.bottom + 24,
          }}
          renderItem={({ item }) => (
            <FavoriteMovieRow
              movie={item}
              onPress={() =>
                router.push({ pathname: '/movie/[id]', params: { id: String(item.id) } })
              }
              onRemove={() => handleRemove(item.id)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}
