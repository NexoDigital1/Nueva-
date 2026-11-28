import type { MiniAppSeasonalPaletteId } from '../types/nexo.ts';

export interface SeasonalPaletteDefinition {
  id: MiniAppSeasonalPaletteId;
  shortLabel: string;
  fullName: string;
  seasonTag: string;
  primaryHex: string;
  secondaryHex: string;
  lightAccentHex: string;
  buttonTextHex: string;
  bannerBgGradient: string;
  defaultBannerText: string;
  swatchColors: string[];
}

export const SEASONAL_PALETTES: SeasonalPaletteDefinition[] = [
  {
    id: 'ejecutivo-azul',
    shortLabel: 'iOS 27 Titanio & Cian',
    fullName: 'iOS 27 Liquid Glass · Cian Eléctrico & Cromo Titanio',
    seasonTag: 'IOS 27 SPATIAL EDITION',
    primaryHex: '#0284C7',
    secondaryHex: '#0EA5E9',
    lightAccentHex: '#BAE6FD',
    buttonTextHex: '#FFFFFF',
    bannerBgGradient:
      'linear-gradient(90deg, #050811 0%, #0284C7 50%, #061021 100%)',
    defaultBannerText:
      'Interfaz iOS 27 Liquid Glass · Conexión NFC & Atención Inmediata',
    swatchColors: ['#0284C7', '#38BDF8', '#E2E8F0'],
  },
  {
    id: 'clasico-oro',
    shortLabel: 'Titanio Plata & Cromo',
    fullName: 'iOS 27 Titanium Pro · Plata Cromada & Azul Zafiro',
    seasonTag: 'TITANIUM PRO',
    primaryHex: '#0EA5E9',
    secondaryHex: '#0369A1',
    lightAccentHex: '#E0F2FE',
    buttonTextHex: '#FFFFFF',
    bannerBgGradient:
      'linear-gradient(90deg, #060A14 0%, #0F172A 50%, #0284C7 100%)',
    defaultBannerText:
      'Edición Titanium Pro · Experiencia Digital sin Fricción',
    swatchColors: ['#060A14', '#38BDF8', '#E2E8F0'],
  },
  {
    id: 'navidad-rojo',
    shortLabel: 'Navidad (Rojo & Plata)',
    fullName: 'Época Navideña · Rojo Carmesí & Plata Escarchada',
    seasonTag: 'TEMPORADA NAVIDEÑA',
    primaryHex: '#DC2626',
    secondaryHex: '#991B1B',
    lightAccentHex: '#FECACA',
    buttonTextHex: '#FFFFFF',
    bannerBgGradient:
      'linear-gradient(90deg, #7F1D1D 0%, #DC2626 50%, #14532D 100%)',
    defaultBannerText:
      'Especial de Temporada Navideña · Pedidos, Regalos y Citas Disponibles',
    swatchColors: ['#DC2626', '#E2E8F0', '#14532D'],
  },
  {
    id: 'patrio-mexico',
    shortLabel: 'Mes Patrio (Verde/Blanco/Rojo)',
    fullName: 'Fiestas Patrias México · Verde Esmeralda, Blanco & Rojo',
    seasonTag: 'MES PATRIO MÉXICO',
    primaryHex: '#006847',
    secondaryHex: '#CE1126',
    lightAccentHex: '#A7F3D0',
    buttonTextHex: '#FFFFFF',
    bannerBgGradient:
      'linear-gradient(90deg, #006847 0%, #0F172A 50%, #CE1126 100%)',
    defaultBannerText:
      'Especial Fiestas Patrias en Mexicali · Promociones y Servicio Directo',
    swatchColors: ['#006847', '#FFFFFF', '#CE1126'],
  },
  {
    id: 'buen-fin-rojo',
    shortLabel: 'Buen Fin / Promo Roja',
    fullName: 'Campaña de Ofertas / Buen Fin · Rojo Intenso & Obsidiana',
    seasonTag: 'OFERTAS & PROMOCIONES',
    primaryHex: '#E11D48',
    secondaryHex: '#9F1239',
    lightAccentHex: '#FECDD3',
    buttonTextHex: '#FFFFFF',
    bannerBgGradient:
      'linear-gradient(90deg, #060A14 0%, #E11D48 50%, #060A14 100%)',
    defaultBannerText:
      'Precios Especiales de Temporada · Aparta hoy directo por WhatsApp',
    swatchColors: ['#E11D48', '#060A14', '#FFFFFF'],
  },
  {
    id: 'san-valentin-rosa',
    shortLabel: 'San Valentín / Día de las Madres',
    fullName: 'San Valentín & Día de las Madres · Rosa Rubí & Cristal',
    seasonTag: 'EDICIÓN ESPECIAL REGALOS',
    primaryHex: '#DB2777',
    secondaryHex: '#9D174D',
    lightAccentHex: '#FBCFE8',
    buttonTextHex: '#FFFFFF',
    bannerBgGradient:
      'linear-gradient(90deg, #831843 0%, #DB2777 50%, #9D174D 100%)',
    defaultBannerText:
      'Edición Especial para Regalar · Entregas y Citas Programadas',
    swatchColors: ['#DB2777', '#FBCFE8', '#F8FAFC'],
  },
  {
    id: 'color-libre',
    shortLabel: 'Color Libre Personalizado',
    fullName: 'Color Personalizado de tu Marca (Selector Libre)',
    seasonTag: 'COLOR DE TU MARCA',
    primaryHex: '#0284C7',
    secondaryHex: '#0EA5E9',
    lightAccentHex: '#E0F2FE',
    buttonTextHex: '#FFFFFF',
    bannerBgGradient: 'linear-gradient(90deg, #060A14 0%, #0284C7 100%)',
    defaultBannerText: 'Color Oficial de Marca Aplicado en Tiempo Real',
    swatchColors: ['#0284C7', '#38BDF8', '#E2E8F0'],
  },
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return `rgba(14, 165, 233, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(14, 165, 233, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function isLightHexColor(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

export function resolveSeasonalPalette(
  paletteId?: MiniAppSeasonalPaletteId,
  customPrimaryHex?: string,
  customSecondaryHex?: string
): SeasonalPaletteDefinition {
  const found =
    SEASONAL_PALETTES.find((p) => p.id === paletteId) || SEASONAL_PALETTES[0];

  if (paletteId === 'color-libre' && (customPrimaryHex || customSecondaryHex)) {
    const primary = customPrimaryHex || found.primaryHex;
    const secondary = customSecondaryHex || primary;
    const lightText = isLightHexColor(primary);
    return {
      ...found,
      primaryHex: primary,
      secondaryHex: secondary,
      lightAccentHex: lightText ? primary : '#E0F2FE',
      buttonTextHex: lightText ? '#060A14' : '#FFFFFF',
      bannerBgGradient: `linear-gradient(90deg, #060A14 0%, ${primary} 55%, ${secondary} 100%)`,
      swatchColors: [primary, secondary, '#F8FAFC'],
    };
  }

  return found;
}

export interface Ios27SereneColorPreset {
  id: string;
  paletteId: MiniAppSeasonalPaletteId;
  name: string;
  moodLabel: string;
  primaryHex: string;
  secondaryHex: string;
  orbGradient: string;
}

export const IOS27_SERENE_AURA_PRESETS: Ios27SereneColorPreset[] = [
  {
    id: 'ios27-cian-nexo',
    paletteId: 'ejecutivo-azul',
    name: 'Cian Cromo NEXO',
    moodLabel: 'Original NFC · Moderno y Cristalino',
    primaryHex: '#0284C7',
    secondaryHex: '#38BDF8',
    orbGradient: 'linear-gradient(135deg, #0284C7 0%, #38BDF8 60%, #E2E8F0 100%)',
  },
  {
    id: 'ios27-paz-zen',
    paletteId: 'color-libre',
    name: 'Paz Zen & Salvia',
    moodLabel: 'Calma Visual · Turquesa Suave',
    primaryHex: '#0D9488',
    secondaryHex: '#2DD4BF',
    orbGradient: 'linear-gradient(135deg, #0D9488 0%, #2DD4BF 65%, #CCFBF1 100%)',
  },
  {
    id: 'ios27-aurora-espacial',
    paletteId: 'color-libre',
    name: 'Aurora iOS 27',
    moodLabel: 'Serenidad Espacial · Índigo & Lavanda',
    primaryHex: '#4F46E5',
    secondaryHex: '#818CF8',
    orbGradient: 'linear-gradient(135deg, #4F46E5 0%, #818CF8 65%, #E0E7FF 100%)',
  },
  {
    id: 'ios27-bosque-esmeralda',
    paletteId: 'color-libre',
    name: 'Brisa Esmeralda',
    moodLabel: 'Armonía Natural · Jade & Paz',
    primaryHex: '#059669',
    secondaryHex: '#34D399',
    orbGradient: 'linear-gradient(135deg, #059669 0%, #34D399 65%, #D1FAE5 100%)',
  },
  {
    id: 'ios27-cuarzo-solar',
    paletteId: 'color-libre',
    name: 'Cuarzo & Champán',
    moodLabel: 'Luz Cálida · Dorado Suave',
    primaryHex: '#D97706',
    secondaryHex: '#F59E0B',
    orbGradient: 'linear-gradient(135deg, #D97706 0%, #F59E0B 65%, #FEF3C7 100%)',
  },
  {
    id: 'ios27-rosa-cristal',
    paletteId: 'san-valentin-rosa',
    name: 'Rosa Cuarzo',
    moodLabel: 'Elegancia Suave · Coral & Cristal',
    primaryHex: '#DB2777',
    secondaryHex: '#F472B6',
    orbGradient: 'linear-gradient(135deg, #DB2777 0%, #F472B6 65%, #FCE7F3 100%)',
  },
];

export function applySeasonalPaletteToDocument(
  paletteId?: MiniAppSeasonalPaletteId,
  customPrimaryHex?: string,
  customSecondaryHex?: string
): void {
  if (typeof document === 'undefined') return;
  const resolved = resolveSeasonalPalette(
    paletteId,
    customPrimaryHex,
    customSecondaryHex
  );
  const root = document.documentElement;
  root.style.setProperty('--nexo-accent-primary', resolved.primaryHex);
  root.style.setProperty('--nexo-accent-secondary', resolved.secondaryHex);
  root.style.setProperty('--nexo-accent-light', resolved.lightAccentHex);
  root.style.setProperty('--nexo-accent-btn-text', resolved.buttonTextHex);
  root.style.setProperty(
    '--nexo-accent-glow',
    hexToRgba(resolved.primaryHex, 0.4)
  );
  root.style.setProperty(
    '--nexo-accent-border',
    hexToRgba(resolved.primaryHex, 0.65)
  );
  root.style.setProperty(
    '--nexo-secondary-glow',
    hexToRgba(resolved.secondaryHex, 0.36)
  );
  root.style.setProperty(
    '--nexo-secondary-border',
    hexToRgba(resolved.secondaryHex, 0.65)
  );
  root.style.setProperty(
    '--nexo-aura-bg-1',
    hexToRgba(resolved.primaryHex, 0.14)
  );
  root.style.setProperty(
    '--nexo-aura-bg-2',
    hexToRgba(resolved.secondaryHex, 0.11)
  );
  root.style.setProperty('--gold-accent', resolved.primaryHex);
  root.style.setProperty('--gold-light', resolved.lightAccentHex);
}

