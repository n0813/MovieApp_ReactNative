import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { Movie } from '@/types/movie';

type MoviePosterVariant = 'large' | 'regular';

interface MoviePosterProps {
  movie: Movie;
  variant?: MoviePosterVariant;
}

const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export function MoviePoster({ movie, variant = 'regular' }: MoviePosterProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const posterUri = movie.poster_path ? `${POSTER_BASE_URL}${movie.poster_path}` : null;
  const showFallback = !posterUri || imageFailed;
  const sizeClassName =
    variant === 'large' ? 'h-[330px] w-[230px] rounded-2xl' : 'h-[180px] w-[120px] rounded-xl';
  const fallbackTextClassName =
    variant === 'large' ? 'text-sm font-medium' : 'text-xs font-medium';

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scale: scale.get() }],
  }));

  const handlePressIn = () => {
    scale.set(withTiming(0.96, { duration: 110 }));
    opacity.set(withTiming(0.9, { duration: 110 }));
  };

  const handlePressOut = () => {
    scale.set(withTiming(1, { duration: 150 }));
    opacity.set(withTiming(1, { duration: 150 }));
  };

  const openMovie = () => {
    router.push({ pathname: '/movie/[id]', params: { id: String(movie.id) } });
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={movie.title}
        onPress={openMovie}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className={`overflow-hidden bg-neutral-200 dark:bg-neutral-800 ${sizeClassName}`}>
        {showFallback ? (
          <View className="flex-1 items-center justify-center p-2">
            <Text
              numberOfLines={variant === 'large' ? 4 : 3}
              className={`text-center text-neutral-600 dark:text-neutral-300 ${fallbackTextClassName}`}>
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
      </Pressable>
    </Animated.View>
  );
}
