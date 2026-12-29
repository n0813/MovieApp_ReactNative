import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { APP_NAME, BrandColors } from '@/constants/branding';

const SPLASH_LOGO = require('../../assets/images/splash-icon.png');

interface AnimatedSplashOverlayProps {
  onFinish: () => void;
}

export function AnimatedSplashOverlay({ onFinish }: AnimatedSplashOverlayProps) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.88);

  useEffect(() => {
    opacity.set(
      withTiming(1, {
        duration: 420,
        easing: Easing.out(Easing.cubic),
      })
    );
    scale.set(
      withTiming(1, {
        duration: 420,
        easing: Easing.out(Easing.back(1.3)),
      })
    );

    const fadeOutTimer = setTimeout(() => {
      opacity.set(
        withTiming(0, {
          duration: 320,
          easing: Easing.in(Easing.cubic),
        })
      );
      scale.set(withTiming(1.05, { duration: 320 }));
    }, 850);

    const finishTimer = setTimeout(() => {
      onFinish();
    }, 1250);

    return () => {
      clearTimeout(fadeOutTimer);
      clearTimeout(finishTimer);
    };
  }, [onFinish, opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scale: scale.get() }],
  }));

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View style={[styles.content, animatedStyle]}>
        <Image source={SPLASH_LOGO} style={styles.logo} contentFit="contain" />
        <Text style={styles.name}>{APP_NAME}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    elevation: 1000,
    backgroundColor: BrandColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 180,
    height: 180,
  },
  name: {
    marginTop: 18,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: BrandColors.text,
  },
});
