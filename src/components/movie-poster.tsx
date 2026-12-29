import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { memo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { BrandColors } from '@/constants/branding';
import { useBrandPalette } from '@/hooks/use-brand-palette';
import type { Movie } from '@/types/movie';
import { triggerLightHaptic } from '@/utils/haptics';

const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const PRESS_SPRING = { damping: 18, stiffness: 320, mass: 0.6 };
const MAX_STAGGER_INDEX = 6;
const STAGGER_MS = 45;

interface MoviePosterProps {
  movie: Movie;
  index?: number;
}

export const MoviePoster = memo(function MoviePoster({ movie, index = 0 }: MoviePosterProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const reducedMotion = useReducedMotion();
  const theme = useBrandPalette();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const posterUri = movie.poster_path ? `${POSTER_BASE_URL}${movie.poster_path}` : null;
  const showFallback = !posterUri || imageFailed;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : null;
  const hasRating = movie.vote_average > 0;

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scale: scale.get() }],
  }));

  const entering = reducedMotion
    ? undefined
    : FadeInDown.delay(Math.min(index, MAX_STAGGER_INDEX) * STAGGER_MS).duration(360);

  const handlePressIn = () => {
    if (!reducedMotion) {
      scale.set(withSpring(0.96, PRESS_SPRING));
    }
    opacity.set(withTiming(0.92, { duration: 110 }));
  };

  const handlePressOut = () => {
    if (reducedMotion) {
      opacity.set(withTiming(1, { duration: 140 }));
      return;
    }
    scale.set(withSpring(1, PRESS_SPRING));
    opacity.set(withTiming(1, { duration: 160 }));
  };

  const openMovie = () => {
    triggerLightHaptic();
    router.push({ pathname: '/movie/[id]', params: { id: String(movie.id) } });
  };

  return (
    <Animated.View entering={entering} style={{ width: 128 }}>
      <Animated.View style={animatedStyle}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={movie.title}
          onPress={openMovie}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          className="w-[128px]">
          <View className="h-[192px] w-[128px] overflow-hidden rounded-2xl border border-brand-line bg-brand-mist dark:border-brand-navy-line dark:bg-brand-navy-soft">
            {showFallback ? (
              <View className="flex-1 items-center justify-center gap-2 p-3">
                <SymbolView
                  name={{ ios: 'film', android: 'movie', web: 'movie' }}
                  tintColor={theme.textSecondary}
                  size={24}
                />
                <Text
                  numberOfLines={3}
                  className="text-center text-xs font-medium text-brand-muted dark:text-brand-mist-dark">
                  {movie.title}
                </Text>
              </View>
            ) : (
              <Image
                source={{ uri: posterUri }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                transition={220}
                cachePolicy="memory-disk"
                recyclingKey={String(movie.id)}
                accessibilityLabel={movie.title}
                onError={() => setImageFailed(true)}
              />
            )}

            {hasRating ? (
              <View className="absolute right-1.5 top-1.5 flex-row items-center gap-0.5 rounded-full bg-black/70 px-1.5 py-1">
                <SymbolView
                  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                  tintColor={BrandColors.gold}
                  size={10}
                />
                <Text className="text-[10px] font-bold leading-3 text-white">
                  {movie.vote_average.toFixed(1)}
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            numberOfLines={2}
            className="mt-2 text-[13px] font-semibold leading-[17px] text-brand-ink dark:text-brand-cream">
            {movie.title}
          </Text>
          {year ? (
            <Text className="mt-0.5 text-[11px] font-medium text-brand-muted dark:text-brand-mist-dark">
              {year}
            </Text>
          ) : null}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
});
