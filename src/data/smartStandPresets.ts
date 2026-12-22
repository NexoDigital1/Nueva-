export type SmartStandIndustryId =
  | 'taller-mecanico'
  | 'llantera'
  | 'refaccionaria'
  | 'restaurante'
  | 'cafeteria'
  | 'estetica'
  | 'barberia'
  | 'inmobiliaria'
  | 'tienda-comercial'
  | 'servicios-profesionales'
  | 'negocio-local'
  | 'personalizado';

export type SmartStandCharacterArchetype =
  | 'mechanic'
  | 'tire-tech'
  | 'parts-specialist'
  | 'chef'
  | 'barista'
  | 'stylist'
  | 'barber'
  | 'realtor'
  | 'retail'
  | 'professional'
  | 'local-merchant'
  | 'custom';

export type SmartStandUniformStyle =
  | 'camisa-taller-gorra'
  | 'overol-tecnico'
  | 'filipina-chef'
  | 'mandil-barista'
  | 'bata-estetica'
  | 'mandil-barbero'
  | 'traje-ejecutivo'
  | 'polo-corporativo';

export type SmartStandTileIconKey =
  | 'car'
  | 'wrench'
  | 'calendar'
  | 'whatsapp'
  | 'coffee'
  | 'utensils'
  | 'scissors'
  | 'sparkles'
  | 'home'
  | 'shopping'
  | 'briefcase'
  | 'tag';

export interface SmartStandActionTile {
  id: string;
  icon: SmartStandTileIconKey;
  label: string;
}

export interface SmartStandServiceHighlight {
  id: string;
  label: string;
  priceHint?: string;
}

export interface SmartStandMiniAppDemoData {
  heroTagline: string;
  address: string;
  hours: string;
  promoTitle: string;
  promoDetail: string;
  bookingLabel: string;
  aiGreeting: string;
  aiQuickQuestions: Array<{ question: string; answer: string }>;
  galleryTags: string[];
}

export type SmartStandBannerBackgroundId =
  | 'studio-navy'
  | 'carbon-obsidian'
  | 'royal-cobalt'
  | 'emerald-tech'
  | 'crimson-sport'
  | 'warm-atelier'
  | 'spotlight-grid'
  | 'custom';

export interface SmartStandBannerBackgroundPreset {
  id: Exclude<SmartStandBannerBackgroundId, 'custom'>;
  label: string;
  baseColor: string;
  glowColor: string;
  cssBackground: string;
  swatchBackground: string;
  hasGrid?: boolean;
  pdfGlowOpacity?: number;
}

export interface SmartStandConfig {
  industryId: SmartStandIndustryId;
  customIndustryLabel: string;
  businessName: string;
  headline: string;
  slogan: string;
  footerTagline: string;
  characterArchetype: SmartStandCharacterArchetype;
  characterTitle: string;
  characterPhotoUrl: string;
  uniformStyle: SmartStandUniformStyle;
  uniformBadgeText: string;
  uniformColor: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  bannerBackgroundId?: SmartStandBannerBackgroundId;
  bannerBackgroundImageUrl?: string | null;
  services: SmartStandServiceHighlight[];
  actionTiles: SmartStandActionTile[];
  whatsappNumber: string;
  miniAppUrl: string;
  includeNfcBadge: boolean;
  ctaLabel: string;
  ctaSublabel: string;
  logoDataUrl: string | null;
  customCharacterDataUrl: string | null;
  widthCm: number;
  heightCm: number;
  bleedMm: number;
  safetyMarginMm: number;
  includeCropMarks: boolean;
  showPrintGuidesInPreview: boolean;
  includeGuidesInPdf?: boolean;
}

export interface SmartStandIndustryPreset {
  id: SmartStandIndustryId;
  label: string;
  shortLabel: string;
  featuredDemo?: boolean;
  characterArchetype: SmartStandCharacterArchetype;
  characterTitle: string;
  characterPhotoUrl: string;
  uniformStyle: SmartStandUniformStyle;
  defaultBusinessName: string;
  defaultUniformBadge: string;
  defaultHeadline: string;
  defaultSlogan: string;
  defaultFooterTagline: string;
  uniformColor: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  defaultServices: SmartStandServiceHighlight[];
  defaultActionTiles: SmartStandActionTile[];
  defaultWhatsapp: string;
  defaultCtaLabel: string;
  defaultCtaSublabel: string;
  miniAppDemo: SmartStandMiniAppDemoData;
}

export const SMART_STAND_CONCEPT_REFERENCE_IMAGE =
  '/assets/aistudio/file_00000000dab082a7ab05804627aa77f4_a6fd9cc3.png';

// Personajes fotográficos de cuerpo completo generados en estudio con iluminación azul eléctrico
export const SMART_STAND_CHARACTER_PHOTOS = {
  mechanic: '/src/assets/images/stand_char_mechanic_1797639462718.jpg',
  barista: '/src/assets/images/stand_char_barista_1797639464597.jpg',
  chef: '/src/assets/images/stand_char_chef_1797639464658.jpg',
  barber: '/src/assets/images/stand_char_barber_1797639465521.jpg',
  stylist: '/src/assets/images/stand_char_stylist_1797639467492.jpg',
  advisor: '/src/assets/images/stand_char_advisor_1797639467694.jpg',
} as const;

export const SMART_STAND_CHARACTER_OPTIONS: Array<{
  id: keyof typeof SMART_STAND_CHARACTER_PHOTOS;
  label: string;
  url: string;
}> = [
  {
    id: 'mechanic',
    label: 'Mecánico / Técnico Automotriz',
    url: SMART_STAND_CHARACTER_PHOTOS.mechanic,
  },
  {
    id: 'barista',
    label: 'Barista con Mandil y Café',
    url: SMART_STAND_CHARACTER_PHOTOS.barista,
  },
  {
    id: 'chef',
    label: 'Chef Profesional con Filipina',
    url: SMART_STAND_CHARACTER_PHOTOS.chef,
  },
  {
    id: 'barber',
    label: 'Barbero Profesional con Tijeras',
    url: SMART_STAND_CHARACTER_PHOTOS.barber,
  },
  {
    id: 'stylist',
    label: 'Estilista de Estudio de Belleza',
    url: SMART_STAND_CHARACTER_PHOTOS.stylist,
  },
  {
    id: 'advisor',
    label: 'Asesor Inmobiliario / Ejecutivo',
    url: SMART_STAND_CHARACTER_PHOTOS.advisor,
  },
];

export const SMART_STAND_FORMAT_PRESETS: Array<{
  id: string;
  label: string;
  widthCm: number;
  heightCm: number;
  structure: string;
}> = [
  {
    id: 'rollup-85x200',
    label: '85 × 200 cm (Roll Up Oficial)',
    widthCm: 85,
    heightCm: 200,
    structure: 'Roll Up aluminio reforzado · Lona gran formato',
  },
  {
    id: 'rollup-80x200',
    label: '80 × 200 cm (Roll Up Estándar)',
    widthCm: 80,
    heightCm: 200,
    structure: 'Roll Up portátil · Lona mate anti-reflejo',
  },
  {
    id: 'rollup-100x200',
    label: '100 × 200 cm (Gran Impacto)',
    widthCm: 100,
    heightCm: 200,
    structure: 'Roll Up ancho VIP · Lona 13 oz HD',
  },
  {
    id: 'xbanner-60x160',
    label: '60 × 160 cm (Araña / X-Banner)',
    widthCm: 60,
    heightCm: 160,
    structure: 'Estructura X-Banner ligera · Interior/Mostrador',
  },
];

export const SMART_STAND_BANNER_BACKGROUNDS: SmartStandBannerBackgroundPreset[] = [
  {
    id: 'studio-navy',
    label: 'Estudio Azul Noche',
    baseColor: '#050B1A',
    glowColor: '#0EA5E9',
    cssBackground:
      'radial-gradient(circle at 68% 36%, rgba(14,165,233,0.28) 0%, transparent 52%), radial-gradient(circle at 18% 82%, rgba(56,189,248,0.16) 0%, transparent 45%), linear-gradient(180deg, #07122B 0%, #050B1A 65%, #020612 100%)',
    swatchBackground:
      'radial-gradient(circle at 70% 30%, #0EA5E9 0%, #07122B 58%, #020612 100%)',
    pdfGlowOpacity: 0.16,
  },
  {
    id: 'carbon-obsidian',
    label: 'Carbón Mate',
    baseColor: '#0A0D12',
    glowColor: '#64748B',
    cssBackground:
      'radial-gradient(circle at 50% 24%, rgba(148,163,184,0.2) 0%, transparent 52%), linear-gradient(180deg, #161B22 0%, #0A0D12 68%, #05070A 100%)',
    swatchBackground:
      'radial-gradient(circle at 50% 28%, #64748B 0%, #161B22 52%, #05070A 100%)',
    hasGrid: true,
    pdfGlowOpacity: 0.12,
  },
  {
    id: 'royal-cobalt',
    label: 'Cobalto Eléctrico',
    baseColor: '#071B44',
    glowColor: '#38BDF8',
    cssBackground:
      'radial-gradient(circle at 25% 22%, rgba(56,189,248,0.34) 0%, transparent 48%), radial-gradient(circle at 80% 72%, rgba(37,99,235,0.36) 0%, transparent 54%), linear-gradient(165deg, #0B2A6B 0%, #071B44 58%, #040D24 100%)',
    swatchBackground:
      'linear-gradient(135deg, #38BDF8 0%, #1D4ED8 48%, #040D24 100%)',
    pdfGlowOpacity: 0.2,
  },
  {
    id: 'emerald-tech',
    label: 'Verde Esmeralda',
    baseColor: '#041B19',
    glowColor: '#10B981',
    cssBackground:
      'radial-gradient(circle at 65% 30%, rgba(16,185,129,0.28) 0%, transparent 52%), radial-gradient(circle at 20% 80%, rgba(6,182,212,0.18) 0%, transparent 45%), linear-gradient(180deg, #062C28 0%, #041B19 65%, #020E0D 100%)',
    swatchBackground:
      'radial-gradient(circle at 68% 30%, #10B981 0%, #062C28 55%, #020E0D 100%)',
    pdfGlowOpacity: 0.16,
  },
  {
    id: 'crimson-sport',
    label: 'Rojo Automotriz',
    baseColor: '#1C080E',
    glowColor: '#EF4444',
    cssBackground:
      'radial-gradient(circle at 72% 30%, rgba(239,68,68,0.3) 0%, transparent 50%), radial-gradient(circle at 18% 76%, rgba(244,63,94,0.16) 0%, transparent 45%), linear-gradient(180deg, #2E0D16 0%, #1C080E 65%, #0D0407 100%)',
    swatchBackground:
      'radial-gradient(circle at 70% 30%, #EF4444 0%, #2E0D16 58%, #0D0407 100%)',
    pdfGlowOpacity: 0.16,
  },
  {
    id: 'warm-atelier',
    label: 'Grafito Cálido',
    baseColor: '#171310',
    glowColor: '#D97706',
    cssBackground:
      'radial-gradient(circle at 62% 28%, rgba(245,158,11,0.22) 0%, transparent 50%), linear-gradient(180deg, #261F19 0%, #171310 68%, #0C0A08 100%)',
    swatchBackground:
      'radial-gradient(circle at 65% 28%, #D97706 0%, #261F19 56%, #0C0A08 100%)',
    pdfGlowOpacity: 0.15,
  },
  {
    id: 'spotlight-grid',
    label: 'Retícula Láser',
    baseColor: '#060E20',
    glowColor: '#22D3EE',
    cssBackground:
      'radial-gradient(circle at 50% 36%, rgba(34,211,238,0.24) 0%, transparent 52%), linear-gradient(180deg, #091734 0%, #060E20 68%, #030712 100%)',
    swatchBackground:
      'linear-gradient(135deg, #22D3EE 0%, #0F172A 46%, #030712 100%)',
    hasGrid: true,
    pdfGlowOpacity: 0.18,
  },
];

export function getBannerBackgroundPreset(
  id?: SmartStandBannerBackgroundId
): SmartStandBannerBackgroundPreset | undefined {
  if (!id || id === 'custom') return undefined;
  return SMART_STAND_BANNER_BACKGROUNDS.find((bg) => bg.id === id);
}

export const UNIFORM_STYLE_LABELS: Record<SmartStandUniformStyle, string> = {
  'camisa-taller-gorra': 'Camisa de taller + gorra bordada',
  'overol-tecnico': 'Uniforme técnico industrial',
  'filipina-chef': 'Filipina de chef + gorro profesional',
  'mandil-barista': 'Mandil de barista + camisa',
  'bata-estetica': 'Bata / túnica moderna de estudio',
  'mandil-barbero': 'Mandil clásico de barbero',
  'traje-ejecutivo': 'Saco ejecutivo corporativo',
  'polo-corporativo': 'Polo corporativo con gafete',
};

export function splitBusinessTitle(fullName: string): {
  topLine: string;
  highlightLine: string;
} {
  const clean = (fullName || 'TU NEGOCIO').trim().toUpperCase();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return { topLine: '', highlightLine: clean };
  }
  if (words.length === 2) {
    return { topLine: words[0], highlightLine: words[1] };
  }
  // Ej: "TALLER MECÁNICO EL ÁNGEL" -> topLine: "TALLER MECÁNICO", highlightLine: "EL ÁNGEL"
  const splitIdx = Math.ceil(words.length / 2);
  return {
    topLine: words.slice(0, splitIdx).join(' '),
    highlightLine: words.slice(splitIdx).join(' '),
  };
}

export const SMART_STAND_INDUSTRY_PRESETS: SmartStandIndustryPreset[] = [
  {
    id: 'taller-mecanico',
    label: 'Taller Mecánico',
    shortLabel: 'Taller Mecánico',
    featuredDemo: true,
    characterArchetype: 'mechanic',
    characterTitle: 'Mecánico automotriz señalando el QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.mechanic,
    uniformStyle: 'camisa-taller-gorra',
    defaultBusinessName: 'TALLER MECÁNICO EL ÁNGEL',
    defaultUniformBadge: 'EL ÁNGEL',
    defaultHeadline: 'MECÁNICA GENERAL',
    defaultSlogan: 'Tu auto en las mejores manos',
    defaultFooterTagline: 'Calidad y confianza',
    uniformColor: '#16284C',
    primaryColor: '#0EA5E9',
    accentColor: '#EF4444',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Frenos', priceHint: 'Revisión express' },
      { id: 's2', label: 'Afinación', priceHint: 'Scanner incluido' },
      { id: 's3', label: 'Suspensión', priceHint: 'Diagnóstico en taller' },
      { id: 's4', label: 'Cambio de Aceite', priceHint: 'Cita el mismo día' },
      { id: 's5', label: 'Electricidad', priceHint: 'Garantía por escrito' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'car', label: 'Servicios Automotrices' },
      { id: 't2', icon: 'wrench', label: 'Cotizaciones en línea' },
      { id: 't3', icon: 'calendar', label: 'Agenda tu cita' },
      { id: 't4', icon: 'whatsapp', label: 'Contáctanos' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'y conéctate con nosotros',
    miniAppDemo: {
      heroTagline: 'Diagnóstico computarizado, cotizaciones en línea y citas directas en Mexicali',
      address: 'Blvd. Lázaro Cárdenas #1420, Mexicali, B.C.',
      hours: 'Lun–Sáb · 8:00 am a 6:30 pm',
      promoTitle: 'Diagnóstico con escáner + revisión de 15 puntos',
      promoDetail: 'Agenda directo desde esta Mini App y recibe seguimiento por WhatsApp.',
      bookingLabel: 'Agendar cita de taller',
      aiGreeting:
        'Hola, soy el Asistente de Taller Mecánico El Ángel. Dime qué modelo es tu auto o qué falla presenta para orientarte y cotizar.',
      aiQuickQuestions: [
        {
          question: '¿Qué incluye la afinación?',
          answer:
            'Incluye cambio de aceite, filtro de aceite, filtro de aire, bujías, limpieza de cuerpo de aceleración y escaneo preventivo OBD2.',
        },
        {
          question: '¿Atienden frenos el mismo día?',
          answer:
            'Sí, en la mayoría de vehículos realizamos inspección y cambio de balatas el mismo día agendando tu horario por WhatsApp.',
        },
      ],
      galleryTags: ['Escaneo OBD2', 'Bahía de Frenos', 'Afinaciones', 'Suspensión'],
    },
  },
  {
    id: 'llantera',
    label: 'Llantera',
    shortLabel: 'Llantera',
    characterArchetype: 'tire-tech',
    characterTitle: 'Técnico llantero señalando el QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.mechanic,
    uniformStyle: 'overol-tecnico',
    defaultBusinessName: 'LLANTERA DEL SOL MXL',
    defaultUniformBadge: 'DEL SOL',
    defaultHeadline: 'LLANTAS Y ALINEACIÓN',
    defaultSlogan: 'Seguridad total en cada kilómetro',
    defaultFooterTagline: 'Servicio rápido sin filas',
    uniformColor: '#1E293B',
    primaryColor: '#0EA5E9',
    accentColor: '#F59E0B',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Llantas Nuevas' },
      { id: 's2', label: 'Alineación 3D' },
      { id: 's3', label: 'Balanceo Express' },
      { id: 's4', label: 'Vulcanizado' },
      { id: 's5', label: 'Auxilio Vial' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'car', label: 'Catálogo de Llantas' },
      { id: 't2', icon: 'wrench', label: 'Cotiza tu medida' },
      { id: 't3', icon: 'calendar', label: 'Reserva montaje' },
      { id: 't4', icon: 'whatsapp', label: 'Auxilio WhatsApp' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'y cotiza tu medida al instante',
    miniAppDemo: {
      heroTagline: 'Cotiza la medida exacta de tu llanta y aparta tu instalación sin esperar',
      address: 'Calz. Cetys y Carranza, Mexicali, B.C.',
      hours: 'Lun–Dom · 7:30 am a 7:00 pm',
      promoTitle: 'Alineación y balanceo preferencial al instalar 4 llantas',
      promoDetail: 'Envíanos la medida de tu rin por WhatsApp para confirmar existencias.',
      bookingLabel: 'Cotizar medida ahora',
      aiGreeting:
        'Hola, dime la medida que aparece en el costado de tu llanta (ej. 205/55 R16) y te muestro opciones disponibles.',
      aiQuickQuestions: [
        {
          question: '¿Cuánto tarda el montaje y balanceo?',
          answer:
            'Con cita desde la Mini App, el montaje y balanceo de 4 llantas toma aproximadamente 35 a 45 minutos.',
        },
      ],
      galleryTags: ['Alineación 3D', 'Llantas Todo Terreno', 'Balanceo', 'Auxilio'],
    },
  },
  {
    id: 'refaccionaria',
    label: 'Refaccionaria',
    shortLabel: 'Refaccionaria',
    characterArchetype: 'parts-specialist',
    characterTitle: 'Especialista en refacciones señalando el QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.mechanic,
    uniformStyle: 'polo-corporativo',
    defaultBusinessName: 'REFACCIONARIA EXPRESS MXL',
    defaultUniformBadge: 'EXPRESS',
    defaultHeadline: 'REFACCIONES AL INSTANTE',
    defaultSlogan: 'La pieza exacta para tu vehículo',
    defaultFooterTagline: 'Entrega en mostrador o a taller',
    uniformColor: '#1E3A8A',
    primaryColor: '#0EA5E9',
    accentColor: '#EF4444',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Balatas y Discos' },
      { id: 's2', label: 'Baterías' },
      { id: 's3', label: 'Aceites y Filtros' },
      { id: 's4', label: 'Suspensión' },
      { id: 's5', label: 'Envío a Talleres' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'car', label: 'Buscar por auto' },
      { id: 't2', icon: 'wrench', label: 'Kits de afinación' },
      { id: 't3', icon: 'tag', label: 'Promos del mes' },
      { id: 't4', icon: 'whatsapp', label: 'Cotizar pieza' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'y verifica existencias hoy',
    miniAppDemo: {
      heroTagline: 'Consulta existencias por marca, año y motor y recoge sin hacer fila',
      address: 'Blvd. Benito Juárez #880, Mexicali, B.C.',
      hours: 'Lun–Sáb · 8:00 am a 7:00 pm',
      promoTitle: 'Kit de Afinación armado a la medida de tu auto',
      promoDetail: 'Pide tu kit desde la Mini App y tenlo listo en mostrador en 10 minutos.',
      bookingLabel: 'Cotizar refacción',
      aiGreeting:
        'Hola, dime marca, modelo, año y la pieza que buscas para verificar disponibilidad en inventario.',
      aiQuickQuestions: [
        {
          question: '¿Entregan a talleres mecánicos?',
          answer: 'Sí, contamos con envío rápido a talleres dentro de Mexicali.',
        },
      ],
      galleryTags: ['Baterías', 'Kits Afinación', 'Frenos', 'Mostrador Express'],
    },
  },
  {
    id: 'restaurante',
    label: 'Restaurante',
    shortLabel: 'Restaurante',
    characterArchetype: 'chef',
    characterTitle: 'Chef profesional señalando el menú QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.chef,
    uniformStyle: 'filipina-chef',
    defaultBusinessName: 'BRASA & SABOR MEXICALI',
    defaultUniformBadge: 'BRASA',
    defaultHeadline: 'MENÚ DIGITAL & PEDIDOS',
    defaultSlogan: 'Sabor a la parrilla recién hecho',
    defaultFooterTagline: 'Ordena sin comisiones',
    uniformColor: '#F8FAFC',
    primaryColor: '#0EA5E9',
    accentColor: '#F97316',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Cortes a la Brasa' },
      { id: 's2', label: 'Combos Familiares' },
      { id: 's3', label: 'Pedidos Pick-Up' },
      { id: 's4', label: 'Reservaciones' },
      { id: 's5', label: 'Promos de la Semana' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'utensils', label: 'Menú Fotográfico' },
      { id: 't2', icon: 'tag', label: 'Combos del Día' },
      { id: 't3', icon: 'calendar', label: 'Reserva tu mesa' },
      { id: 't4', icon: 'whatsapp', label: 'Ordena Pick-Up' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'mira el menú y ordena directo',
    miniAppDemo: {
      heroTagline: 'Menú fotográfico interactivo y pedidos Pick-Up directo a cocina',
      address: 'Zona Dorada, Mexicali, B.C.',
      hours: 'Mar–Dom · 1:00 pm a 10:30 pm',
      promoTitle: 'Combo Parrillero para 4 personas con guarniciones',
      promoDetail: 'Arma tu orden en 20 segundos y pasa directo por ella sin esperar.',
      bookingLabel: 'Ordenar Pick-Up / Reservar',
      aiGreeting:
        '¡Bienvenido a Brasa & Sabor! Te puedo recomendar nuestros cortes, combos familiares o tomar tu reservación.',
      aiQuickQuestions: [
        {
          question: '¿Tienen paquetes para llevar?',
          answer:
            'Sí, nuestros combos familiares se preparan al momento y puedes programarlos para recoger sin comisión.',
        },
      ],
      galleryTags: ['Cortes a la Brasa', 'Combos', 'Entradas', 'Bebidas'],
    },
  },
  {
    id: 'cafeteria',
    label: 'Cafetería',
    shortLabel: 'Cafetería',
    characterArchetype: 'barista',
    characterTitle: 'Barista con mandil y taza señalando el QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.barista,
    uniformStyle: 'mandil-barista',
    defaultBusinessName: 'CAFÉ BRUMA MEXICALI',
    defaultUniformBadge: 'BRUMA',
    defaultHeadline: 'BARRA DE ESPECIALIDAD',
    defaultSlogan: 'Tu café helado listo antes de llegar',
    defaultFooterTagline: 'Aroma, calidad y frescura',
    uniformColor: '#29201B',
    primaryColor: '#0EA5E9',
    accentColor: '#F59E0B',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Cold Brew 50°C' },
      { id: 's2', label: 'Espresso & Lattes' },
      { id: 's3', label: 'Matcha & Frappes' },
      { id: 's4', label: 'Repostería del Día' },
      { id: 's5', label: 'Recoge sin Fila' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'coffee', label: 'Menú de Bebidas' },
      { id: 't2', icon: 'tag', label: 'Combos Mañaneros' },
      { id: 't3', icon: 'sparkles', label: 'Cliente Frecuente' },
      { id: 't4', icon: 'whatsapp', label: 'Pide y Recoge' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'pide tu café y recoge en barra',
    miniAppDemo: {
      heroTagline: 'Personaliza tu leche, dulzor y tamaño y recoge tu café sin esperar',
      address: 'Col. Nueva, Mexicali, B.C.',
      hours: 'Lun–Dom · 7:00 am a 9:00 pm',
      promoTitle: 'Combo Mañanero: Latte Helado + Rol de Canela',
      promoDetail: 'Pídelo antes de salir de casa u oficina y pasa directo a barra.',
      bookingLabel: 'Armar mi pedido de café',
      aiGreeting:
        '¡Hola! ¿Buscas algo refrescante como Cold Brew o Matcha helado, o prefieres un espresso caliente?',
      aiQuickQuestions: [
        {
          question: '¿Tienen leche de almendra o avena?',
          answer:
            'Sí, puedes elegir leche entera, deslactosada, almendra o avena en cualquier bebida.',
        },
      ],
      galleryTags: ['Cold Brew', 'Matcha', 'Repostería', 'Barra Express'],
    },
  },
  {
    id: 'estetica',
    label: 'Estética',
    shortLabel: 'Estética',
    characterArchetype: 'stylist',
    characterTitle: 'Estilista profesional señalando el catálogo QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.stylist,
    uniformStyle: 'bata-estetica',
    defaultBusinessName: 'ESTUDIO AURA BELLEZA',
    defaultUniformBadge: 'AURA',
    defaultHeadline: 'SALÓN & SPA DE BELLEZA',
    defaultSlogan: 'Resalta tu estilo con citas sin espera',
    defaultFooterTagline: 'Belleza y atención VIP',
    uniformColor: '#3B1C32',
    primaryColor: '#0EA5E9',
    accentColor: '#EC4899',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Color y Balayage' },
      { id: 's2', label: 'Alaciados' },
      { id: 's3', label: 'Maquillaje Social' },
      { id: 's4', label: 'Uñas & Manicure' },
      { id: 's5', label: 'Tratamientos Spa' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'sparkles', label: 'Servicios & Galería' },
      { id: 't2', icon: 'tag', label: 'Paquetes del Mes' },
      { id: 't3', icon: 'calendar', label: 'Agenda tu cita' },
      { id: 't4', icon: 'whatsapp', label: 'Contáctanos' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'consulta galería y agenda hoy',
    miniAppDemo: {
      heroTagline: 'Explora trabajos reales, servicios y aparta tu cita directo por WhatsApp',
      address: 'Calz. Justo Sierra, Mexicali, B.C.',
      hours: 'Mar–Sáb · 9:00 am a 7:30 pm',
      promoTitle: 'Paquete Brillo Total: Hidratación + Corte + Peinado',
      promoDetail: 'Horarios preferenciales de martes a jueves agendando desde la Mini App.',
      bookingLabel: 'Reservar cita de belleza',
      aiGreeting:
        'Hola, cuéntame qué servicio buscas (color, maquillaje, uñas o tratamiento) y te ayudo a agendar.',
      aiQuickQuestions: [
        {
          question: '¿Cómo agendo una cita de balayage?',
          answer:
            'Envíanos una foto de tu cabello actual por WhatsApp desde aquí para cotizar tiempo y tono exacto.',
        },
      ],
      galleryTags: ['Balayage', 'Maquillaje', 'Uñas Spa', 'Tratamientos'],
    },
  },
  {
    id: 'barberia',
    label: 'Barbería',
    shortLabel: 'Barbería',
    characterArchetype: 'barber',
    characterTitle: 'Barbero profesional con tijeras señalando el QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.barber,
    uniformStyle: 'mandil-barbero',
    defaultBusinessName: 'BARBERÍA IMPERIAL MXL',
    defaultUniformBadge: 'IMPERIAL',
    defaultHeadline: 'CORTES & BARBA PREMIUM',
    defaultSlogan: 'Precisión clásica, reserva en segundos',
    defaultFooterTagline: 'Estilo y puntualidad',
    uniformColor: '#171717',
    primaryColor: '#0EA5E9',
    accentColor: '#EAB308',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Skin Fade' },
      { id: 's2', label: 'Barba Toalla Caliente' },
      { id: 's3', label: 'Combo Corte + Barba' },
      { id: 's4', label: 'Limpieza Facial' },
      { id: 's5', label: 'Productos Grooming' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'scissors', label: 'Estilos & Cortes' },
      { id: 't2', icon: 'tag', label: 'Combos VIP' },
      { id: 't3', icon: 'calendar', label: 'Aparta tu silla' },
      { id: 't4', icon: 'whatsapp', label: 'WhatsApp directo' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'aparta tu turno sin esperar',
    miniAppDemo: {
      heroTagline: 'Elige tu corte, tu barbero favorito y reserva tu horario en 15 segundos',
      address: 'Plaza San Pedro, Mexicali, B.C.',
      hours: 'Lun–Sáb · 10:00 am a 8:30 pm',
      promoTitle: 'Combo Imperial: Corte + Barba + Toalla Caliente',
      promoDetail: 'Reserva tu turno en horas tranquilas y pasa directo a silla.',
      bookingLabel: 'Apartar mi turno',
      aiGreeting:
        '¿Qué tal? Te ayudo a ver nuestros combos de corte y barba o a revisar horarios disponibles hoy.',
      aiQuickQuestions: [
        {
          question: '¿Atienden con cita o sin cita?',
          answer:
            'Recibimos ambos, pero apartando desde la Mini App garantizas tu horario sin esperas.',
        },
      ],
      galleryTags: ['Skin Fade', 'Barba Clásica', 'Combos', 'Productos'],
    },
  },
  {
    id: 'inmobiliaria',
    label: 'Inmobiliaria',
    shortLabel: 'Inmobiliaria',
    characterArchetype: 'realtor',
    characterTitle: 'Asesor inmobiliario señalando el catálogo QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.advisor,
    uniformStyle: 'traje-ejecutivo',
    defaultBusinessName: 'VÉRTICE INMOBILIARIA MXL',
    defaultUniformBadge: 'VÉRTICE',
    defaultHeadline: 'PROPIEDADES EN MEXICALI',
    defaultSlogan: 'Encuentra tu próximo hogar o inversión',
    defaultFooterTagline: 'Respaldo y certeza patrimonial',
    uniformColor: '#0F172A',
    primaryColor: '#0EA5E9',
    accentColor: '#38BDF8',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Casas Zona Dorada' },
      { id: 's2', label: 'Preventa Residencial' },
      { id: 's3', label: 'Terrenos y Naves' },
      { id: 's4', label: 'Crédito Infonavit' },
      { id: 's5', label: 'Recorridos Guiados' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'home', label: 'Propiedades Hoy' },
      { id: 't2', icon: 'briefcase', label: 'Precalificación' },
      { id: 't3', icon: 'calendar', label: 'Agenda visita' },
      { id: 't4', icon: 'whatsapp', label: 'Asesor directo' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'explora casas y agenda recorrido',
    miniAppDemo: {
      heroTagline: 'Catálogo interactivo de casas, terrenos y agenda directa de recorridos',
      address: 'Blvd. Adolfo López Mateos, Mexicali, B.C.',
      hours: 'Lun–Sáb · 9:00 am a 7:00 pm',
      promoTitle: 'Precalificación gratuita para crédito hipotecario o Infonavit',
      promoDetail: 'Filtra propiedades por zona y presupuesto y agenda tu visita.',
      bookingLabel: 'Agendar recorrido',
      aiGreeting:
        'Hola, cuéntame si buscas casa, renta o terreno y en qué zona de Mexicali te gustaría invertir.',
      aiQuickQuestions: [
        {
          question: '¿Aceptan crédito Infonavit y bancario?',
          answer:
            'Sí, te acompañamos paso a paso con precalificación Infonavit, Fovissste o crédito bancario.',
        },
      ],
      galleryTags: ['Zona Dorada', 'San Pedro', 'Preventa', 'Terrenos'],
    },
  },
  {
    id: 'tienda-comercial',
    label: 'Tienda Comercial',
    shortLabel: 'Tienda',
    characterArchetype: 'retail',
    characterTitle: 'Asesora comercial señalando el catálogo QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.stylist,
    uniformStyle: 'polo-corporativo',
    defaultBusinessName: 'COMERCIAL NORTE MXL',
    defaultUniformBadge: 'NORTE',
    defaultHeadline: 'CATÁLOGO & PROMOCIONES',
    defaultSlogan: 'Todo lo que buscas en un solo escaneo',
    defaultFooterTagline: 'Calidad y atención inmediata',
    uniformColor: '#0369A1',
    primaryColor: '#0EA5E9',
    accentColor: '#22D3EE',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Catálogo Actualizado' },
      { id: 's2', label: 'Ofertas del Mes' },
      { id: 's3', label: 'Apartado WhatsApp' },
      { id: 's4', label: 'Recoge en Tienda' },
      { id: 's5', label: 'Mayoreo y Menudeo' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'shopping', label: 'Catálogo Digital' },
      { id: 't2', icon: 'tag', label: 'Ofertas Hoy' },
      { id: 't3', icon: 'calendar', label: 'Aparta y Recoge' },
      { id: 't4', icon: 'whatsapp', label: 'Contáctanos' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 've precios, ofertas y existencias',
    miniAppDemo: {
      heroTagline: 'Catálogo digital siempre al día con apartado directo en tienda',
      address: 'Centro Cívico, Mexicali, B.C.',
      hours: 'Lun–Sáb · 9:00 am a 8:00 pm',
      promoTitle: 'Promociones exclusivas escaneando el Smart Stand en tienda',
      promoDetail: 'Revisa nuevos lanzamientos y aparta tus artículos al instante.',
      bookingLabel: 'Consultar catálogo / apartar',
      aiGreeting:
        '¡Hola! Pregúntame por productos disponibles, promociones del mes o precios de mayoreo.',
      aiQuickQuestions: [
        {
          question: '¿Puedo apartar para recoger hoy?',
          answer:
            'Sí, seleccionas lo que necesitas en la Mini App y te confirmamos existencia en minutos.',
        },
      ],
      galleryTags: ['Novedades', 'Ofertas', 'Mayoreo', 'Recoge Hoy'],
    },
  },
  {
    id: 'servicios-profesionales',
    label: 'Servicios Profesionales',
    shortLabel: 'Servicios Pro',
    characterArchetype: 'professional',
    characterTitle: 'Consultor ejecutivo señalando el QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.advisor,
    uniformStyle: 'traje-ejecutivo',
    defaultBusinessName: 'DESPACHO INTEGRAL MXL',
    defaultUniformBadge: 'INTEGRAL',
    defaultHeadline: 'ASESORÍA ESPECIALIZADA',
    defaultSlogan: 'Soluciones claras para ti y tu empresa',
    defaultFooterTagline: 'Ética, orden y respaldo',
    uniformColor: '#1E293B',
    primaryColor: '#0EA5E9',
    accentColor: '#38BDF8',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Consultoría Fiscal' },
      { id: 's2', label: 'Contabilidad' },
      { id: 's3', label: 'Trámites y Alta' },
      { id: 's4', label: 'Diagnóstico Inicial' },
      { id: 's5', label: 'Citas en Línea' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'briefcase', label: 'Nuestros Servicios' },
      { id: 't2', icon: 'tag', label: 'Planes Empresas' },
      { id: 't3', icon: 'calendar', label: 'Agenda consulta' },
      { id: 't4', icon: 'whatsapp', label: 'Atención Directa' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'solicita orientación y agenda cita',
    miniAppDemo: {
      heroTagline: 'Portafolio de servicios profesionales, requisitos y agenda directa',
      address: 'Zona Financiera, Mexicali, B.C.',
      hours: 'Lun–Vie · 8:30 am a 6:00 pm',
      promoTitle: 'Sesión informativa de diagnóstico para nuevos clientes',
      promoDetail: 'Elige tu horario disponible y recibe checklist de documentos.',
      bookingLabel: 'Agendar asesoría',
      aiGreeting:
        'Hola, te ayudo a conocer nuestros servicios profesionales y a programar tu cita con un especialista.',
      aiQuickQuestions: [
        {
          question: '¿Ofrecen citas presenciales y por videollamada?',
          answer:
            'Sí, puedes elegir atención en oficina en Mexicali o sesión en línea.',
        },
      ],
      galleryTags: ['Asesoría', 'Empresas', 'Citas', 'Documentación'],
    },
  },
  {
    id: 'negocio-local',
    label: 'Negocio Local',
    shortLabel: 'Negocio Local',
    characterArchetype: 'local-merchant',
    characterTitle: 'Anfitrión local señalando el QR',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.advisor,
    uniformStyle: 'polo-corporativo',
    defaultBusinessName: 'MI NEGOCIO LOCAL MXL',
    defaultUniformBadge: 'LOCAL',
    defaultHeadline: 'EXPERIENCIA DIGITAL 360',
    defaultSlogan: 'Atención rápida, cercana y moderna',
    defaultFooterTagline: 'Conectado a NEXO 360',
    uniformColor: '#0F294A',
    primaryColor: '#0EA5E9',
    accentColor: '#22D3EE',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Catálogo Digital' },
      { id: 's2', label: 'Promociones' },
      { id: 's3', label: 'Horarios y Mapa' },
      { id: 's4', label: 'WhatsApp Directo' },
      { id: 's5', label: 'Asistente IA' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'shopping', label: 'Ver Catálogo' },
      { id: 't2', icon: 'tag', label: 'Promos Activas' },
      { id: 't3', icon: 'calendar', label: 'Horarios / Citas' },
      { id: 't4', icon: 'whatsapp', label: 'Contáctanos' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'y conéctate con nosotros',
    miniAppDemo: {
      heroTagline: 'Toda la información, catálogo y contacto de tu negocio en un toque',
      address: 'Mexicali, Baja California',
      hours: 'Lun–Sáb · 9:00 am a 7:00 pm',
      promoTitle: 'Beneficios y promociones actualizadas cada semana',
      promoDetail: 'Guarda nuestra Mini App en tu celular sin descargar nada.',
      bookingLabel: 'Contactar por WhatsApp',
      aiGreeting:
        '¡Hola! Explora nuestros servicios, ubicación o pregúntame en qué podemos ayudarte hoy.',
      aiQuickQuestions: [
        {
          question: '¿Cómo puedo pedir una cotización?',
          answer:
            'Solo toca el botón de WhatsApp o selecciona el servicio que necesitas aquí mismo.',
        },
      ],
      galleryTags: ['Servicios', 'Promos', 'Ubicación', 'WhatsApp'],
    },
  },
  {
    id: 'personalizado',
    label: 'Otro Giro Personalizado',
    shortLabel: 'Personalizado',
    characterArchetype: 'custom',
    characterTitle: 'Personaje adaptable a tu giro comercial',
    characterPhotoUrl: SMART_STAND_CHARACTER_PHOTOS.advisor,
    uniformStyle: 'polo-corporativo',
    defaultBusinessName: 'TU MARCA EN MEXICALI',
    defaultUniformBadge: 'TU MARCA',
    defaultHeadline: 'SERVICIOS A TU MEDIDA',
    defaultSlogan: 'Publicidad física conectada a tu Mini App',
    defaultFooterTagline: 'Calidad y confianza',
    uniformColor: '#0F172A',
    primaryColor: '#0EA5E9',
    accentColor: '#EF4444',
    backgroundColor: '#050B1A',
    defaultServices: [
      { id: 's1', label: 'Servicio Principal 1' },
      { id: 's2', label: 'Servicio Principal 2' },
      { id: 's3', label: 'Promociones' },
      { id: 's4', label: 'Agenda en Línea' },
    ],
    defaultActionTiles: [
      { id: 't1', icon: 'sparkles', label: 'Servicios' },
      { id: 't2', icon: 'tag', label: 'Cotizaciones' },
      { id: 't3', icon: 'calendar', label: 'Agenda tu cita' },
      { id: 't4', icon: 'whatsapp', label: 'Contáctanos' },
    ],
    defaultWhatsapp: '686 281 3710',
    defaultCtaLabel: 'Escanea Aquí',
    defaultCtaSublabel: 'y conéctate con nosotros',
    miniAppDemo: {
      heroTagline: 'Mini App adaptable a cualquier giro comercial en Mexicali',
      address: 'Mexicali, B.C.',
      hours: 'Horario configurable',
      promoTitle: 'Espacio listo para tu promoción destacada',
      promoDetail: 'Edita todos los campos en el personalizador y comprueba el cambio en vivo.',
      bookingLabel: 'Solicitar información',
      aiGreeting:
        'Hola, este asistente se adapta por completo a los servicios, horarios y tono de tu negocio.',
      aiQuickQuestions: [
        {
          question: '¿Puedo personalizar todo el stand?',
          answer:
            'Sí: nombre, logotipo, colores, uniforme, servicios, dimensiones de lona y la URL real de tu Mini App.',
        },
      ],
      galleryTags: ['Personalizable', 'QR Real', 'NFC', 'Gran Formato'],
    },
  },
];

export function getIndustryPreset(
  id: SmartStandIndustryId
): SmartStandIndustryPreset {
  return (
    SMART_STAND_INDUSTRY_PRESETS.find((p) => p.id === id) ||
    SMART_STAND_INDUSTRY_PRESETS[0]
  );
}

export function createConfigFromIndustryPreset(
  industryId: SmartStandIndustryId,
  overrides?: Partial<SmartStandConfig>
): SmartStandConfig {
  const preset = getIndustryPreset(industryId);
  return {
    industryId: preset.id,
    customIndustryLabel: preset.label,
    businessName: preset.defaultBusinessName,
    headline: preset.defaultHeadline,
    slogan: preset.defaultSlogan,
    footerTagline: preset.defaultFooterTagline,
    characterArchetype: preset.characterArchetype,
    characterTitle: preset.characterTitle,
    characterPhotoUrl: preset.characterPhotoUrl,
    uniformStyle: preset.uniformStyle,
    uniformBadgeText: preset.defaultUniformBadge,
    uniformColor: preset.uniformColor,
    primaryColor: preset.primaryColor,
    accentColor: preset.accentColor,
    backgroundColor: preset.backgroundColor,
    bannerBackgroundId: 'studio-navy',
    bannerBackgroundImageUrl: null,
    services: preset.defaultServices.map((s) => ({ ...s })),
    actionTiles: preset.defaultActionTiles.map((t) => ({ ...t })),
    whatsappNumber: preset.defaultWhatsapp,
    miniAppUrl: '',
    includeNfcBadge: true,
    ctaLabel: preset.defaultCtaLabel,
    ctaSublabel: preset.defaultCtaSublabel,
    logoDataUrl: null,
    customCharacterDataUrl: null,
    widthCm: 85,
    heightCm: 200,
    bleedMm: 20,
    safetyMarginMm: 35,
    includeCropMarks: true,
    showPrintGuidesInPreview: false,
    includeGuidesInPdf: false,
    ...overrides,
  };
}
