import { FlatList, Text, View } from 'react-native';

import { MoviePoster } from '@/components/movie-poster';
import type { Movie } from '@/types/movie';

type MovieSectionVariant = 'large' | 'regular';

interface MovieSectionProps {
  title?: string;
  movies: Movie[];
  variant?: MovieSectionVariant;
}

export function MovieSection({ title, movies, variant = 'regular' }: MovieSectionProps) {
  return (
    <View className={title ? 'mt-8' : 'mt-4'}>
      {title ? (
        <Text className="mb-3 px-4 text-3xl font-normal text-black dark:text-white">{title}</Text>
      ) : null}
      <FlatList
        horizontal
        data={movies}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <MoviePoster movie={item} variant={variant} />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: variant === 'large' ? 16 : 12,
        }}
      />
    </View>
  );
}
