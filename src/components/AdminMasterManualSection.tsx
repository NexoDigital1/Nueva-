import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Edit3,
  KeyRound,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';

export type AdminTabKey =
  | 'general'
  | 'modulos'
  | 'giros'
  | 'demos'
  | 'educacion'
  | 'ia'
  | 'prospectos'
  | 'whatsapp-builder'
  | 'sales-projection'
  | 'pwa-config'
  | 'brand-themes'
  | 'manual-uso';

interface AdminMasterManualSectionProps {
  onNavigateToTab: (tab: AdminTabKey) => void;
}

interface FeatureGuideItem {
  id: string;
  number: string;
  category: 'ventas' | 'diseno' | 'ia' | 'crm';
  categoryLabel: string;
  title: string;
  locationInApp: string;
  summary: string;
  howToUseSteps: string[];
  howToEditSteps: string[];
  targetAdminTab: AdminTabKey;
  targetAdminTabLabel: string;
  proTipMexicali: string;
}

const MASTER_FEATURE_GUIDES: FeatureGuideItem[] = [
  {
    id: 'portada-video-textos',
    number: '01',
    category: 'diseno',
    categoryLabel: 'Diseño y Textos Principales',
    title: 'Portada Principal (Hero), Video, Eslogan y WhatsApp Oficial',
    locationInApp: 'Inicio de la página (#inicio) y barra superior / pie de página',
    summary:
      'Es la primera impresión de NEXO DIGITAL MEXICALI: incluye el titular principal, el video o imagen de demostración, tu número oficial de WhatsApp (686 281 3710) y el correo de contacto.',
    howToUseSteps: [
      'Al mostrar la página a un cliente en Mexicali, usa los botones superiores "Web" y "Móvil" para enseñarle cómo se ve la plataforma en computadora o celular.',
      'Haz clic en "Explorar Demos" o "Conocer NEXO AI" para llevar al cliente directo a la demostración de su giro.',
      'Todos los botones de WhatsApp de la página usan automáticamente el número oficial que tengas guardado.',
    ],
    howToEditSteps: [
      'En este Panel Privado, abre la pestaña "1. Portada y Secciones".',
      'Cambia libremente el Nombre de Marca, Eslogan, Titular Principal, Subtítulo, Número de WhatsApp Oficial o URL de la imagen/video de portada.',
      'También puedes encender o apagar secciones completas con los interruptores (Servicios, Paquete Prioritario, Demos, NEXO AI, Educación, Formulario) y presionar "Guardar Cambios" arriba a la derecha.',
    ],
    targetAdminTab: 'general',
    targetAdminTabLabel: 'Ir a 1. Portada y Secciones',
    proTipMexicali:
      'Si cambias de número de WhatsApp de ventas, solo actualízalo en "1. Portada y Secciones" y se actualizará automáticamente en todas las Mini Apps, tarjetas y botones de la plataforma.',
  },
  {
    id: 'colores-temas-marca',
    number: '02',
    category: 'diseno',
    categoryLabel: 'Diseño y Textos Principales',
    title: 'Temas de Marca, Colores de Temporada y Modo Oscuro / Claro',
    locationInApp: 'Toda la plataforma + Barra "Nuestro Control" + Pestaña 11',
    summary:
      'Permite cambiar los colores primarios y secundarios de toda la plataforma y de las Mini Apps en 1 clic (Oro Ejecutivo, Azul Cian, Navidad, Mes Patrio, Buen Fin, San Valentín o cualquier Color Libre).',
    howToUseSteps: [
      'Para cambiar colores frente a un cliente o en una fecha especial, desbloquea "Nuestro Control" arriba en la página con la clave privada 794613.',
      'Toca cualquiera de los botones de temporada (ej. Clásico Oro, Ejecutivo Azul, Navidad) o elige un color libre con los selectores "Primario" y "Secundario".',
      'Cuando termines, toca el botón verde "Dejar Limpio para Cliente" para ocultar las barras de edición.',
    ],
    howToEditSteps: [
      'En este Panel Privado, entra a la pestaña "11. Temas de Marca".',
      'Elige una paleta predefinida o selecciona tus códigos de color HEX primario y secundario, escribe un mensaje de temporada opcional y haz clic en "Guardar Tema de Marca en Servidor".',
      'En "1. Portada y Secciones" también puedes activar el Modo de Alto Contraste para lectura bajo el sol intenso de Mexicali.',
    ],
    targetAdminTab: 'brand-themes',
    targetAdminTabLabel: 'Ir a 11. Temas de Marca',
    proTipMexicali:
      'Cuando visites un negocio, pon los colores del logotipo de ese cliente con el selector "Color Libre" antes de mostrarle la pantalla; ver su propio color aumenta el cierre de venta.',
  },
  {
    id: 'previsualizador-vivo-miniapp-nfc',
    number: '03',
    category: 'ventas',
    categoryLabel: 'Herramientas de Venta en Vivo',
    title: 'Previsualizador en Vivo: Mini App + Placa NFC con el Nombre del Cliente',
    locationInApp: 'Debajo de la portada ("Escribe el nombre de tu negocio...")',
    summary:
      'La herramienta #1 para enamorar a un dueño de negocio en 10 segundos: escribes el nombre de su negocio, eliges su giro y al instante aparece su Mini App en un iPhone + su Placa Acrílica NFC grabada con su nombre.',
    howToUseSteps: [
      'Pídele al cliente el nombre de su negocio y escríbelo en la caja (o dicta con el micrófono).',
      'Selecciona su giro (Restaurante, Estética/Barbería, Taller A/C, Clínica Dental, Florería o Tienda) y su colonia en Mexicali.',
      'Presiona el botón "Simular Toque NFC en Placa": sonará el tono de confirmación tipo Apple Pay y el cliente verá cómo se abre su negocio al acercar el celular.',
      'Haz clic en "Solicitar esta Mini App + Placa NFC" para enviar sus datos directo al formulario de cierre.',
    ],
    howToEditSteps: [
      'Los precios base, textos del paquete ($2,950 MXN) y el WhatsApp al que se envían las solicitudes se editan en la pestaña "1. Portada y Secciones".',
      'Los catálogos completos de demostración por giro se editan en la pestaña "4. Demos".',
    ],
    targetAdminTab: 'demos',
    targetAdminTabLabel: 'Ir a 4. Demos',
    proTipMexicali:
      'Activa siempre el sonido de tu celular o tablet al presionar "Simular Toque NFC en Placa" para que el cliente escuche el "bip" de lectura NFC.',
  },
  {
    id: 'placa-nfc-ntag215',
    number: '04',
    category: 'ventas',
    categoryLabel: 'Herramientas de Venta en Vivo',
    title: 'Placa Inteligente NEXO CONNECT (QR + NFC) y Panel Técnico NTAG215',
    locationInApp: 'Sección NEXO CONNECT y Sección Paquete Prioritario (#paquete)',
    summary:
      'Muestra la placa física de mostrador con efecto metálico al pasar el cursor, botón "Test NFC Handshake", guía visual de dónde acercar el iPhone/Android y panel lateral oculto con especificaciones técnicas del chip NTAG215.',
    howToUseSteps: [
      'Presiona el botón "Test NFC Handshake" dentro de la tarjeta para demostrar la animación de escaneo y verificación en vivo.',
      'Presiona "Abrir guía visual NFC" para enseñar en qué parte exacta del iPhone (borde superior) o Android (centro trasero) se acerca la placa.',
      'Si un cliente técnico pregunta por la seguridad del chip, presiona el botón "Info" dentro de la placa: se deslizará desde la derecha el panel técnico con los datos del chip NXP NTAG215 y bloqueo anti-clonación.',
    ],
    howToEditSteps: [
      'En la pestaña "1. Portada y Secciones", desplázate a "Encabezados de Secciones y Textos de NEXO CONNECT".',
      'Ahí puedes editar el título, subtítulo, explicación del QR, explicación del NFC, nota técnica y la imagen de la placa.',
    ],
    targetAdminTab: 'general',
    targetAdminTabLabel: 'Ir a 1. Portada y Secciones',
    proTipMexicali:
      'El panel técnico del botón "Info" permanece oculto para no confundir a clientes sencillos, pero te da respaldo total cuando hablas con ingenieros o encargados de TI.',
  },
  {
    id: 'catalogo-12-servicios',
    number: '05',
    category: 'ventas',
    categoryLabel: 'Herramientas de Venta en Vivo',
    title: 'Catálogo de 12 Soluciones y Módulos Digitales (Módulos A – L)',
    locationInApp: 'Sección Soluciones (#soluciones)',
    summary:
      'Presenta los 12 servicios modulares de NEXO DIGITAL (Mini App, Catálogo Editable, Placa NFC, Google Maps, Pedidos WhatsApp, Reservas, Tarjeta Digital, Reseñas 5★, Menú Pick-Up, etc.).',
    howToUseSteps: [
      'Usa los filtros superiores (Esenciales, Frontera MX/USD, Captación Local, Crecimiento) para mostrar solo los módulos que le interesan al cliente.',
      'Haz clic en "Cotizar esta solución" en cualquier tarjeta para pre-llenar el formulario de contacto con ese servicio.',
    ],
    howToEditSteps: [
      'En este Panel Privado, abre la pestaña "2. Servicios".',
      'En cada uno de los 12 servicios puedes editar su código, título, subtítulo, descripción, imagen, lista de beneficios (features) o desactivarlo con la casilla "Habilitado" si temporalmente no deseas ofrecerlo.',
      'Al terminar, haz clic en "Guardar Cambios".',
    ],
    targetAdminTab: 'modulos',
    targetAdminTabLabel: 'Ir a 2. Servicios',
    proTipMexicali:
      'Estos mismos servicios habilitados son los que consulta automáticamente la herramienta getServicesCatalog() del Agente NEXO AI al armar propuestas.',
  },
  {
    id: 'paquete-negocio-crecimiento',
    number: '06',
    category: 'ventas',
    categoryLabel: 'Herramientas de Venta en Vivo',
    title: 'Paquete Estrella: NEXO NEGOCIO EN CRECIMIENTO ($2,950 MXN)',
    locationInApp: 'Sección Paquete (#paquete)',
    summary:
      'Tu oferta llave en mano más vendida: muestra los 3 entregables visuales, la garantía de entrega en 5 días, 0% comisiones mensuales y la lista de todo lo que incluye.',
    howToUseSteps: [
      'Cuando el cliente pregunte "¿Cuánto cuesta empezar?", llévalo a la sección "Paquete" en el menú superior.',
      'Muéstrale que es un pago único sin rentas mensuales ni comisiones por pedido y presiona "Solicitar este paquete".',
    ],
    howToEditSteps: [
      'En este Panel Privado, abre la pestaña "1. Portada y Secciones" y baja hasta el bloque "Paquete Prioritario (NEXO NEGOCIO EN CRECIMIENTO)".',
      'Ahí puedes cambiar el título del paquete, subtítulo, textos explicativos, nota de precio/promoción, y agregar o quitar puntos de la lista de entregables.',
    ],
    targetAdminTab: 'general',
    targetAdminTabLabel: 'Ir a 1. Portada y Secciones',
    proTipMexicali:
      'Puedes actualizar la nota de precio para campañas especiales (ej. "Promoción Mexicali Verano 50°C" o "Especial Buen Fin") en segundos.',
  },
  {
    id: 'laboratorio-demos-interactivas',
    number: '07',
    category: 'ventas',
    categoryLabel: 'Herramientas de Venta en Vivo',
    title: 'Laboratorio de Mini Apps Interactivas y Estudio Editable en Vivo',
    locationInApp: 'Sección Demos (#demos) y Modal Interactivo de Mini App',
    summary:
      'Permite abrir Mini Apps completas y funcionales por giro (Taller A/C, Florería, Repostería, Restaurante, Estética, Consultorio) donde el cliente puede agregar productos al carrito y simular un pedido real a WhatsApp.',
    howToUseSteps: [
      'Haz clic en cualquiera de las tarjetas de la sección "Demos" para abrir la Mini App interactiva.',
      'Selecciona productos o servicios, llena los campos personalizados y muestra al cliente cómo se genera el mensaje de pedido listo para WhatsApp.',
    ],
    howToEditSteps: [
      'Forma 1 (Desde el Panel Admin): Abre la pestaña "4. Demos". Puedes editar el nombre de cada negocio demo, teléfono, ubicación, horario, imagen principal y agregar, editar o borrar productos de su catálogo con precios e imágenes.',
      'Forma 2 (Edición en Vivo frente al cliente): Desbloquea "Nuestro Control" (clave 794613) en la página principal y haz clic en "Estudio Mini Apps 100% Editable" para modificar precios, fotos y diseño visualmente en tiempo real.',
    ],
    targetAdminTab: 'demos',
    targetAdminTabLabel: 'Ir a 4. Demos',
    proTipMexicali:
      'Durante una reunión, cámbiale el precio a un producto dentro de la Demo en vivo para demostrarle al cliente lo fácil que él mismo podrá administrar su catálogo.',
  },
  {
    id: 'nexo-ai-agente-ventas',
    number: '08',
    category: 'ia',
    categoryLabel: 'Inteligencia Artificial NEXO AI',
    title: 'Agente Inteligente de Ventas NEXO AI (Modo Cliente Fácil + 7 Herramientas + Pruebas A, B, C, D)',
    locationInApp: 'Sección NEXO AI (#nexo-ai)',
    summary:
      'Tu vendedor digital 24/7: para los clientes funciona en un "Modo Cliente (Fácil)" de 3 pasos sin tecnicismos (con tarjetas rápidas y micrófono de voz), mientras que por dentro ejecuta 7 herramientas reales de servidor y cuenta con el laboratorio de Pruebas Obligatorias (Escenarios A, B, C y D).',
    howToUseSteps: [
      'Modo Cliente (Fácil): El cliente solo toca una de las 4 tarjetas ("Taller o Servicios", "Restaurante o Comida", "Tienda o Comercio", "Ya tengo Redes Sociales") o escribe/habla por micrófono. A la derecha recibe "Tu Propuesta Lista ($2,950 MXN)" y confirma con 1 clic si desea guardar su propuesta o agendar demostración.',
      'Pruebas Obligatorias (A, B, C, D): Toca la pestaña "Pruebas Obligatorias (A, B, C, D)" arriba a la derecha del bloque NEXO AI y presiona "Ejecutar los 4 Escenarios Obligatorios" para ver el reporte técnico de las 7 herramientas en vivo.',
      'Panel Técnico y Avatar de Voz: Usa la pestaña "Panel Técnico (7 Herramientas)" para auditar los 8 objetivos de venta, o la pestaña superior "Avatar Experto MXL · PyMEs" para activar el consultor con voz.',
    ],
    howToEditSteps: [
      'En este Panel Privado, abre la pestaña "6. NEXO AI · Prompt Library y FAQs".',
      'Edita el bloque "Notas de Conocimiento Oficial para NEXO AI" (precios, reglas comerciales, tiempos de entrega, garantías) que alimenta al agente.',
      'En esa misma pestaña puedes editar la Biblioteca de Prompts Oficiales y agregar, modificar o eliminar Preguntas Frecuentes (FAQs).',
    ],
    targetAdminTab: 'ia',
    targetAdminTabLabel: 'Ir a 6. NEXO AI y FAQs',
    proTipMexicali:
      'Nunca necesitas programar código para actualizar lo que responde NEXO AI: todo lo que escribas en "Notas de Conocimiento Oficial" y en "2. Servicios" lo toma automáticamente.',
  },
  {
    id: 'calculadora-roi-simulador',
    number: '09',
    category: 'ventas',
    categoryLabel: 'Herramientas de Venta en Vivo',
    title: 'Calculadora Interactiva de Retorno de Inversión (ROI) para Mexicali',
    locationInApp: 'Sección Calculadora ROI (antes de Casos de Éxito)',
    summary:
      'Calcula en pesos mexicanos cuánto dinero extra puede facturar un negocio al mes y en cuántos días recupera los $2,950 MXN de su paquete NEXO.',
    howToUseSteps: [
      'Ajusta con el cliente los deslizadores: su ticket promedio por venta y cuántos clientes nuevos por semana espera captar con su Mini App + Placa NFC.',
      'Muéstrale cómo con solo 2 a 4 ventas adicionales recupera toda su inversión y el resto es ganancia libre de comisiones.',
      'Presiona el botón para transferir ese cálculo directo al formulario de solicitud.',
    ],
    howToEditSteps: [
      'Los paquetes y soluciones que recomienda la calculadora se sincronizan con la configuración general en "1. Portada y Secciones" y "2. Servicios".',
    ],
    targetAdminTab: 'general',
    targetAdminTabLabel: 'Ir a 1. Portada y Secciones',
    proTipMexicali:
      'A los restaurantes muéstrales cuánto se ahorran al dejar de perder el 30% en plataformas de reparto.',
  },
  {
    id: 'playbooks-giros-mexicali',
    number: '10',
    category: 'ventas',
    categoryLabel: 'Herramientas de Venta en Vivo',
    title: 'Estrategias por Giro Comercial en Mexicali (Playbooks y Guiones)',
    locationInApp: 'Sección Giros Comerciales y Pestaña 3 del Panel Admin',
    summary:
      'Tarjetas estratégicas por industria en Mexicali (Gastronomía, Automotriz/A/C, Belleza/Barberías, Salud/Clínicas, Despachos, Comercio) con zonas clave, problema que resuelve y plantilla de seguimiento por WhatsApp.',
    howToUseSteps: [
      'Selecciona el giro del cliente para mostrarle ejemplos reales de su propia industria y zonas de Mexicali (Centro Cívico, Zona Dorada, San Pedro, Nuevo Mexicali, Industrial).',
    ],
    howToEditSteps: [
      'En este Panel Privado, abre la pestaña "3. Giros y Seguimiento".',
      'Puedes agregar un "+ Nuevo Giro Comercial", editar las zonas de Mexicali, el dolor del cliente, el paquete recomendado, la aplicación de QR/NFC y el guion de WhatsApp con variables {contacto} y {negocio}.',
    ],
    targetAdminTab: 'giros',
    targetAdminTabLabel: 'Ir a 3. Giros y Seguimiento',
    proTipMexicali:
      'Desde cada giro en la pestaña 3 puedes hacer clic en "Abrir en WhatsApp Auto-Builder" para mandar mensajes personalizados a prospectos de ese sector.',
  },
  {
    id: 'crm-prospectos-mapa-d3',
    number: '11',
    category: 'crm',
    categoryLabel: 'CRM, WhatsApp y Operación Privada',
    title: 'CRM de Prospectos, Mapa D3 de Mexicali, Gráfica Semanal y Alertas Push',
    locationInApp: 'Exclusivo en Panel Privado · Pestaña 7. Prospectos CRM',
    summary:
      'Tu centro de control de ventas (100% invisible para clientes): guarda todos los prospectos del formulario, de las demos y de NEXO AI, los ubica en el mapa de Mexicali, grafica tendencias semanales, exporta a Excel/CSV y envía notificaciones Push a tu celular.',
    howToUseSteps: [
      'Abre la pestaña "7. Prospectos CRM" para ver todos los clientes interesados.',
      'Filtra por estado (Nuevo, En revisión, Atendido) o por solución, cambia su estado con 1 clic y escribe notas de seguimiento.',
      'Si captaste un cliente en persona, usa el botón "+ Registrar Prospecto Manual" o presiona "Exportar CSV (Excel)" para descargar tu base de datos.',
      'En la parte superior de la pestaña 7 puedes activar las Notificaciones Push para que tu teléfono o navegador te avise cada vez que llegue un prospecto nuevo.',
    ],
    howToEditSteps: [
      'Dentro de "7. Prospectos CRM", edita directamente las notas de seguimiento, el próximo paso comercial y el estatus de cada prospecto; los cambios se guardan automáticamente en el servidor.',
    ],
    targetAdminTab: 'prospectos',
    targetAdminTabLabel: 'Ir a 7. Prospectos CRM',
    proTipMexicali:
      'Si sales a prospectar en zonas de Mexicali con mala señal, activa el "Modo Campo Offline" en la barra de Nuestro Control: los prospectos se guardan en el teléfono y se sincronizan solos al recuperar internet.',
  },
  {
    id: 'whatsapp-auto-builder-proyeccion',
    number: '12',
    category: 'crm',
    categoryLabel: 'CRM, WhatsApp y Operación Privada',
    title: 'WhatsApp Auto-Builder y Proyección Mensual de Ventas con IA',
    locationInApp: 'Exclusivo en Panel Privado · Pestañas 8 y 9',
    summary:
      'Genera mensajes comerciales de WhatsApp listos para enviar en 1 clic a tus prospectos del CRM y proyecta qué giro comercial de Mexicali te conviene atacar el próximo mes según la temporada y el clima.',
    howToUseSteps: [
      'En "8. WhatsApp Auto-Builder": selecciona un prospecto de tu CRM, elige la etapa (Primer contacto, Envío de Demo, Cierre de Propuesta) y haz clic en "Enviar por WhatsApp Ahora".',
      'En "9. Proyección IA (Mes Siguiente)": consulta el análisis estratégico de qué giros tienen mayor demanda en Mexicali este mes y cuál es la meta de cierres recomendada.',
    ],
    howToEditSteps: [
      'Puedes personalizar el texto del mensaje generado en la caja del WhatsApp Auto-Builder antes de enviarlo o guardar tu plantilla favorita en el giro correspondiente.',
    ],
    targetAdminTab: 'whatsapp-builder',
    targetAdminTabLabel: 'Ir a 8. WhatsApp Auto-Builder',
    proTipMexicali:
      'Usa la Proyección IA al inicio de cada mes para enfocar tus visitas en los giros con mayor urgencia estacional en Mexicali (ej. talleres de A/C en calor o restaurantes/tiendas en fin de año).',
  },
  {
    id: 'aprende-con-nexo-pwa',
    number: '13',
    category: 'diseno',
    categoryLabel: 'Diseño y Textos Principales',
    title: 'Sección Educativa "Aprende con Nexo" y Configuración de App Instalable (PWA)',
    locationInApp: 'Sección Educación (#educacion) y Pestañas 5 y 10 del Panel Admin',
    summary:
      'Educa a los comerciantes de Mexicali sobre por qué una Mini App + NFC vende más que un sitio web tradicional y permite instalar NEXO DIGITAL como aplicación en cualquier iPhone, Android o PC.',
    howToUseSteps: [
      'En la sección "Aprende con Nexo", haz clic en cada cápsula educativa para explicar con ejemplos de Mexicali cómo funciona la tecnología.',
      'Para instalar la app en tu celular o tablet de ventas, usa el botón "Instalar App" en la barra superior.',
    ],
    howToEditSteps: [
      'En la pestaña "5. Aprende con Nexo": edita los títulos, resúmenes, ejemplos de Mexicali y puntos clave de cada tema educativo.',
      'En la pestaña "10. Configuración de PWA": cambia el nombre de la aplicación instalable, nombre corto, colores de pantalla de carga e ícono sin tocar código.',
    ],
    targetAdminTab: 'pwa-config',
    targetAdminTabLabel: 'Ir a 10. Configuración de PWA',
    proTipMexicali:
      'Lleva la aplicación instalada en la pantalla de inicio de tu celular para abrirla a pantalla completa como app nativa cuando visites negocios en Mexicali.',
  },
];

export const AdminMasterManualSection: React.FC<AdminMasterManualSectionProps> = ({
  onNavigateToTab,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'ventas' | 'diseno' | 'ia' | 'crm'
  >('all');

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MASTER_FEATURE_GUIDES.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.howToUseSteps.some((s) => s.toLowerCase().includes(q)) ||
        item.howToEditSteps.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="space-y-6">
      {/* Encabezado del Manual Privado (No visible para clientes) */}
      <div className="rounded-2xl bg-[#0A0F1D] text-white p-6 border border-slate-800 shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-xs font-mono font-bold text-cyan-300">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              <span>MANUAL PRIVADO DEL PROPIETARIO · 100% OCULTO PARA CLIENTES</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Guía Maestra de Todas las Funciones: Cómo Usarlas y Cómo Editarlas
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Aquí tienes el inventario completo de las <strong>13 funciones</strong> de tu plataforma <strong>NEXO DIGITAL MEXICALI</strong> con instrucciones paso a paso para demostrarlas frente a tus clientes y botones directos para editarlas cuando quieras.
            </p>
          </div>

          {/* Tarjeta recordatorio de tus 2 contraseñas privadas */}
          <div className="rounded-xl bg-slate-900/95 border border-cyan-500/40 p-4 space-y-2 shrink-0">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-300">
              <KeyRound className="h-4 w-4 text-cyan-400" />
              <span>TUS ACCESOS PRIVADOS</span>
            </div>
            <div className="space-y-1 text-xs text-slate-200">
              <div>
                • <strong>Desbloquear &ldquo;Nuestro Control&rdquo; en portada:</strong>{' '}
                <code className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-300 font-mono font-bold">
                  794613
                </code>
              </div>
              <div>
                • <strong>Clave de este Panel Administrativo:</strong>{' '}
                <code className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-300 font-mono font-bold">
                  NEXO2026
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Resumen rápido en 3 reglas de oro */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-800/90 text-xs">
          <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1">
            <div className="font-bold text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              <span>1. Cómo activar la edición rápida en portada</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              En la página principal, toca el botón <strong>&ldquo;Nuestro Control&rdquo;</strong> e ingresa <code className="text-cyan-300">794613</code>. Al terminar, toca <strong>&ldquo;Dejar Limpio para Cliente&rdquo;</strong>.
            </p>
          </div>

          <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1">
            <div className="font-bold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>2. Cómo guardar tus cambios permanentes</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Después de editar cualquier texto, precio, servicio o demo en este panel, presiona el botón azul <strong>&ldquo;Guardar Cambios&rdquo;</strong> arriba a la derecha.
            </p>
          </div>

          <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3.5 space-y-1">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>3. Cómo respaldar tu configuración</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              Arriba a la derecha tienes los botones <strong>&ldquo;Exportar JSON&rdquo;</strong> (descarga una copia de seguridad) y <strong>&ldquo;Restaurar Inicial&rdquo;</strong> por si deseas volver a los textos originales.
            </p>
          </div>
        </div>
      </div>

      {/* Buscador y Filtros por Categoría */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar función (ej. WhatsApp, NFC, Colores, Precios, NEXO AI, Demos, CRM)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:border-[#0284C7] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'Todas (13)' },
            { id: 'ventas', label: 'Ventas y Demos' },
            { id: 'diseno', label: 'Diseño, Textos y Colores' },
            { id: 'ia', label: 'NEXO AI' },
            { id: 'crm', label: 'CRM y WhatsApp' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                setSelectedCategory(
                  cat.id as 'all' | 'ventas' | 'diseno' | 'ia' | 'crm'
                )
              }
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#0A0F1D] text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista Detallada de Todas las Funciones con "Cómo Usar" y "Cómo Editar" */}
      <div className="space-y-4">
        {filteredGuides.map((guide) => (
          <div
            key={guide.id}
            className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden"
          >
            {/* Cabecera de la función */}
            <div className="px-5 py-4 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 font-mono text-[11px] font-bold text-cyan-300">
                    FUNCIÓN #{guide.number}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-slate-800 text-[11px] font-medium text-slate-300">
                    {guide.categoryLabel}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    📍 Ubicación: {guide.locationInApp}
                  </span>
                </div>
                <h4 className="font-display text-base sm:text-lg font-bold text-white">
                  {guide.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToTab(guide.targetAdminTab)}
                className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 self-start sm:self-center shadow-xs"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{guide.targetAdminTabLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Cuerpo: Resumen + 2 Columnas (Cómo Usar vs Cómo Editar) */}
            <div className="p-5 space-y-4">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {guide.summary}
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Columna 1: Cómo Usarla */}
                <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                    <Play className="h-4 w-4 shrink-0" />
                    <span>¿Cómo usarla con tus clientes?</span>
                  </div>
                  <ol className="space-y-2 text-xs text-slate-800 leading-relaxed">
                    {guide.howToUseSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-5 w-5 rounded-full bg-[#0284C7] text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Columna 2: Cómo Editarla */}
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                    <Wrench className="h-4 w-4 shrink-0" />
                    <span>¿Cómo editarla o personalizarla?</span>
                  </div>
                  <ol className="space-y-2 text-xs text-slate-800 leading-relaxed">
                    {guide.howToEditSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="h-5 w-5 rounded-full bg-emerald-700 text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Consejo Comercial para Mexicali */}
              <div className="rounded-xl bg-amber-50 border border-amber-200/90 px-4 py-2.5 text-xs text-amber-950 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Tip Comercial Mexicali:</strong> {guide.proTipMexicali}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
