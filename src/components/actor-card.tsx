import { Image } from 'expo-image';
import { useState } from 'react';
import { Text, View } from 'react-native';

import type { MovieCastMember } from '@/types/movie';

const PROFILE_BASE_URL = 'https://image.tmdb.org/t/p/w342';

interface ActorCardProps {
  actor: MovieCastMember;
}

export function ActorCard({ actor }: ActorCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const profileUri = actor.profile_path ? `${PROFILE_BASE_URL}${actor.profile_path}` : null;
  const showFallback = !profileUri || imageFailed;
  const initials = actor.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

  return (
    <View className="w-[130px]">
      <View className="aspect-[13/17] w-[130px] overflow-hidden rounded-2xl bg-neutral-200 dark:bg-neutral-800">
        {showFallback ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-2xl font-semibold text-neutral-500 dark:text-neutral-300">
              {initials || '?'}
            </Text>
          </View>
        ) : (
          <Image
            source={{ uri: profileUri }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            transition={200}
            accessibilityLabel={actor.name}
            onError={() => setImageFailed(true)}
          />
        )}
      </View>
      <Text numberOfLines={2} className="mt-2 text-base font-bold text-black dark:text-white">
        {actor.name}
      </Text>
      <Text numberOfLines={2} className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-300">
        {actor.character || 'Sin personaje'}
      </Text>
    </View>
  );
}
