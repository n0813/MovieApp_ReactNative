import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { FeaturedCarousel } from '@/components/home/featured-carousel';
import { HomeSkeleton } from '@/components/home/home-skeleton';
import { MovieSection } from '@/components/movie-section';
import { APP_DISPLAY_NAME, BrandColors } from '@/constants/branding';
import { useBrandPalette } from '@/hooks/use-brand-palette';
import { useHomeMovies } from '@/hooks/use-home-movies';
import { triggerLightHaptic } from '@/utils/haptics';

const PRESS_SPRING = { damping: 18, stiffness: 320, mass: 0.6 };

function HomeHeader() {
  const reducedMotion = useReducedMotion();

  return (
    <Animated.View entering={reducedMotion ? undefined : FadeInDown.duration(420)}>
      <View className="flex-row items-center justify-between px-4 pb-1 pt-3">
        <View>
          <View className="flex-row items-center gap-2">
            <View className="h-2.5 w-2.5 rounded-full bg-brand-rose" />
            <Text className="text-[28px] font-extrabold tracking-tight text-brand-ink dark:text-brand-cream">
              {APP_DISPLAY_NAME}
            </Text>
          </View>
          <Text className="mt-0.5 text-sm text-brand-muted dark:text-brand-mist-dark">
            Tu cartelera de hoy
          </Text>
        </View>

        <View className="h-11 w-11 items-center justify-center rounded-2xl border border-brand-line bg-brand-card dark:border-brand-navy-line dark:bg-brand-navy-soft">
          <SymbolView
            name={{ ios: 'film.fill', android: 'movie', web: 'movie' }}
            tintColor={BrandColors.accent}
            size={22}
          />
        </View>
      </View>
    </Animated.View>
  );
}

interface HomeErrorProps {
  message: string;
  onRetry: () => void;
}

function HomeError({ message, onRetry }: HomeErrorProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const handlePress = () => {
    triggerLightHaptic();
    onRetry();
  };

  return (
    <Animated.View entering={reducedMotion ? undefined : FadeInDown.duration(380)}>
      <View className="mx-6 mt-14 items-center rounded-3xl border border-brand-line bg-brand-card px-6 py-8 dark:border-brand-navy-line dark:bg-brand-navy-soft">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-brand-rose/15">
          <SymbolView
            name={{ ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' }}
            tintColor={BrandColors.accent}
            size={26}
          />
        </View>
        <Text className="mt-4 text-center text-lg font-bold text-brand-ink dark:text-brand-cream">
          No pudimos cargar la cartelera
        </Text>
        <Text className="mt-2 text-center text-sm leading-5 text-brand-muted dark:text-brand-mist-dark">
          {message}
        </Text>

        <Animated.View style={[pressStyle, styles.retryWrap]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reintentar"
            onPress={handlePress}
            onPressIn={() => {
              if (!reducedMotion) {
                scale.set(withSpring(0.96, PRESS_SPRING));
              }
            }}
            onPressOut={() => {
              if (!reducedMotion) {
                scale.set(withSpring(1, PRESS_SPRING));
              }
            }}
            className="rounded-full bg-brand-rose px-6 py-3 active:opacity-80">
            <Text className="text-base font-semibold text-white">Reintentar</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const { movies, isLoading, error, refetch } = useHomeMovies();
  const insets = useSafeAreaInsets();
  const theme = useBrandPalette();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className="flex-1 bg-brand-paper dark:bg-brand-navy">
      <LinearGradient
        colors={[theme.glow, theme.glowEnd]}
        style={styles.glow}
        pointerEvents="none"
      />

      {isLoading ? (
        <ScrollView
          className="flex-1"
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
          <HomeSkeleton />
        </ScrollView>
      ) : error ? (
        <View className="flex-1">
          <HomeHeader />
          <HomeError message={error} onRetry={refetch} />
        </View>
      ) : movies ? (
        <Animated.ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
          <HomeHeader />

          <View className="mt-4">
            <FeaturedCarousel movies={movies.nowPlaying} />
          </View>

          <MovieSection title="Populares" movies={movies.popular} sectionIndex={0} />
          <MovieSection title="Mejor calificadas" movies={movies.topRated} sectionIndex={1} />
          <MovieSection
            title="Próximamente en cines"
            movies={movies.upcoming}
            sectionIndex={2}
          />
        </Animated.ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  glow: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 300,
  },
  retryWrap: {
    marginTop: 24,
  },
});
