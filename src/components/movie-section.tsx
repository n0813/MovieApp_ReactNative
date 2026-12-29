import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View, type ListRenderItemInfo } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { MoviePoster } from '@/components/movie-poster';
import type { Movie } from '@/types/movie';

interface MovieSectionProps {
  title: string;
  movies: Movie[];
  sectionIndex?: number;
}

const keyExtractor = (item: Movie) => String(item.id);

export function MovieSection({ title, movies, sectionIndex = 0 }: MovieSectionProps) {
  const reducedMotion = useReducedMotion();
  const entering = reducedMotion
    ? undefined
    : FadeInDown.delay(140 + sectionIndex * 90).duration(420);
  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Movie>) => <MoviePoster movie={item} index={index} />,
    []
  );

  if (movies.length === 0) {
    return null;
  }

  return (
    <Animated.View entering={entering}>
      <View className="mt-7">
        <View className="mb-3 flex-row items-center gap-2.5 px-4">
          <View className="h-5 w-1 rounded-full bg-brand-rose" />
          <Text className="text-lg font-bold tracking-tight text-brand-ink dark:text-brand-cream">
            {title}
          </Text>
        </View>

        <FlatList
          horizontal
          data={movies}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          showsHorizontalScrollIndicator={false}
          initialNumToRender={4}
          maxToRenderPerBatch={6}
          windowSize={5}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
});
