import type {
  CommerceCatalogState,
  CommerceCategory,
  CommerceProduct,
} from '../types/commerceCatalog.ts';

export const COMMERCE_CATALOG_IMAGES = {
  sneakerMain: '/src/assets/images/catalog_sneaker_main_1797755604906.jpg',
  sneakerDetail: '/src/assets/images/catalog_sneaker_detail_1797755605913.jpg',
  bootChelsea: '/src/assets/images/catalog_boot_chelsea_1797755605816.jpg',
  serumMain: '/src/assets/images/catalog_serum_main_1797755605588.jpg',
  creamJar: '/src/assets/images/catalog_cream_jar_1797755647829.jpg',
  groomingKit: '/src/assets/images/catalog_grooming_kit_1797755607353.jpg',
  headphonesMain: '/src/assets/images/catalog_headphones_main_1797755607219.jpg',
  headphonesCase: '/src/assets/images/catalog_headphones_case_1797755648057.jpg',
  smartwatchMain: '/src/assets/images/catalog_smartwatch_main_1797755607810.jpg',
  earbudsMain: '/src/assets/images/catalog_earbuds_main_1797755608261.jpg',
} as const;

export const DEFAULT_COMMERCE_CATEGORIES: CommerceCategory[] = [
  {
    id: 'cat-calzado',
    name: 'Calzado',
    description: 'Modelos deportivos y urbanos con guía de tallas, materiales y suela detallada.',
    sortOrder: 1,
    isVisible: true,
  },
  {
    id: 'cat-cuidado-personal',
    name: 'Cuidado Personal',
    description: 'Fórmulas faciales y kits de cuidado diario con ingredientes y modo de uso.',
    sortOrder: 2,
    isVisible: true,
  },
  {
    id: 'cat-electronica',
    name: 'Electrónica',
    description: 'Audio inalámbrico y wearables con ficha técnica, batería y garantía.',
    sortOrder: 3,
    isVisible: true,
  },
];

export const DEFAULT_COMMERCE_PRODUCTS: CommerceProduct[] = [
  {
    id: 'prod-tenis-aero',
    sku: 'CAL-AER-01',
    name: 'Tenis Deportivos AeroPulse Knit',
    shortDescription:
      'Malla técnica ultra transpirable con entresuela de retorno de energía para entrenamiento y uso diario.',
    descriptionSections: [
      {
        title: 'Diseñado para el movimiento diario',
        body: 'El AeroPulse Knit combina un corte superior tejido en una sola pieza con refuerzos laterales discretos que estabilizan el pie sin sumar peso. Ideal para caminatas largas, gimnasio o jornadas activas en climas cálidos.',
      },
      {
        title: 'Amortiguación receptiva',
        body: 'Su entresuela de doble densidad absorbe el impacto del talón y transiciona con suavidad hacia la punta, manteniendo una pisada ligera y firme incluso tras varias horas de uso continuo.',
      },
    ],
    categoryId: 'cat-calzado',
    businessType: 'Tienda de Calzado y Deportes',
    price: 1890,
    compareAtPrice: 2390,
    currency: 'MXN',
    images: [
      COMMERCE_CATALOG_IMAGES.sneakerMain,
      COMMERCE_CATALOG_IMAGES.sneakerDetail,
    ],
    highlights: [
      'Corte knit sin costuras que favorece la ventilación constante',
      'Entresuela de espuma de alto rebote con talón reforzado',
      'Suela de caucho ranurado con tracción multisuperficie',
      'Plantilla anatómica removible y lavable',
    ],
    specs: [
      { label: 'Tipo de pisada', value: 'Neutra / Entrenamiento diario' },
      { label: 'Drop talón–punta', value: '8 mm' },
      { label: 'Cierre', value: 'Agujetas planas de ajuste firme' },
      { label: 'Forro interior', value: 'Textil acolchado de secado rápido' },
    ],
    materialsOrComposition:
      'Superior: 78% malla de poliéster reciclado y 22% TPU sellado. Entresuela: EVA de doble densidad. Suela: caucho natural antideslizante.',
    dimensionsOrWeight: 'Peso aproximado: 268 g por tenis (talla 27 MX). Altura de suela trasera: 32 mm.',
    careOrUsage:
      'Limpiar con cepillo suave, agua tibia y jabón neutro. Secar a la sombra; no usar secadora.',
    warrantyOrGuarantee: '30 días por defectos de fabricación y cambio de talla sujeto a disponibilidad.',
    deliveryNote: 'Entrega el mismo día en zona urbana o envío nacional en 2–4 días hábiles.',
    variantGroups: [
      {
        id: 'vg-aero-color',
        name: 'Color',
        options: [
          { id: 'c-blanco-azul', label: 'Blanco / Azul Eléctrico', swatchHex: '#0284C7', inStock: true },
          { id: 'c-marino-grafito', label: 'Marino / Grafito', swatchHex: '#0F172A', inStock: true },
        ],
      },
      {
        id: 'vg-aero-talla',
        name: 'Talla (MX)',
        options: [
          { id: 't-25', label: '25', inStock: true },
          { id: 't-26', label: '26', inStock: true },
          { id: 't-27', label: '27', inStock: true },
          { id: 't-28', label: '28', inStock: true },
          { id: 't-29', label: '29', inStock: false },
        ],
      },
    ],
    stock: 14,
    availabilityStatus: 'in_stock',
    isFeatured: true,
    isOffer: true,
    isVisible: true,
    isDemoExample: true,
    relatedProductIds: ['prod-bota-chelsea', 'prod-smartwatch-titan', 'prod-audifonos-aura'],
    tags: ['running', 'deportivo', 'oferta', 'ejemplo'],
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-bota-chelsea',
    sku: 'CAL-CHL-02',
    name: 'Botín Chelsea Coñac en Piel Genuina',
    shortDescription:
      'Construcción artesanal en piel plena flor color coñac con elásticos laterales y suela cosida.',
    descriptionSections: [
      {
        title: 'Elegancia versátil de día y noche',
        body: 'Confeccionado en piel vacuna plena flor de curtido vegetal, este botín Chelsea se adapta con naturalidad desde un pantalón de vestir hasta mezclilla oscura. Su horma estilizada se ajusta sin apretar.',
      },
      {
        title: 'Acabados hechos para durar',
        body: 'Incorpora elásticos laterales de alta recuperación, tirador trasero reforzado y vira cosida perimetral que prolonga la vida útil del calzado y permite su mantenimiento profesional.',
      },
    ],
    categoryId: 'cat-calzado',
    businessType: 'Zapatería y Moda Urbana',
    price: 2650,
    currency: 'MXN',
    images: [
      COMMERCE_CATALOG_IMAGES.bootChelsea,
      COMMERCE_CATALOG_IMAGES.sneakerDetail,
    ],
    highlights: [
      'Piel vacuna plena flor seleccionada a mano',
      'Paneles elásticos laterales de larga duración',
      'Forro interior en piel suave que controla la humedad',
      'Suela de cuero laminado con inserto antiderrapante',
    ],
    specs: [
      { label: 'Construcción', value: 'Vira cosida reforzada' },
      { label: 'Altura de caña', value: '14 cm' },
      { label: 'Altura de tacón', value: '2.8 cm' },
      { label: 'Horma', value: 'Clásica europea (fiel a la talla)' },
    ],
    materialsOrComposition:
      'Exterior: 100% piel vacuna plena flor. Forro y plantilla: 100% piel ovina curtida al cromo libre. Suela: cuero con tapa de goma.',
    dimensionsOrWeight: 'Peso aproximado: 480 g por botín (talla 27 MX).',
    careOrUsage:
      'Hidratar la piel cada 4–6 semanas con bálsamo neutro y cepillar para conservar su brillo satinado.',
    warrantyOrGuarantee: '60 días de garantía en costuras y desprendimiento de suela.',
    deliveryNote: 'Empaque premium con bolsa guardapolvo incluida.',
    variantGroups: [
      {
        id: 'vg-chelsea-color',
        name: 'Color',
        options: [
          { id: 'c-conac', label: 'Coñac', swatchHex: '#9A4E22', inStock: true },
          { id: 'c-negro', label: 'Negro Mate', swatchHex: '#18181B', inStock: true },
        ],
      },
      {
        id: 'vg-chelsea-talla',
        name: 'Talla (MX)',
        options: [
          { id: 't-26', label: '26', inStock: true },
          { id: 't-27', label: '27', inStock: true },
          { id: 't-28', label: '28', inStock: true },
        ],
      },
    ],
    stock: 4,
    availabilityStatus: 'low_stock',
    isFeatured: false,
    isOffer: false,
    isVisible: true,
    isDemoExample: true,
    relatedProductIds: ['prod-tenis-aero', 'prod-kit-barba'],
    tags: ['piel', 'formal', 'casual', 'ejemplo'],
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-serum-vitc',
    sku: 'CP-SRM-03',
    name: 'Sérum Facial Iluminador Vitamina C 15%',
    shortDescription:
      'Fórmula botánica con vitamina C estabilizada, ácido ferúlico y ácido hialurónico de bajo peso molecular.',
    descriptionSections: [
      {
        title: 'Luminosidad y protección antioxidante diaria',
        body: 'Desarrollado para pieles expuestas al sol y al ambiente seco, este sérum de rápida absorción ayuda a unificar el tono, mejorar la textura y proteger frente al estrés oxidativo sin dejar sensación grasosa.',
      },
      {
        title: 'Cómo integrarlo en tu rutina',
        body: 'Aplica de 3 a 4 gotas sobre rostro y cuello limpios cada mañana antes de tu crema hidratante y protector solar. Su envase ámbar esmerilado resguarda los activos de la luz para mantener su frescura.',
      },
    ],
    categoryId: 'cat-cuidado-personal',
    businessType: 'Estética, Spa y Dermocuidado',
    price: 680,
    compareAtPrice: 850,
    currency: 'MXN',
    images: [
      COMMERCE_CATALOG_IMAGES.serumMain,
      COMMERCE_CATALOG_IMAGES.creamJar,
    ],
    highlights: [
      'Vitamina C estabilizada al 15% de baja irritación',
      'Con ácido hialurónico hidratante y vitamina E',
      'Sin fragancias sintéticas ni parabenos',
      'Frasco de vidrio ámbar con gotero de precisión',
    ],
    specs: [
      { label: 'Tipo de piel', value: 'Normal, mixta, seca y opaca' },
      { label: 'Textura', value: 'Ligera acuosa de rápida absorción' },
      { label: 'Uso recomendado', value: 'Mañana (acompañar con FPS 50)' },
      { label: 'pH aproximado', value: '3.6 – 3.9' },
    ],
    materialsOrComposition:
      'Aqua, Ascorbyl Glucoside (15%), Sodium Hyaluronate, Ferulic Acid, Tocopherol (Vitamina E), Glycerin, Panthenol. Envase en vidrio reciclable con pipeta.',
    dimensionsOrWeight: 'Contenido neto: 30 ml / 1 fl oz (aprox. 8–10 semanas de uso diario).',
    careOrUsage:
      'Conservar bien cerrado en un lugar fresco y alejado de la luz solar directa. Uso externo únicamente.',
    warrantyOrGuarantee: 'Producto sellado de origen. Revisión inmediata ante daños de envío.',
    deliveryNote: 'Disponible para recolección en tienda o envío local refrigerado.',
    variantGroups: [
      {
        id: 'vg-serum-pres',
        name: 'Presentación',
        options: [
          { id: 'p-30ml', label: '30 ml Individual', priceDelta: 0, inStock: true },
          { id: 'p-duo', label: 'Dúo + Crema 50 ml', priceDelta: 420, inStock: true },
        ],
      },
    ],
    stock: 22,
    availabilityStatus: 'in_stock',
    isFeatured: true,
    isOffer: true,
    isVisible: true,
    isDemoExample: true,
    relatedProductIds: ['prod-kit-barba', 'prod-crema-ceramidas'],
    tags: ['skincare', 'facial', 'oferta', 'ejemplo'],
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-kit-barba',
    sku: 'CP-KIT-04',
    name: 'Kit Esencial de Cuidado para Barba',
    shortDescription:
      'Set de 3 piezas con aceite nutritivo de cedro y jojoba, cepillo de nogal con cerda firme y peine de acero.',
    descriptionSections: [
      {
        title: 'Rutina completa en un solo estuche',
        body: 'El aceite hidratante suaviza el vello grueso y calma la resequedad de la piel debajo de la barba, mientras el cepillo de madera de nogal distribuye los aceites naturales y el peine metálico define el perfil sin generar estática.',
      },
      {
        title: 'Presentación lista para regalar',
        body: 'Cada componente está pensado para durar años de uso cotidiano, convirtiendo este set en una opción ideal para uso personal o como obsequio corporativo y de temporada.',
      },
    ],
    categoryId: 'cat-cuidado-personal',
    businessType: 'Barbería y Cuidado Masculino',
    price: 790,
    currency: 'MXN',
    images: [
      COMMERCE_CATALOG_IMAGES.groomingKit,
      COMMERCE_CATALOG_IMAGES.serumMain,
    ],
    highlights: [
      'Aceite 50 ml con jojoba, argán y esencia natural de cedro',
      'Cepillo ergonómico en madera de nogal oscuro',
      'Peine de acero inoxidable cepillado antiestático',
      'Aroma limpio y discreto de larga duración',
    ],
    specs: [
      { label: 'Piezas incluidas', value: '3 (aceite, cepillo y peine)' },
      { label: 'Contenido del aceite', value: '50 ml en vidrio negro mate' },
      { label: 'Tipo de barba', value: 'Corta, media o larga' },
    ],
    materialsOrComposition:
      'Aceite: Simmondsia Chinensis Oil, Argania Spinosa Oil, Cedrus Atlantica Bark Oil, Vitamina E. Cepillo: madera de nogal y cerda natural. Peine: acero 304.',
    dimensionsOrWeight: 'Estuche: 21 × 15 × 4.5 cm · Peso total: 340 g.',
    careOrUsage:
      'Aplicar 4–6 gotas sobre barba húmeda, distribuir con los dedos y peinar de arriba hacia abajo.',
    warrantyOrGuarantee: 'Garantía de satisfacción en empaque y componentes.',
    deliveryNote: 'Empaque listo para regalo sin costo adicional.',
    variantGroups: [
      {
        id: 'vg-barba-aroma',
        name: 'Aroma',
        options: [
          { id: 'a-cedro', label: 'Cedro & Vetiver', swatchHex: '#44403C', inStock: true },
          { id: 'a-citrico', label: 'Bergamota Fresca', swatchHex: '#0F766E', inStock: true },
          { id: 'a-neutro', label: 'Sin fragancia', swatchHex: '#CBD5E1', inStock: true },
        ],
      },
    ],
    stock: 9,
    availabilityStatus: 'in_stock',
    isFeatured: false,
    isOffer: false,
    isVisible: true,
    isDemoExample: true,
    relatedProductIds: ['prod-serum-vitc', 'prod-crema-ceramidas', 'prod-bota-chelsea'],
    tags: ['barba', 'regalo', 'ejemplo'],
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-crema-ceramidas',
    sku: 'CP-CRM-05',
    name: 'Crema Hidratante Intensiva con Ceramidas',
    shortDescription:
      'Hidratación de barrera en textura sedosa sin sensación pesada, ideal para climas secos y uso día o noche.',
    descriptionSections: [
      {
        title: 'Refuerzo real para la barrera cutánea',
        body: 'Su complejo de ceramidas vegetales, escualano y niacinamida ayuda a retener la humedad durante toda la jornada y calma el enrojecimiento provocado por el sol, el viento o los cambios bruscos de temperatura.',
      },
    ],
    categoryId: 'cat-cuidado-personal',
    businessType: 'Estética, Spa y Dermocuidado',
    price: 540,
    currency: 'MXN',
    images: [
      COMMERCE_CATALOG_IMAGES.creamJar,
      COMMERCE_CATALOG_IMAGES.serumMain,
    ],
    highlights: [
      'Complejo triple de ceramidas + niacinamida 2%',
      'Textura aterciopelada no comedogénica',
      'Tarro de vidrio esmerilado con tapa metálica sellada',
    ],
    specs: [
      { label: 'Contenido', value: '50 ml' },
      { label: 'Frecuencia', value: 'Día y noche' },
      { label: 'Libre de', value: 'Alcohol secante, colorantes y parabenos' },
    ],
    materialsOrComposition:
      'Aqua, Glycerin, Squalane, Ceramide NP/AP/EOP, Niacinamide, Butyrospermum Parkii Butter, Panthenol.',
    dimensionsOrWeight: 'Tarro 50 ml · Peso neto 165 g con envase de vidrio.',
    careOrUsage: 'Aplicar una pequeña cantidad con rostro limpio mediante movimientos ascendentes.',
    variantGroups: [
      {
        id: 'vg-crema-tam',
        name: 'Tamaño',
        options: [
          { id: 's-50', label: '50 ml', priceDelta: 0, inStock: true },
          { id: 's-100', label: '100 ml Familiar', priceDelta: 340, inStock: true },
        ],
      },
    ],
    stock: 11,
    availabilityStatus: 'in_stock',
    isFeatured: false,
    isOffer: false,
    isVisible: true,
    isDemoExample: true,
    relatedProductIds: ['prod-serum-vitc', 'prod-kit-barba'],
    tags: ['hidratante', 'facial', 'ejemplo'],
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-audifonos-aura',
    sku: 'EL-AUD-06',
    name: 'Audífonos Inalámbricos Studio ANC Pro',
    shortDescription:
      'Cancelación activa de ruido híbrida, hasta 45 horas de batería y bisagras en aluminio cepillado.',
    descriptionSections: [
      {
        title: 'Silencio inmersivo donde trabajes o viajes',
        body: 'Los Studio ANC Pro utilizan micrófonos duales para atenuar hasta 42 dB de ruido exterior en oficina, cafetería o avión. Activa el modo transparencia con un solo toque cuando necesites escuchar conversaciones sin quitártelos.',
      },
      {
        title: 'Comodidad acústica de larga sesión',
        body: 'Sus almohadillas de espuma viscoelástica envueltas en piel sintética suave distribuyen la presión de forma uniforme, mientras el estuche rígido incluido protege tus audífonos y cable USB-C trenzado en cada trayecto.',
      },
    ],
    categoryId: 'cat-electronica',
    businessType: 'Tienda de Electrónica y Tecnología',
    price: 3490,
    compareAtPrice: 4190,
    currency: 'MXN',
    images: [
      COMMERCE_CATALOG_IMAGES.headphonesMain,
      COMMERCE_CATALOG_IMAGES.headphonesCase,
    ],
    highlights: [
      'Cancelación activa híbrida ANC (hasta -42 dB)',
      'Batería de hasta 45 h y carga rápida USB-C (10 min = 5 h)',
      'Conexión multipunto Bluetooth 5.4 para celular y laptop',
      'Incluye estuche rígido de viaje y cable trenzado',
    ],
    specs: [
      { label: 'Transductores', value: '40 mm dinámicos de neodimio' },
      { label: 'Conectividad', value: 'Bluetooth 5.4 / USB-C Audio / 3.5 mm' },
      { label: 'Autonomía', value: '45 h (ANC apagado) · 34 h (ANC activo)' },
      { label: 'Micrófonos', value: '4 micrófonos con reducción de voz ENC' },
    ],
    materialsOrComposition:
      'Arco en polímero reforzado con núcleo metálico, bisagras de aluminio cepillado, almohadillas de memory foam transpirable y estuche EVA semirrígido.',
    dimensionsOrWeight: 'Peso: 254 g · Estuche: 21 × 18 × 6.5 cm.',
    careOrUsage:
      'Guardar en su estuche rígido después de cada uso y limpiar las almohadillas con paño seco de microfibra.',
    warrantyOrGuarantee: '12 meses de garantía directa por defectos de fábrica.',
    deliveryNote: 'Entrega con comprobante digital y soporte por WhatsApp.',
    variantGroups: [
      {
        id: 'vg-aud-color',
        name: 'Color',
        options: [
          { id: 'c-obsidiana', label: 'Obsidiana / Titanio', swatchHex: '#111827', inStock: true },
          { id: 'c-plata', label: 'Plata Escarchada', swatchHex: '#CBD5E1', inStock: true },
        ],
      },
    ],
    stock: 7,
    availabilityStatus: 'in_stock',
    isFeatured: true,
    isOffer: true,
    isVisible: true,
    isDemoExample: true,
    relatedProductIds: ['prod-smartwatch-titan', 'prod-earbuds-lite'],
    tags: ['audio', 'bluetooth', 'anc', 'oferta', 'ejemplo'],
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-smartwatch-titan',
    sku: 'EL-SMW-07',
    name: 'Smartwatch Serie Titan GPS 45 mm',
    shortDescription:
      'Caja de titanio cepillado, cristal de zafiro, GPS de doble banda y hasta 7 días de autonomía.',
    descriptionSections: [
      {
        title: 'Diseñado para entrenar, trabajar y descansar mejor',
        body: 'Integra pantalla AMOLED de alto brillo legible bajo sol intenso, monitoreo continuo de frecuencia cardíaca, oxígeno en sangre y calidad de sueño, además de llamadas nítidas y notificaciones discretas desde tu muñeca.',
      },
      {
        title: 'Resistencia real en exteriores',
        body: 'Su chasis sellado de titanio con certificación 5 ATM te acompaña en alberca, lluvia o entrenamiento al aire libre, y su correa tejida respirable se seca en minutos.',
      },
    ],
    categoryId: 'cat-electronica',
    businessType: 'Tienda de Electrónica y Tecnología',
    price: 4890,
    currency: 'MXN',
    images: [
      COMMERCE_CATALOG_IMAGES.smartwatchMain,
      COMMERCE_CATALOG_IMAGES.earbudsMain,
    ],
    highlights: [
      'Caja en titanio natural cepillado con corona táctil',
      'Cristal de zafiro resistente a rayaduras',
      'GPS de doble banda + más de 100 modos deportivos',
      'Compatible con iPhone (iOS) y Android',
    ],
    specs: [
      { label: 'Pantalla', value: 'AMOLED 1.92" · Hasta 2000 nits' },
      { label: 'Resistencia al agua', value: '5 ATM (natación en alberca)' },
      { label: 'Batería', value: 'Hasta 7 días en uso típico' },
      { label: 'Sensores', value: 'FC, SpO2, acelerómetro, giroscopio, altímetro' },
    ],
    materialsOrComposition:
      'Caja de titanio grado aeroespacial, cubierta frontal de cristal zafiro y correa de nylon tejido de liberación rápida (22 mm).',
    dimensionsOrWeight: '45 × 38.5 × 10.6 mm · Peso sin correa: 38 g.',
    warrantyOrGuarantee: '12 meses de garantía con soporte local.',
    deliveryNote: 'Incluye base magnética USB-C y guía rápida en español.',
    variantGroups: [
      {
        id: 'vg-smw-correa',
        name: 'Correa',
        options: [
          { id: 'cr-grafito', label: 'Tejida Grafito', swatchHex: '#475569', inStock: true },
          { id: 'cr-azul', label: 'Deportiva Azul', swatchHex: '#0284C7', inStock: true },
        ],
      },
      {
        id: 'vg-smw-tam',
        name: 'Tamaño de caja',
        options: [
          { id: 'sz-41', label: '41 mm', priceDelta: -300, inStock: true },
          { id: 'sz-45', label: '45 mm', priceDelta: 0, inStock: true },
        ],
      },
    ],
    stock: 3,
    availabilityStatus: 'low_stock',
    isFeatured: true,
    isOffer: false,
    isVisible: true,
    isDemoExample: true,
    relatedProductIds: ['prod-audifonos-aura', 'prod-earbuds-lite', 'prod-tenis-aero'],
    tags: ['reloj', 'gps', 'deporte', 'ejemplo'],
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
  {
    id: 'prod-earbuds-lite',
    sku: 'EL-EAR-08',
    name: 'Audífonos True Wireless AirPod Lite',
    shortDescription:
      'Estuche compacto blanco perla con carga inalámbrica, audio nítido y hasta 30 h combinadas.',
    descriptionSections: [
      {
        title: 'Ligeros, discretos y siempre listos',
        body: 'Con un ajuste ergonómico casi imperceptible y emparejamiento automático al abrir el estuche, son el compañero práctico para llamadas, podcasts y música durante todo el día.',
      },
    ],
    categoryId: 'cat-electronica',
    businessType: 'Tienda de Electrónica y Tecnología',
    price: 1290,
    compareAtPrice: 1590,
    currency: 'MXN',
    images: [
      COMMERCE_CATALOG_IMAGES.earbudsMain,
      COMMERCE_CATALOG_IMAGES.headphonesCase,
    ],
    highlights: [
      'Estuche compacto con carga USB-C e inalámbrica Qi',
      'Reducción de ruido en llamadas con doble micrófono',
      'Resistencia a sudor y salpicaduras IPX4',
    ],
    specs: [
      { label: 'Batería', value: '6.5 h por carga · 30 h con estuche' },
      { label: 'Resistencia', value: 'IPX4 (ejercicio ligero / lluvia fina)' },
      { label: 'Controles', value: 'Superficie táctil personalizable' },
    ],
    materialsOrComposition:
      'Carcasa de policarbonato acabado mate perlado y puntas intercambiables de silicón grado médico (S/M/L).',
    dimensionsOrWeight: 'Estuche: 58 × 46 × 23 mm · Peso total: 44 g.',
    warrantyOrGuarantee: '6 meses de garantía directa.',
    variantGroups: [
      {
        id: 'vg-ear-color',
        name: 'Acabado',
        options: [
          { id: 'c-perla', label: 'Blanco Perla', swatchHex: '#F1F5F9', inStock: true },
          { id: 'c-pizarra', label: 'Gris Pizarra', swatchHex: '#334155', inStock: true },
        ],
      },
    ],
    stock: 19,
    availabilityStatus: 'in_stock',
    isFeatured: false,
    isOffer: true,
    isVisible: true,
    isDemoExample: true,
    relatedProductIds: ['prod-audifonos-aura', 'prod-smartwatch-titan'],
    tags: ['earbuds', 'audio', 'oferta', 'ejemplo'],
    updatedAt: '2026-12-20T00:00:00.000Z',
  },
];

export function createDefaultCommerceCatalogState(
  whatsappNumber = '686 281 3710'
): CommerceCatalogState {
  return {
    version: 1,
    categories: DEFAULT_COMMERCE_CATEGORIES.map((c) => ({ ...c })),
    products: DEFAULT_COMMERCE_PRODUCTS.map((p) => ({
      ...p,
      images: [...p.images],
      highlights: [...p.highlights],
      specs: p.specs.map((s) => ({ ...s })),
      descriptionSections: p.descriptionSections.map((d) => ({ ...d })),
      variantGroups: p.variantGroups.map((vg) => ({
        ...vg,
        options: vg.options.map((o) => ({ ...o })),
      })),
      relatedProductIds: [...p.relatedProductIds],
      tags: [...p.tags],
    })),
    settings: {
      storeName: 'NEXO STORE DEMO',
      storeTagline:
        'Catálogo comercial interactivo con fichas individuales, variantes reales, carrito y atención por WhatsApp.',
      businessProfileLabel: 'Comercio Multigiro (Ejemplo Editable)',
      attentionMode: 'cart_whatsapp',
      whatsappNumber: whatsappNumber || '686 281 3710',
      currency: 'MXN',
      accentColorHex: '#0284C7',
      enableCart: true,
      showDemoNotice: true,
      shippingNote: 'Envíos locales el mismo día y nacionales en 2–4 días hábiles.',
      pickupLocation: 'Mexicali, B.C. · Entrega en punto de venta o a domicilio',
    },
    updatedAt: new Date().toISOString(),
  };
}
