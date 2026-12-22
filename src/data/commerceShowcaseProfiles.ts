import { createDefaultCommerceCatalogState } from './defaultCommerceCatalog.ts';
import type { CommerceShowcaseProfile } from '../types/commerceCatalog.ts';

const SHOWCASE_IMAGES = {
  solariaCoffee: '/src/assets/images/catalog_solaria_coffee_1797757414218.jpg',
  solariaCroissant: '/src/assets/images/catalog_solaria_croissant_1797757418957.jpg',
  solariaEspresso: '/src/assets/images/catalog_solaria_espresso_1797757447991.jpg',
  navarroPomade: '/src/assets/images/catalog_navarro_pomade_1797757415032.jpg',
  navarroRazor: '/src/assets/images/catalog_navarro_razor_1797757414834.jpg',
  navarroOil: '/src/assets/images/catalog_navarro_oil_1797757450785.jpg',
  groomingKit: '/src/assets/images/catalog_grooming_kit_1797755607353.jpg',
} as const;

export function buildCommerceShowcaseProfiles(
  officialWhatsapp = '686 281 3710'
): CommerceShowcaseProfile[] {
  const nexoStoreState = createDefaultCommerceCatalogState(officialWhatsapp);

  return [
    {
      slug: 'nexo-store',
      shortLabel: 'NEXO Store',
      industryLabel: 'Retail · Calzado, Cuidado y Tech',
      accentColorHex: '#0284C7',
      pitchNote:
        'Catálogo principal editable conectado al servidor. Ideal para mostrar a tiendas físicas y boutiques cómo gestionan inventario, variantes y pedidos por WhatsApp.',
      useServerPersistence: true,
      defaultState: nexoStoreState,
      bundles: [
        {
          id: 'bundle-glow',
          title: 'Dúo Rutina Facial Completa',
          subtitle: 'Combina cuidado diario e hidratación profunda con ahorro automático.',
          productIds: ['prod-serum-vitc', 'prod-crema-hidra'],
          discountPct: 12,
          badgeLabel: 'Ahorra 12%',
        },
        {
          id: 'bundle-activo',
          title: 'Combo Entrenamiento + Audio',
          subtitle: 'Tenis AeroPulse Knit y audífonos listos para entrenar sin cables.',
          productIds: ['prod-tenis-aero', 'prod-earbuds-pulse'],
          discountPct: 10,
          badgeLabel: 'Pack Popular',
        },
      ],
    },
    {
      slug: 'solaria-cafe',
      shortLabel: 'Solaria Café',
      industryLabel: 'Cafetería y Panadería Artesanal',
      accentColorHex: '#B45309',
      pitchNote:
        'Ejemplo de menú digital con QR de mesa o barra: cambia colores, fotos y WhatsApp para recibir pedidos para recoger o en mesa.',
      useServerPersistence: false,
      defaultState: {
        version: 1,
        updatedAt: '2026-12-20T00:00:00.000Z',
        settings: {
          storeName: 'Café & Panadería Solaria',
          storeTagline:
            'Menú digital interactivo con bebidas de especialidad, horneado diario y pedidos listos para recoger.',
          businessProfileLabel: 'Ejemplo Marca Blanca · Alimentos y Bebidas',
          attentionMode: 'cart_whatsapp',
          whatsappNumber: officialWhatsapp,
          currency: 'MXN',
          accentColorHex: '#B45309',
          enableCart: true,
          showDemoNotice: true,
          shippingNote: 'Listo para recoger en barra en 10–15 min o envío local programado.',
          pickupLocation: 'Sucursal Centro · Av. Reforma 240',
        },
        categories: [
          {
            id: 'cat-solaria-bebidas',
            name: 'Bebidas de Especialidad',
            description: 'Extracción fresca de grano de altura con leches vegetales disponibles.',
            sortOrder: 1,
            isVisible: true,
          },
          {
            id: 'cat-solaria-pan',
            name: 'Panadería del Día',
            description: 'Horneado cada mañana en lotes pequeños con mantequilla europea.',
            sortOrder: 2,
            isVisible: true,
          },
        ],
        products: [
          {
            id: 'sol-iced-latte',
            sku: 'SOL-BEB-01',
            name: 'Iced Latte de Avena y Canela',
            shortDescription:
              'Doble espresso de origen Chiapas sobre leche de avena fría con toque sutil de canela.',
            descriptionSections: [
              {
                title: 'Perfil de sabor equilibrado',
                body: 'Preparado con tueste medio de notas achocolatadas y leche de avena cremosa sin azúcar añadida. Ideal para acompañar tardes cálidas o una pieza recién horneada.',
              },
            ],
            categoryId: 'cat-solaria-bebidas',
            businessType: 'Cafetería de Especialidad',
            price: 88,
            compareAtPrice: 105,
            currency: 'MXN',
            images: [SHOWCASE_IMAGES.solariaCoffee],
            highlights: [
              'Doble shot de espresso recién molido al momento',
              'Opción con leche de avena, almendra o deslactosada',
              'Disponible frío o caliente',
            ],
            specs: [
              { label: 'Tamaño base', value: '16 oz (473 ml)' },
              { label: 'Origen del grano', value: 'Chiapas · Altura 1,450 msnm' },
              { label: 'Tiempo de preparación', value: '4 a 6 minutos' },
            ],
            materialsOrComposition: 'Café arábica 100%, bebida vegetal de avena, hielo filtrado y canela ceilán.',
            dimensionsOrWeight: 'Vaso 16 oz (473 ml) · Opción 20 oz.',
            deliveryNote: 'Recoger en barra o pedido a domicilio en zona centro.',
            variantGroups: [
              {
                id: 'vg-sol-leche',
                name: 'Tipo de leche',
                options: [
                  { id: 'l-avena', label: 'Avena', inStock: true },
                  { id: 'l-entera', label: 'Entera', inStock: true },
                  { id: 'l-almendra', label: 'Almendra', priceDelta: 10, inStock: true },
                ],
              },
              {
                id: 'vg-sol-tam',
                name: 'Tamaño',
                options: [
                  { id: 'sz-16', label: '16 oz', inStock: true },
                  { id: 'sz-20', label: '20 oz', priceDelta: 18, inStock: true },
                ],
              },
            ],
            stock: 25,
            availabilityStatus: 'in_stock',
            isFeatured: true,
            isOffer: true,
            isVisible: true,
            isDemoExample: true,
            relatedProductIds: ['sol-croissant', 'sol-espresso'],
            tags: ['café', 'frío', 'oferta', 'ejemplo'],
            updatedAt: '2026-12-20T00:00:00.000Z',
          },
          {
            id: 'sol-croissant',
            sku: 'SOL-PAN-01',
            name: 'Croissant de Mantequilla Francesa',
            shortDescription:
              'Hojaldre crujiente con 48 horas de fermentación en frío y ligero espolvoreado de azúcar glass.',
            descriptionSections: [
              {
                title: 'Horneado artesanal cada mañana',
                body: 'Elaborado con laminado lento de mantequilla fermentada para lograr capas aireadas, exterior dorado y miga suave. Se sirve tibio si lo pides para disfrutar al instante.',
              },
            ],
            categoryId: 'cat-solaria-pan',
            businessType: 'Panadería Artesanal',
            price: 62,
            currency: 'MXN',
            images: [SHOWCASE_IMAGES.solariaCroissant],
            highlights: [
              'Fermentación natural de 48 horas',
              'Mantequilla real sin margarinas ni conservadores',
              'Opción individual o caja de 4 piezas',
            ],
            specs: [
              { label: 'Horneado', value: 'Lote diario 7:30 AM y 1:00 PM' },
              { label: 'Peso aproximado', value: '95 g por pieza' },
            ],
            materialsOrComposition: 'Harina de trigo orgánica, mantequilla fermentada, leche entera, levadura natural y sal de mar.',
            dimensionsOrWeight: '95 g por pieza individual.',
            variantGroups: [
              {
                id: 'vg-croi-pres',
                name: 'Presentación',
                options: [
                  { id: 'cr-1', label: '1 pieza', inStock: true },
                  { id: 'cr-4', label: 'Caja con 4', priceDelta: 165, inStock: true },
                ],
              },
            ],
            stock: 4,
            availabilityStatus: 'low_stock',
            isFeatured: true,
            isOffer: false,
            isVisible: true,
            isDemoExample: true,
            relatedProductIds: ['sol-iced-latte', 'sol-espresso'],
            tags: ['pan', 'desayuno', 'ejemplo'],
            updatedAt: '2026-12-20T00:00:00.000Z',
          },
          {
            id: 'sol-espresso',
            sku: 'SOL-BEB-02',
            name: 'Espresso Doble de la Casa',
            shortDescription:
              'Shot concentrado con crema avellanada acompañado de agua mineral con gas.',
            descriptionSections: [
              {
                title: 'Extracción limpia y aromática',
                body: 'Servido en taza de cerámica artesanal precalentada para conservar el aroma floral y las notas de cacao tostado desde el primer sorbo.',
              },
            ],
            categoryId: 'cat-solaria-bebidas',
            businessType: 'Cafetería de Especialidad',
            price: 54,
            currency: 'MXN',
            images: [SHOWCASE_IMAGES.solariaEspresso],
            highlights: [
              '18 g de grano de especialidad por extracción',
              'Incluye vaso de agua mineral para limpiar el paladar',
            ],
            specs: [
              { label: 'Volumen', value: '60 ml (Doble)' },
              { label: 'Temperatura de servicio', value: '64 °C' },
            ],
            materialsOrComposition: 'Café de especialidad 100% arábica recién tostado.',
            dimensionsOrWeight: 'Taza 60 ml + agua mineral 120 ml.',
            variantGroups: [
              {
                id: 'vg-esp-tueste',
                name: 'Perfil',
                options: [
                  { id: 'es-medio', label: 'Tueste Medio', inStock: true },
                  { id: 'es-descaf', label: 'Descafeinado', inStock: true },
                ],
              },
            ],
            stock: 30,
            availabilityStatus: 'in_stock',
            isFeatured: false,
            isOffer: false,
            isVisible: true,
            isDemoExample: true,
            relatedProductIds: ['sol-croissant', 'sol-iced-latte'],
            tags: ['espresso', 'caliente', 'ejemplo'],
            updatedAt: '2026-12-20T00:00:00.000Z',
          },
        ],
      },
      bundles: [
        {
          id: 'bundle-solaria-morning',
          title: 'Combo Mañana Perfecta',
          subtitle: 'Iced Latte de Avena + Croissant de mantequilla recién horneado.',
          productIds: ['sol-iced-latte', 'sol-croissant'],
          discountPct: 15,
          badgeLabel: 'Ahorra 15%',
        },
        {
          id: 'bundle-solaria-pause',
          title: 'Pausa Espresso',
          subtitle: 'Espresso doble de la casa + Croissant tibio para disfrutar en mesa.',
          productIds: ['sol-espresso', 'sol-croissant'],
          discountPct: 10,
          badgeLabel: 'Combo Barra',
        },
      ],
    },
    {
      slug: 'navarro-barber',
      shortLabel: 'Navarro Studio',
      industryLabel: 'Barbería y Cuidado Masculino',
      accentColorHex: '#047857',
      pitchNote:
        'Ejemplo de negocio de servicios + venta de producto en mostrador: ideal para cobrar más por cliente después de cada corte.',
      useServerPersistence: false,
      defaultState: {
        version: 1,
        updatedAt: '2026-12-20T00:00:00.000Z',
        settings: {
          storeName: 'Barbería & Estudio Navarro',
          storeTagline:
            'Productos profesionales de styling, barbería y cuidado personal disponibles en mostrador o por WhatsApp.',
          businessProfileLabel: 'Ejemplo Marca Blanca · Grooming y Servicios',
          attentionMode: 'cart_whatsapp',
          whatsappNumber: officialWhatsapp,
          currency: 'MXN',
          accentColorHex: '#047857',
          enableCart: true,
          showDemoNotice: true,
          shippingNote: 'Apartado inmediato en recepción o envío local el mismo día.',
          pickupLocation: 'Plaza del Sol · Local 14',
        },
        categories: [
          {
            id: 'cat-nav-styling',
            name: 'Styling y Barba',
            description: 'Fórmulas limpias sin residuos para fijación y brillo natural.',
            sortOrder: 1,
            isVisible: true,
          },
          {
            id: 'cat-nav-herramientas',
            name: 'Herramientas y Kits',
            description: 'Accesorios de acero inoxidable y sets de regalo listos para llevar.',
            sortOrder: 2,
            isVisible: true,
          },
        ],
        products: [
          {
            id: 'nav-pomada',
            sku: 'NAV-STY-01',
            name: 'Pomada Mate Arcilla Negra 100g',
            shortDescription:
              'Fijación media–alta con acabado completamente mate y retiro sencillo con agua.',
            descriptionSections: [
              {
                title: 'Control flexible todo el día',
                body: 'Formulada con caolín y extracto de té verde para aportar volumen natural sin acartonar ni dejar sensación grasosa, incluso en climas cálidos.',
              },
            ],
            categoryId: 'cat-nav-styling',
            businessType: 'Barbería Profesional',
            price: 340,
            compareAtPrice: 410,
            currency: 'MXN',
            images: [SHOWCASE_IMAGES.navarroPomade],
            highlights: [
              'Acabado mate natural sin brillo artificial',
              'Base agua: se elimina fácil al lavar',
              'Aroma amaderado fresco y discreto',
            ],
            specs: [
              { label: 'Fijación', value: 'Media – Alta (4/5)' },
              { label: 'Brillo', value: 'Mate natural (1/5)' },
              { label: 'Contenido', value: '100 g en tarro de vidrio mate' },
            ],
            materialsOrComposition: 'Agua purificada, arcilla caolín, cera de carnauba y extractos botánicos.',
            dimensionsOrWeight: 'Tarro 100 g (rinde aprox. 45–60 aplicaciones).',
            variantGroups: [
              {
                id: 'vg-nav-aroma',
                name: 'Aroma',
                options: [
                  { id: 'ar-cedro', label: 'Cedro & Vetiver', inStock: true },
                  { id: 'ar-sin', label: 'Sin fragancia', inStock: true },
                ],
              },
            ],
            stock: 12,
            availabilityStatus: 'in_stock',
            isFeatured: true,
            isOffer: true,
            isVisible: true,
            isDemoExample: true,
            relatedProductIds: ['nav-aceite', 'nav-trimmer'],
            tags: ['barbería', 'pomada', 'oferta', 'ejemplo'],
            updatedAt: '2026-12-20T00:00:00.000Z',
          },
          {
            id: 'nav-aceite',
            sku: 'NAV-BAR-02',
            name: 'Aceite Botánico para Barba Cedro 30ml',
            shortDescription:
              'Hidrata la piel debajo de la barba, suaviza el vello y evita resequedad desde el primer uso.',
            descriptionSections: [
              {
                title: 'Brillo sano y piel tranquila',
                body: 'Mezcla ligera de argán, jojoba prensada en frío y notas de eucalipto con cedro que se absorbe rápido sin manchar cuellos ni camisas.',
              },
            ],
            categoryId: 'cat-nav-styling',
            businessType: 'Barbería Profesional',
            price: 390,
            currency: 'MXN',
            images: [SHOWCASE_IMAGES.navarroOil],
            highlights: [
              'Con gotero dosificador en vidrio ámbar protector UV',
              'Suaviza barbas cortas o largas',
              'Sin siliconas ni parabenos',
            ],
            specs: [
              { label: 'Contenido', value: '30 ml' },
              { label: 'Uso recomendado', value: '3 a 5 gotas diarias tras la ducha' },
            ],
            materialsOrComposition: 'Aceite de jojoba, aceite de argán, vitamina E, esencia natural de cedro y eucalipto.',
            dimensionsOrWeight: 'Frasco gotero 30 ml.',
            variantGroups: [
              {
                id: 'vg-nav-oil',
                name: 'Presentación',
                options: [
                  { id: 'ol-30', label: '30 ml', inStock: true },
                  { id: 'ol-60', label: '60 ml', priceDelta: 250, inStock: false },
                ],
              },
            ],
            stock: 9,
            availabilityStatus: 'in_stock',
            isFeatured: true,
            isOffer: false,
            isVisible: true,
            isDemoExample: true,
            relatedProductIds: ['nav-pomada', 'nav-trimmer'],
            tags: ['barba', 'aceite', 'ejemplo'],
            updatedAt: '2026-12-20T00:00:00.000Z',
          },
          {
            id: 'nav-trimmer',
            sku: 'NAV-HER-01',
            name: 'Perfiladora de Acero + Cepillo de Nogal',
            shortDescription:
              'Kit de precisión recargable con cuchillas en acero cepillado y cepillo de cerdas firmes.',
            descriptionSections: [
              {
                title: 'Precisión de estudio en casa',
                body: 'Pensado para mantener contornos, patillas y barba definidos entre visitas al barbero. Incluye cepillo ergonómico de madera de nogal para distribuir aceite y exfoliar suavemente.',
              },
            ],
            categoryId: 'cat-nav-herramientas',
            businessType: 'Barbería Profesional',
            price: 1490,
            compareAtPrice: 1790,
            currency: 'MXN',
            images: [SHOWCASE_IMAGES.navarroRazor, SHOWCASE_IMAGES.groomingKit],
            highlights: [
              'Cuerpo metálico con agarre texturizado antideslizante',
              'Hasta 120 minutos de batería inalámbrica USB-C',
              'Incluye cepillo de nogal con cerda de jabalí sintética',
            ],
            specs: [
              { label: 'Carga', value: 'USB-C rápida (90 min)' },
              { label: 'Garantía', value: '6 meses en estudio' },
            ],
            materialsOrComposition: 'Acero inoxidable cepillado, batería de litio y madera natural de nogal.',
            dimensionsOrWeight: 'Perfiladora 215 g · Cepillo 85 g.',
            variantGroups: [
              {
                id: 'vg-nav-kit',
                name: 'Edición',
                options: [
                  { id: 'ed-acero', label: 'Acero Cepillado', inStock: true },
                  { id: 'ed-mate', label: 'Negro Mate', inStock: true },
                ],
              },
            ],
            stock: 3,
            availabilityStatus: 'low_stock',
            isFeatured: false,
            isOffer: true,
            isVisible: true,
            isDemoExample: true,
            relatedProductIds: ['nav-aceite', 'nav-pomada'],
            tags: ['kit', 'regalo', 'oferta', 'ejemplo'],
            updatedAt: '2026-12-20T00:00:00.000Z',
          },
        ],
      },
      bundles: [
        {
          id: 'bundle-navarro-daily',
          title: 'Ritual Diario Navarro',
          subtitle: 'Pomada Mate Arcilla Negra + Aceite Botánico para Barba.',
          productIds: ['nav-pomada', 'nav-aceite'],
          discountPct: 14,
          badgeLabel: 'Ahorra 14%',
        },
        {
          id: 'bundle-navarro-pro',
          title: 'Kit Completo de Casa',
          subtitle: 'Perfiladora de acero, cepillo de nogal y aceite de cedro.',
          productIds: ['nav-trimmer', 'nav-aceite'],
          discountPct: 10,
          badgeLabel: 'Recomendado',
        },
      ],
    },
  ];
}
