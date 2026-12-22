import type { VirtualStoreDiskState } from '../types/virtualStore.ts';

export const DEFAULT_VIRTUAL_STORE_ID = 'demo-norte';

export function buildDefaultVirtualStores(): Record<string, VirtualStoreDiskState> {
  const now = new Date().toISOString();

  return {
    'demo-norte': {
      config: {
        storeId: 'demo-norte',
        slug: 'demo-norte',
        brandName: 'VEREDA STUDIO',
        tagline: 'Objetos esenciales de diseño cotidiano',
        heroTitle: 'Diseño sereno para llevar y habitar todos los días.',
        heroSubtitle:
          'Colección curada de marroquinería, cerámica utilitaria, audio y prendas de lino. Explora el flujo real de compra de principio a fin.',
        heroImage: '/src/assets/images/vs_hero_vereda_studio_1797971045757.jpg',
        heroCtaLabel: 'Explorar colección',
        storyEyebrow: 'Filosofía de tienda',
        storyTitle: 'Cada detalle pensado para comprar con claridad desde tu teléfono.',
        storyBody:
          'VEREDA STUDIO es una tienda virtual de demostración construida por NEXO DIGITAL. Cada negocio cliente recibe su propia tienda independiente con identidad, inventario, precios, métodos de entrega y pedidos completamente aislados.',
        storyPoints: [
          {
            label: 'Envíos y recolección',
            detail: 'Cálculo automático de envío local, nacional o recolección sin costo en sucursal.',
          },
          {
            label: 'Inventario por variante',
            detail: 'Tallas, colores y capacidades con existencia real descontada al confirmar pedido.',
          },
          {
            label: 'Canal configurable',
            detail: 'Comprobante con folio único y envío directo del pedido por WhatsApp o correo.',
          },
        ],
        announcement: 'Envío nacional sin costo en compras desde $1,800 MXN · Tienda de demostración',
        cityLabel: 'Mexicali, B.C.',
        currency: 'MXN',
        contactChannel: 'whatsapp',
        whatsappNumber: '526860000000',
        email: 'pedidos@veredastudio.example',
        supportHours: 'Lun – Sáb · 9:00 a 19:00 h',
        demoNotice:
          'Demostración comercial de NEXO DIGITAL. Los productos, precios y existencias son ficticios; no se realizan cobros bancarios ni cargos reales.',
        paymentNote:
          'Al confirmar tu pedido en esta demostración se genera un folio real y un resumen listo para enviar por el canal de comunicación configurado, sin pasarela de pago activa.',
        theme: {
          accentHex: '#1C4532',
          accentHoverHex: '#143324',
          accentSoftHex: '#E8F0EC',
          canvasHex: '#F5F6F4',
          surfaceHex: '#FFFFFF',
          inkHex: '#14171A',
        },
      },
      categories: [
        {
          id: 'bolsos-viaje',
          name: 'Bolsos y viaje',
          description: 'Piezas estructuradas en piel y lona técnica para uso diario.',
        },
        {
          id: 'hogar-mesa',
          name: 'Hogar y mesa',
          description: 'Cerámica de gres en acabado mate y objetos atemporales.',
        },
        {
          id: 'ropa-calzado',
          name: 'Ropa y calzado',
          description: 'Lino lavado de alto gramaje y siluetas minimalistas.',
        },
        {
          id: 'accesorios-tech',
          name: 'Accesorios y audio',
          description: 'Lentes de acetato, relojería limpia y audio personal.',
        },
      ],
      products: [
        {
          id: 'prod-tote-bruma',
          sku: 'VRD-BG-01',
          categoryId: 'bolsos-viaje',
          name: 'Tote Bruma en piel plena flor',
          shortDescription: 'Bolso estructurado con asas reforzadas y espacio para laptop de 15".',
          description:
            'Confeccionado en piel vacuna de grano natural con acabado mate y costuras tonales. Su base rígida mantiene la silueta en todo momento e incluye compartimento interior con cierre para llaves, cartera y equipo de trabajo.',
          price: 2490,
          compareAtPrice: 2890,
          images: ['/src/assets/images/vs_prod_leather_tote_1797971045846.jpg'],
          featured: true,
          badge: 'Destacado',
          stock: 14,
          variantGroups: [
            {
              id: 'color',
              name: 'Color',
              options: [
                { id: 'carbon', label: 'Carbón mate', priceDelta: 0, swatchHex: '#232629' },
                { id: 'pino', label: 'Verde pino', priceDelta: 120, swatchHex: '#1F3A2E' },
                { id: 'piedra', label: 'Gris piedra', priceDelta: 0, swatchHex: '#8E9499' },
              ],
            },
            {
              id: 'tamano',
              name: 'Tamaño',
              options: [
                { id: 'estandar', label: 'Estándar (14")', priceDelta: 0 },
                { id: 'amplio', label: 'Amplio (16")', priceDelta: 300 },
              ],
            },
          ],
          details: [
            'Piel plena flor de 1.8 mm con forro de algodón orgánico',
            'Compartimento acolchado interior y bolsillo de acceso rápido',
            'Dimensiones estándar: 38 × 31 × 13 cm',
            'Garantía de manufactura por 12 meses (demo)',
          ],
          leadTime: 'Despacho en 24 h hábiles',
        },
        {
          id: 'prod-mochila-cordillera',
          sku: 'VRD-BG-02',
          categoryId: 'bolsos-viaje',
          name: 'Mochila Cordillera 22L',
          shortDescription: 'Lona reciclada repelente al agua con hebillas de aluminio anodizado.',
          description:
            'Diseñada para traslados urbanos y escapadas de fin de semana. Cuenta con respaldo ergonómico ventilado, bolsillo lateral oculto para termo y acceso superior de cierre rápido con doble correa de aluminio negro mate.',
          price: 1890,
          images: ['/src/assets/images/vs_prod_travel_backpack_1797971046787.jpg'],
          featured: true,
          badge: 'Nuevo',
          stock: 19,
          variantGroups: [
            {
              id: 'color',
              name: 'Color',
              options: [
                { id: 'pizarra', label: 'Gris pizarra', priceDelta: 0, swatchHex: '#3C464D' },
                { id: 'obsidiana', label: 'Obsidiana', priceDelta: 0, swatchHex: '#181A1C' },
              ],
            },
            {
              id: 'capacidad',
              name: 'Capacidad',
              options: [
                { id: '22l', label: '22 L (Diaria)', priceDelta: 0 },
                { id: '28l', label: '28 L (Viaje)', priceDelta: 260 },
              ],
            },
          ],
          details: [
            'Tejido 600D reciclado con recubrimiento hidrofóbico',
            'Manga suspendida para laptop de hasta 16"',
            'Herrajes metálicos en acabado negro mate',
            'Peso en vacío: 920 g',
          ],
          leadTime: 'Despacho en 24 h hábiles',
        },
        {
          id: 'prod-set-tazas-gres',
          sku: 'VRD-HM-01',
          categoryId: 'hogar-mesa',
          name: 'Par de tazas Gres Mineral',
          shortDescription: 'Cerámica artesanal de alta temperatura con esmalte mate moteado.',
          description:
            'Torneadas en lotes pequeños con barro de gres mineral y horneadas a 1,240 °C. El par combina acabado hueso natural y verde salvia suave, con asa ergonómica que permanece templada al tacto.',
          price: 680,
          images: ['/src/assets/images/vs_prod_ceramic_mugs_1797971046116.jpg'],
          featured: true,
          stock: 28,
          variantGroups: [
            {
              id: 'combinacion',
              name: 'Combinación',
              options: [
                { id: 'mixto', label: 'Hueso + Salvia', priceDelta: 0, swatchHex: '#8EA292' },
                { id: 'hueso', label: 'Par Hueso natural', priceDelta: 0, swatchHex: '#DFDDD6' },
                { id: 'salvia', label: 'Par Salvia mate', priceDelta: 40, swatchHex: '#7A9182' },
              ],
            },
          ],
          details: [
            'Capacidad aproximada: 310 ml por pieza',
            'Apta para lavavajillas y microondas',
            'Incluye caja protectora de cartón reciclado para regalo',
            'Ligeras variaciones naturales por esmaltado artesanal',
          ],
          leadTime: 'Listo para entrega inmediata',
        },
        {
          id: 'prod-lentes-desierto',
          sku: 'VRD-AC-01',
          categoryId: 'accesorios-tech',
          name: 'Lentes de sol Sierra Acetato',
          shortDescription: 'Armazón arquitectónico en acetato mate con mica humo UV400.',
          description:
            'Silueta geométrica pensada para luz intensa. Fabricados con acetato italiano cepillado a mano, bisagras metálicas de cinco barriles y micas polarizadas que reducen el deslumbramiento sin alterar el color natural.',
          price: 1450,
          compareAtPrice: 1750,
          images: ['/src/assets/images/vs_prod_sunglasses_1797971046818.jpg'],
          featured: false,
          badge: 'Edición corta',
          stock: 11,
          variantGroups: [
            {
              id: 'armazon',
              name: 'Armazón',
              options: [
                { id: 'espresso', label: 'Espresso mate', priceDelta: 0, swatchHex: '#4A382E' },
                { id: 'negro', label: 'Negro grafito', priceDelta: 0, swatchHex: '#1B1D1F' },
              ],
            },
          ],
          details: [
            'Protección UV400 certificada con filtro polarizado',
            'Medidas: frente 142 mm · puente 20 mm · varilla 145 mm',
            'Incluye estuche rígido plegable y paño de microfibra',
          ],
          leadTime: 'Despacho en 24 h hábiles',
        },
        {
          id: 'prod-sobrecamisa-lino',
          sku: 'VRD-RC-01',
          categoryId: 'ropa-calzado',
          name: 'Sobrecamisa Lino Lavado',
          shortDescription: 'Prenda de corte relajado con botones de corozo y caída fresca.',
          description:
            'Tejida en lino pesado de 240 gsm sometido a lavado enzimático para suavizar su textura desde el primer uso. Funciona como capa ligera sobre camiseta o cerrada como camisa estructurada.',
          price: 1590,
          images: ['/src/assets/images/vs_prod_linen_overshirt_1797971045390.jpg'],
          featured: false,
          stock: 16,
          variantGroups: [
            {
              id: 'color',
              name: 'Color',
              options: [
                { id: 'salvia-piedra', label: 'Salvia piedra', priceDelta: 0, swatchHex: '#929589' },
                { id: 'crudo', label: 'Crudo natural', priceDelta: 0, swatchHex: '#E0DCD3' },
              ],
            },
            {
              id: 'talla',
              name: 'Talla',
              options: [
                { id: 's', label: 'S', priceDelta: 0 },
                { id: 'm', label: 'M', priceDelta: 0 },
                { id: 'l', label: 'L', priceDelta: 0 },
                { id: 'xl', label: 'XL', priceDelta: 0 },
              ],
            },
          ],
          details: [
            '100% lino europeo de 240 gsm',
            'Botones naturales de corozo torneado',
            'Bolsillo interior oculto y puño recto',
            'Lavado en frío, secado a la sombra',
          ],
          leadTime: 'Despacho en 24 a 48 h hábiles',
        },
        {
          id: 'prod-audifonos-atelier',
          sku: 'VRD-AC-02',
          categoryId: 'accesorios-tech',
          name: 'Audífonos Atelier ANC',
          shortDescription: 'Cancelación activa de ruido con diadema de aluminio y 36 h de batería.',
          description:
            'Sonido equilibrado de rango completo para estudio, viajes largos y llamadas nítidas. Almohadillas de espuma viscoelástica reemplazables, carga rápida por USB-C y estuche rígido de viaje incluido.',
          price: 3290,
          images: [
            '/src/assets/images/catalog_headphones_main_1797755607219.jpg',
            '/src/assets/images/catalog_headphones_case_1797755648057.jpg',
          ],
          featured: false,
          badge: 'Top ventas',
          stock: 9,
          variantGroups: [
            {
              id: 'acabado',
              name: 'Acabado',
              options: [
                { id: 'grafito', label: 'Grafito mate', priceDelta: 0, swatchHex: '#25292E' },
                { id: 'titanio', label: 'Plata titanio', priceDelta: 150, swatchHex: '#B8BEC2' },
              ],
            },
          ],
          details: [
            'Cancelación activa híbrida con modo ambiente',
            'Bluetooth 5.3 multipunto + entrada auxiliar 3.5 mm',
            'Hasta 36 horas de reproducción continua',
            'Incluye estuche rígido y cable trenzado USB-C',
          ],
          leadTime: 'Despacho en 24 h hábiles',
        },
        {
          id: 'prod-botin-chelsea',
          sku: 'VRD-RC-02',
          categoryId: 'ropa-calzado',
          name: 'Botín Chelsea Norte',
          shortDescription: 'Corte en piel engrasada con elástico lateral de alta recuperación.',
          description:
            'Construcción de horma anatómica con suela antiderrapante cosida tipo welt. Ideal para transicionar de oficina a viaje ligero con comodidad prolongada desde el primer día.',
          price: 2650,
          images: ['/src/assets/images/catalog_boot_chelsea_1797755605816.jpg'],
          featured: false,
          stock: 10,
          variantGroups: [
            {
              id: 'talla',
              name: 'Talla (MX)',
              options: [
                { id: '26', label: '26', priceDelta: 0 },
                { id: '27', label: '27', priceDelta: 0 },
                { id: '28', label: '28', priceDelta: 0 },
                { id: '29', label: '29', priceDelta: 0 },
              ],
            },
          ],
          details: [
            'Corte exterior de piel genuina tratada contra humedad ligera',
            'Plantilla acolchada de espuma transpirable',
            'Tirador trasero reforzado y suela de caucho natural',
          ],
          leadTime: 'Despacho en 48 h hábiles',
        },
        {
          id: 'prod-tenis-monolito',
          sku: 'VRD-RC-03',
          categoryId: 'ropa-calzado',
          name: 'Tenis Monolito Cuero',
          shortDescription: 'Silueta limpia en piel lisa blanca con suela cosida de bajo perfil.',
          description:
            'Básico contemporáneo libre de logotipos visibles. Forro interior de piel suave, perforaciones discretas para ventilación y plantilla removible de soporte ergonómico.',
          price: 2150,
          images: [
            '/src/assets/images/catalog_sneaker_main_1797755604906.jpg',
            '/src/assets/images/catalog_sneaker_detail_1797755605913.jpg',
          ],
          featured: false,
          stock: 15,
          variantGroups: [
            {
              id: 'talla',
              name: 'Talla (MX)',
              options: [
                { id: '25', label: '25', priceDelta: 0 },
                { id: '26', label: '26', priceDelta: 0 },
                { id: '27', label: '27', priceDelta: 0 },
                { id: '28', label: '28', priceDelta: 0 },
              ],
            },
          ],
          details: [
            'Exterior en piel de grano liso fácil de limpiar',
            'Suela vulcanizada y cosida de perfil bajo',
            'Agujetas planas de algodón encerado',
          ],
          leadTime: 'Despacho en 24 h hábiles',
        },
        {
          id: 'prod-reloj-crono',
          sku: 'VRD-AC-03',
          categoryId: 'accesorios-tech',
          name: 'Reloj Minimal Crono 40',
          shortDescription: 'Caja cepillada de acero 316L con cristal zafiro y correa intercambiable.',
          description:
            'Lectura clara en carátula limpia sin saturación visual. Resistencia al agua de 5 ATM, movimiento de precisión y mecanismo de cambio rápido para alternar correas en segundos.',
          price: 2890,
          images: ['/src/assets/images/catalog_smartwatch_main_1797755607810.jpg'],
          featured: false,
          stock: 7,
          variantGroups: [
            {
              id: 'correa',
              name: 'Correa',
              options: [
                { id: 'cuero-negro', label: 'Piel negra', priceDelta: 0, swatchHex: '#1C1F22' },
                { id: 'malla-acero', label: 'Malla de acero', priceDelta: 220, swatchHex: '#9FA6AC' },
              ],
            },
          ],
          details: [
            'Caja de 40 mm en acero inoxidable 316L',
            'Cristal mineral endurecido antirreflejante',
            'Resistencia al agua 5 ATM (lluvia y lavado de manos)',
          ],
          leadTime: 'Despacho en 24 h hábiles',
        },
      ],
      deliveryMethods: [
        {
          id: 'local-mxl',
          label: 'Envío local en Mexicali',
          description: 'Entrega en domicilio el mismo día o siguiente hábil.',
          fee: 85,
          freeAbove: 1800,
          etaLabel: 'Entrega en 24 h',
          requiresAddress: true,
        },
        {
          id: 'pickup',
          label: 'Recolección en punto de entrega',
          description: 'Sin costo. Preparamos tu pedido y te avisamos por WhatsApp.',
          fee: 0,
          etaLabel: 'Listo en 2 h',
          requiresAddress: false,
          pickupLocation: 'Showroom Demo · Zona Dorada, Mexicali, B.C.',
        },
        {
          id: 'nacional',
          label: 'Envío nacional estándar',
          description: 'Paquetería asegurada con número de guía a todo México.',
          fee: 169,
          freeAbove: 1800,
          etaLabel: '3 a 5 días hábiles',
          requiresAddress: true,
        },
      ],
      orders: [],
      nextOrderSeq: 1001,
      updatedAt: now,
    },
  };
}
