import { useEffect } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { getHeroHeight } from '@/components/home/featured-carousel';

const HORIZONTAL_INSET = 16;
const POSTER_CARDS = [0, 1, 2, 3];
const SKELETON_SECTIONS = [0, 1];
const HERO_DOTS = [0, 1, 2, 3];

export function HomeSkeleton() {
  const { width: screenWidth } = useWindowDimensions();
  const pageWidth = Math.max(screenWidth - HORIZONTAL_INSET * 2, 240);
  const heroHeight = getHeroHeight(pageWidth);
  const reducedMotion = useReducedMotion();
  const pulse = useSharedValue(0.55);

  useEffect(() => {
    if (reducedMotion) {
      pulse.set(0.7);
      return;
    }

    pulse.set(
      withRepeat(
        withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(pulse);
    };
  }, [pulse, reducedMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.get(),
  }));

  return (
    <Animated.View style={pulseStyle}>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel="Cargando cartelera"
        className="px-4">
        <View className="flex-row items-center justify-between pb-1 pt-3">
          <View>
            <View className="h-8 w-40 rounded-lg bg-brand-mist dark:bg-brand-navy-mist" />
            <View className="mt-2 h-4 w-28 rounded-md bg-brand-mist dark:bg-brand-navy-mist" />
          </View>
          <View className="h-11 w-11 rounded-2xl bg-brand-mist dark:bg-brand-navy-mist" />
        </View>

        <View
          className="mt-4 rounded-[28px] bg-brand-mist dark:bg-brand-navy-mist"
          style={{ width: pageWidth, height: heroHeight }}
        />

        <View className="mt-3 flex-row items-center justify-center gap-1">
          {HERO_DOTS.map((dot) => (
            <View key={dot} className="h-5 w-5 items-center justify-center">
              <View className="h-2 w-2 rounded-full bg-brand-mist dark:bg-brand-navy-mist" />
            </View>
          ))}
        </View>

        {SKELETON_SECTIONS.map((section) => (
          <View key={section} className="mt-7">
            <View className="mb-3 flex-row items-center gap-2.5">
              <View className="h-5 w-1 rounded-full bg-brand-mist dark:bg-brand-navy-mist" />
              <View className="h-5 w-32 rounded-md bg-brand-mist dark:bg-brand-navy-mist" />
            </View>

            <View className="flex-row gap-3 overflow-hidden">
              {POSTER_CARDS.map((card) => (
                <View key={card} className="w-[128px]">
                  <View className="h-[192px] w-[128px] rounded-2xl bg-brand-mist dark:bg-brand-navy-mist" />
                  <View className="mt-2 h-3.5 w-[112px] rounded bg-brand-mist dark:bg-brand-navy-mist" />
                  <View className="mt-1.5 h-3 w-14 rounded bg-brand-mist dark:bg-brand-navy-mist" />
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    </Animated.View>
  );
}
