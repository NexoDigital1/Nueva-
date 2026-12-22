import type { PlatformConfig } from '../types/nexo.ts';

export const DEFAULT_PLATFORM_CONFIG: PlatformConfig = {
  brandName: 'NEXO DIGITAL MEXICALI',
  cityLabel: 'Mexicali, Baja California',
  slogan: 'Conectando a Mexicali al mundo.',
  heroHeadline: 'Tu negocio de Mexicali en el celular de tus clientes en 3 segundos.',
  heroSubheadline:
    'Mini App visual con tus fotos, precios MXN/USD, placa NFC + QR en mostrador y pedidos listos directo a tu WhatsApp.',
  heroImageUrl: '/src/assets/images/nexo_hero_showcase_1794681443581.jpg',
  heroVideoUrl: '/assets/aistudio/Demostraci_n_e9f25915.mp4',
  showcaseVideoUrl: '/assets/aistudio/Demostraci_n_e9f25915.mp4',
  showcaseVideoPosterUrl: '/src/assets/images/nexo_hero_showcase_1794681443581.jpg',
  showcaseVideoTitle: 'Recorrido Visual: Así se ve tu negocio con NEXO DIGITAL',
  showcaseVideoSubtitle:
    'Mira en vivo cómo tus clientes tocan la placa NFC o escanean el QR, eligen de tu catálogo con fotos y envían su pedido a tu WhatsApp.',
  nfcQrImageUrl: '/src/assets/images/nexo_connect_nfc_qr_1794681447366.jpg',
  officialWhatsapp: '686 281 3710', // Número provisional editable en cualquier momento desde el Panel Administrativo
  contactEmail: 'contacto@nexodigitalmexicali.com',
  socialLinks: {
    googleReviewsUrl: 'https://www.google.com/maps/search/Nexo+Digital+Mexicali+Rese%C3%B1as',
    googleMapsUrl: 'https://www.google.com/maps/place/Mexicali,+B.C.',
    facebookUrl: 'https://www.facebook.com/nexodigitalmexicali',
    instagramUrl: 'https://www.instagram.com/nexodigitalmexicali',
    tiktokUrl: 'https://www.tiktok.com/@nexodigitalmexicali',
    youtubeUrl: 'https://www.youtube.com/@nexodigitalmexicali',
    promotionBadgeText:
      'Red de Promoción para Pequeños Negocios en Mexicali · Síguenos y califícanos 5★ en Google',
  },
  pwaConfig: {
    appName: 'NEXO DIGITAL EXPERIENCE — Mexicali',
    shortName: 'NexoDigital',
    description:
      'Plataforma comercial inteligente de NEXO DIGITAL MEXICALI. Mini apps comerciales, catálogos digitales, conexión QR + NFC, automatización y asistente NEXO AI.',
    themeColor: '#0A0F1D',
    backgroundColor: '#000000',
    iconUrl: '/pwa-512x512.png',
    appleTouchIconUrl: '/apple-touch-icon.png',
    displayMode: 'standalone',
  },
  highContrastConfig: {
    enabled: false,
    preset: 'solar-daylight',
    canvasBgColor: '#FFFFFF',
    canvasTextColor: '#000000',
    cardBgColor: '#040812',
    cardTextColor: '#FFFFFF',
    accentGoldColor: '#38BDF8',
    accentChromeColor: '#F1F5F9',
    enforceBoldBorders: true,
    enhanceFocusRings: true,
  },
  growthPackageTitle: 'NEXO NEGOCIO EN CRECIMIENTO',
  growthPackageSubtitle:
    'Todo lo que tu comercio en Mexicali necesita para vender con imagen visual premium',
  growthPackageSectionTitle: 'Tu Mini App + Placa NFC/QR + Pedidos a WhatsApp.',
  growthPackageSectionBody:
    'Muestra tus productos con fotos reales, precios claros y contacto en 1 toque desde cualquier celular, sin descargas ni comisiones.',
  growthPackageSecondaryBody:
    'Incluye diseño a la medida de tu giro, catálogo visual editable y código QR + NFC listo para tu mostrador.',
  growthPackagePriceNote:
    'Paquete llave en mano adaptado a tu giro comercial en Mexicali.',
  growthPackageFeatures: [
    'Mini App comercial con tu marca y colores',
    'Catálogo visual con fotos y precios',
    'Galería móvil de alta nitidez',
    'Especialidades y servicios destacados',
    'Mapa GPS, ubicación y horarios',
    'Pedidos y citas directo a tu WhatsApp',
    'Placa y código QR para mostrador o empaque',
    'Listo para tarjetas y etiquetas NFC',
    'Compatible con iPhone, Android y PC',
    'Escalable con Asistente NEXO IA 24/7',
  ],
  sectionHeadings: {
    servicesKicker: 'SOLUCIONES VISUALES · MEXICALI',
    servicesTitle:
      'Elige cómo quieres modernizar tu negocio',
    servicesSubtitle:
      'Soluciones visuales listas para mostrador, redes sociales y atención por WhatsApp.',
    nexoConnectKicker: 'TECNOLOGÍA EN TU MOSTRADOR · QR + NFC',
    nexoConnectTitle:
      'Toca o escanea: de tu mostrador a su celular en 2 segundos',
    nexoConnectSubtitle:
      'Sin instalar aplicaciones ni buscar tu perfil. El cliente acerca su teléfono y ve tu catálogo al instante.',
    nexoConnectQrTitle: '1. Escaneo Óptico QR',
    nexoConnectQrBody:
      'Apunta con la cámara del celular en mostradores, mesas, vitrinas o bolsas de entrega y abre tu Mini App.',
    nexoConnectNfcTitle: '2. Contacto Inteligente NFC',
    nexoConnectNfcBody:
      'Acerca el celular a la placa acrílica o tarjeta ejecutiva y tu catálogo se abre automáticamente sin usar la cámara.',
    nexoConnectTechnicalNote:
      'Funciona en cualquier iPhone o Android con conexión a internet (datos móviles o Wi-Fi).',
    demosKicker: 'DEMOSTRACIONES INTERACTIVAS EN VIVO',
    demosTitle: 'Toca cualquier negocio y prueba su Mini App',
    demosSubtitle:
      '4 ejemplos reales de Mexicali: mira sus fotos, arma un pedido o agenda una cita como lo haría tu cliente.',
    educationKicker: 'CÓMO FUNCIONA EN LA PRÁCTICA',
    educationTitle: 'Menos pasos para tu cliente, más ventas para ti',
    educationSubtitle:
      'Así es como un visitante pasa de ver tu negocio a enviarte su pedido listo por WhatsApp.',
    leadCaptureKicker: 'COTIZACIÓN RÁPIDA · MEXICALI',
    leadCaptureTitle: 'Pide el demo visual para tu negocio.',
    leadCaptureSubtitle:
      'Déjanos tu giro y WhatsApp. Te mostramos cómo se vería la Mini App de tu comercio.',
    footerDisclaimer:
      'Las demostraciones de AUTO SERVICE DEMO, FLORERÍA EXPERIENCE, CAKE EXPERIENCE y DENTAL & MED BORDER DEMO representan comercios ficticios con fines exclusivamente ilustrativos.',
  },
  services: [
    {
      id: 'mini-apps',
      index: '01',
      code: 'A',
      title: 'Mini Apps Comerciales',
      subtitle: 'Aplicaciones web ligeras e inmediatas para pequeños y medianos negocios',
      description:
        'Un espacio digital propio que abre al instante desde cualquier navegador móvil sin obligar a tus clientes a descargar aplicaciones pesadas.',
      imageUrl: '/src/assets/images/nexo_hero_showcase_1794681443581.jpg',
      features: [
        'Identidad visual personalizada',
        'Catálogo de productos y servicios estructurado',
        'Galería de fotografías de alta nitidez',
        'Horarios de atención y ubicación interactiva',
        'Botones de contacto directo y WhatsApp configurable',
        'Diseño adaptable a teléfonos y contenido editable',
      ],
      enabled: true,
    },
    {
      id: 'catalogos-digitales',
      index: '02',
      code: 'B',
      title: 'Catálogos Digitales',
      subtitle: 'Exhibición organizada de productos con solicitud directa por WhatsApp',
      description:
        'Permite que tus clientes exploren tus productos desde su teléfono, filtren por categoría y envíen su solicitud de información o pedido listo por mensaje.',
      imageUrl: '/src/assets/images/demo_floreria_bouquet_1794681445047.jpg',
      features: [
        'Productos con fotografías y descripciones detalladas',
        'Precios configurables y disponibilidad editable',
        'Organización por categorías comerciales',
        'Botón para solicitar información específica por artículo',
        'Armado de solicitud de pedido directo por WhatsApp',
      ],
      enabled: true,
    },
    {
      id: 'nexo-connect',
      index: '03',
      code: 'C',
      title: 'NEXO CONNECT: QR + NFC',
      subtitle: 'Puente físico-digital en mostradores, tarjetas, menús y escaparates',
      description:
        'Conecta tu establecimiento físico en Mexicali con tu mini app comercial mediante lectura óptica QR o acercamiento sin contacto NFC.',
      imageUrl: '/src/assets/images/nexo_connect_nfc_qr_1794681447366.jpg',
      features: [
        'Código QR: lectura con la cámara del teléfono en mostradores, menús y vitrinas',
        'Tecnología NFC: acercamiento de un teléfono compatible a una tarjeta o etiqueta inteligente',
        'Acceso directo a tu mini app, catálogo digital o tarjeta de contacto',
        'Implementación en acrílicos de mostrador, tarjetas ejecutivas y mesas',
      ],
      clarification:
        'Importante: tanto el código QR como la etiqueta NFC abren un enlace web en el teléfono del usuario, por lo que se requiere conexión a internet (datos móviles o Wi-Fi) para consultar el contenido.',
      enabled: true,
    },
    {
      id: 'google-business',
      index: '04',
      code: 'D',
      title: 'Optimización y Posicionamiento en Google Maps',
      subtitle:
        'Convierte tu perfil de Google en tu mejor vendedor local para aparecer en los primeros lugares de Mexicali.',
      description:
        'De nada sirve tener buenas reseñas si tu ficha en Google está incompleta, sin fotos o mal configurada. Dejamos tu perfil listo para que los clientes de Mexicali te encuentren primero y te contacten directo.',
      imageUrl: '/src/assets/images/demo_auto_workshop_1794681443725.jpg',
      features: [
        'Verificación y blindaje de propiedad (nadie más podrá modificar tus datos).',
        'Configuración de categorías exactas para aparecer en búsquedas locales de Mexicali.',
        'Redacción estratégica con palabras clave de tus servicios y zonas de cobertura.',
        'Galería visual profesional (logotipo, portada y hasta 15 fotos optimizadas de tu negocio).',
        'Catálogo de servicios y botón de contacto directo a tu WhatsApp.',
        'Configuración de Preguntas Frecuentes (Q&A) y guía para responder reseñas y subir en el ranking.',
      ],
      clarification:
        'Nota transparente: Nuestro servicio optimiza la calidad y exactitud de tu perfil comercial; no garantizamos posiciones específicas en los resultados de Google, ya que el orden depende de los algoritmos y la ubicación de cada usuario.',
      enabled: true,
    },
    {
      id: 'automatizacion',
      index: '05',
      code: 'E',
      title: 'Automatización Comercial',
      subtitle: 'Organización de consultas, formularios y seguimiento de prospectos',
      description:
        'Estructuramos el primer contacto con tus clientes para evitar que se pierdan solicitudes por falta de información o demoras en la atención.',
      imageUrl: '/src/assets/images/demo_cake_pastry_1794681446474.jpg',
      features: [
        'Organización de consultas entrantes por tipo de servicio o producto',
        'Respuestas frecuentes claras y accesibles antes de iniciar chat',
        'Formularios de contacto y cotización que estructuran los datos del cliente',
        'Flujos de atención ordenados hacia WhatsApp o correo comercial',
        'Integración con herramientas compatibles de productividad y registro',
      ],
      enabled: true,
    },
    {
      id: 'inteligencia-artificial',
      index: '06',
      code: 'F',
      title: 'Inteligencia Artificial Comercial',
      subtitle: 'Asistentes virtuales entrenados con la información oficial de tu comercio',
      description:
        'Implementamos asistentes conversacionales capaces de responder dudas sobre tu catálogo, orientar al visitante y preparar el resumen de su pedido antes de pasarlo con una persona.',
      imageUrl: '/src/assets/images/nexo_connect_nfc_qr_1794681447366.jpg',
      features: [
        'Comprensión de preguntas en lenguaje natural en español mexicano e inglés',
        'Orientación sobre servicios, horarios y opciones disponibles',
        'Recopilación de necesidades del cliente para agilizar la cotización',
        'Derivación transparente a atención humana cuando el cliente lo solicita',
      ],
      enabled: true,
    },
    {
      id: 'nexo-borderless',
      index: '07',
      code: 'G',
      title: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
      subtitle: 'Mini Apps para turismo médico, dental, estético y comercial Mexicali – Calexico',
      description:
        'Diseñado para clínicas dentales, consultorios médicos, ópticas, spas, farmacias y restaurantes cercanos a las garitas que reciben pacientes y visitantes de California y Arizona.',
      imageUrl: '/src/assets/images/nexo_borderless_medical_mxl_1794725331292.jpg',
      features: [
        'Interfaz bilingüe Español / Inglés para visitantes del Valle Imperial y Yuma',
        'Exhibición dual de precios de referencia en Pesos (MXN) y Dólares (USD)',
        'Mapa e indicaciones directas desde Garita Centro y Garita Nuevo Mexicali',
        'Botón de agendamiento rápido por WhatsApp o mensaje directo en ambos idiomas',
        'Presentación de certificaciones, instalaciones y protocolos de confianza',
      ],
      clarification:
        'Los precios en USD y el tipo de cambio informativo son 100% configurables por el propietario del establecimiento desde su panel.',
      enabled: true,
    },
    {
      id: 'nexo-reservas',
      index: '08',
      code: 'H',
      title: 'NEXO RESERVAS & CITAS EXPRESS',
      subtitle: 'Agenda digital interactiva con confirmación y recordatorios por WhatsApp',
      description:
        'Ideal para barberías, salones de belleza, talleres de refrigeración automotriz, clínicas, estudios fotográficos y consultorios que buscan ordenar su agenda y reducir inasistencias.',
      imageUrl: '/src/assets/images/auto_ac_service_mexicali_1794721058955.jpg',
      features: [
        'Selección ágil de servicio, día, horario preferido y especialista o bahía',
        'Resumen estructurado que llega listo al WhatsApp de recepción para confirmar',
        'Plantillas de recordatorio rápido para disminuir citas canceladas de último minuto',
        'Indicador de tiempos estimados de servicio y requisitos previos',
      ],
      enabled: true,
    },
    {
      id: 'nexo-menu-pickup',
      index: '09',
      code: 'I',
      title: 'NEXO MENÚ & PICK-UP CACHANILLA',
      subtitle: 'Menú digital interactivo para pedidos en mesa, para llevar y Drive-Thru sin comisiones',
      description:
        'Creado para restaurantes de comida china, taquerías, barras de café de especialidad, cervecerías artesanales, food trucks y reposterías en Mexicali.',
      imageUrl: '/src/assets/images/nexo_gastronomy_pickup_mxl_1794725333268.jpg',
      features: [
        'Menú fotográfico rápido con opciones de personalización y extras por platillo',
        'Modalidad Pick-Up (Pasar a recoger con hora estimada) o pedido desde la mesa con QR/NFC',
        'Cero comisiones por pedido: el importe íntegro llega directo a tu comercio',
        'Comanda ordenada enviada al WhatsApp de caja o cocina lista para preparar',
      ],
      enabled: true,
    },
    {
      id: 'nexo-lealtad-resenas',
      index: '10',
      code: 'J',
      title: 'NEXO LEALTAD & RESEÑAS 5 ESTRELLAS',
      subtitle: 'Tarjetas de cliente frecuente digitales e impulso de reseñas en Google Maps con NFC',
      description:
        'Convierte a tus visitantes ocasionales en clientes recurrentes y facilita que dejen su opinión verificada en Google Maps con un solo toque antes de salir de tu local.',
      imageUrl: '/src/assets/images/hero_mexicali_owner_scene1_1794722862476.jpg',
      features: [
        'Expositor inteligente QR + NFC que abre directo el formulario de reseña en Google Maps',
        'Programa de recompensas, promociones de temporada o beneficios de cliente frecuente',
        'Registro de clientes para avisar de lanzamientos o paquetes especiales por WhatsApp',
        'Incremento orgánico de confianza local con opiniones reales de tus compradores',
      ],
      enabled: true,
    },
    {
      id: 'nexo-ads-launchpad',
      index: '11',
      code: 'K',
      title: 'NEXO ADS LAUNCHPAD: Tráfico Local',
      subtitle: 'Estructura de campañas en Meta, TikTok y Google conectadas a tu Mini App',
      description:
        'Conectamos tus anuncios digitales en Mexicali directamente con tu Mini App comercial para que cada clic vea tu catálogo real y se convierta en prospecto calificado.',
      imageUrl: '/src/assets/images/hero_mexicali_owner_scene2_1794722862622.jpg',
      features: [
        'Aterrizaje directo en la Mini App de tu negocio por zonas de Mexicali (Zona Dorada, San Pedro, Centro, Nuevo Mexicali)',
        'Enlaces rastreables para que el cliente entre directo a tu Mini App sin perderse en redes sociales',
        'Eliminación de chats vacíos: el prospecto llega con el producto o servicio ya elegido',
        'Optimización de conversión móvil con carga instantánea',
      ],
      clarification:
        'La inversión en pauta publicitaria se paga directamente a las plataformas (Meta/Google/TikTok) según el presupuesto que defina cada comercio.',
      enabled: true,
    },
    {
      id: 'nexo-b2b-industrial',
      index: '12',
      code: 'L',
      title: 'NEXO B2B & PROVEEDURÍA INDUSTRIAL',
      subtitle: 'Catálogos técnicos, cotizador por volumen (RFQ) y tarjetas NFC ejecutivas',
      description:
        'Solución especializada para distribuidoras, contratistas, talleres industriales, uniformes, seguridad e insumos que atienden empresas y parque industrial en Mexicali.',
      imageUrl: '/src/assets/images/auto_brakes_suspension_mexicali_1794721060712.jpg',
      features: [
        'Catálogo técnico por línea de producto con especificaciones y hojas de datos',
        'Formulario de solicitud de cotización empresarial (RFQ) por volumen o proyecto',
        'Tarjetas de presentación inteligentes NFC para ingenieros y ejecutivos de ventas',
        'Contacto directo con departamento de compras y facturación',
      ],
      enabled: true,
    },
    {
      id: 'nexo-smart-stand-360',
      index: '13',
      code: 'M',
      title: 'NEXO SMART STAND 360',
      subtitle: 'Stand publicitario físico gran formato (Roll Up) con QR real, chip NFC y PDF para imprenta',
      description:
        'Publicidad física de alto impacto diseñada para recepción, talleres, mostradores y eventos. Conecta el stand directamente con tu Mini App y genera archivos PDF 1:1 listos para producción.',
      imageUrl: '/src/assets/images/stand_char_mechanic_1797639462718.jpg',
      features: [
        'Personalización visual en vivo con 12 giros, logotipos y personaje fotográfico',
        'Controles de tamaño de impresión (60×160 hasta 100×200 cm y medidas libres)',
        'Fondos de banner intercambiables, imagen propia y guías de sangrado/corte',
        'Código QR vectorial real + chip NFC opcional para abrir tu Mini App',
        'Exportación PDF 1:1 lista para imprenta de gran formato',
      ],
      enabled: true,
    },
    {
      id: 'nexo-tienda-virtual',
      index: '14',
      code: 'N',
      title: 'Tienda Virtual NEXO',
      subtitle: 'Comercio electrónico independiente con carrito, variantes, inventario y flujo completo de compra',
      description:
        'Tienda en línea propia e independiente para negocios que buscan vender con experiencia de e-commerce profesional desde celular, tableta y computadora, totalmente aislada por marca.',
      imageUrl: '/src/assets/images/vs_hero_vereda_studio_1797971045757.jpg',
      features: [
        'Portada editorial, categorías, buscador y fichas individuales con variantes',
        'Carrito persistente con control de cantidades, existencias y cálculo automático',
        'Checkout guiado: datos del comprador, método de entrega, resumen y folio real',
        'Validación de precios, inventario y costos de envío directamente en el servidor',
        'Envío estructurado del pedido por canal configurable (WhatsApp o correo)',
      ],
      clarification:
        'Demo funcional disponible sin cobros reales; lista para conectarse a pasarela de pagos, panel por cliente y dominio propio en producción.',
      enabled: true,
    },
  ],
  demos: [
    {
      id: 'auto',
      badge: 'DEMOSTRACIÓN 1 · GIRO AUTOMOTRIZ (NEGOCIO FICTICIO)',
      name: 'AUTO SERVICE DEMO',
      categoryLabel: 'Taller Mecánico, Frenos y Climas Automotrices en Mexicali',
      tagline:
        'Especialistas en refrigeración automotriz para el calor de Mexicali, diagnóstico por escáner OBD-II y mecánica preventiva.',
      description:
        'Demostración interactiva creada por NEXO DIGITAL MEXICALI para ilustrar cómo un taller mecánico y de aire acondicionado en Mexicali presenta sus bahías de servicio, bitácora de trabajos reales y recepción de citas con datos completos del vehículo.',
      heroImage: '/src/assets/images/auto_ac_service_mexicali_1794721058955.jpg',
      schedule: 'Lun a Vie 7:30 a 18:00 hrs · Sáb 8:00 a 14:00 hrs',
      fictionalLocation:
        'Blvd. Lázaro Cárdenas #1450, Col. Industrial (Ubicación Ficticia de Demostración), Mexicali, B.C.',
      neighborhood: 'Zona Industrial / Blvd. Lázaro Cárdenas',
      mexicaliClimateNote:
        'Preparados para el verano de Mexicali (hasta 50°C): contamos con manómetros digitales de precisión, bomba de vacío industrial y sala de espera refrigerada con Wi-Fi.',
      liveStatusText: 'Taller abierto hoy · 2 bahías disponibles para diagnóstico',
      responseTimeText: 'Tiempo de respuesta en WhatsApp: ~5 min',
      coverageZones: [
        'Col. Industrial',
        'Col. Nueva',
        'Centro Cívico',
        'Villafontana',
        'Zona Dorada',
        'González Ortega',
      ],
      ownerProfile: {
        name: 'Ing. Roberto Díaz',
        role: 'Jefe de Taller y Diagnóstico Electrónico',
        message:
          'En Mexicali sabemos que quedarse sin refrigeración o con una falla eléctrica a mediodía no puede esperar. Antes de cambiar cualquier pieza, te enviamos por WhatsApp el reporte del escáner y foto de la lectura de presión.',
      },
      whatsappDemoNumber: '',
      primaryActionLabel: 'Agendar revisión en bahía de servicio',
      specialties: [
        'Mantenimiento y recarga de A/C automotriz para temperaturas extremas',
        'Diagnóstico por escáner multimarca OBD-II (Autos y Pick-ups)',
        'Servicio de frenos cerámicos ABS, discos y suspensión',
        'Afinación mayor con aceite sintético e inyección electrónica',
      ],
      categories: ['Todos', 'Climatización y Frenos', 'Diagnóstico', 'Mantenimiento'],
      catalog: [
        {
          id: 'auto-4',
          name: 'Servicio Completo de A/C Automotriz (Especial Verano MXL)',
          category: 'Climatización y Frenos',
          description:
            'Revisión de presiones en compresor con manómetro digital, vacío profundo para eliminar humedad, prueba de fugas y carga exacta de gas refrigerante R134a.',
          examplePrice: '$850 MXN (Precio de ejemplo)',
          availability: 'Entrega en 60 min',
          tag: 'Alta demanda en Mexicali',
          imageUrl: '/src/assets/images/auto_ac_service_mexicali_1794721058955.jpg',
          durationOrSpec: 'Tiempo en bahía: 50 – 60 min',
          sellingPointTooltip:
            'Enfría hasta 6°C en rejilla — calibrado para el tráfico a 48°C en Mexicali con manómetro digital.',
          includesList: [
            'Lectura de presión en alta y baja con manómetro digital',
            'Limpieza de condensador frontal para mejorar enfriamiento en semáforos',
            'Medición de temperatura en rejillas de cabina con termómetro láser',
          ],
        },
        {
          id: 'auto-3',
          name: 'Servicio de Frenos Cerámicos y Rectificado de Discos',
          category: 'Climatización y Frenos',
          description:
            'Reemplazo de balatas cerámicas de baja emisión de polvo, rectificado de discos en torno, ajuste con torquímetro y purga de líquido DOT-4.',
          examplePrice: '$1,450 MXN (Precio de ejemplo)',
          availability: 'Entrega el mismo día',
          tag: 'Incluye ajuste con torquímetro',
          imageUrl: '/src/assets/images/auto_brakes_suspension_mexicali_1794721060712.jpg',
          durationOrSpec: 'Tiempo en bahía: 1.5 a 2 hrs',
          sellingPointTooltip:
            'Frenado silencioso y sin polvo negro en rines — ajuste exacto con torquímetro y entrega hoy mismo.',
          includesList: [
            'Balatas cerámicas delanteras o traseras de alta durabilidad',
            'Inspección visual de rótulas, amortiguadores y terminales',
            'Engrasado de pernos de mordaza y prueba de frenado',
          ],
        },
        {
          id: 'auto-1',
          name: 'Diagnóstico Electrónico por Escáner Multimarca',
          category: 'Diagnóstico',
          description:
            'Lectura profunda de códigos de falla (Check Engine, ABS, Transmisión y Cuerpo de Aceleración) con envío de hoja técnica digital a tu WhatsApp.',
          examplePrice: '$450 MXN (Precio de ejemplo)',
          availability: 'Con cita previa',
          tag: 'Reporte digital en WhatsApp',
          imageUrl: '/src/assets/images/demo_auto_workshop_1794681443725.jpg',
          durationOrSpec: 'Tiempo en bahía: 30 – 45 min',
          sellingPointTooltip:
            'Recibe en tu WhatsApp la captura real de códigos OBD-II antes de autorizar cualquier reparación.',
          includesList: [
            'Escaneo de módulos electrónicos en autos nacionales e importados',
            'Prueba de voltaje de batería y carga de alternador',
            'Explicación clara de qué piezas requieren atención prioritaria',
          ],
        },
        {
          id: 'auto-2',
          name: 'Afinación Mayor con Aceite Sintético + 25 Puntos',
          category: 'Mantenimiento',
          description:
            'Cambio de aceite 100% sintético, filtros de aire y aceite, lavado de inyectores por ultrasonido y revisión del sistema de enfriamiento (radiador y anticongelante).',
          examplePrice: '$1,680 MXN (Precio de ejemplo)',
          availability: 'Disponible hoy',
          tag: '4, 6 y 8 cilindros',
          imageUrl: '/src/assets/images/demo_auto_workshop_1794681443725.jpg',
          durationOrSpec: 'Tiempo en bahía: 2 a 2.5 hrs',
          sellingPointTooltip:
            'Aceite 100% sintético para proteger tu motor del calor extremo + revisión preventiva de radiador.',
          includesList: [
            'Aceite sintético grado API SP + filtro de alto flujo',
            'Revisión de tapón de radiador, mangueras y termostato',
            'Rotación de neumáticos y calibración de presión',
          ],
        },
      ],
      gallery: [
        {
          id: 'gal-auto-1',
          imageUrl: '/src/assets/images/auto_ac_service_mexicali_1794721058955.jpg',
          title: 'Calibración de compresor A/C en Pick-up Ford Ranger',
          colonia: 'Bahía 1 · Blvd. Lázaro Cárdenas, Col. Industrial',
          timeAgo: 'Trabajo de esta semana (Demo)',
          description:
            'Lectura de presión en alta y baja con manómetro digital y vacío profundo antes de recargar refrigerante R134a, garantizando enfriamiento óptimo en cabina incluso a 48°C en los semáforos de Mexicali.',
          highlightSpec: 'Temperatura en rejilla: 6.5°C · Presión verificada',
        },
        {
          id: 'gal-auto-2',
          imageUrl: '/src/assets/images/auto_brakes_suspension_mexicali_1794721060712.jpg',
          title: 'Instalación de discos hiperventilados y balatas con torquímetro',
          colonia: 'Cliente de Centro Cívico, Mexicali',
          timeAgo: 'Trabajo reciente (Demo)',
          description:
            'Montaje de rotores ventilados y balatas cerámicas de alta disipación térmica con ajuste de torque calibrado y purga de líquido DOT-4 para frenado seguro en ciudad y carretera.',
          highlightSpec: 'Ajuste con torquímetro · Balata cerámica libre de ruido',
        },
        {
          id: 'gal-auto-3',
          imageUrl: '/src/assets/images/demo_auto_workshop_1794681443725.jpg',
          title: 'Diagnóstico electrónico de inyección y sensores OBD-II',
          colonia: 'Cliente de Col. Nueva, Mexicali',
          timeAgo: 'Bitácora de taller (Demo)',
          description:
            'Escaneo electrónico multimarca de módulos de motor, transmisión y sistema eléctrico con envío de reporte técnico en PDF y fotografías directamente al WhatsApp del propietario.',
          highlightSpec: 'Escáner OBD-II en tiempo real · Reporte por WhatsApp',
        },
      ],
      reviews: [
        {
          id: 'rev-auto-1',
          clientName: 'Marco A. Cárdenas',
          colonia: 'Col. Nueva',
          serviceName: 'Servicio A/C Automotriz',
          comment:
            'Agendé desde la Mini App en 1 minuto. Me mandaron foto de los manómetros por WhatsApp y el clima de mi pick-up quedó enfriando al cien para el calorón.',
        },
        {
          id: 'rev-auto-2',
          clientName: 'Lic. Claudia Gastélum',
          colonia: 'Zona Dorada',
          serviceName: 'Frenos Cerámicos y Escáner',
          comment:
            'Muy transparente todo. En el catálogo vi qué incluía el servicio antes de ir y me entregaron el carro a la hora acordada.',
        },
      ],
      enabled: true,
    },
    {
      id: 'floreria',
      badge: 'DEMOSTRACIÓN 2 · GIRO FLORERÍA (NEGOCIO FICTICIO)',
      name: 'FLORERÍA EXPERIENCE',
      categoryLabel: 'Taller Floral y Entregas Refrigeradas en Mexicali',
      tagline:
        'Ramos de autor, cajas de rosas de invernadero y entregas en unidad refrigerada en todo Mexicali.',
      description:
        'Demostración interactiva creada por NEXO DIGITAL MEXICALI para mostrar cómo una florería local en Mexicali exhibe su catálogo real con fotos de taller, redacta la tarjeta de dedicatoria en vivo y programa entregas a domicilio.',
      heroImage: '/src/assets/images/floreria_sunflower_bouquet_1794721061173.jpg',
      schedule: 'Lun a Sáb 8:30 a 19:30 hrs · Dom 9:30 a 15:00 hrs',
      fictionalLocation:
        'Av. Reforma #1220, Col. Nueva (Ubicación Ficticia de Demostración), Mexicali, B.C.',
      neighborhood: 'Colonia Nueva · Av. Reforma',
      mexicaliClimateNote:
        'Cuidado térmico en Mexicali: conservamos nuestra flor en cámara fría a 4°C y realizamos todas las entregas en vehículo con aire acondicionado para que tu arreglo llegue fresco.',
      liveStatusText: 'Mesa floral activa · Flor fresca recién llegada hoy',
      responseTimeText: 'Confirmación de pedido en WhatsApp: ~4 min',
      coverageZones: [
        'Col. Nueva',
        'Zona Dorada',
        'San Pedro Residencial',
        'Montecarlo',
        'Centro Cívico',
        'Cataviña',
        'Villafontana',
      ],
      ownerProfile: {
        name: 'Sofía Valenzuela',
        role: 'Diseñadora Floral Principal',
        message:
          'Cada ramo se arma al momento en nuestra mesa de trabajo. Antes de que salga el repartidor rumbo a tu colonia en Mexicali, te enviamos fotografía real de tu arreglo terminado y de la tarjeta impresa.',
      },
      whatsappDemoNumber: '',
      primaryActionLabel: 'Armar pedido floral con dedicatoria',
      specialties: [
        'Envío de foto real por WhatsApp antes de salir a ruta en Mexicali',
        'Ramos en papel coreano impermeable y cajas de terciopelo',
        'Transporte refrigerado para proteger la flor del clima de Mexicali',
        'Tarjeta de dedicatoria impresa en papel algodón sin costo extra',
      ],
      categories: ['Todos', 'Cumpleaños', 'Aniversarios', 'Ocasiones especiales'],
      catalog: [
        {
          id: 'flor-2',
          name: 'Bouquet Sol de Mexicali (Girasoles y Rosas Coral)',
          category: 'Cumpleaños',
          description:
            'Girasoles frescos de tallo grueso combinados con rosas coral, hipericum y eucalipto aromático, envueltos a mano en papel coreano bitono con listón de tela.',
          examplePrice: '$780 MXN (Precio de ejemplo)',
          availability: 'Envío hoy mismo',
          tag: 'Más pedido para cumpleaños',
          imageUrl: '/src/assets/images/floreria_sunflower_bouquet_1794721061173.jpg',
          durationOrSpec: 'Armado en 45 min · Altura 55 cm',
          sellingPointTooltip:
            'Girasoles recién cortados + foto real en tu WhatsApp antes de salir en unidad refrigerada.',
          includesList: [
            '4 girasoles seleccionados + 8 rosas coral de invernadero',
            'Sobre de nutrientes florales y guía de cuidado en clima cálido',
            'Tarjeta de dedicatoria impresa con mensaje personalizado',
          ],
        },
        {
          id: 'flor-3',
          name: 'Hatbox Terciopelo Bordeaux (24 Rosas de Invernadero)',
          category: 'Aniversarios',
          description:
            '24 rosas rojas y rosa blush de exportación montadas en caja cilíndrica de terciopelo con hidratación interna en espuma floral Oasis.',
          examplePrice: '$1,280 MXN (Precio de ejemplo)',
          availability: 'Disponible hoy',
          tag: 'Edición Aniversario',
          imageUrl: '/src/assets/images/floreria_luxury_hatbox_roses_1794721061981.jpg',
          durationOrSpec: 'Lista en 1 hora · No requiere florero',
          sellingPointTooltip:
            'Espuma floral hidratada que mantiene las 24 rosas frescas por días sin necesidad de florero.',
          includesList: [
            'Caja rígida forrada en terciopelo reutilizable',
            'Follaje fino de eucalipto dólar y astilbe',
            'Fotografía previa por WhatsApp antes de salir a entrega',
          ],
        },
        {
          id: 'flor-1',
          name: 'Arreglo Alba Imperial en Jarrón de Cerámica',
          category: 'Aniversarios',
          description:
            'Rosas blancas, delfinios azules y lilis aromáticas sobre base de cerámica artesanal esmaltada, ideal para oficina, consultorio o comedor.',
          examplePrice: '$980 MXN (Precio de ejemplo)',
          availability: 'Disponible hoy',
          tag: 'Incluye base cerámica',
          imageUrl: '/src/assets/images/demo_floreria_bouquet_1794681445047.jpg',
          durationOrSpec: 'Armado en 1 hora · Base incluida',
          sellingPointTooltip:
            'Incluye jarrón de cerámica artesanal blanca mate listo para exhibir en casa o consultorio.',
          includesList: [
            'Jarrón de cerámica blanca mate de 25 cm',
            'Rosas blancas premium de botón grande',
            'Entrega cuidadosa en unidad con aire acondicionado',
          ],
        },
        {
          id: 'flor-4',
          name: 'Centro Floral de Autor para Graduación o Evento',
          category: 'Ocasiones especiales',
          description:
            'Composición floral personalizada según la paleta de colores de tu evento, nacimiento o agradecimiento en Mexicali.',
          examplePrice: '$1,150 MXN (Precio de ejemplo)',
          availability: 'Sobre pedido (3 hrs)',
          tag: 'Colores a elección',
          imageUrl: '/src/assets/images/floreria_luxury_hatbox_roses_1794721061981.jpg',
          durationOrSpec: 'Personalizable en tonos pastel o vibrantes',
          sellingPointTooltip:
            'Diseñado al momento según tus colores favoritos con tarjeta caligráfica impresa sin costo.',
          includesList: [
            'Asesoría directa por WhatsApp para elegir flores de temporada',
            'Moño satinado y tarjeta caligráfica',
            'Programación por bloque de horario matutino o vespertino',
          ],
        },
      ],
      gallery: [
        {
          id: 'gal-flor-1',
          imageUrl: '/src/assets/images/floreria_sunflower_bouquet_1794721061173.jpg',
          title: 'Armado artesanal en mesa de Bouquet Sol de Mexicali',
          colonia: 'Taller Av. Reforma · Ruta hacia Col. Nueva',
          timeAgo: 'Hoy por la mañana (Demo)',
          description:
            'Cada ramo se diseña al momento en nuestra mesa de trabajo con girasoles de tallo grueso, rosas coral hidratadas en cámara fría a 4°C y papel coreano bitono resistente a la humedad.',
          highlightSpec: 'Hidratación en cámara fría 4°C · Foto previa en WhatsApp',
        },
        {
          id: 'gal-flor-2',
          imageUrl: '/src/assets/images/floreria_luxury_hatbox_roses_1794721061981.jpg',
          title: 'Hatbox en terciopelo Bordeaux con 24 rosas de invernadero',
          colonia: 'Entregado en San Pedro Residencial, MXL',
          timeAgo: 'Ayer (Demo)',
          description:
            'Arreglo de 24 rosas rojas y blush montadas sobre espuma floral hidratada dentro de caja cilíndrica de terciopelo, trasladado en unidad con aire acondicionado para llegar intacto.',
          highlightSpec: 'Transporte refrigerado en MXL · Incluye tarjeta impresa',
        },
        {
          id: 'gal-flor-3',
          imageUrl: '/src/assets/images/demo_floreria_bouquet_1794681445047.jpg',
          title: 'Jarrón Alba Imperial para recepción en consultorio y hogar',
          colonia: 'Entregado en Zona Dorada, Mexicali',
          timeAgo: 'Esta semana (Demo)',
          description:
            'Composición de rosas blancas premium, delfinios azules y eucalipto fresco en base de cerámica artesanal esmaltada lista para exhibirse sin necesidad de florero adicional.',
          highlightSpec: 'Base cerámica artesanal incluida · Flor de invernadero',
        },
      ],
      reviews: [
        {
          id: 'rev-flor-1',
          clientName: 'Fernanda R.',
          colonia: 'Montecarlo',
          serviceName: 'Bouquet Sol de Mexicali',
          comment:
            'Me encantó que desde la Mini App pude elegir el arreglo, escribir la dedicatoria y mandarlo a WhatsApp sin perder tiempo preguntando precios uno por uno.',
        },
        {
          id: 'rev-flor-2',
          clientName: 'Dr. Alejandro Barraza',
          colonia: 'Col. Nueva',
          serviceName: 'Hatbox Terciopelo Bordeaux',
          comment:
            'Llegaron intactas a pesar del calor de las 3 de la tarde en Mexicali. Me mandaron foto del arreglo antes de entregarlo.',
        },
      ],
      enabled: true,
    },
    {
      id: 'cake',
      badge: 'DEMOSTRACIÓN 3 · GIRO REPOSTERÍA (NEGOCIO FICTICIO)',
      name: 'CAKE EXPERIENCE',
      categoryLabel: 'Repostería Artesanal, Tartas y Pasteles de Diseño',
      tagline:
        'Pastelería fina horneada diariamente en Mexicali con ingredientes reales, cajas de degustación y cotizador de eventos.',
      description:
        'Demostración interactiva creada por NEXO DIGITAL MEXICALI para ejemplificar cómo una pastelería de autor en Mexicali muestra su vitrina del día, recibe pedidos de mostrador y captura cotizaciones con sabor, porciones y frase en pastel.',
      heroImage: '/src/assets/images/cake_mini_tarts_box_1794721063534.jpg',
      schedule: 'Mar a Sáb 10:00 a 19:30 hrs · Dom 11:00 a 16:00 hrs',
      fictionalLocation:
        'Calz. Cetys #890, Zona Dorada (Ubicación Ficticia de Demostración), Mexicali, B.C.',
      neighborhood: 'Zona Dorada · Calzada Cetys',
      mexicaliClimateNote:
        'Empaque térmico para Mexicali: todos nuestros pasteles se entregan con base rígida enfriada y caja de alta densidad que conserva firme la estructura del buttercream durante tu traslado.',
      liveStatusText: 'Vitrina lista hoy · Tartas y Cheesecake recién horneados',
      responseTimeText: 'Atención de pedidos en WhatsApp: ~6 min',
      coverageZones: [
        'Zona Dorada',
        'Calz. Cetys',
        'San Pedro',
        'Vista Hermosa',
        'Col. Nueva',
        'Los Pinos',
        'Villafontana',
      ],
      ownerProfile: {
        name: 'Chef Valeria Méndez',
        role: 'Repostera de Autor y Fundadora',
        message:
          'Horneamos con mantequilla real, vainilla natural y chocolate belga al 70%. En nuestra Mini App puedes apartar postres de vitrina para recoger hoy mismo o configurar tu pastel de evento paso a paso.',
      },
      whatsappDemoNumber: '',
      primaryActionLabel: 'Apartar de vitrina o cotizar pastel',
      specialties: [
        'Vitrina diaria lista para recoger en Calz. Cetys (Pick-up sin fila)',
        'Pasteles personalizados en buttercream de merengue suizo estable al calor',
        'Cajas de mini tartas artesanales para reuniones y regalos en Mexicali',
        'Cotizador rápido por número de invitados, sabor de pan y relleno',
      ],
      categories: ['Todos', 'Postres', 'Pasteles', 'Pedidos personalizados'],
      catalog: [
        {
          id: 'cake-2',
          name: 'Caja Artesanal de 6 Mini Tartas Gourmet',
          category: 'Postres',
          description:
            'Caja kraft con ventana y 6 tartaletas de masa sablée: 2 de ganache de chocolate 70% con frambuesa, 2 de curd de limón real con moras y 2 de merengue flameado.',
          examplePrice: '$440 MXN (Precio de ejemplo)',
          availability: 'Lista en vitrina hoy',
          tag: 'Ideal para compartir hoy',
          imageUrl: '/src/assets/images/cake_mini_tarts_box_1794721063534.jpg',
          durationOrSpec: 'Caja de 6 piezas · Entrega inmediata',
          sellingPointTooltip:
            '¡Listas en vitrina hoy! Apártalas en 1 clic por WhatsApp y recoge en Calz. Cetys sin hacer fila.',
          includesList: [
            'Fruta fresca del día (frambuesas, zarzamoras y blueberries)',
            'Caja kraft rígida lista para regalo con listón y tarjeta',
            'Puedes apartarla por WhatsApp y pasar solo a recoger',
          ],
        },
        {
          id: 'cake-4',
          name: 'Cheesecake Vasco Cremoso con Fresas Frescas',
          category: 'Postres',
          description:
            'Tarta de queso estilo San Sebastián horneada a alta temperatura con corteza caramelizada, centro ultra cremoso y coronada con fresas seleccionadas.',
          examplePrice: '$680 MXN (Precio de ejemplo)',
          availability: 'Disponible en vitrina hoy',
          tag: '10 a 12 rebanadas',
          imageUrl: '/src/assets/images/cake_basque_cheesecake_1794721064131.jpg',
          durationOrSpec: 'Diámetro 22 cm · 10 a 12 porciones',
          sellingPointTooltip:
            'Centro ultra cremoso recién horneado + placa de chocolate con tu dedicatoria sin costo extra.',
          includesList: [
            'Elaborado con mezcla de quesos artesanales y crema natural',
            'Incluye frase corta en placa de chocolate sin cargo adicional',
            'Empaque refrigerado listo para llevar a tu reunión',
          ],
        },
        {
          id: 'cake-1',
          name: 'Pastel Perla Contemporáneo (20 Porciones)',
          category: 'Pasteles',
          description:
            'Pan esponjoso de vainilla natural o chocolate con relleno de compota de frutos rojos y cobertura sedosa de merengue suizo.',
          examplePrice: '$1,180 MXN (Precio de ejemplo)',
          availability: 'Anticipación de 48 hrs',
          tag: '20 porciones generosas',
          imageUrl: '/src/assets/images/demo_cake_pastry_1794681446474.jpg',
          durationOrSpec: '20 – 22 porciones · Altura doble',
          sellingPointTooltip:
            'Merengue suizo estable al clima de Mexicali + empaque térmico rígido para traslado seguro.',
          includesList: [
            'Elección de sabor: Vainilla con frutos rojos, Red Velvet o Chocolate 70%',
            'Color de cobertura y dedicatoria superior personalizables',
            'Caja alta reforzada con instructivo de conservación',
          ],
        },
        {
          id: 'cake-3',
          name: 'Pastel de Celebración a Medida (2 Niveles · Eventos MXL)',
          category: 'Pedidos personalizados',
          description:
            'Diseño arquitectónico personalizado para bodas civiles, bautizos, XV años o aniversarios en Mexicali con elección de sabor independiente por piso.',
          examplePrice: '$2,950 MXN (Precio de ejemplo)',
          availability: 'Agenda con 7 días',
          tag: '50 a 70 invitados',
          imageUrl: '/src/assets/images/demo_cake_pastry_1794681446474.jpg',
          durationOrSpec: '50 – 70 porciones · Incluye montaje',
          sellingPointTooltip:
            'Elige un sabor distinto por piso — incluye entrega refrigerada y montaje en tu salón en Mexicali.',
          includesList: [
            'Dos sabores distintos (un sabor por cada piso del pastel)',
            'Decoración con flores naturales desinfectadas o detalles en hoja dorada',
            'Opción de entrega y montaje directo en salón de eventos en Mexicali',
          ],
        },
      ],
      gallery: [
        {
          id: 'gal-cake-1',
          imageUrl: '/src/assets/images/cake_mini_tarts_box_1794721063534.jpg',
          title: 'Cajas de 6 Mini Tartas listas en mostrador de Calz. Cetys',
          colonia: 'Mostrador Zona Dorada · Calz. Cetys, Mexicali',
          timeAgo: 'Horneado hoy (Demo)',
          description:
            'Tartaletas de masa sablée horneadas cada mañana con ganache de chocolate belga 70%, curd de limón real y frutos rojos frescos, listas para apartar desde la Mini App y recoger sin fila.',
          highlightSpec: 'Pick-up en 3 min · Caja kraft lista para regalo',
        },
        {
          id: 'gal-cake-2',
          imageUrl: '/src/assets/images/cake_basque_cheesecake_1794721064131.jpg',
          title: 'Cheesecake Vasco recién salido del horno con fresas frescas',
          colonia: 'Pedido entregado en Los Pinos, MXL',
          timeAgo: 'Ayer por la tarde (Demo)',
          description:
            'Tarta de queso estilo San Sebastián con cubierta caramelizada al horno, centro cremoso e ingredientes reales, empacada en base fría rígida para resistir el traslado en Mexicali.',
          highlightSpec: '10 a 12 rebanadas · Base térmica refrigerada',
        },
        {
          id: 'gal-cake-3',
          imageUrl: '/src/assets/images/demo_cake_pastry_1794681446474.jpg',
          title: 'Pastel de celebración en merengue suizo para aniversario',
          colonia: 'Evento en San Pedro Residencial, MXL',
          timeAgo: 'Fin de semana (Demo)',
          description:
            'Pastel personalizado de doble altura cubierto en buttercream de merengue suizo formulado para mantener su firmeza y acabado estético en salones y eventos de Mexicali.',
          highlightSpec: '20 a 70 porciones · Sabor y dedicatoria a medida',
        },
      ],
      reviews: [
        {
          id: 'rev-cake-1',
          clientName: 'Mariana G.',
          colonia: 'Los Pinos',
          serviceName: 'Caja de 6 Mini Tartas Gourmet',
          comment:
            'Vi en la Mini App que había cajas listas en vitrina, hice mi apartado por WhatsApp y solo pasé por Calz. Cetys a recogerla en 3 minutos.',
        },
        {
          id: 'rev-cake-2',
          clientName: 'Arq. Daniel Osuna',
          colonia: 'Vista Hermosa',
          serviceName: 'Cheesecake Vasco Cremoso',
          comment:
            'Las fotos del catálogo se ven tal cual te entregan el postre. Súper práctico poder elegir el sabor y la hora de recolección desde el celular.',
        },
      ],
      enabled: true,
    },
    {
      id: 'border-med',
      badge: 'DEMOSTRACIÓN 4 · TURISMO MÉDICO & FRONTERA (NEGOCIO FICTICIO)',
      name: 'DENTAL & MED BORDER DEMO',
      categoryLabel: 'Clínica Dental, Estética y Óptica Bilingüe (Mexicali – Calexico)',
      tagline:
        'Atención bilingüe ES/EN a 4 minutos de Garita Centro con precios transparentes en MXN/USD y agendamiento inmediato por WhatsApp.',
      description:
        'Demostración interactiva creada por NEXO DIGITAL MEXICALI para clínicas dentales, consultorios médicos, ópticas y centros estéticos en Zona Médica que atienden pacientes locales de Mexicali y visitantes de Calexico, El Centro, Imperial Valley y Yuma.',
      heroImage: '/src/assets/images/nexo_borderless_medical_mxl_1794725331292.jpg',
      schedule: 'Lun a Sáb 8:00 a 19:00 hrs · Atención Bilingüe (Bilingual Staff)',
      fictionalLocation:
        'Av. Reforma #420, Zona Médica / Col. Segunda Sección (A 4 cuadras de Garita Centro — Ubicación Ficticia), Mexicali, B.C.',
      neighborhood: 'Zona Médica / Garita Centro (Border District)',
      mexicaliClimateNote:
        'Ubicados a 4 minutos caminando desde la Garita Centro Calexico–Mexicali, con estacionamiento privado techado, sala climatizada y Wi-Fi de alta velocidad.',
      liveStatusText: 'Clínica abierta · Recepción bilingüe ES/EN disponible hoy',
      responseTimeText: 'Confirmación en WhatsApp (ES/EN): ~3 min',
      coverageZones: [
        'Zona Médica Madero',
        'Col. Nueva',
        'Calexico, CA',
        'El Centro, CA',
        'Yuma, AZ',
        'San Pedro / Cetys',
      ],
      ownerProfile: {
        name: 'Dra. Valeria Montaño',
        role: 'Directora Clínica · Odontología Estética y Rehabilitación (Bilingual DDS)',
        message:
          'Recibimos todos los días pacientes tanto de Mexicali como de California y Arizona. Con nuestra Mini App bilingüe ven desde su celular los tratamientos en pesos y dólares, cómo cruzar desde la garita y agendan su valoración sin llamadas internacionales.',
      },
      whatsappDemoNumber: '',
      primaryActionLabel: 'Agendar cita / Book Appointment (ES/EN)',
      specialties: [
        'Atención bilingüe Español / Inglés para pacientes de Mexicali y EE. UU.',
        'Precios transparentes en MXN y USD con recibo para seguro estadounidense',
        'Limpieza ultrasónica, blanqueamiento láser, carillas y resinas de alta estética',
        'Indicaciones paso a paso desde Garita Centro y pase médico cuando aplica',
      ],
      categories: ['Todos', 'Prevención y Estética', 'Rehabilitación', 'Paquetes Borderless'],
      catalog: [
        {
          id: 'med-1',
          name: 'Limpieza Dental Ultrasónica + Valoración Digital HD (Dental Cleaning)',
          category: 'Prevención y Estética',
          description:
            'Profilaxis completa con ultrasonido indoloro, pulido Air-Flow, cámara intraoral HD en pantalla y plan de tratamiento impreso o por WhatsApp en Español o Inglés.',
          examplePrice: '$850 MXN / $50 USD (Precio de ejemplo)',
          availability: 'Citas disponibles hoy',
          tag: 'Bilingüe ES / EN',
          imageUrl: '/src/assets/images/nexo_borderless_medical_mxl_1794725331292.jpg',
          durationOrSpec: 'Duración: 45 min · 1 sola visita',
          sellingPointTooltip:
            'A 4 min de Garita Centro — Incluye diagnóstico con cámara intraoral HD y recibo válido para seguros de EE. UU.',
          includesList: [
            'Remoción ultrasónica de sarro y pulido de manchas por café',
            'Fotografías intraorales digitales antes y después',
            'Formato de reembolso para aseguradoras de California y Arizona',
          ],
        },
        {
          id: 'med-2',
          name: 'Blanqueamiento Dental LED Clínico (Laser Teeth Whitening)',
          category: 'Prevención y Estética',
          description:
            'aclaramiento dental profesional en consultorio con gel desensibilizante de grado médico y lámpara fría LED, logrando de 3 a 5 tonos en una sola sesión.',
          examplePrice: '$2,700 MXN / $155 USD (Precio de ejemplo)',
          availability: 'Con cita previa',
          tag: 'Resultados en 1 hora',
          imageUrl: '/src/assets/images/hero_mexicali_owner_scene1_1794722862476.jpg',
          durationOrSpec: 'Duración: 60 min · Sin sensibilidad',
          sellingPointTooltip:
            'Aclara hasta 5 tonos en 1 hora con fórmula desensibilizante — ideal para pacientes locales o de fin de semana.',
          includesList: [
            'Limpieza previa superficial y protección gingival',
            '3 ciclos de activación LED con gel de baja sensibilidad',
            'Kit de mantenimiento post-tratamiento',
          ],
        },
        {
          id: 'med-3',
          name: 'Corona de Zirconia Monolítica CAD/CAM (Zirconia Crown)',
          category: 'Rehabilitación',
          description:
            'Restauración de alta resistencia y estética natural diseñada por escáner intraoral 3D sin moldes incómodos, con ajuste de precisión para pacientes fronterizos.',
          examplePrice: '$5,200 MXN / $295 USD (Precio de ejemplo)',
          availability: 'Agenda prioritaria',
          tag: 'Escáner 3D sin pasta',
          imageUrl: '/src/assets/images/hero_mexicali_owner_scene2_1794722862622.jpg',
          durationOrSpec: 'Escaneo digital 3D · Garantía escrita',
          sellingPointTooltip:
            'Escaneo 3D en 5 minutos sin pastas molestas y laboratorio exprés en Mexicali.',
          includesList: [
            'Escaneo digital 3D de alta precisión',
            'Provisional estético incluido el mismo día',
            'Zirconia multicapa translúcida de apariencia natural',
          ],
        },
      ],
      gallery: [
        {
          id: 'gal-med-1',
          imageUrl: '/src/assets/images/nexo_borderless_medical_mxl_1794725331292.jpg',
          title: 'Recepción bilingüe con soporte NEXO CONNECT en Zona Médica',
          colonia: 'Av. Reforma · A 4 cuadras de Garita Centro, Mexicali',
          timeAgo: 'Hoy en recepción (Demo)',
          description:
            'Los pacientes que cruzan desde Calexico o llegan de Mexicali acercan su teléfono al acrílico NEXO CONNECT para ver servicios en MXN/USD, conectarse al Wi-Fi o dejar su reseña en Google Maps.',
          highlightSpec: 'Atención ES/EN · Precios MXN y USD claros',
        },
        {
          id: 'gal-med-2',
          imageUrl: '/src/assets/images/hero_mexicali_owner_scene1_1794722862476.jpg',
          title: 'Confirmación de citas y seguimiento post-consulta por WhatsApp',
          colonia: 'Pacientes de Mexicali, El Centro y Yuma',
          timeAgo: 'Esta semana (Demo)',
          description:
            'Coordinación rápida de horarios, envío de ubicación exacta en Google Maps y recordatorios automáticos para que cada paciente llegue puntual a su consulta.',
          highlightSpec: 'Cero llamadas perdidas · Confirmación en 3 min',
        },
      ],
      reviews: [
        {
          id: 'rev-med-1',
          clientName: 'Michael & Sofia R.',
          colonia: 'El Centro, CA / Garita Centro',
          serviceName: 'Dental Cleaning & Whitening',
          comment:
            'We opened their bilingual Mini App before crossing the border in Calexico, checked the prices in USD, and booked via WhatsApp in 2 minutes. Super professional clinic!',
        },
        {
          id: 'rev-med-2',
          clientName: 'Lic. Claudia Verdugo',
          colonia: 'Col. Nueva, Mexicali',
          serviceName: 'Valoración y Limpieza Ultrasónica',
          comment:
            'Me encantó que desde su Mini App pude elegir el horario que me acomodaba saliendo de la oficina y al llegar solo toqué la placa NFC en recepción.',
        },
      ],
      enabled: true,
    },
  ],
  businessPlaybooks: [
    {
      id: 'playbook-turismo-medico',
      verticalName: 'Clínicas Dentales, Consultorios Médicos y Ópticas (Zona Frontera)',
      shortLabel: 'Turismo Médico y Dental',
      mexicaliZones: 'Zona Médica Reforma, Col. Nueva, Garita Centro, Garita Nuevo Mexicali y Los Algodones',
      clientPainPoint:
        'Pacientes de Calexico, El Centro, Yuma y locales preguntan precios, seguros aceptados y cómo llegar desde la línea, pero muchos se pierden si no ven información clara en español/inglés ni precios transparentes en MXN y USD.',
      recommendedPackage: 'NEXO BORDERLESS: Bilingüe ES/EN + MXN/USD',
      recommendedServiceCodes: ['G', 'H', 'J', 'D', 'C'],
      whyItWorks:
        'Combina una Mini App Bilingüe (ES/EN) con precios de referencia en Pesos y Dólares (Servicio G), agenda de valoración por WhatsApp (Servicio H), expositor NFC en recepción para reseñas de 5 estrellas en Google Maps (Servicio J) y ruta directa desde Garita Centro.',
      qrNfcApplication:
        'Expositor acrílico QR + NFC en el mostrador de recepción para que pacientes de EE. UU. y Mexicali dejen su reseña en Google Maps al salir y guarden el contacto para su próxima cita (requiere internet).',
      whatsappFollowUpTemplate:
        'Hola {contacto}, te saludamos de NEXO DIGITAL MEXICALI. Vimos el perfil de {negocio} y preparamos una propuesta con NEXO BORDERLESS (Mini App bilingüe Español/Inglés con precios MXN/USD, ruta desde Garita y agenda por WhatsApp + soporte NFC para reseñas en Google Maps). ¿Te gustaría ver cómo luce nuestra demo dental interactiva?',
      followUpStatus: 'alta_demanda',
      internalFollowUpNotes:
        'Prioridad #1 en Zona Médica, Av. Madero y Reforma. Destacar conversión de pacientes de Calexico/Imperial Valley y aumento de reseñas en Google Maps.',
      enabled: true,
    },
    {
      id: 'playbook-talleres-automotriz',
      verticalName: 'Talleres Mecánicos, Frenos, Suspensión y A/C Automotriz',
      shortLabel: 'Taller Mecánico / A/C',
      mexicaliZones: 'Blvd. López Mateos, Lázaro Cárdenas, Anáhuac, Industrial y Gómez Morín',
      clientPainPoint:
        'En temporada de calor en Mexicali el teléfono no para de sonar por diagnósticos de A/C y frenos; el mecánico pierde horas contestando precios de paquetes y enviando la ubicación por WhatsApp.',
      recommendedPackage: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      recommendedServiceCodes: ['A', 'H', 'D', 'C', 'J'],
      whyItWorks:
        'Presenta paquetes de afinación, frenos y refrigeración automotriz con lo que incluye cada servicio (Servicio A), permite agendar cita de bahía con marca/modelo del auto listo para WhatsApp (Servicio H) y posiciona el taller en Google Maps (Servicio D).',
      qrNfcApplication:
        'Tarjeta NFC para el jefe de taller y código QR en la sala de espera o nota de entrega para agendar el próximo mantenimiento preventivo.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, somos NEXO DIGITAL MEXICALI. Para {negocio} recomendamos nuestra Mini App Automotriz con catálogo de paquetes (A/C, frenos, afinación), reserva de cita con datos del vehículo por WhatsApp y optimización en Google Maps. ¿Te comparto el enlace de nuestra demostración AUTO SERVICE DEMO?',
      followUpStatus: 'prioritario_temporada',
      internalFollowUpNotes:
        'Altísima conversión antes y durante el verano cachanilla. Enfatizar ahorro de tiempo en llamadas y recepción de autos con falla ya descrita.',
      enabled: true,
    },
    {
      id: 'playbook-restaurantes-cafes',
      verticalName: 'Restaurantes, Taquerías, Cafeterías, Asaderos y Food Trucks',
      shortLabel: 'Restaurantes y Cafés',
      mexicaliZones: 'Calzada Cetys, Cuauhtémoc Norte/Sur, Aviación, Justo Sierra y Centro Cívico',
      clientPainPoint:
        'Las plataformas de reparto cobran hasta 30% de comisión incluso a clientes frecuentes que pasan a recoger (Pick-Up), y los menús en PDF son lentos e incómodos de leer en el celular.',
      recommendedPackage: 'NEXO MENÚ & PICK-UP CACHANILLA',
      recommendedServiceCodes: ['I', 'C', 'J', 'K', 'A'],
      whyItWorks:
        'Reemplaza el PDF por un menú interactivo con fotos antojables, extras configurables y carrito Pick-Up 0% comisiones directo al WhatsApp de caja (Servicio I), acompañado de soportes QR + NFC en cada mesa (Servicio C).',
      qrNfcApplication:
        'Soportes acrílicos resistentes al calor en mesas y barra de caja para abrir el menú al instante y calificar con 5 estrellas en Google Maps al pagar la cuenta.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, te escribimos de NEXO DIGITAL MEXICALI. Con NEXO MENÚ & PICK-UP CACHANILLA ayudamos a {negocio} a recibir pedidos para pasar a recoger (Pick-Up) directo en WhatsApp con 0% comisiones y menús interactivos QR + NFC en tus mesas. ¿Te gustaría ver una demostración en vivo?',
      followUpStatus: 'alta_demanda',
      internalFollowUpNotes:
        'Mostrar la calculadora de ROI con el ahorro mensual en comisiones de apps de entrega en pedidos para llevar.',
      enabled: true,
    },
    {
      id: 'playbook-reposteria-panaderia',
      verticalName: 'Pastelerías, Repostería Fina, Postres y Panaderías Artesanales',
      shortLabel: 'Repostería y Pastelerías',
      mexicaliZones: 'San Pedro, Villafontana, Montecarlo, Cataviña y toda la zona residencial',
      clientPainPoint:
        'Cotizar pasteles personalizados por DM o WhatsApp toma decenas de mensajes preguntando porciones, sabor, relleno, fecha del evento y dedicatoria.',
      recommendedPackage: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      recommendedServiceCodes: ['A', 'B', 'I', 'C', 'F'],
      whyItWorks:
        'El cliente explora el catálogo por número de porciones y sabores disponibles hoy en vitrina (Servicios A y B), o llena su solicitud de pastel personalizado lista para confirmar anticipo por WhatsApp.',
      qrNfcApplication:
        'Etiquetas QR en las cajas de pastel para recompra en próximos cumpleaños y placa NFC en vitrina principal.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, de parte de NEXO DIGITAL MEXICALI: diseñamos catálogos interactivos y Mini Apps para reposterías como {negocio}, donde tus clientes eligen sabor, tamaño y fecha de entrega y te envían el pedido listo por WhatsApp. ¿Te gustaría probar nuestra demostración CAKE EXPERIENCE?',
      followUpStatus: 'activo_prospeccion',
      internalFollowUpNotes:
        'Excelente respuesta en reposterías que quieren que el cliente entre directo a su Mini App para elegir sabor y porciones sin saturarse respondiendo chats en fin de semana.',
      enabled: true,
    },
    {
      id: 'playbook-esteticas-barberias',
      verticalName: 'Estéticas, Barberías, Estudios de Uñas, Pestañas y Spas',
      shortLabel: 'Estéticas, Barberías y Spas',
      mexicaliZones: 'Colonia Nueva, Jardines del Valle, Calzada Independencia y Plaza San Pedro',
      clientPainPoint:
        'Citas canceladas de último minuto ("no-shows"), clientas que piden fotos de trabajos por chat y tiempo perdido coordinando horarios disponibles entre estilistas.',
      recommendedPackage: 'NEXO RESERVAS & CITAS EXPRESS',
      recommendedServiceCodes: ['H', 'A', 'J', 'C', 'K'],
      whyItWorks:
        'Muestra portafolio real de trabajos, lista clara de servicios con duración aproximada y selector rápido de día/horario para confirmar cita por WhatsApp con recordatorios (Servicio H).',
      qrNfcApplication:
        'Placa QR + NFC en cada estación de espejo para que el cliente comparta su reseña en Google Maps o agende su retoque antes de salir.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, te saludamos de NEXO DIGITAL MEXICALI. Para {negocio} contamos con NEXO RESERVAS & CITAS EXPRESS: tu propia Mini App con catálogo de servicios, galería de resultados y agenda directa a WhatsApp para reducir inasistencias. ¿Cuándo podemos mostrarte cómo funciona?',
      followUpStatus: 'alta_demanda',
      internalFollowUpNotes:
        'Ofrecer paquete combinado de Mini App + Expositor NFC para espejo de recepción.',
      enabled: true,
    },
    {
      id: 'playbook-refaccionarias-autopartes',
      verticalName: 'Refaccionarias, Llanteras, Baterías y Accesorios Automotrices',
      shortLabel: 'Refaccionarias y Llanteras',
      mexicaliZones: 'Blvd. Adolfo López Mateos, Lázaro Cárdenas, Río Nuevo y González Ortega',
      clientPainPoint:
        'Talleres y clientes llaman todo el día para preguntar "¿tienes esta pieza y cuánto cuesta?"; sin un catálogo consultable, se pierden ventas frente a competidores que responden primero.',
      recommendedPackage: 'Catálogo Digital Editable',
      recommendedServiceCodes: ['B', 'E', 'L', 'C', 'D'],
      whyItWorks:
        'Organiza refacciones, acumuladores, aceites y llantas por categoría con buscador instantáneo y botón de cotización por número de parte o modelo de vehículo directo a WhatsApp (Servicios B y E).',
      qrNfcApplication:
        'Tarjetas NFC para repartidores y vendedores de mostrador, más código QR en facturas y mostrador de entrega.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, te contactamos de NEXO DIGITAL MEXICALI. Ayudamos a refaccionarias y llanteras como {negocio} a tener su Catálogo Digital Editable conectado a WhatsApp para que talleres y clientes coticen piezas en segundos con modelo y año listos. ¿Te gustaría conocer una propuesta a medida?',
      followUpStatus: 'activo_prospeccion',
      internalFollowUpNotes:
        'Enfocar en agilidad de cotización para mecánicos y público general sin saturar la línea telefónica.',
      enabled: true,
    },
    {
      id: 'playbook-florerias-boutiques',
      verticalName: 'Florerías, Tiendas de Regalos, Joyerías y Boutiques',
      shortLabel: 'Florerías y Boutiques',
      mexicaliZones: 'Reforma, Benito Juárez, Cuauhtémoc, Pino Suárez y Zona Dorada',
      clientPainPoint:
        'El comprador quiere ver fotos reales de los arreglos o prendas disponibles hoy, saber si hay envío a su colonia en Mexicali y redactar la tarjeta de dedicatoria sin confusiones.',
      recommendedPackage: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      recommendedServiceCodes: ['A', 'B', 'C', 'K', 'F'],
      whyItWorks:
        'Permite filtrar por ocasión (Aniversario, Cumpleaños, Condolencias), ver precios claros, cobertura de entrega por colonias y enviar el pedido con dedicatoria lista por WhatsApp (Servicios A y B).',
      qrNfcApplication:
        'Tarjetas de agradecimiento con QR en cada arreglo entregado para que quien recibe las flores también conozca el catálogo de la florería.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, somos NEXO DIGITAL MEXICALI. Diseñamos Mini Apps con catálogo visual para florerías y boutiques como {negocio}, facilitando pedidos con colonia de entrega y dedicatoria listos en tu WhatsApp. ¿Te gustaría explorar nuestra demo FLORERÍA EXPERIENCE?',
      followUpStatus: 'prioritario_temporada',
      internalFollowUpNotes:
        'Impulsar fuerte previo a San Valentín, Día de las Madres, graduaciones y temporada decembrina.',
      enabled: true,
    },
    {
      id: 'playbook-industrial-b2b',
      verticalName: 'Proveeduría Industrial, Maquiladoras, Ferreterías y Mayoristas B2B',
      shortLabel: 'Proveeduría Industrial B2B',
      mexicaliZones: 'Parque Industrial PIMSA, Palaco, El Vigía, Colorado y Corredor Industrial',
      clientPainPoint:
        'Compradores e ingenieros de planta necesitan consultar especificaciones técnicas, certificaciones y solicitar requisiciones (RFQ) por volumen sin depender de catálogos impresos obsoletos.',
      recommendedPackage: 'NEXO B2B & PROVEEDURÍA INDUSTRIAL',
      recommendedServiceCodes: ['L', 'B', 'G', 'C', 'E'],
      whyItWorks:
        'Digitaliza el catálogo técnico por líneas industriales, incluye formulario de cotización B2B por volumen o proyecto (Servicio L) y tarjetas NFC ejecutivas para ingenieros de ventas.',
      qrNfcApplication:
        'Tarjetas ejecutivas NFC para representantes comerciales en visitas a parques industriales de Mexicali y Calexico.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, te saludamos de NEXO DIGITAL MEXICALI. Con nuestra solución NEXO B2B & PROVEEDURÍA INDUSTRIAL equipamos a {negocio} con un catálogo técnico digital para requisiciones (RFQ) rápidas y tarjetas inteligentes NFC para tu equipo de ventas. ¿Agendamos una breve llamada?',
      followUpStatus: 'seguimiento_continuo',
      internalFollowUpNotes:
        'Alto ticket promedio; ideal para distribuidores de suministros industriales, EPP, empaque, maquinado y mantenimiento.',
      enabled: true,
    },
    {
      id: 'playbook-clima-hogar-contratistas',
      verticalName: 'Refrigeración Residencial, Paneles Solares, Contratistas e Inmobiliarias',
      shortLabel: 'Clima Residencial y Hogar',
      mexicaliZones: 'Zona Dorada, San Pedro, Gran Venecia, Sevilla y toda la mancha urbana',
      clientPainPoint:
        'Servicios de alto valor (minisplits, aislamiento térmico, paneles solares, remodelaciones) requieren proyectar máxima confianza, mostrar portafolio de obras reales en Mexicali y capturar datos de visita técnica.',
      recommendedPackage: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      recommendedServiceCodes: ['A', 'H', 'D', 'K', 'J'],
      whyItWorks:
        'Muestra galería de instalaciones verificadas por colonia en Mexicali, explica garantías y captura solicitudes de levantamiento o visita técnica con ubicación lista en WhatsApp.',
      qrNfcApplication:
        'Etiqueta QR resistente en el equipo instalado (minisplit o tablero) para que el cliente solicite su mantenimiento anual con un solo escaneo.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, de NEXO DIGITAL MEXICALI: ayudamos a empresas de climatización, energía solar y servicios residenciales como {negocio} a proyectar su portafolio de instalaciones y agendar levantamientos técnicos directo por WhatsApp. ¿Te compartimos una propuesta adaptada a tu giro?',
      followUpStatus: 'prioritario_temporada',
      internalFollowUpNotes:
        'El código QR pegado en cada minisplit instalado les garantiza recompra de mantenimientos cada año.',
      enabled: true,
    },
    {
      id: 'playbook-veterinarias-mascotas',
      verticalName: 'Clínicas Veterinarias, Estéticas Caninas, Guarderías y Pet Shops',
      shortLabel: 'Veterinarias y Pet Shops',
      mexicaliZones: 'Independencia, Anáhuac, Nuevo Mexicali, Santa Bárbara y Montecarlo',
      clientPainPoint:
        'Los dueños de mascotas preguntan constantemente horarios de baño/estética, disponibilidad de alimento o vacunas, y ubicación para urgencias.',
      recommendedPackage: 'NEXO RESERVAS & CITAS EXPRESS',
      recommendedServiceCodes: ['H', 'B', 'A', 'J', 'C'],
      whyItWorks:
        'Permite agendar baño y estética indicando raza/tamaño de la mascota (Servicio H), consultar catálogo de alimento y accesorios (Servicio B) y contactar rápido en caso de consulta médica.',
      qrNfcApplication:
        'Placa QR + NFC en mostrador para reseñas de clientes felices y código QR en el carnet de vacunación de la mascota.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, somos NEXO DIGITAL MEXICALI. Para {negocio} podemos implementar una Mini App donde tus clientes agenden estética canina o consulta veterinaria indicando los datos de su mascota y consulten tu catálogo de productos por WhatsApp. ¿Te gustaría ver cómo funciona?',
      followUpStatus: 'activo_prospeccion',
      internalFollowUpNotes:
        'Gran fidelización cuando ponen el código QR de su Mini App en los carnets de vacunación.',
      enabled: true,
    },
    {
      id: 'playbook-gimnasios-fitness',
      verticalName: 'Gimnasios, Estudios de Pilates/Yoga, CrossFit y Nutrición Deportiva',
      shortLabel: 'Gimnasios y Fitness',
      mexicaliZones: 'Calzada Cetys, Justo Sierra, Reforma, Aviación y Gómez Morín',
      clientPainPoint:
        'Los interesados piden informes de horarios de clases, planes de mensualidad e inscripciones por chat, pero se enfrían si no reciben respuesta inmediata o no entran directo a una Mini App donde puedan agendar su clase muestra.',
      recommendedPackage: 'Paquete NEXO NEGOCIO EN CRECIMIENTO',
      recommendedServiceCodes: ['A', 'H', 'K', 'C', 'F'],
      whyItWorks:
        'El cliente entra directo a la Mini App del gimnasio para consultar horarios actualizados, planes de membresía transparentes, instalaciones y botón directo para reservar su clase muestra por WhatsApp.',
      qrNfcApplication:
        'Soporte QR + NFC en recepción para check-in informativo, compra de suplementos/bebidas y reseñas en Google Maps.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, te escribimos de NEXO DIGITAL MEXICALI. Diseñamos Mini Apps para centros fitness y estudios como {negocio} donde los interesados consultan planes, horarios de clases y reservan su clase muestra directo a tu WhatsApp. ¿Te gustaría conocer los detalles?',
      followUpStatus: 'activo_prospeccion',
      internalFollowUpNotes:
        'Dirigir todo el flujo de prospectos y mostrador NFC directamente a la Mini App del estudio.',
      enabled: true,
    },
    {
      id: 'playbook-despachos-servicios-profesionales',
      verticalName: 'Despachos Contables, Abogados, Seguros, Aduanas y Consultoría Bilingüe',
      shortLabel: 'Despachos y Consultoría',
      mexicaliZones: 'Centro Cívico, Reforma, Madero, Calzada Cetys y Garita Comercial',
      clientPainPoint:
        'Tarjetas de presentación impresas que terminan guardadas en un cajón y páginas web estáticas que no explican claramente las áreas de práctica ni facilitan agendar una asesoría inicial.',
      recommendedPackage: 'NEXO CONNECT: QR + NFC',
      recommendedServiceCodes: ['C', 'A', 'H', 'G', 'D'],
      whyItWorks:
        'Cada socio o asesor cuenta con su Tarjeta Inteligente NFC conectada a la Mini App corporativa del despacho (bilingüe si atienden comercio exterior o clientes en EE. UU.), con agenda de consulta y requisitos previos.',
      qrNfcApplication:
        'Tarjetas ejecutivas NFC personalizadas por socio/agente y placa NFC en sala de juntas.',
      whatsappFollowUpTemplate:
        'Hola {contacto}, te saludamos de NEXO DIGITAL MEXICALI. Equipamos a despachos y firmas profesionales como {negocio} con Tarjetas Inteligentes NFC y Mini Apps corporativas con agenda de asesorías por WhatsApp. ¿Te gustaría conocer una demostración para tu equipo?',
      followUpStatus: 'seguimiento_continuo',
      internalFollowUpNotes:
        'Excelente puerta de entrada vendiendo primero el kit de tarjetas ejecutivas NFC + Mini App del despacho.',
      enabled: true,
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      category: 'General',
      question: '¿Qué diferencia existe entre una Mini App de NEXO y una página web tradicional?',
      answer:
        'Una página web tradicional suele tener múltiples secciones extensas pensadas para escritorio. Una Mini App Comercial de NEXO está diseñada específicamente para que el cliente entre en segundos desde su teléfono al escanear tu código QR, acercar su celular a tu tarjeta o soporte NFC en mostrador, desde Google Maps o por enlace directo en WhatsApp, enfocándose en tu catálogo, horarios, ubicación y pedido inmediato.',
    },
    {
      id: 'faq-2',
      category: 'Conectividad',
      question: '¿Para qué sirve NFC y qué necesita el cliente en su teléfono?',
      answer:
        'NFC permite acercar un teléfono compatible a una tarjeta o etiqueta física en tu mostrador para abrir automáticamente el enlace de tu Mini App o catálogo digital. Tanto el código QR como NFC abren un enlace web, por lo que el teléfono requiere conexión a internet (datos móviles o Wi-Fi) para mostrar el contenido.',
    },
    {
      id: 'faq-3',
      category: 'Inversión',
      question: '¿Cuánto cuesta implementar una solución de NEXO DIGITAL?',
      answer:
        'El precio depende de las características específicas que necesite tu negocio (por ejemplo, número de productos en catálogo, accesorios QR/NFC o integración de asistente virtual). Podemos conocer tus necesidades y preparar una propuesta personalizada.',
    },
    {
      id: 'faq-4',
      category: 'Google',
      question: '¿El servicio de Google Business Profile garantiza aparecer en primer lugar en Google?',
      answer:
        'No. Ningún proveedor serio puede garantizar posiciones fijas en Google, ya que los resultados dependen de la ubicación del usuario y los algoritmos del buscador. Nuestro trabajo consiste en configurar y optimizar profesionalmente tu información comercial, horarios, fotografías y ubicación para que tu perfil esté completo y confiable.',
    },
  ],
  educationalTopics: [
    {
      id: 'edu-1',
      number: '01',
      title: '¿Qué es una Mini App Comercial?',
      summary:
        'Es una aplicación web ligera optimizada para teléfonos inteligentes que reúne en una sola pantalla la identidad de tu negocio, tus servicios o catálogo, ubicación, horarios y contacto directo sin que el cliente tenga que instalar nada ni distraerse en redes sociales.',
      mexicaliExample:
        'Ejemplo en Mexicali: En una estética o barbería en Colonia Nueva, el cliente entra directo a la Mini App del negocio (acercando su teléfono al soporte NFC/QR en mostrador, desde Google Maps o mediante su enlace directo en WhatsApp); en 2 segundos revisa los servicios disponibles y toca un botón que envía un mensaje listo por WhatsApp para agendar su cita.',
      keyTakeaways: [
        'El cliente entra directo a la Mini App de tu negocio sin distracciones',
        'No ocupa memoria en el teléfono y funciona en iPhone y Android',
        'Se actualiza al instante cuando cambian tus servicios, promociones o precios',
      ],
    },
    {
      id: 'edu-2',
      number: '02',
      title: '¿Qué es un Catálogo Digital Interactivo?',
      summary:
        'A diferencia de mandar archivos PDF pesados o decenas de fotos sueltas por chat, un catálogo digital organiza tus productos por categorías con fotografía, descripción, disponibilidad y botón para armar una solicitud de pedido.',
      mexicaliExample:
        'Ejemplo en Mexicali: Una refaccionaria o ferretería local organiza sus productos por categoría para que talleres y clientes consulten especificaciones y soliciten cotización exacta sin esperar en línea telefónica.',
      keyTakeaways: [
        'Búsqueda y filtrado rápido por categorías',
        'Precios y estados de disponibilidad editables',
        'El cliente envía su consulta con el nombre exacto del artículo',
      ],
    },
    {
      id: 'edu-3',
      number: '03',
      title: 'Diferencia entre Código QR y Tecnología NFC',
      summary:
        'Ambos métodos conectan el mundo físico con tu espacio digital abriendo un enlace web en el teléfono (requieren conexión a internet), pero se activan de forma distinta según el momento de atención.',
      mexicaliExample:
        'Ejemplo en Mexicali: En el mostrador de una cafetería o consultorio, el cliente puede escanear el código QR a distancia con su cámara o simplemente acercar su teléfono a la placa NFC para guardar tu contacto y ver el menú.',
      keyTakeaways: [
        'Código QR: se escanea con la cámara desde carteles, menús, empaques o vitrinas',
        'NFC: funciona por proximidad acercando el teléfono a una tarjeta o acrílico inteligente',
        'Ambos dirigen al mismo espacio digital actualizado sin necesidad de reimprimir papelería',
      ],
    },
    {
      id: 'edu-4',
      number: '04',
      title: '¿Cómo ayuda la Inteligencia Artificial a un comercio local?',
      summary:
        'Un asistente virtual bien configurado responde dudas frecuentes sobre tus servicios, horarios y catálogo en cualquier momento, orienta al comprador según lo que busca y recopila sus datos antes de pasarlo a tu WhatsApp.',
      mexicaliExample:
        'Ejemplo en Mexicali: Cuando un cliente escribe un domingo por la noche preguntando por un pastel personalizado, el asistente le informa los tiempos de anticipación, pregunta cuántas porciones necesita y deja lista la solicitud para el lunes.',
      keyTakeaways: [
        'Atención inmediata a preguntas frecuentes las 24 horas',
        'Respuestas basadas únicamente en la información real de tu negocio',
        'Filtro previo que ahorra tiempo al propietario y mejora la atención',
      ],
    },
    {
      id: 'edu-5',
      number: '05',
      title: 'Google Business Profile y Presencia Local',
      summary:
        'Es la ficha oficial que aparece cuando alguien busca tu giro o el nombre de tu negocio en Google y Google Maps. Mantenerla completa ayuda a que el cliente sepa cómo llegar, a qué hora abres y qué ofreces.',
      mexicaliExample:
        'Ejemplo en Mexicali: Un taller de aire acondicionado automotriz con horarios de verano actualizados, fotografías reales de su taller y enlace directo a su Mini App genera mucha mayor confianza que un perfil vacío.',
      keyTakeaways: [
        'Ubicación precisa para navegación en Google Maps',
        'Horarios y fotografías reales que transmiten formalidad',
        'Enlace directo hacia tu Mini App comercial para convertir búsquedas en clientes',
      ],
    },
    {
      id: 'edu-6',
      number: '06',
      title: 'Comercio Transfronterizo: Cómo captar clientes de Calexico y Valle Imperial',
      summary:
        'En una ciudad fronteriza como Mexicali, presentar tus servicios en español e inglés con precios de referencia en pesos y dólares elimina la principal barrera de desconfianza para visitantes de California y Arizona.',
      mexicaliExample:
        'Ejemplo en Mexicali: Una clínica dental o restaurante en Zona Médica o Centro Cívico comparte su Mini App NEXO BORDERLESS; el visitante de El Centro o Yuma revisa precios en USD, abre la ruta desde la garita en Google Maps y agenda por WhatsApp.',
      keyTakeaways: [
        'Información clara en Español e Inglés desde el mismo enlace',
        'Precios transparentes en MXN y USD configurables por el negocio',
        'Ubicación directa desde Garita Centro y Garita Nuevo Mexicali',
      ],
    },
  ],
  modules: {
    services: true,
    growthPackage: true,
    demosLab: true,
    nexoAi: true,
    education: true,
    leadCapture: true,
  },
  aiKnowledgeNotes:
    'ACTÚA COMO: Consultor Senior de Growth Marketing, Retorno de Inversión (ROI) y Competitividad Comercial especializado en el mercado de Mexicali, Baja California. PROHIBIDO responder como chatbot genérico: cada respuesta debe estructurarse como una asesoría ejecutiva enfocada en rentabilidad, diferenciación frente a la competencia local en Mexicali y recuperación rápida de la inversión (14 a 25 días). PILARES DE CONSULTORÍA: (1) MATEMÁTICA DE ROI Y FLUJO DE CAJA: demuestra con números cómo se paga solo el sistema subiendo +25% a +35% el ticket promedio mediante Combos Gancho (Módulo B), ahorrando el 30% de comisiones de apps de reparto con pedidos Pick-Up directos a WhatsApp (Módulos E + I), o recuperando la inversión con 1 a 8 clientes adicionales al mes. (2) COMPETITIVIDAD Y DOMINIO HIPERLOCAL EN MEXICALI: adapta la estrategia al corredor del negocio (Zona Dorada/Cetys, Col. Nueva/Zona Médica a 5 min de Garita Centro, Blvd. Lázaro Cárdenas, San Pedro, Nuevo Mexicali), al clima extremo de 50°C (Pick-Up express sin bajarse del auto y reservas sin filas) y al mercado fronterizo de Calexico, Imperial Valley y Yuma en USD (Módulo G: NEXO BORDERLESS). (3) AUTORIDAD 5★ EN GOOGLE MAPS: prescribe el sistema físico-digital NEXO CONNECT (Placa NFC + QR con Filtro Inteligente de Reputación: 4★–5★ van a Google Maps para superar a competidores locales; 1★–3★ van a Buzón Privado de Gerencia). Paquete estrella: NEXO NEGOCIO EN CRECIMIENTO (Módulos A–N, incluyendo NEXO SMART STAND 360 y Tienda Virtual NEXO). Nunca inventes precios no autorizados ni promesas irreales.',
  miniAppMasterStyle: {
    styleName: 'Arquitectura iOS 27 Liquid Glass · Cian & Titanio Cromo',
    layoutDensity: 'editorial-2col',
    cardTheme: 'obsidian-gold',
    showQuickInlineEditBar: true,
    showIncludesChecklist: true,
    showDurationOrSpec: true,
    showWhatsappLivePreview: true,
    seasonalPaletteId: 'ejecutivo-azul',
    primaryAccentHex: '#0284C7',
    secondaryAccentHex: '#0EA5E9',
  },
};
