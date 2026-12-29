import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Dispara una vibración ligera al confirmar una interacción.
 * En Android se usa el motor de haptics nativo (no requiere permiso VIBRATE);
 * en iOS se usa el Taptic Engine. En web no hace nada.
 */
export function triggerLightHaptic() {
  if (Platform.OS === 'android') {
    Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click).catch(() => undefined);
    return;
  }

  if (Platform.OS === 'ios') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }
}
