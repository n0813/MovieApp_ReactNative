export const APP_NAME = 'cinepedia_app';
export const APP_DISPLAY_NAME = 'Cinepedia';

export const BrandColors = {
  background: '#0B1020',
  backgroundAlt: '#111A33',
  accent: '#E11D48',
  gold: '#F5C451',
  text: '#FFF8E7',
} as const;

interface BrandPaletteShape {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textSecondary: string;
  accent: string;
  glow: string;
  glowEnd: string;
}

export const BrandPalette: { light: BrandPaletteShape; dark: BrandPaletteShape } = {
  light: {
    background: '#FBF6EC',
    surface: '#FFFFFF',
    surfaceMuted: '#EFE6D4',
    border: '#EADFC8',
    text: '#0B1020',
    textSecondary: '#6B6257',
    accent: BrandColors.accent,
    glow: 'rgba(225, 29, 72, 0.16)',
    glowEnd: 'rgba(225, 29, 72, 0)',
  },
  dark: {
    background: BrandColors.background,
    surface: BrandColors.backgroundAlt,
    surfaceMuted: '#18233F',
    border: '#1E2A4A',
    text: BrandColors.text,
    textSecondary: '#A8B0C4',
    accent: BrandColors.accent,
    glow: 'rgba(225, 29, 72, 0.32)',
    glowEnd: 'rgba(225, 29, 72, 0)',
  },
};
