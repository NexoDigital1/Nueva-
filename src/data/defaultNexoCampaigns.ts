import type { NexoCampaign, NexoCampaignsState } from '../types/campaigns.ts';

export function createDefaultNexoCampaignsState(
  officialWhatsapp = '686 281 3710'
): NexoCampaignsState {
  const now = new Date().toISOString();
  const waClean = officialWhatsapp.replace(/\D/g, '') || '6862813710';

  const campaigns: NexoCampaign[] = [
    {
      id: 'cmp-meta-mxl-comercio',
      name: 'Meta Ads · Negocios Locales Mexicali',
      channel: 'meta_ads',
      status: 'activa',
      objective: 'Atraer dueños de negocios que hoy pierden ventas respondiendo inbox manual.',
      targetSection: 'catalogo-commerce-360',
      storeSlug: 'nexo-store',
      utmSource: 'meta',
      utmMedium: 'paid_social',
      utmCampaign: 'nexo_meta_mexicali_miniapp',
      audienceNote: 'Mexicali (radio 5–7 km: Zona Dorada, Col. Nueva, Lázaro Cárdenas) · Dueños/emprendedores 24–55 años.',
      dailyBudgetNote: '$100 – $200 MXN/día (probar 5 días y pausar anuncio más débil).',
      headline: 'Tu negocio de Mexicali en el celular del cliente en 3 segundos',
      primaryCopy:
        '¿Sigues contestando "precio" y "mándame fotos" todo el día por inbox? Con tu Mini App Comercial NEXO tus clientes ven tu catálogo con fotos reales, variantes y precios MXN/USD, arman su pedido y te lo envían listo a tu WhatsApp con 0% de comisiones. Toca el enlace y prueba la demo en vivo.',
      videoHookScript:
        '[0-3s] Toma en celular abriendo la Mini App al instante: "Así compran en 3 segundos en Mexicali sin mandarte 20 mensajes."\n[3-10s] Desliza tarjetas del catálogo y abre una ficha con colores/tallas y botón de carrito.\n[10-15s] Muestra el pedido armado llegando a WhatsApp: "Pide el demo para tu negocio tocando aquí abajo."',
      ctaLabel: 'Probar Demo en Vivo',
      whatsappMessage: `Hola NEXO, vi su anuncio de Mini Apps en Mexicali y quiero ver cómo se vería mi negocio (${waClean}).`,
      metrics: { visits: 0, leads: 0, whatsappClicks: 0 },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cmp-tiktok-reels-3seg',
      name: 'TikTok / Reels · Demo Visual 3 Segundos',
      channel: 'tiktok_reels',
      status: 'activa',
      objective: 'Alcance orgánico y tráfico calificado mostrando las demos interactivas reales.',
      targetSection: 'demostraciones',
      utmSource: 'tiktok',
      utmMedium: 'organic_video',
      utmCampaign: 'nexo_reels_demo_3seg',
      audienceNote: 'Comercios locales, restaurantes, barberías, boutiques, florerías y talleres en Mexicali.',
      dailyBudgetNote: 'Orgánico ($0) · 3 videos/semana · reutilizar en Instagram Reels y estados de WhatsApp.',
      headline: 'Mira cómo cambia un negocio cuando deja el PDF y usa una Mini App',
      primaryCopy:
        'Adiós menús borrosos y catálogos pesados en PDF. Desliza, elige talla o combo y cierra la venta directo en WhatsApp sin instalar nada. Prueba los ejemplos reales de Mexicali en el enlace de mi perfil.',
      videoHookScript:
        '[0-3s] "Si tu catálogo todavía es un PDF pesado, estás perdiendo clientes en el celular."\n[3-9s] Pantalla dividida o grabación directa en Modo Reels deslizando productos.\n[9-15s] "Esto abre en 2 segundos desde QR, NFC o Instagram. Entra al link del perfil y pruébalo tú mismo."',
      ctaLabel: 'Ver Demos Interactivas',
      whatsappMessage: 'Hola NEXO, vi su video de Reels/TikTok y quiero probar el catálogo digital para mi giro.',
      metrics: { visits: 0, leads: 0, whatsappClicks: 0 },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cmp-whatsapp-seguimiento',
      name: 'WhatsApp Directo · Seguimiento a Prospectos',
      channel: 'whatsapp',
      status: 'activa',
      objective: 'Convertir contactos fríos o referidos enviando una demo navegable sin presionar.',
      targetSection: 'catalogo-commerce-360',
      storeSlug: 'nexo-store',
      utmSource: 'whatsapp',
      utmMedium: 'direct_message',
      utmCampaign: 'nexo_whatsapp_seguimiento',
      audienceNote: 'Negocios contactados por WhatsApp, referidos locales y visitas previas.',
      dailyBudgetNote: 'Orgánico ($0) · Enviar máximo 10–15 mensajes personalizados al día.',
      headline: 'Te comparto un ejemplo real de cómo se ve una Mini App comercial',
      primaryCopy:
        '¡Hola! Te dejo este ejemplo interactivo para que veas desde tu celular cómo un cliente recorre tu catálogo, elige variantes y manda el pedido listo a tu WhatsApp. Sin instalar apps ni pagar comisiones.',
      videoHookScript:
        'Tip de envío: envía primero una nota de voz breve (10–15 s) mencionando el nombre del negocio y justo después pega este enlace medible.',
      ctaLabel: 'Abrir Catálogo Demo',
      whatsappMessage: 'Hola, ya abrí el ejemplo de la Mini App comercial y me interesa cotizarla para mi negocio.',
      metrics: { visits: 0, leads: 0, whatsappClicks: 0 },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cmp-qr-nfc-networking',
      name: 'QR / NFC Oficial · Tarjeta y Mostrador',
      channel: 'qr_nfc',
      status: 'activa',
      objective: 'Medir cuántas personas escanean tu tarjeta física QR o acercan su teléfono al NFC.',
      targetSection: 'simulador-nfc',
      utmSource: 'qr_nfc',
      utmMedium: 'offline_card',
      utmCampaign: 'nexo_qr_nfc_presencial',
      audienceNote: 'Reuniones presenciales, networking en Mexicali, ferias y demostraciones en mostrador.',
      dailyBudgetNote: 'Impresión única (usa la Vista de Impresión del QR Oficial).',
      headline: 'Escanea o acerca tu celular y prueba NEXO en vivo',
      primaryCopy:
        'Sin buscar usuarios ni instalar aplicaciones: el cliente escanea tu QR o toca la placa NFC y entra directo a tu Mini App comercial en 2 segundos.',
      videoHookScript:
        'Frase en persona: "En vez de darte una tarjeta de papel que se pierde, acerca tu celular aquí y te llevas el ejemplo vivo en tu pantalla."',
      ctaLabel: 'Probar QR + NFC',
      whatsappMessage: 'Hola NEXO, escaneé tu tarjeta QR/NFC y quiero agendar una demo rápida para mi negocio.',
      metrics: { visits: 0, leads: 0, whatsappClicks: 0 },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cmp-google-local-mxl',
      name: 'Google Perfil Local · Búsqueda Mexicali',
      channel: 'google',
      status: 'borrador',
      objective: 'Captar dueños que buscan activamente catálogo digital, menú QR o página web en Mexicali.',
      targetSection: 'propuesta',
      utmSource: 'google',
      utmMedium: 'organic_local',
      utmCampaign: 'nexo_google_perfil_mxl',
      audienceNote: 'Búsquedas en Google Maps / Search en Mexicali con intención inmediata.',
      dailyBudgetNote: 'Orgánico en Perfil de Negocio de Google ($0) · Publicar 1 actualización semanal.',
      headline: 'Mini Apps Comerciales, Catálogos Digitales y Placas NFC en Mexicali',
      primaryCopy:
        'Moderniza tu negocio en Mexicali con una Mini App rápida, catálogo editable con fotos y variantes, QR + NFC para mostrador y pedidos directo a tu WhatsApp. Solicita una demo visual sin compromiso.',
      videoHookScript:
        'Publicación semanal: sube una captura limpia de la ficha del catálogo en celular + foto real de placa NFC en mostrador y enlaza al botón "Solicitar propuesta".',
      ctaLabel: 'Solicitar Propuesta',
      whatsappMessage: 'Hola NEXO, los encontré en Google y quiero cotizar una Mini App comercial en Mexicali.',
      metrics: { visits: 0, leads: 0, whatsappClicks: 0 },
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    version: 1,
    campaigns,
    updatedAt: now,
  };
}
