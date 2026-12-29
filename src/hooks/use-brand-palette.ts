import { BrandPalette } from '@/constants/branding';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useBrandPalette() {
  const scheme = useColorScheme();

  return scheme === 'dark' ? BrandPalette.dark : BrandPalette.light;
}
