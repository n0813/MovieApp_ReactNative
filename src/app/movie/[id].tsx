import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { ActorCard } from '@/components/actor-card';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFavorite } from '@/hooks/use-favorite';
import { useMovieDetails } from '@/hooks/use-movie-details';

const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/w780';

function formatBudget(budget: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(budget);
}

function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Volver"
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-full bg-black/35 active:opacity-70">
      <SymbolView
        name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
        tintColor="#ffffff"
        size={26}
      />
    </Pressable>
  );
}

export default function MovieDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string | string[] }>();
  const rawId = Array.isArray(id) ? id[0] : id;
  const parsedId = rawId ? Number(rawId) : Number.NaN;
  const movieId = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null;

  const { movie, isLoading, error, refetch } = useMovieDetails(movieId);
  const {
    isFavorite,
    isLoading: isFavoriteLoading,
    toggleFavorite,
  } = useFavorite(movieId ?? 0);
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const activityColor = colorScheme === 'dark' ? '#ffffff' : '#000000';
  const [heroFailed, setHeroFailed] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#F5F5F5] dark:bg-neutral-950">
        <View className="px-4" style={{ paddingTop: insets.top + 8 }}>
          <BackButton onPress={handleBack} />
        </View>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={activityColor} />
        </View>
      </View>
    );
  }

  if (error || !movie) {
    return (
      <View className="flex-1 bg-[#F5F5F5] dark:bg-neutral-950">
        <View className="px-4" style={{ paddingTop: insets.top + 8 }}>
          <BackButton onPress={handleBack} />
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="mb-4 text-center text-base text-neutral-700 dark:text-neutral-300">
            {error ?? 'No se pudo cargar la película.'}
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
      </View>
    );
  }

  const posterUri = movie.poster_path ? `${POSTER_BASE_URL}${movie.poster_path}` : null;
  const backdropUri = movie.backdrop_path ? `${BACKDROP_BASE_URL}${movie.backdrop_path}` : null;
  const heroUri = posterUri ?? backdropUri;
  const showHeroFallback = !heroUri || heroFailed;
  const rating = movie.vote_average.toFixed(3);
  const genreNames = (movie.genres ?? [])
    .map((genre) => genre.name)
    .filter(Boolean)
    .join(', ');
  const metaLine = genreNames ? `${rating} - ${genreNames}` : rating;
  const youtubeVideos = (movie.videos?.results ?? []).filter(
    (video) => video.site === 'YouTube' && Boolean(video.key)
  );
  const trailer =
    youtubeVideos.find((video) => video.type === 'Trailer') ?? youtubeVideos[0] ?? null;
  const cast = [...(movie.credits?.cast ?? [])]
    .sort((a, b) => a.order - b.order)
    .slice(0, 15);

  const openTrailer = () => {
    if (!trailer) {
      return;
    }

    void WebBrowser.openBrowserAsync(
      `https://www.youtube.com/watch?v=${trailer.key}`
    ).catch(() => undefined);
  };

  return (
    <ScrollView
      className="flex-1 bg-[#F5F5F5] dark:bg-neutral-950"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <Animated.View entering={FadeIn.duration(320)}>
        <View className="relative">
          <View
            style={{ aspectRatio: 4 / 5 }}
            className="w-full overflow-hidden rounded-b-3xl bg-neutral-200 dark:bg-neutral-800">
            {showHeroFallback ? (
              <View className="flex-1 items-center justify-center px-6">
                <Text className="text-center text-xl font-semibold text-neutral-600 dark:text-neutral-300">
                  {movie.title}
                </Text>
              </View>
            ) : (
              <Image
                source={{ uri: heroUri }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                transition={200}
                accessibilityLabel={movie.title}
                onError={() => setHeroFailed(true)}
              />
            )}
          </View>

          <View
            className="absolute left-0 right-0 flex-row items-center justify-between px-4"
            style={{ top: insets.top + 8 }}>
            <BackButton onPress={handleBack} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'
              }
              accessibilityState={{ selected: isFavorite }}
              disabled={isFavoriteLoading}
              onPress={() => {
                void toggleFavorite();
              }}
              className="h-11 w-11 items-center justify-center rounded-full bg-black/35 active:opacity-70">
              <SymbolView
                name={{
                  ios: isFavorite ? 'heart.fill' : 'heart',
                  android: isFavorite ? 'favorite' : 'favorite_border',
                  web: isFavorite ? 'favorite' : 'favorite_border',
                }}
                tintColor={isFavorite ? '#f43f5e' : '#ffffff'}
                size={24}
              />
            </Pressable>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(320).delay(100)}>
        <View className="px-4 pt-4">
        {movie.original_title && movie.original_title !== movie.title ? (
          <Text className="mb-1 text-base text-neutral-500 dark:text-neutral-300">
            {movie.original_title}
          </Text>
        ) : null}
        <Text className="text-3xl font-bold text-black dark:text-white">{movie.title}</Text>
        <Text className="mt-1 text-base text-neutral-700 dark:text-neutral-300">
          {metaLine}
        </Text>

        {trailer ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver tráiler"
            onPress={openTrailer}
            className="mt-4 self-start rounded-full bg-black px-5 py-2.5 active:opacity-70 dark:bg-white">
            <Text className="text-base font-semibold text-white dark:text-black">
              Ver tráiler
            </Text>
          </Pressable>
        ) : null}

        <Text className="mt-6 text-2xl font-bold text-black dark:text-white">Historia</Text>
        <Text className="mt-1 text-base leading-6 text-neutral-800 dark:text-neutral-200">
          {movie.overview?.trim() ? movie.overview : 'Sin sinopsis disponible.'}
        </Text>

        {movie.budget > 0 ? (
          <>
            <Text className="mt-6 text-2xl font-bold text-black dark:text-white">
              Presupuesto
            </Text>
            <Text className="mt-1 text-base text-neutral-800 dark:text-neutral-200">
              {formatBudget(movie.budget)}
            </Text>
          </>
        ) : null}
        </View>
      </Animated.View>

      {cast.length > 0 ? (
        <Animated.View entering={FadeInDown.duration(320).delay(180)}>
          <View className="mt-8">
            <Text className="mb-3 px-4 text-2xl font-bold text-black dark:text-white">
              Actores
            </Text>
            <FlatList
              horizontal
              data={cast}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => <ActorCard actor={item} />}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
            />
          </View>
        </Animated.View>
      ) : null}
    </ScrollView>
  );
}
