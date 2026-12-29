import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';

import { BrandColors } from '@/constants/branding';
import type { Movie } from '@/types/movie';
import { triggerLightHaptic } from '@/utils/haptics';

const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/w1280';
const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w500';
const AUTO_ADVANCE_MS = 5000;
const HORIZONTAL_INSET = 16;
const MAX_HERO_ITEMS = 8;
const PRESS_SPRING = { damping: 20, stiffness: 300, mass: 0.6 };

export function getHeroHeight(pageWidth: number) {
  return Math.min(Math.max(Math.round(pageWidth * 1.12), 360), 480);
}

interface FeaturedCarouselProps {
  movies: Movie[];
}

export function FeaturedCarousel({ movies }: FeaturedCarouselProps) {
  const { width: screenWidth } = useWindowDimensions();
  const pageWidth = Math.max(screenWidth - HORIZONTAL_INSET * 2, 240);
  const heroHeight = getHeroHeight(pageWidth);
  const slides = movies.slice(0, MAX_HERO_ITEMS);
  const count = slides.length;

  const scrollRef = useRef<ScrollViewInstance>(null);
  const scrollX = useSharedValue(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(true);
  const [interactionToken, setInteractionToken] = useState(0);
  const reducedMotion = useReducedMotion();
  const activeIndexRef = useRef(0);
  const currentIndex = Math.min(activeIndex, Math.max(count - 1, 0));

  useEffect(() => {
    activeIndexRef.current = currentIndex;
  }, [currentIndex]);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, [])
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({
      x: activeIndexRef.current * pageWidth,
      y: 0,
      animated: false,
    });
  }, [pageWidth]);

  const handleScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.set(event.contentOffset.x);
    },
  });

  useAnimatedReaction(
    () => {
      if (pageWidth <= 0) {
        return 0;
      }

      const maxIndex = Math.max(count - 1, 0);
      return Math.min(Math.max(Math.round(scrollX.get() / pageWidth), 0), maxIndex);
    },
    (current, previous) => {
      if (current !== previous && current >= 0) {
        runOnJS(setActiveIndex)(current);
      }
    }
  );

  useEffect(() => {
    if (!isFocused || reducedMotion || count < 2) {
      return;
    }

    const timer = setTimeout(() => {
      const next = (currentIndex + 1) % count;
      setActiveIndex(next);
      scrollRef.current?.scrollTo({ x: next * pageWidth, y: 0, animated: true });
    }, AUTO_ADVANCE_MS);

    return () => clearTimeout(timer);
  }, [count, currentIndex, interactionToken, isFocused, pageWidth, reducedMotion]);

  const handleScrollBeginDrag = useCallback(() => {
    setInteractionToken((token) => token + 1);
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      if (index === activeIndexRef.current) {
        return;
      }

      triggerLightHaptic();
      setActiveIndex(index);
      setInteractionToken((token) => token + 1);
      scrollRef.current?.scrollTo({
        x: index * pageWidth,
        y: 0,
        animated: !reducedMotion,
      });
    },
    [pageWidth, reducedMotion]
  );

  if (count === 0) {
    return null;
  }

  return (
    <View>
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        scrollEventThrottle={16}
        style={{ width: pageWidth, marginHorizontal: HORIZONTAL_INSET }}>
        {slides.map((movie, index) => (
          <HeroSlide
            key={movie.id}
            movie={movie}
            index={index}
            pageWidth={pageWidth}
            heroHeight={heroHeight}
            scrollX={scrollX}
            reducedMotion={reducedMotion}
          />
        ))}
      </Animated.ScrollView>

      {count > 1 ? (
        <View className="mt-3 flex-row items-center justify-center gap-1">
          {slides.map((movie, index) => (
            <CarouselDot
              key={movie.id}
              index={index}
              pageWidth={pageWidth}
              scrollX={scrollX}
              onPress={goToSlide}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

interface HeroSlideProps {
  movie: Movie;
  index: number;
  pageWidth: number;
  heroHeight: number;
  scrollX: SharedValue<number>;
  reducedMotion: boolean;
}

function HeroSlide({
  movie,
  index,
  pageWidth,
  heroHeight,
  scrollX,
  reducedMotion,
}: HeroSlideProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const scale = useSharedValue(1);

  const backdropUri = movie.backdrop_path
    ? `${BACKDROP_BASE_URL}${movie.backdrop_path}`
    : null;
  const posterUri = movie.poster_path ? `${POSTER_BASE_URL}${movie.poster_path}` : null;
  const imageUri = backdropUri ?? posterUri;
  const showFallback = !imageUri || imageFailed;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : null;
  const hasRating = movie.vote_average > 0;

  const inputRange = [(index - 1) * pageWidth, index * pageWidth, (index + 1) * pageWidth];

  const imageStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return { transform: [{ translateX: 0 }, { scale: 1 }] };
    }

    const currentX = scrollX.get();
    return {
      transform: [
        {
          translateX: interpolate(
            currentX,
            inputRange,
            [-pageWidth * 0.1, 0, pageWidth * 0.1],
            Extrapolation.CLAMP
          ),
        },
        {
          scale: interpolate(currentX, inputRange, [1.08, 1, 1.08], Extrapolation.CLAMP),
        },
      ],
    };
  });

  const contentStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return { opacity: 1, transform: [{ translateY: 0 }] };
    }

    const currentX = scrollX.get();
    return {
      opacity: interpolate(currentX, inputRange, [0, 1, 0], Extrapolation.CLAMP),
      transform: [
        {
          translateY: interpolate(currentX, inputRange, [18, 0, 18], Extrapolation.CLAMP),
        },
      ],
    };
  });

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const openMovie = () => {
    triggerLightHaptic();
    router.push({ pathname: '/movie/[id]', params: { id: String(movie.id) } });
  };

  const handlePressIn = () => {
    if (!reducedMotion) {
      scale.set(withSpring(0.975, PRESS_SPRING));
    }
  };

  const handlePressOut = () => {
    if (!reducedMotion) {
      scale.set(withSpring(1, PRESS_SPRING));
    }
  };

  return (
    <Animated.View style={[{ width: pageWidth }, pressStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver detalles de ${movie.title}`}
        onPress={openMovie}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className="overflow-hidden rounded-[28px] bg-brand-navy-soft"
        style={{ height: heroHeight }}>
        {showFallback ? (
          <LinearGradient
            colors={['#1B2A4E', '#0B1020']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <Animated.View
            style={[
              styles.heroImageWrap,
              {
                width: pageWidth * 1.2,
                height: heroHeight,
                left: -pageWidth * 0.1,
              },
              imageStyle,
            ]}>
            <Image
              source={{ uri: imageUri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={260}
              cachePolicy="memory-disk"
              accessibilityLabel={movie.title}
              onError={() => setImageFailed(true)}
            />
          </Animated.View>
        )}

        <LinearGradient
          colors={['rgba(11,16,32,0)', 'rgba(11,16,32,0.35)', 'rgba(11,16,32,0.94)']}
          locations={[0.25, 0.58, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <LinearGradient
          colors={['rgba(11,16,32,0.45)', 'rgba(11,16,32,0)']}
          locations={[0, 0.35]}
          style={styles.topShade}
          pointerEvents="none"
        />

        <Animated.View style={[styles.heroContent, contentStyle]}>
          <View className="mb-2 flex-row items-center gap-2">
            <View className="h-1.5 w-1.5 rounded-full bg-brand-rose" />
            <Text className="text-[11px] font-bold uppercase tracking-[2px] text-brand-gold">
              En cines
            </Text>
          </View>

          <Text
            numberOfLines={2}
            className="text-[27px] font-extrabold leading-[32px] tracking-tight text-brand-cream">
            {movie.title}
          </Text>

          <View className="mt-2.5 flex-row items-center gap-2">
            {hasRating ? (
              <View className="flex-row items-center gap-1 rounded-full bg-black/45 px-2 py-1">
                <SymbolView
                  name={{ ios: 'star.fill', android: 'star', web: 'star' }}
                  tintColor={BrandColors.gold}
                  size={13}
                />
                <Text className="text-xs font-bold leading-4 text-brand-cream">
                  {movie.vote_average.toFixed(1)}
                </Text>
              </View>
            ) : null}
            {year ? (
              <Text className="text-xs font-medium text-white/80">{year}</Text>
            ) : null}
          </View>

          <View className="mt-4 flex-row items-center self-start rounded-full bg-brand-rose px-4 py-2.5">
            <Text className="text-sm font-semibold text-white">Ver detalles</Text>
            <View className="ml-1">
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                tintColor="#FFFFFF"
                size={14}
              />
            </View>
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

interface CarouselDotProps {
  index: number;
  pageWidth: number;
  scrollX: SharedValue<number>;
  onPress: (index: number) => void;
}

function CarouselDot({ index, pageWidth, scrollX, onPress }: CarouselDotProps) {
  const dotStyle = useAnimatedStyle(() => {
    const distance = Math.abs(scrollX.get() / pageWidth - index);

    return {
      opacity: interpolate(distance, [0, 1], [1, 0.35], Extrapolation.CLAMP),
      transform: [{ scaleX: interpolate(distance, [0, 1], [2.2, 1], Extrapolation.CLAMP) }],
    };
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ir a la película ${index + 1}`}
      onPress={() => onPress(index)}
      hitSlop={8}
      className="h-5 w-5 items-center justify-center">
      <Animated.View
        style={[styles.dot, { backgroundColor: BrandColors.accent }, dotStyle]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heroImageWrap: {
    position: 'absolute',
    top: 0,
  },
  topShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 96,
  },
  heroContent: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
});
