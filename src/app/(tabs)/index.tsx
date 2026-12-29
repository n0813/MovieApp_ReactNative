import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { MovieSection } from '@/components/movie-section';
import { APP_NAME } from '@/constants/branding';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useHomeMovies } from '@/hooks/use-home-movies';

export default function HomeScreen() {
  const { movies, isLoading, error, refetch } = useHomeMovies();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const activityColor = colorScheme === 'dark' ? '#ffffff' : '#000000';

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className="flex-1 bg-[#F5F5F5] dark:bg-neutral-950">
      {isLoading ? (
        <View className="flex-1">
          <Text className="px-4 pb-2 pt-3 text-4xl font-bold text-black dark:text-white">
            {APP_NAME}
          </Text>
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={activityColor} />
          </View>
        </View>
      ) : error ? (
        <View className="flex-1">
          <Text className="px-4 pb-2 pt-3 text-4xl font-bold text-black dark:text-white">
            {APP_NAME}
          </Text>
          <View className="flex-1 items-center justify-center px-6">
            <Text className="mb-4 text-center text-base text-neutral-700 dark:text-neutral-300">
              {error}
            </Text>
            <Pressable
              onPress={refetch}
              className="rounded-full bg-black px-6 py-3 active:opacity-70 dark:bg-white">
              <Text className="text-base font-semibold text-white dark:text-black">
                Reintentar
              </Text>
            </Pressable>
          </View>
        </View>
      ) : movies ? (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
          <Text className="px-4 pb-2 pt-3 text-4xl font-bold text-black dark:text-white">
            {APP_NAME}
          </Text>
          <MovieSection movies={movies.nowPlaying} variant="large" />
          <MovieSection title="Populares" movies={movies.popular} />
          <MovieSection title="Mejor calificadas" movies={movies.topRated} />
          <MovieSection title="Próximamente en cines" movies={movies.upcoming} />
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}
