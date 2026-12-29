import '@/global.css';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useState } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-splash-overlay';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const RootLayout = () => {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="movie/[id]" options={{ animation: 'fade_from_bottom' }} />
      </Stack>
      {showSplash ? <AnimatedSplashOverlay onFinish={handleSplashFinish} /> : null}
    </>
  );
};

export default RootLayout;
