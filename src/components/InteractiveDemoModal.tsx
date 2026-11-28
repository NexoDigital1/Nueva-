import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookmarkCheck,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  LayoutGrid,
  Link2,
  ListFilter,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Palette,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Store,
  ThermometerSun,
  Trash2,
  Truck,
  Users,
  Wrench,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type {
  DemoBusinessConfig,
  DemoCatalogItem,
  MiniAppCardTheme,
  MiniAppLayoutDensity,
  MiniAppMasterStyleConfig,
  MiniAppSeasonalPaletteId,
  PlatformConfig,
} from '../types/nexo.ts';
import {
  applySeasonalPaletteToDocument,
  resolveSeasonalPalette,
  SEASONAL_PALETTES,
} from '../utils/seasonalThemes.ts';
import { CatalogItemTooltip } from './CatalogItemTooltip.tsx';
import { DemoBusinessAiWidget } from './DemoBusinessAiWidget.tsx';
import { DemoImageSlider } from './DemoImageSlider.tsx';
import { DemoMiniCrmWidget } from './DemoMiniCrmWidget.tsx';
import { OptimizedImage } from './OptimizedImage.tsx';
import type { ToastData } from './ToastNotification.tsx';

interface InteractiveDemoModalProps {
  demo: DemoBusinessConfig;
  allDemos: DemoBusinessConfig[];
  officialWhatsapp: string;
  masterStyle?: MiniAppMasterStyleConfig;
  initialStudioMode?: boolean;
  onUpdatePlatformConfig?: (newConfig: PlatformConfig) => void;
  onSelectDemo: (demoId: string) => void;
  onClose: () => void;
  onRequestDemoForMyBusiness: (demoName: string) => void;
  onShowToast: (toast: ToastData) => void;
}

interface CartOrderEntry {
  item: DemoCatalogItem;
  quantity: number;
}

const DEFAULT_MASTER_STYLE: MiniAppMasterStyleConfig = {
  styleName: 'Arquitectura Maestra NEXO iOS 27 · Liquid Glass, Titanio & Cian',
  layoutDensity: 'editorial-2col',
  cardTheme: 'obsidian-gold',
  showQuickInlineEditBar: true,
  showIncludesChecklist: true,
  showDurationOrSpec: true,
  showWhatsappLivePreview: true,
  seasonalPaletteId: 'ejecutivo-azul',
  primaryAccentHex: '#0284C7',
  secondaryAccentHex: '#0EA5E9',
};

const QUICK_PHOTO_PRESETS: Array<{ label: string; url: string }> = [
  {
    label: 'Gastronomía / Café',
    url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Clínica / Consultorio',
    url: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Automotriz / Taller',
    url: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Boutique / Floral',
    url: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Repostería / Gourmet',
    url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
  },
  {
    label: 'Corporativo / Servicios',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
  },
];

function extractNumericPrice(priceText: string): number {
  const match = priceText.replace(/,/g, '').match(/\$?\s*(\d+(\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

function getDefaultField1Config(d: DemoBusinessConfig): {
  label: string;
  options: string[];
} {
  if (d.customField1Label && d.customField1Options && d.customField1Options.length > 0) {
    return {
      label: d.customField1Label,
      options: d.customField1Options,
    };
  }
  if (d.id === 'auto') {
    return {
      label: 'Tipo de vehículo o unidad a revisar',
      options: [
        'Pick-up / Camioneta (Ford, Cheyenne, Tacoma, RAM)',
        'Sedán / Compacto (Civic, Corolla, Sentra, Versa)',
        'SUV / Familiar (CR-V, RAV4, Tahoe, Explorer)',
        'Utilitario / Flotilla Comercial en Mexicali',
      ],
    };
  }
  if (d.id === 'floreria') {
    const zones = d.coverageZones || [
      'Col. Nueva',
      'Zona Dorada',
      'San Pedro Residencial',
      'Montecarlo',
      'Centro Cívico',
      'Villafontana',
    ];
    return {
      label: 'Modalidad o zona de entrega en Mexicali',
      options: [
        ...zones.map((z) => `Entrega a domicilio en ${z}`),
        'Recoger personalmente en sucursal',
      ],
    };
  }
  if (d.id === 'dental') {
    return {
      label: 'Modalidad de cita o valoración',
      options: [
        'Primera valoración integral en consultorio',
        'Paciente de frontera / Border Patient (Fast-Track)',
        'Tratamiento programado / Seguimiento',
        'Urgencia dental el mismo día',
      ],
    };
  }
  return {
    label: 'Modalidad de atención, entrega o sucursal',
    options: [
      'Recoger en mostrador / Sucursal principal',
      'Entrega a domicilio en Zona Dorada / San Pedro',
      'Entrega a domicilio en Col. Nueva / Centro Cívico',
      'Servicio o reservación programada',
    ],
  };
}

function getDefaultField2Config(d: DemoBusinessConfig): {
  label: string;
  placeholder: string;
} {
  if (d.customField2Label) {
    return {
      label: d.customField2Label,
      placeholder:
        d.customField2Placeholder ||
        'Especificación, preferencia o detalle de tu solicitud...',
    };
  }
  if (d.id === 'auto') {
    return {
      label: 'Síntoma principal o servicio requerido',
      placeholder: 'Ej. El aire acondicionado pierde potencia al hacer alto...',
    };
  }
  if (d.id === 'floreria') {
    return {
      label: 'Mensaje para tarjeta o dedicatoria especial',
      placeholder: 'Escribe la dedicatoria para la tarjeta impresa...',
    };
  }
  if (d.id === 'dental') {
    return {
      label: 'Motivo de consulta o tratamiento de interés',
      placeholder: 'Ej. Limpieza ultrasónica, implante, diseño de sonrisa...',
    };
  }
  return {
    label: 'Especificación, sabor o preferencia del cliente',
    placeholder: 'Ej. Preferencia, horario, frase personalizada o detalle...',
  };
}

export const InteractiveDemoModal: React.FC<InteractiveDemoModalProps> = ({
  demo,
  allDemos,
  officialWhatsapp,
  masterStyle,
  initialStudioMode = false,
  onUpdatePlatformConfig,
  onSelectDemo,
  onClose,
  onRequestDemoForMyBusiness,
  onShowToast,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeNav, setActiveNav] = useState<
    | 'catalogo'
    | 'asistente-ia'
    | 'mini-crm'
    | 'bitacora'
    | 'ubicacion'
    | 'personalizar'
  >('catalogo');

  // Separación clara: Vista Limpia del Cliente (false) vs Nuestro Estudio NEXO (true)
  const [isOwnerStudioOpen, setIsOwnerStudioOpen] =
    useState<boolean>(initialStudioMode);

  // Estilo Único Maestro (100% Editable y Guardable para todas las Mini Apps)
  const [currentMasterStyle, setCurrentMasterStyle] =
    useState<MiniAppMasterStyleConfig>(masterStyle || DEFAULT_MASTER_STYLE);
  const [isDirectEditMode, setIsDirectEditMode] =
    useState<boolean>(initialStudioMode);
  const [isSavingMaster, setIsSavingMaster] = useState<boolean>(false);

  // Creador rápido de Nueva Mini App para cualquier giro comercial
  const [showNewBusinessCreator, setShowNewBusinessCreator] =
    useState<boolean>(false);
  const [newBizName, setNewBizName] = useState('');
  const [newBizCategoryLabel, setNewBizCategoryLabel] = useState('');
  const [newBizNeighborhood, setNewBizNeighborhood] = useState(
    'Zona Dorada, Mexicali'
  );
  const [newBizActionLabel] = useState(
    'Solicitar Pedido o Cita por WhatsApp'
  );

  // Filtros de catálogo limpio y ordenado
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [catalogSearchQuery, setCatalogSearchQuery] = useState<string>('');
  const [newCategoryInput, setNewCategoryInput] = useState<string>('');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [newIncludeInputByItem, setNewIncludeInputByItem] = useState<
    Record<string, string>
  >({});

  // Estado local 100% editable del negocio actual
  const [liveDemo, setLiveDemo] = useState<DemoBusinessConfig>(demo);
  const [, setIsCustomModified] = useState(false);

  // Bandeja multi-ítem con cantidades y ítem activo
  const [selectedItem, setSelectedItem] = useState<DemoCatalogItem | null>(
    demo.catalog[0] || null
  );
  const [cartItems, setCartItems] = useState<CartOrderEntry[]>(
    demo.catalog[0] ? [{ item: demo.catalog[0], quantity: 1 }] : []
  );

  // Campos universales del formulario de pedido/cita
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [selectedZoneOrVehicle, setSelectedZoneOrVehicle] = useState('');
  const [specialOption, setSpecialOption] = useState('');
  const [customDetails, setCustomDetails] = useState('');

  // Estado para agregar nuevo producto/servicio rápido
  const [showQuickAddProduct, setShowQuickAddProduct] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemSpec, setNewItemSpec] = useState('');
  const [newItemImage, setNewItemImage] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');

  useEffect(() => {
    if (masterStyle) {
      setCurrentMasterStyle(masterStyle);
    }
  }, [masterStyle]);

  useEffect(() => {
    const field1 = getDefaultField1Config(demo);
    const field2 = getDefaultField2Config(demo);
    const enrichedDemo: DemoBusinessConfig = {
      ...demo,
      customField1Label: demo.customField1Label || field1.label,
      customField1Options:
        demo.customField1Options && demo.customField1Options.length > 0
          ? demo.customField1Options
          : field1.options,
      customField2Label: demo.customField2Label || field2.label,
      customField2Placeholder:
        demo.customField2Placeholder || field2.placeholder,
    };

    setLiveDemo(enrichedDemo);
    setIsCustomModified(false);
    setSelectedCategory('Todos');
    setCatalogSearchQuery('');
    const firstItem = enrichedDemo.catalog[0] || null;
    setSelectedItem(firstItem);
    setCartItems(firstItem ? [{ item: firstItem, quantity: 1 }] : []);
    setSelectedZoneOrVehicle(
      field1.options[0] || 'Atención en sucursal Mexicali'
    );

    if (demo.id === 'auto') {
      setSpecialOption('El A/C pierde potencia al hacer alto en semáforo');
      setCustomDetails(
        firstItem
          ? `Solicito cita para: ${firstItem.name}. Unidad modelo reciente.`
          : ''
      );
    } else if (demo.id === 'floreria') {
      setSpecialOption('¡Muchas felicidades en tu día! Con mucho cariño.');
      setCustomDetails(
        firstItem
          ? `Pedido de ${firstItem.name}. Entregar en horario matutino.`
          : ''
      );
    } else {
      setSpecialOption('');
      setCustomDetails(
        firstItem ? `Me interesa solicitar: ${firstItem.name}.` : ''
      );
    }
  }, [demo]);

  // Resolución en tiempo real del Tema de Temporada o Color Libre activo
  const activeSeasonalPaletteId: MiniAppSeasonalPaletteId =
    liveDemo.seasonalPaletteId ||
    currentMasterStyle.seasonalPaletteId ||
    'ejecutivo-azul';
  const activePrimaryHex =
    liveDemo.primaryAccentHex ||
    currentMasterStyle.primaryAccentHex ||
    '#0284C7';
  const activeSecondaryHex =
    liveDemo.secondaryAccentHex ||
    currentMasterStyle.secondaryAccentHex ||
    '#0EA5E9';

  const activePalette = useMemo(
    () =>
      resolveSeasonalPalette(
        activeSeasonalPaletteId,
        activePrimaryHex,
        activeSecondaryHex
      ),
    [activeSeasonalPaletteId, activePrimaryHex, activeSecondaryHex]
  );

  const activeSeasonalBannerText =
    liveDemo.seasonalBannerText ||
    currentMasterStyle.seasonalBannerText ||
    activePalette.defaultBannerText;

  // Aplicar variables CSS globales al cambiar el color de temporada
  useEffect(() => {
    applySeasonalPaletteToDocument(
      activeSeasonalPaletteId,
      activePrimaryHex,
      activeSecondaryHex
    );
  }, [activeSeasonalPaletteId, activePrimaryHex, activeSecondaryHex]);

  const handleSelectSeasonalPalette = (paletteId: MiniAppSeasonalPaletteId) => {
    const preset =
      SEASONAL_PALETTES.find((p) => p.id === paletteId) || SEASONAL_PALETTES[0];
    const nextPrimary =
      paletteId === 'color-libre' ? activePrimaryHex : preset.primaryHex;
    const nextSecondary =
      paletteId === 'color-libre' ? activeSecondaryHex : preset.secondaryHex;

    setCurrentMasterStyle((prev) => ({
      ...prev,
      seasonalPaletteId: paletteId,
      primaryAccentHex: nextPrimary,
      secondaryAccentHex: nextSecondary,
      seasonalBannerText: preset.defaultBannerText,
    }));
    setLiveDemo((prev) => ({
      ...prev,
      seasonalPaletteId: paletteId,
      primaryAccentHex: nextPrimary,
      secondaryAccentHex: nextSecondary,
      seasonalBannerText: preset.defaultBannerText,
    }));
    setIsCustomModified(true);

    onShowToast({
      id: `season-${Date.now()}`,
      title: `Tema aplicado: ${preset.shortLabel}`,
      message: `${preset.fullName}. Pulsa "Guardar Color y Catálogo" para dejarlo fijo.`,
      variant: 'info',
      durationMs: 3800,
    });
  };

  const handleCustomColorChange = (
    which: 'primary' | 'secondary',
    hexValue: string
  ) => {
    const nextPrimary = which === 'primary' ? hexValue : activePrimaryHex;
    const nextSecondary = which === 'secondary' ? hexValue : activeSecondaryHex;
    setCurrentMasterStyle((prev) => ({
      ...prev,
      seasonalPaletteId: 'color-libre',
      primaryAccentHex: nextPrimary,
      secondaryAccentHex: nextSecondary,
    }));
    setLiveDemo((prev) => ({
      ...prev,
      seasonalPaletteId: 'color-libre',
      primaryAccentHex: nextPrimary,
      secondaryAccentHex: nextSecondary,
    }));
    setIsCustomModified(true);
  };

  const activeLayoutDensity: MiniAppLayoutDensity =
    liveDemo.layoutStyleOverride || currentMasterStyle.layoutDensity;
  const activeCardTheme: MiniAppCardTheme =
    liveDemo.cardThemeOverride || currentMasterStyle.cardTheme;

  const filteredCatalog = useMemo(() => {
    return liveDemo.catalog.filter((item) => {
      const matchesCat =
        selectedCategory === 'Todos' || item.category === selectedCategory;
      const q = catalogSearchQuery.trim().toLowerCase();
      if (!q) return matchesCat;
      return (
        matchesCat &&
        (item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.examplePrice.toLowerCase().includes(q))
      );
    });
  }, [liveDemo.catalog, selectedCategory, catalogSearchQuery]);

  // Manejo de selección y bandeja multi-ítem
  const handleSelectCatalogItem = (item: DemoCatalogItem) => {
    setSelectedItem(item);
    setCartItems((prev) => {
      const exists = prev.find((entry) => entry.item.id === item.id);
      if (exists) {
        return prev.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (itemId: string, delta: number) => {
    setCartItems((prev) => {
      const next = prev
        .map((entry) =>
          entry.item.id === itemId
            ? { ...entry, quantity: Math.max(0, entry.quantity + delta) }
            : entry
        )
        .filter((entry) => entry.quantity > 0);
      if (next.length > 0 && (!selectedItem || selectedItem.id === itemId)) {
        setSelectedItem(next[0].item);
      }
      return next;
    });
  };

  const estimatedNumericTotal = useMemo(() => {
    return cartItems.reduce((acc, entry) => {
      const unitPrice = extractNumericPrice(entry.item.examplePrice);
      return acc + unitPrice * entry.quantity;
    }, 0);
  }, [cartItems]);

  // Construcción del mensaje estructurado universal para cualquier giro
  const buildStructuredMessage = () => {
    const activeEntries =
      cartItems.length > 0
        ? cartItems
        : selectedItem
        ? [{ item: selectedItem, quantity: 1 }]
        : [];

    const itemsSummary =
      activeEntries.length > 0
        ? activeEntries
            .map(
              (entry) =>
                `  - ${entry.quantity}x ${entry.item.name} (${entry.item.examplePrice.replace(
                  ' (Precio de ejemplo)',
                  ''
                )})`
            )
            .join('\n')
        : '  - Consulta general de catálogo';

    const field1Label =
      liveDemo.customField1Label || getDefaultField1Config(liveDemo).label;
    const field2Label =
      liveDemo.customField2Label || getDefaultField2Config(liveDemo).label;

    const totalLine =
      estimatedNumericTotal > 0
        ? `\n• Subtotal estimado: $${estimatedNumericTotal.toLocaleString('es-MX')} MXN`
        : '';

    return `Hola *${liveDemo.name}*, soy *${
      customerName || '[Tu Nombre]'
    }*.\n• Selección del catálogo:\n${itemsSummary}${totalLine}\n• ${field1Label}: ${
      selectedZoneOrVehicle || 'Por confirmar'
    }\n• ${field2Label}: ${
      specialOption || 'Estándar / Por confirmar'
    }\n• Fecha / Horario: ${
      preferredDate || 'Lo antes posible'
    }\n• Notas: ${customDetails || 'Sin notas adicionales'}`;
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    onShowToast({
      id: `demo-order-${Date.now()}`,
      title: `Solicitud estructurada lista para ${liveDemo.name}`,
      message:
        'Orden limpio y sin fricción: el negocio recibe el pedido desglosado con cantidades, subtotal y especificaciones en su WhatsApp.',
      detail: `${customerName} · ${cartItems.length || 1} ítem(s) · ${
        selectedZoneOrVehicle || 'Mexicali'
      }`,
      variant: 'success',
      durationMs: 7000,
    });
  };

  // Funciones de edición directa 100% en vivo del catálogo (Ordenar, Duplicar, Editar, Checklist, Categorías)
  const handleUpdateCatalogItemField = (
    itemId: string,
    patch: Partial<DemoCatalogItem>
  ) => {
    setLiveDemo((prev) => {
      const nextCatalog = prev.catalog.map((item) =>
        item.id === itemId ? { ...item, ...patch } : item
      );
      return { ...prev, catalog: nextCatalog };
    });
    setCartItems((prev) =>
      prev.map((entry) =>
        entry.item.id === itemId
          ? { ...entry, item: { ...entry.item, ...patch } }
          : entry
      )
    );
    if (selectedItem?.id === itemId) {
      setSelectedItem((prev) => (prev ? { ...prev, ...patch } : prev));
    }
    setIsCustomModified(true);
  };

  const handleMoveCatalogItem = (itemId: string, direction: 'up' | 'down') => {
    setLiveDemo((prev) => {
      const idx = prev.catalog.findIndex((i) => i.id === itemId);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.catalog.length) return prev;
      const copy = [...prev.catalog];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return { ...prev, catalog: copy };
    });
    setIsCustomModified(true);
  };

  const handleDuplicateCatalogItem = (item: DemoCatalogItem) => {
    const duplicated: DemoCatalogItem = {
      ...item,
      id: `${item.id}-copy-${Date.now()}`,
      name: `${item.name} (Edición Especial)`,
      tag: 'Duplicado editable',
    };
    setLiveDemo((prev) => {
      const idx = prev.catalog.findIndex((i) => i.id === item.id);
      const copy = [...prev.catalog];
      copy.splice(idx + 1, 0, duplicated);
      return { ...prev, catalog: copy };
    });
    setEditingItemId(duplicated.id);
    setIsCustomModified(true);
    onShowToast({
      id: `dup-${Date.now()}`,
      title: 'Ítem duplicado en el catálogo',
      message: `Ahora puedes editar "${duplicated.name}" directamente en la tarjeta.`,
      variant: 'info',
      durationMs: 3500,
    });
  };

  const handleDeleteCatalogItem = (itemId: string) => {
    setLiveDemo((prev) => ({
      ...prev,
      catalog: prev.catalog.filter((c) => c.id !== itemId),
    }));
    setCartItems((prev) => prev.filter((e) => e.item.id !== itemId));
    setIsCustomModified(true);
  };

  const handleAddCategory = () => {
    const clean = newCategoryInput.trim();
    if (!clean) return;
    if (!liveDemo.categories.includes(clean)) {
      const nextCats = [...liveDemo.categories, clean];
      setLiveDemo((prev) => ({ ...prev, categories: nextCats }));
      setSelectedCategory(clean);
      setIsCustomModified(true);
    }
    setNewCategoryInput('');
  };

  const handleRemoveCategory = (catToRemove: string) => {
    if (catToRemove === 'Todos') return;
    setLiveDemo((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c !== catToRemove),
    }));
    if (selectedCategory === catToRemove) {
      setSelectedCategory('Todos');
    }
    setIsCustomModified(true);
  };

  const handleAddLiveCatalogItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    const cat =
      newItemCategory.trim() ||
      (selectedCategory !== 'Todos' ? selectedCategory : '') ||
      liveDemo.categories.find((c) => c !== 'Todos') ||
      'Especiales';
    const nextCategories = liveDemo.categories.includes(cat)
      ? liveDemo.categories
      : [...liveDemo.categories, cat];

    const created: DemoCatalogItem = {
      id: `live-${Date.now()}`,
      name: newItemName.trim(),
      category: cat,
      description:
        newItemDesc.trim() ||
        'Producto o servicio con ficha comercial ordenada, especificaciones claras y solicitud directa a WhatsApp.',
      examplePrice: newItemPrice.trim() || '$650 MXN',
      availability: 'Disponible hoy',
      tag: 'Catálogo Maestro',
      imageUrl: newItemImage.trim() || liveDemo.heroImage,
      durationOrSpec: newItemSpec.trim() || 'Confirmación inmediata',
      includesList: [
        'Atención directa sin intermediarios',
        'Confirmación inmediata por WhatsApp',
      ],
    };

    setLiveDemo((prev) => ({
      ...prev,
      categories: nextCategories,
      catalog: [created, ...prev.catalog],
    }));
    setSelectedItem(created);
    setCartItems((prev) => [{ item: created, quantity: 1 }, ...prev]);
    setEditingItemId(created.id);
    setIsCustomModified(true);
    setNewItemName('');
    setNewItemPrice('');
    setNewItemSpec('');
    setNewItemImage('');
    setNewItemDesc('');
    setShowQuickAddProduct(false);
    onShowToast({
      id: `item-added-${Date.now()}`,
      title: 'Agregado al Catálogo Maestro',
      message: `Se incorporó "${created.name}" con el estilo único NEXO Signature.`,
      variant: 'success',
      durationMs: 4500,
    });
  };

  // Guardar Estilo Único Maestro + Colores de Temporada + Mini App Editada permanentemente
  const handleSaveMasterStyleAndDemo = async (
    customDemoToSave?: DemoBusinessConfig
  ) => {
    const targetDemo = customDemoToSave || liveDemo;
    setIsSavingMaster(true);
    const nextStyle: MiniAppMasterStyleConfig = {
      ...currentMasterStyle,
    };

    try {
      const response = await fetch('/api/config/demos-master', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updatedDemo: targetDemo,
          miniAppMasterStyle: nextStyle,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          ok: boolean;
          config?: PlatformConfig;
        };
        if (data.config && onUpdatePlatformConfig) {
          onUpdatePlatformConfig(data.config);
        }
        setIsCustomModified(false);
        onShowToast({
          id: `save-master-${Date.now()}`,
          title: 'Colores, Estilo Único y Catálogo Guardados',
          message: `Se guardó el tema "${activePalette.shortLabel}" y el catálogo editable de "${targetDemo.name}" en la plataforma.`,
          variant: 'success',
          durationMs: 5500,
        });
      } else {
        throw new Error('Error al guardar en el servidor');
      }
    } catch {
      onShowToast({
        id: `save-master-local-${Date.now()}`,
        title: 'Guardado en memoria local del navegador',
        message: `El color "${activePalette.shortLabel}" y los cambios de "${targetDemo.name}" quedaron aplicados.`,
        variant: 'info',
        durationMs: 4500,
      });
    } finally {
      setIsSavingMaster(false);
    }
  };

  // Crear Nueva Mini App para cualquier giro comercial desde la plantilla maestra NEXO Signature
  const handleCreateNewBusinessMiniApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBizName.trim()) return;
    const cleanId = `giro-${newBizName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-3)}`;

    const createdDemo: DemoBusinessConfig = {
      id: cleanId,
      name: newBizName.trim(),
      categoryLabel:
        newBizCategoryLabel.trim() ||
        'Comercio & Servicios Profesionales · Mexicali, B.C.',
      tagline:
        'Catálogo digital interactivo con arquitectura limpia, precios transparentes y recepción inmediata de pedidos o citas por WhatsApp.',
      description:
        'Mini App comercial configurada con la Arquitectura Maestra NEXO Signature 100% editable para atención inmediata en Mexicali.',
      badge: 'MINI APP 100% EDITABLE · ESTILO ÚNICO NEXO',
      heroImage: QUICK_PHOTO_PRESETS[0].url,
      neighborhood: newBizNeighborhood.trim() || 'Zona Dorada, Mexicali',
      liveStatusText: 'Abierto hoy · Atención inmediata por WhatsApp',
      mexicaliClimateNote:
        'Interfaz de cero fricción diseñada para abrirse en menos de 1 segundo desde tarjeta NFC o código QR en mostrador.',
      schedule: 'Lun - Sáb: 9:00 AM - 8:00 PM',
      fictionalLocation: `${
        newBizNeighborhood.trim() || 'Zona Dorada'
      }, Mexicali, B.C.`,
      coverageZones: [
        'Zona Dorada',
        'Col. Nueva',
        'San Pedro Residencial',
        'Centro Cívico',
        'Montecarlo',
      ],
      whatsappDemoNumber: officialWhatsapp || '526862813710',
      primaryActionLabel:
        newBizActionLabel.trim() || 'Confirmar Pedido o Cita por WhatsApp',
      enabled: true,
      seasonalPaletteId: activeSeasonalPaletteId,
      primaryAccentHex: activePalette.primaryHex,
      secondaryAccentHex: activePalette.secondaryHex,
      seasonalBannerText: activeSeasonalBannerText,
      customField1Label: 'Modalidad de atención o entrega en Mexicali',
      customField1Options: [
        'Atención / Recolección directa en sucursal',
        'Servicio o entrega a domicilio en Zona Dorada / San Pedro',
        'Servicio o entrega a domicilio en Col. Nueva / Centro Cívico',
        'Cita o reservación en horario específico',
      ],
      customField2Label: 'Especificación o preferencia principal de tu solicitud',
      customField2Placeholder:
        'Escribe aquí los detalles, preferencias o especificaciones que deseas...',
      categories: ['Todos', 'Destacados', 'Paquetes & Combos', 'Servicios Premium'],
      specialties: [
        'Catálogo 100% editable con fotografías de alta resolución y precios claros',
        'Bandeja de pedido multi-ítem con cálculo automático y envío a WhatsApp',
        'Conexión instantánea mediante placa NFC en mostrador y código QR',
      ],
      catalog: [
        {
          id: `${cleanId}-item-1`,
          name: `Servicio / Producto Estrella — ${newBizName.trim()}`,
          category: 'Destacados',
          description:
            'Opción principal diseñada con información clara, tiempos precisos y lista de beneficios incluidos para que el cliente decida sin fricción.',
          examplePrice: '$850 MXN',
          availability: 'Disponible hoy',
          tag: 'Más solicitado',
          imageUrl: QUICK_PHOTO_PRESETS[0].url,
          durationOrSpec: 'Atención garantizada · Confirmación inmediata',
          sellingPointTooltip:
            'Ficha 100% editable: toca "Edición Directa" arriba para personalizar foto, precio y checklist.',
          includesList: [
            'Atención prioritaria y seguimiento directo por WhatsApp',
            'Garantía de calidad y precios transparentes desde el primer toque',
            'Opción de pago con tarjeta, transferencia o efectivo en sucursal',
          ],
        },
        {
          id: `${cleanId}-item-2`,
          name: `Paquete Ejecutivo Completo — ${newBizName.trim()}`,
          category: 'Paquetes & Combos',
          description:
            'Solución integral para clientes que buscan una experiencia completa con beneficios adicionales y atención preferencial.',
          examplePrice: '$1,450 MXN',
          availability: 'Cupo diario disponible',
          tag: 'Recomendado',
          imageUrl: QUICK_PHOTO_PRESETS[5].url,
          durationOrSpec: 'Servicio completo · Incluye seguimiento',
          sellingPointTooltip:
            'Ideal para elevar el ticket promedio de tu negocio con paquetes claros.',
          includesList: [
            'Incluye todos los beneficios del servicio principal',
            'Recordatorio automático de seguimiento o recompra en el Mini-CRM',
          ],
        },
      ],
      gallery: [
        {
          id: `${cleanId}-gal-1`,
          title: `Atención profesional en ${newBizName.trim()}`,
          colonia: newBizNeighborhood.trim() || 'Zona Dorada, Mexicali',
          timeAgo: 'Actualizado hoy',
          imageUrl: QUICK_PHOTO_PRESETS[0].url,
          description:
            'Presentación visual impecable con identidad propia y catálogo ordenado.',
          highlightSpec: 'ESTILO ÚNICO NEXO SIGNATURE',
        },
      ],
      reviews: [
        {
          id: `${cleanId}-rev-1`,
          clientName: 'Cliente Verificado en Mexicali',
          colonia: 'Zona Dorada',
          serviceName: `Servicio Principal en ${newBizName.trim()}`,
          comment:
            'En menos de un minuto revisé el catálogo, elegí lo que necesitaba y envié mi solicitud completa por WhatsApp sin esperar.',
        },
      ],
    };

    setLiveDemo(createdDemo);
    setSelectedItem(createdDemo.catalog[0]);
    setCartItems([{ item: createdDemo.catalog[0], quantity: 1 }]);
    setShowNewBusinessCreator(false);
    setIsDirectEditMode(true);
    setNewBizName('');
    setNewBizCategoryLabel('');

    await handleSaveMasterStyleAndDemo(createdDemo);
    onSelectDemo(createdDemo.id);
  };

  const activeWhatsapp =
    liveDemo.whatsappDemoNumber || officialWhatsapp || '686 281 3710';
  const formatWaDigits = (raw: string) => {
    const d = raw.replace(/\D/g, '');
    if (!d) return '';
    return d.length === 10 ? `52${d}` : d;
  };
  const cleanActiveWhatsapp = formatWaDigits(activeWhatsapp);
  const cleanOfficialNexoWa = formatWaDigits(
    officialWhatsapp || '686 281 3710'
  );

  // Estado para Cotizador Rápido desde la Demo (Modo Asesor / Cliente 100% Editable)
  const [showDemoQuotePanel, setShowDemoQuotePanel] = useState(false);
  const [demoProspectPhone, setDemoProspectPhone] = useState('');
  const [demoQuoteText, setDemoQuoteText] = useState('');

  useEffect(() => {
    const nexoDisplay = officialWhatsapp?.trim() || '686 281 3710';
    setDemoQuoteText(
      `Hola, te comparto la propuesta de *NEXO DIGITAL MEXICALI* tomando como referencia la Mini App *${liveDemo.name}* (Estilo Único NEXO Signature):\n\n• Mini App 100% editable con colores por temporada (Navidad, Patrio, Tu Marca)\n• Catálogo visual limpio con precios, fotos y bandeja multi-ítem\n• Pedidos y citas directo a tu WhatsApp sin comisiones\n• Asistente IA 24/7 + Mini-CRM de Recompra + Placa NFC/QR\n\n📞 Atención directa en Mexicali: ${nexoDisplay}\n¿Te gustaría que activemos la Mini App con el logotipo y catálogo de tu negocio?`
    );
  }, [liveDemo.name, officialWhatsapp]);

  const field1Config = getDefaultField1Config(liveDemo);
  const field2Config = getDefaultField2Config(liveDemo);

  const handleCopyClientCleanLink = async () => {
    const cleanUrl = `${window.location.origin}${window.location.pathname}?demo=${encodeURIComponent(
      liveDemo.id
    )}&vista=cliente`;
    try {
      await navigator.clipboard.writeText(cleanUrl);
      onShowToast({
        id: `copy-client-link-${Date.now()}`,
        title: 'Enlace limpio para el cliente copiado',
        message: `Envíalo por WhatsApp o grábalo en la placa NFC. Abrirá "${liveDemo.name}" directamente en Vista Cliente sin controles internos.`,
        variant: 'success',
        durationMs: 4800,
      });
    } catch {
      onShowToast({
        id: `copy-client-link-fallback-${Date.now()}`,
        title: 'Enlace directo del cliente',
        message: cleanUrl,
        variant: 'info',
        durationMs: 5500,
      });
    }
  };

  const handleToggleRoleMode = (studioActive: boolean) => {
    setIsOwnerStudioOpen(studioActive);
    if (!studioActive) {
      setIsDirectEditMode(false);
      setEditingItemId(null);
      setShowQuickAddProduct(false);
      setShowNewBusinessCreator(false);
      setShowDemoQuotePanel(false);
      if (activeNav === 'mini-crm' || activeNav === 'personalizar') {
        setActiveNav('catalogo');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-xs flex items-start justify-center p-0 sm:p-4 md:p-6">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-6xl rounded-none sm:rounded-3xl bg-white text-[#090C12] shadow-2xl border overflow-hidden my-auto"
        style={{ borderColor: activePalette.primaryHex }}
      >
        {/* NIVEL 1: Barra superior con Separación Clara: "Lo que ve el Cliente" vs "Nuestro Estudio NEXO" */}
        <div className="bg-[#090C12] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver</span>
            </button>
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: activePalette.primaryHex }}
              />
              <span className="text-xs sm:text-sm font-bold text-white truncate max-w-[200px] sm:max-w-xs">
                {liveDemo.name}
              </span>
              {isOwnerStudioOpen && (
                <span className="hidden md:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/20 text-cyan-300 border border-cyan-400/30">
                  NUESTRO CONTROL ACTIVO (OCULTO AL CLIENTE)
                </span>
              )}
            </div>
          </div>

          {/* Botón discreto Nuestro Control (En Vista Cliente todo lo editable queda 100% oculto) */}
          <div className="flex flex-wrap items-center gap-2">
            {isOwnerStudioOpen ? (
              <>
                <button
                  type="button"
                  onClick={handleCopyClientCleanLink}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Copiar enlace directo que abre esta Mini App en Vista Limpia del Cliente"
                >
                  <Link2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Enlace Cliente</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleRoleMode(false)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  title="Ocultar todos los controles de colores y edición para que el cliente solo vea lo bonito"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Dejar Limpio para Cliente</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => handleToggleRoleMode(true)}
                className="px-2.5 py-1.5 rounded-xl bg-black/40 hover:bg-slate-900 text-slate-400 hover:text-white border border-slate-800 text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Abrir Nuestro Control (Cambiar colores en 1 clic y editar catálogo)"
              >
                <Lock className="h-3 w-3 shrink-0" />
                <span>Nuestro Control</span>
              </button>
            )}
          </div>
        </div>

        {/* PANEL EXCLUSIVO NUESTRO (Solo visible cuando 'Nuestro Estudio (Editar)' está activo) */}
        {isOwnerStudioOpen && (
          <>
            {/* Barra de cambio entre Mini Apps y creación de Nuevo Giro */}
            <div className="bg-[#0B0F18] text-white px-4 sm:px-6 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                CAMBIAR GIRO EN ESTUDIO O CREAR NUEVA MINI APP:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {allDemos
                  .filter((d) => d.enabled)
                  .map((d) => {
                    const isCurrentDemo = d.id === liveDemo.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          onSelectDemo(d.id);
                          setActiveNav('catalogo');
                        }}
                        style={
                          isCurrentDemo
                            ? {
                                backgroundColor: activePalette.primaryHex,
                                color: activePalette.buttonTextHex,
                              }
                            : undefined
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isCurrentDemo
                            ? 'font-bold shadow-xs'
                            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                        }`}
                      >
                        {d.name}
                      </button>
                    );
                  })}
                <button
                  type="button"
                  onClick={() => setShowNewBusinessCreator((prev) => !prev)}
                  className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  title="Crear una nueva Mini App desde cero con este Estilo Único para cualquier giro"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Nuevo Giro</span>
                </button>
              </div>
            </div>

            {/* NIVEL 2: SELECTOR VISUAL EN 1 CLIC DE COLORES POR TEMPORADA (NAVIDAD, MES PATRIO, BUEN FIN, COLOR LIBRE) */}
            <div className="bg-[#0E131F] text-white px-4 sm:px-6 py-3 border-b border-slate-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Palette
                    className="h-4 w-4 shrink-0"
                    style={{ color: activePalette.primaryHex }}
                  />
                  <span className="text-xs font-mono font-extrabold tracking-wide text-white">
                    1. TEMAS DE MARCA Y TEMPORADA (1 CLIC):
                  </span>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                    style={{
                      backgroundColor: activePalette.primaryHex,
                      color: activePalette.buttonTextHex,
                    }}
                  >
                    Activo: {activePalette.shortLabel}
                  </span>
                </div>

                {/* Selector directo de Color Libre (Primario y Secundario) */}
                <div className="flex flex-wrap items-center gap-2 bg-slate-900/90 px-3 py-1 rounded-xl border border-slate-700">
                  <span className="text-[11px] font-semibold text-slate-200">
                    Colores de Marca:
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-300 cursor-pointer">
                    <input
                      type="color"
                      value={activePalette.primaryHex}
                      onChange={(e) =>
                        handleCustomColorChange('primary', e.target.value)
                      }
                      className="h-6 w-7 rounded cursor-pointer border border-white/30 bg-transparent"
                      title="Elegir color primario de marca"
                    />
                    <span>Primario</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-300 cursor-pointer">
                    <input
                      type="color"
                      value={activePalette.secondaryHex}
                      onChange={(e) =>
                        handleCustomColorChange('secondary', e.target.value)
                      }
                      className="h-6 w-7 rounded cursor-pointer border border-white/30 bg-transparent"
                      title="Elegir color secundario de marca"
                    />
                    <span>Secundario</span>
                  </label>
                </div>
              </div>

              {/* Botones de 1 Clic para Navidad, Fiestas Patrias, Buen Fin, San Valentín, Oro Clásico, Azul */}
              <div className="flex flex-wrap items-center gap-1.5">
                {SEASONAL_PALETTES.map((palette) => {
                  const isSelectedPalette =
                    activeSeasonalPaletteId === palette.id;
                  return (
                    <button
                      key={palette.id}
                      type="button"
                      onClick={() => handleSelectSeasonalPalette(palette.id)}
                      style={
                        isSelectedPalette
                          ? {
                              backgroundColor: palette.primaryHex,
                              color: palette.buttonTextHex,
                              borderColor: '#FFFFFF',
                            }
                          : undefined
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer border ${
                        isSelectedPalette
                          ? 'shadow-sm scale-[1.02]'
                          : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-700/80'
                      }`}
                    >
                      <span className="inline-flex items-center -space-x-1">
                        {palette.swatchColors.map((hex, sIdx) => (
                          <span
                            key={sIdx}
                            className="h-3.5 w-3.5 rounded-full border border-black/40 inline-block"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                      <span>{palette.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* NIVEL 3: Barra de Orden del Catálogo, Edición Directa 100% y Botón Guardar */}
            <div className="bg-[#111622] text-white px-4 sm:px-6 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {/* Switch Modo Edición Directa 100% */}
                <button
                  type="button"
                  onClick={() => setIsDirectEditMode((prev) => !prev)}
                  style={
                    isDirectEditMode
                      ? {
                          backgroundColor: activePalette.primaryHex,
                          color: activePalette.buttonTextHex,
                        }
                      : {
                          borderColor: activePalette.primaryHex,
                          color: activePalette.lightAccentHex,
                        }
                  }
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer border ${
                    isDirectEditMode
                      ? 'shadow-sm'
                      : 'bg-slate-900/90 hover:bg-slate-800'
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>
                    {isDirectEditMode
                      ? '⚡ Edición Directa 100% Activa'
                      : 'Activar Edición Directa en Textos'}
                  </span>
                </button>

                {/* Selector de Orden / Densidad del Catálogo */}
                <div className="inline-flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-700/80">
                  <LayoutGrid
                    className="h-3.5 w-3.5 ml-1.5 mr-0.5 shrink-0"
                    style={{ color: activePalette.primaryHex }}
                  />
                  {(
                    [
                      { id: 'editorial-2col', label: 'Editorial' },
                      { id: 'boutique-grid', label: 'Cuadrícula 2 Cols' },
                      { id: 'compact-menu', label: 'Menú Ejecutivo' },
                    ] as Array<{ id: MiniAppLayoutDensity; label: string }>
                  ).map((opt) => {
                    const isSelectedDensity = activeLayoutDensity === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setCurrentMasterStyle((prev) => ({
                            ...prev,
                            layoutDensity: opt.id,
                          }));
                          setLiveDemo((prev) => ({
                            ...prev,
                            layoutStyleOverride: opt.id,
                          }));
                          setIsCustomModified(true);
                        }}
                        style={
                          isSelectedDensity
                            ? {
                                backgroundColor: activePalette.primaryHex,
                                color: activePalette.buttonTextHex,
                              }
                            : undefined
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          isSelectedDensity
                            ? 'font-bold'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* Selector de Fondo de Tarjeta */}
                <div className="inline-flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-700/80">
                  {(
                    [
                      { id: 'obsidian-gold', label: 'Tarjetas Oscuras' },
                      { id: 'pearl-executive', label: 'Tarjetas Claras' },
                      { id: 'border-chrome', label: 'Borde Metálico' },
                    ] as Array<{ id: MiniAppCardTheme; label: string }>
                  ).map((themeOpt) => (
                    <button
                      key={themeOpt.id}
                      type="button"
                      onClick={() => {
                        setCurrentMasterStyle((prev) => ({
                          ...prev,
                          cardTheme: themeOpt.id,
                        }));
                        setLiveDemo((prev) => ({
                          ...prev,
                          cardThemeOverride: themeOpt.id,
                        }));
                        setIsCustomModified(true);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        activeCardTheme === themeOpt.id
                          ? 'bg-white text-[#090C12] font-bold'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {themeOpt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Botón Guardar Color, Estilo Único y Mini App Permanentemente */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isSavingMaster}
                  onClick={() => handleSaveMasterStyleAndDemo()}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>
                    {isSavingMaster
                      ? 'Guardando...'
                      : 'Guardar Color y Catálogo'}
                  </span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* CINTA ESPECIAL DE TEMPORADA (Ej. Navidad en Rojo/Oro o Fiestas Patrias en Verde/Blanco/Rojo, 100% Editable) */}
        <div
          className="px-6 py-2.5 text-white flex flex-wrap items-center justify-between gap-3 border-b border-white/15"
          style={{ background: activePalette.bannerBgGradient }}
        >
          <div className="flex items-center gap-2.5 flex-wrap flex-1">
            <span
              className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold uppercase tracking-wider shadow-xs"
              style={{
                backgroundColor: activePalette.lightAccentHex,
                color: '#090C12',
              }}
            >
              {activePalette.seasonTag}
            </span>
            {isDirectEditMode ? (
              <input
                type="text"
                value={activeSeasonalBannerText}
                onChange={(e) => {
                  const val = e.target.value;
                  setCurrentMasterStyle((prev) => ({
                    ...prev,
                    seasonalBannerText: val,
                  }));
                  setLiveDemo((prev) => ({
                    ...prev,
                    seasonalBannerText: val,
                  }));
                  setIsCustomModified(true);
                }}
                placeholder="Escribe el mensaje de temporada (ej. Promoción Navideña / Mes Patrio)..."
                className="flex-1 min-w-[240px] rounded-lg bg-black/40 border border-white/40 px-3 py-1 text-xs font-bold text-white"
              />
            ) : (
              <span className="text-xs sm:text-sm font-bold tracking-tight text-white">
                {activeSeasonalBannerText}
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono text-white/90">
            {activePalette.fullName}
          </span>
        </div>

        {/* Panel desplegable para crear una Nueva Mini App de cualquier giro con el Estilo Único */}
        {showNewBusinessCreator && (
          <div className="bg-[#090C12] text-white px-6 py-5 border-b border-slate-700">
            <form
              onSubmit={handleCreateNewBusinessMiniApp}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Store
                    className="h-4 w-4"
                    style={{ color: activePalette.primaryHex }}
                  />
                  <span
                    className="text-xs font-mono uppercase tracking-wider font-bold"
                    style={{ color: activePalette.lightAccentHex }}
                  >
                    CREAR NUEVA MINI APP CON ESTE COLOR Y ESTILO ÚNICO (CUALQUIER GIRO)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewBusinessCreator(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cerrar
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">
                    Nombre del Negocio *
                  </label>
                  <input
                    type="text"
                    required
                    value={newBizName}
                    onChange={(e) => setNewBizName(e.target.value)}
                    placeholder="Ej. Barbería Imperial / Sushi Kura / Legal MXL"
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">
                    Giro Comercial / Especialidad
                  </label>
                  <input
                    type="text"
                    value={newBizCategoryLabel}
                    onChange={(e) => setNewBizCategoryLabel(e.target.value)}
                    placeholder="Ej. Restaurante Gourmet · Barbería · Despacho"
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">
                    Ubicación / Zona en Mexicali
                  </label>
                  <input
                    type="text"
                    value={newBizNeighborhood}
                    onChange={(e) => setNewBizNeighborhood(e.target.value)}
                    placeholder="Ej. Zona Dorada, Mexicali"
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    style={{
                      backgroundColor: activePalette.primaryHex,
                      color: activePalette.buttonTextHex,
                    }}
                    className="w-full py-2 px-4 rounded-xl text-xs font-extrabold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <BookmarkCheck className="h-4 w-4" />
                    <span>Crear y Abrir Mini App Editable</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* PASO 01: Portada e Identidad Operativa */}
        <DemoImageSlider
          demo={liveDemo}
          variant="modal"
          onSelectSlideAction={() => {
            if (isOwnerStudioOpen) {
              setIsDirectEditMode(true);
            } else {
              setActiveNav('catalogo');
            }
          }}
        />

        {/* Editor rápido de Identidad Operativa directamente debajo de la portada cuando Edición Directa está activa */}
        {isDirectEditMode && (
          <div className="bg-sky-50/95 border-b border-sky-300 px-6 sm:px-8 py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-[#090C12] uppercase tracking-wider">
                PASO 01 · EDICIÓN RÁPIDA DE IDENTIDAD Y OPERACIÓN (CUALQUIER NEGOCIO)
              </span>
              <span className="text-[11px] text-sky-900 font-semibold">
                Los cambios se reflejan en tiempo real
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                  Nombre del Negocio
                </label>
                <input
                  type="text"
                  value={liveDemo.name}
                  onChange={(e) => {
                    setLiveDemo({ ...liveDemo, name: e.target.value });
                    setIsCustomModified(true);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#090C12]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                  Giro / Subtítulo Comercial
                </label>
                <input
                  type="text"
                  value={liveDemo.categoryLabel}
                  onChange={(e) => {
                    setLiveDemo({ ...liveDemo, categoryLabel: e.target.value });
                    setIsCustomModified(true);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#090C12]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                  Colonia / Sucursal
                </label>
                <input
                  type="text"
                  value={liveDemo.neighborhood || ''}
                  onChange={(e) => {
                    setLiveDemo({ ...liveDemo, neighborhood: e.target.value });
                    setIsCustomModified(true);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#090C12]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                  Horario Operativo
                </label>
                <input
                  type="text"
                  value={liveDemo.schedule}
                  onChange={(e) => {
                    setLiveDemo({ ...liveDemo, schedule: e.target.value });
                    setIsCustomModified(true);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#090C12]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                  WhatsApp Receptor
                </label>
                <input
                  type="text"
                  value={liveDemo.whatsappDemoNumber}
                  onChange={(e) => {
                    setLiveDemo({
                      ...liveDemo,
                      whatsappDemoNumber: e.target.value,
                    });
                    setIsCustomModified(true);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-[#090C12]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Cinta de orden universal y nota operativa */}
        <div className="bg-[#090C12] text-white border-b border-slate-800 px-6 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <ThermometerSun
              className="h-4 w-4 shrink-0"
              style={{ color: activePalette.primaryHex }}
            />
            <span className="text-slate-200">
              <strong
                className="font-semibold"
                style={{ color: activePalette.lightAccentHex }}
              >
                Estándar Operativo:
              </strong>{' '}
              {liveDemo.mexicaliClimateNote ||
                'Interfaz limpia de alto contraste lista para atender desde el primer segundo.'}
            </span>
          </div>
          <div
            className="flex items-center gap-2 text-[11px] font-mono font-bold"
            style={{ color: activePalette.lightAccentHex }}
          >
            {isOwnerStudioOpen ? (
              <>
                <span>01 IDENTIDAD</span>
                <span>→</span>
                <span>02 CATÁLOGO EDITABLE</span>
                <span>→</span>
                <span>03 BANDEJA MULTI-ÍTEM</span>
                <span>→</span>
                <span>04 WHATSAPP</span>
              </>
            ) : (
              <>
                <span>01 ELIGE DEL CATÁLOGO</span>
                <span>→</span>
                <span>02 PERSONALIZA TU SOLICITUD</span>
                <span>→</span>
                <span>03 CONFIRMA POR WHATSAPP</span>
              </>
            )}
          </div>
        </div>

        {/* Navegación separada claramente: Pestañas para el Cliente vs Pestañas Nuestras (Mini-CRM y Estudio Maestro) */}
        <div className="bg-white border-b border-slate-200 px-6 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveNav('catalogo')}
              style={
                activeNav === 'catalogo'
                  ? {
                      backgroundColor: activePalette.primaryHex,
                      color: activePalette.buttonTextHex,
                    }
                  : undefined
              }
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeNav === 'catalogo'
                  ? 'shadow-xs'
                  : 'text-slate-700 hover:text-[#090C12]'
              }`}
            >
              Catálogo & Pedido ({liveDemo.catalog.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('asistente-ia')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeNav === 'asistente-ia'
                  ? 'bg-[#090C12] text-cyan-300 shadow-xs'
                  : 'bg-sky-50 text-[#0284C7] hover:bg-sky-100'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Asistente Virtual (24/7)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('bitacora')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeNav === 'bitacora'
                  ? 'bg-white text-[#090C12] shadow-xs'
                  : 'text-slate-600 hover:text-[#090C12]'
              }`}
            >
              <Camera className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>Galería & Reseñas</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('ubicacion')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeNav === 'ubicacion'
                  ? 'bg-white text-[#090C12] shadow-xs'
                  : 'text-slate-600 hover:text-[#090C12]'
              }`}
            >
              Ubicación & Contacto
            </button>

            {/* Pestañas Exclusivas Nuestras (Visibles solo en Modo Estudio) */}
            {isOwnerStudioOpen && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveNav('mini-crm')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeNav === 'mini-crm'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Mini-CRM Recompra (Nuestro)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNav('personalizar')}
                  style={
                    activeNav === 'personalizar'
                      ? {
                          backgroundColor: activePalette.primaryHex,
                          color: activePalette.buttonTextHex,
                        }
                      : undefined
                  }
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeNav === 'personalizar'
                      ? 'shadow-xs'
                      : 'text-[#090C12] bg-sky-100/80 hover:bg-sky-200/80'
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Estudio Maestro (Nuestro)</span>
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onRequestDemoForMyBusiness(liveDemo.name)}
            style={{
              backgroundColor: activePalette.primaryHex,
              color: activePalette.buttonTextHex,
            }}
            className="px-4 py-2 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            Quiero esta Mini App para mi negocio
          </button>
        </div>

        {/* Cuerpo interactivo de la Mini App */}
        <div className="p-5 sm:p-8">
          {activeNav === 'catalogo' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* PASO 02: Columna izquierda (7 cols) — Catálogo Maestro Limpio, Ordenado y 100% Editable */}
              <div className="lg:col-span-7 space-y-5">
                {/* Barra de Búsqueda, Categorías Editables y Botón + Nuevo Producto/Servicio */}
                <div className="rounded-2xl bg-white p-4 border border-slate-200/90 shadow-xs space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-2.5 py-1 rounded-md font-mono text-[11px] font-extrabold"
                        style={{
                          backgroundColor: activePalette.primaryHex,
                          color: activePalette.buttonTextHex,
                        }}
                      >
                        CATÁLOGO OFICIAL
                      </span>
                      <div>
                        <h3 className="font-display text-sm sm:text-base font-extrabold text-[#090C12]">
                          Productos y Servicios Disponibles
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Selecciona una o varias opciones para enviar tu solicitud directa por WhatsApp
                        </p>
                      </div>
                    </div>

                    {isOwnerStudioOpen && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setShowQuickAddProduct((prev) => !prev)
                          }
                          style={{
                            backgroundColor: activePalette.primaryHex,
                            color: activePalette.buttonTextHex,
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>+ Producto / Servicio</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Buscador rápido */}
                  <div className="relative">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={catalogSearchQuery}
                      onChange={(e) => setCatalogSearchQuery(e.target.value)}
                      placeholder={`Buscar en el catálogo de ${liveDemo.name} por nombre, categoría o precio...`}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-10 pr-4 py-2 text-xs text-[#090C12] focus:bg-white focus:border-[#090C12] focus:outline-none"
                    />
                  </div>

                  {/* Pestañas de Categorías + Editor de Categorías si Edición Directa está activa */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {liveDemo.categories.map((cat) => {
                        const isCurrentCat = selectedCategory === cat;
                        return (
                          <div key={cat} className="inline-flex items-center">
                            <button
                              type="button"
                              onClick={() => setSelectedCategory(cat)}
                              style={
                                isCurrentCat
                                  ? {
                                      backgroundColor: activePalette.primaryHex,
                                      color: activePalette.buttonTextHex,
                                    }
                                  : undefined
                              }
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                isCurrentCat
                                  ? 'shadow-xs'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {cat}
                            </button>
                            {isDirectEditMode && cat !== 'Todos' && (
                              <button
                                type="button"
                                onClick={() => handleRemoveCategory(cat)}
                                className="ml-0.5 px-1.5 py-1 text-[10px] text-rose-600 hover:bg-rose-50 rounded"
                                title={`Eliminar categoría ${cat}`}
                              >
                                ×
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {isDirectEditMode && (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newCategoryInput}
                          onChange={(e) => setNewCategoryInput(e.target.value)}
                          placeholder="Nueva categoría..."
                          className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs bg-white w-36"
                        />
                        <button
                          type="button"
                          onClick={handleAddCategory}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                        >
                          + Categoría
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Formulario desplegable de 1-Clic para agregar producto o servicio */}
                  {showQuickAddProduct && (
                    <form
                      onSubmit={handleAddLiveCatalogItem}
                      className="rounded-xl bg-slate-900 text-white p-4 border space-y-3"
                      style={{ borderColor: activePalette.primaryHex }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-xs font-mono font-bold"
                          style={{ color: activePalette.lightAccentHex }}
                        >
                          AGREGAR NUEVO ÍTEM AL CATÁLOGO DE{' '}
                          {liveDemo.name.toUpperCase()}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowQuickAddProduct(false)}
                          className="text-xs text-slate-400 hover:text-white"
                        >
                          Cerrar
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          required
                          value={newItemName}
                          onChange={(e) => setNewItemName(e.target.value)}
                          placeholder="Nombre del producto o servicio *"
                          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={newItemCategory}
                          onChange={(e) => setNewItemCategory(e.target.value)}
                          placeholder="Categoría (ej. Destacados)"
                          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={newItemPrice}
                          onChange={(e) => setNewItemPrice(e.target.value)}
                          placeholder="Precio (ej. $750 MXN)"
                          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-mono text-white"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={newItemSpec}
                          onChange={(e) => setNewItemSpec(e.target.value)}
                          placeholder="Tiempo / Especificación (ej. Entrega en 45 min)"
                          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={newItemImage}
                          onChange={(e) => setNewItemImage(e.target.value)}
                          placeholder="URL de foto o elige un preset abajo"
                          className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-mono text-white"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono text-slate-400">
                          Fotos rápidas por giro:
                        </span>
                        {QUICK_PHOTO_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setNewItemImage(preset.url)}
                            className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 border border-slate-700 cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newItemDesc}
                          onChange={(e) => setNewItemDesc(e.target.value)}
                          placeholder="Descripción clara de lo que recibe el cliente..."
                          className="flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-white"
                        />
                        <button
                          type="submit"
                          style={{
                            backgroundColor: activePalette.primaryHex,
                            color: activePalette.buttonTextHex,
                          }}
                          className="px-4 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Agregar Ahora</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Contenedor de tarjetas según la Densidad y el Tema Visual + Color de Temporada */}
                <div
                  className={
                    activeLayoutDensity === 'boutique-grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
                      : 'space-y-4'
                  }
                >
                  {filteredCatalog.map((item, idx) => {
                    const cartEntry = cartItems.find(
                      (e) => e.item.id === item.id
                    );
                    const isSelected =
                      Boolean(cartEntry) || selectedItem?.id === item.id;
                    const isItemBeingEdited =
                      isDirectEditMode || editingItemId === item.id;

                    const isDarkCard = activeCardTheme === 'obsidian-gold';

                    const cardThemeClasses = isDarkCard
                      ? 'bg-[#090C12] text-white'
                      : activeCardTheme === 'border-chrome'
                      ? 'bg-white text-[#090C12] border-2'
                      : 'bg-white text-[#090C12]';

                    return (
                      <CatalogItemTooltip
                        key={item.id}
                        item={item}
                        placement="top"
                      >
                        <motion.div
                          initial={
                            prefersReducedMotion ? false : { opacity: 0, y: 12 }
                          }
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.1 }}
                          transition={{
                            duration: 0.25,
                            delay: prefersReducedMotion ? 0 : idx * 0.03,
                          }}
                          style={{
                            borderColor: isSelected
                              ? activePalette.primaryHex
                              : isDarkCard
                              ? '#1E293B'
                              : '#CBD5E1',
                          }}
                          className={`rounded-2xl overflow-hidden border-2 transition-all ${cardThemeClasses} ${
                            isSelected ? 'shadow-md' : ''
                          }`}
                        >
                          {/* Barra de control de orden y acciones rápidas */}
                          <div
                            className={`px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono ${
                              isDarkCard
                                ? 'bg-white/[0.04] border-slate-800 text-slate-300'
                                : 'bg-slate-50 border-slate-200/80 text-slate-600'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="px-2 py-0.5 rounded font-bold"
                                style={{
                                  backgroundColor: activePalette.primaryHex,
                                  color: activePalette.buttonTextHex,
                                }}
                              >
                                #{String(idx + 1).padStart(2, '0')}
                              </span>
                              <span>{item.category}</span>
                              {item.durationOrSpec && (
                                <span
                                  className="font-semibold"
                                  style={{
                                    color: isDarkCard
                                      ? activePalette.lightAccentHex
                                      : activePalette.primaryHex,
                                  }}
                                >
                                  · {item.durationOrSpec}
                                </span>
                              )}
                            </div>

                            {isOwnerStudioOpen && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingItemId((prev) =>
                                      prev === item.id ? null : item.id
                                    )
                                  }
                                  style={
                                    isItemBeingEdited
                                      ? {
                                          backgroundColor:
                                            activePalette.primaryHex,
                                          color: activePalette.buttonTextHex,
                                        }
                                      : undefined
                                  }
                                  className={`px-2 py-0.5 rounded text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                    isItemBeingEdited
                                      ? 'font-bold'
                                      : isDarkCard
                                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                                  }`}
                                  title="Editar este producto directamente aquí"
                                >
                                  <Edit3 className="h-3 w-3" />
                                  <span>
                                    {isItemBeingEdited ? 'Editando' : 'Editar'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMoveCatalogItem(item.id, 'up')
                                  }
                                  className="p-1 rounded hover:bg-slate-700/30"
                                  title="Subir posición en el catálogo"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMoveCatalogItem(item.id, 'down')
                                  }
                                  className="p-1 rounded hover:bg-slate-700/30"
                                  title="Bajar posición en el catálogo"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDuplicateCatalogItem(item)
                                  }
                                  className="p-1 rounded hover:bg-slate-700/30"
                                  title="Duplicar producto"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDeleteCatalogItem(item.id)
                                  }
                                  className="p-1 rounded text-rose-400 hover:text-rose-500"
                                  title="Eliminar producto"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Cuerpo de la tarjeta adaptable a las 3 densidades */}
                          <div
                            className={
                              activeLayoutDensity === 'editorial-2col'
                                ? 'grid grid-cols-1 sm:grid-cols-12'
                                : 'flex flex-col'
                            }
                          >
                            {/* Fotografía del producto */}
                            {activeLayoutDensity !== 'compact-menu' && (
                              <div
                                className={
                                  activeLayoutDensity === 'editorial-2col'
                                    ? 'sm:col-span-5 relative h-48 sm:h-full min-h-[185px] bg-slate-900'
                                    : 'relative h-44 w-full bg-slate-900'
                                }
                              >
                                <OptimizedImage
                                  src={item.imageUrl || liveDemo.heroImage}
                                  alt={item.name}
                                  width={500}
                                  height={380}
                                  className="h-full w-full object-cover"
                                />
                                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                  <span
                                    className="px-2.5 py-1 rounded-md bg-black/85 backdrop-blur-xs text-[11px] font-mono font-semibold border"
                                    style={{
                                      color: activePalette.lightAccentHex,
                                      borderColor: activePalette.primaryHex,
                                    }}
                                  >
                                    {item.availability}
                                  </span>
                                </div>
                                <div className="absolute bottom-3 left-3 right-3">
                                  <span
                                    className="inline-block px-3 py-1 rounded-lg text-xs font-mono font-extrabold tabular-nums shadow-md"
                                    style={{
                                      backgroundColor: activePalette.primaryHex,
                                      color: activePalette.buttonTextHex,
                                    }}
                                  >
                                    {item.examplePrice}
                                  </span>
                                </div>
                              </div>
                            )}

                            {/* Contenido y Editor Directo Inline */}
                            <div
                              className={
                                activeLayoutDensity === 'editorial-2col'
                                  ? 'sm:col-span-7 p-5 flex flex-col justify-between gap-4'
                                  : 'p-4 sm:p-5 flex flex-col justify-between gap-3.5'
                              }
                            >
                              {isItemBeingEdited ? (
                                /* MODO EDICIÓN DIRECTA 100% EN LA TARJETA */
                                <div className="space-y-2.5">
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <div className="sm:col-span-2">
                                      <label className="block text-[10px] font-mono uppercase opacity-75 mb-0.5">
                                        Nombre del Producto / Servicio
                                      </label>
                                      <input
                                        type="text"
                                        value={item.name}
                                        onChange={(e) =>
                                          handleUpdateCatalogItemField(
                                            item.id,
                                            {
                                              name: e.target.value,
                                            }
                                          )
                                        }
                                        className="w-full rounded-lg border border-slate-400 bg-white px-2.5 py-1.5 text-xs font-bold text-[#090C12]"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-mono uppercase opacity-75 mb-0.5">
                                        Precio Visible
                                      </label>
                                      <input
                                        type="text"
                                        value={item.examplePrice}
                                        onChange={(e) =>
                                          handleUpdateCatalogItemField(
                                            item.id,
                                            {
                                              examplePrice: e.target.value,
                                            }
                                          )
                                        }
                                        className="w-full rounded-lg border border-slate-400 bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-[#090C12]"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                    <div>
                                      <label className="block text-[10px] font-mono uppercase opacity-75 mb-0.5">
                                        Categoría
                                      </label>
                                      <input
                                        type="text"
                                        value={item.category}
                                        onChange={(e) =>
                                          handleUpdateCatalogItemField(
                                            item.id,
                                            {
                                              category: e.target.value,
                                            }
                                          )
                                        }
                                        className="w-full rounded-lg border border-slate-400 bg-white px-2.5 py-1 text-xs text-[#090C12]"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-mono uppercase opacity-75 mb-0.5">
                                        Tiempo / Especificación
                                      </label>
                                      <input
                                        type="text"
                                        value={item.durationOrSpec || ''}
                                        onChange={(e) =>
                                          handleUpdateCatalogItemField(
                                            item.id,
                                            {
                                              durationOrSpec: e.target.value,
                                            }
                                          )
                                        }
                                        className="w-full rounded-lg border border-slate-400 bg-white px-2.5 py-1 text-xs text-[#090C12]"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[10px] font-mono uppercase opacity-75 mb-0.5">
                                        Etiqueta Disponibilidad
                                      </label>
                                      <input
                                        type="text"
                                        value={item.availability}
                                        onChange={(e) =>
                                          handleUpdateCatalogItemField(
                                            item.id,
                                            {
                                              availability: e.target.value,
                                            }
                                          )
                                        }
                                        className="w-full rounded-lg border border-slate-400 bg-white px-2.5 py-1 text-xs text-[#090C12]"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <label className="block text-[10px] font-mono uppercase opacity-75 mb-0.5">
                                      Descripción Comercial Clara
                                    </label>
                                    <textarea
                                      rows={2}
                                      value={item.description}
                                      onChange={(e) =>
                                        handleUpdateCatalogItemField(item.id, {
                                          description: e.target.value,
                                        })
                                      }
                                      className="w-full rounded-lg border border-slate-400 bg-white px-2.5 py-1.5 text-xs text-[#090C12]"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[10px] font-mono uppercase opacity-75 mb-0.5">
                                      URL de Fotografía o Preset Rápido
                                    </label>
                                    <div className="flex flex-wrap gap-1.5">
                                      <input
                                        type="text"
                                        value={item.imageUrl || ''}
                                        onChange={(e) =>
                                          handleUpdateCatalogItemField(
                                            item.id,
                                            {
                                              imageUrl: e.target.value,
                                            }
                                          )
                                        }
                                        className="flex-1 min-w-[180px] rounded-lg border border-slate-400 bg-white px-2.5 py-1 text-xs font-mono text-[#090C12]"
                                      />
                                      {QUICK_PHOTO_PRESETS.slice(0, 3).map(
                                        (p) => (
                                          <button
                                            key={p.label}
                                            type="button"
                                            onClick={() =>
                                              handleUpdateCatalogItemField(
                                                item.id,
                                                {
                                                  imageUrl: p.url,
                                                }
                                              )
                                            }
                                            className="px-2 py-1 rounded bg-sky-100 text-[#090C12] text-[10px] font-semibold cursor-pointer"
                                          >
                                            {p.label}
                                          </button>
                                        )
                                      )}
                                    </div>
                                  </div>

                                  {/* Editor de Checklist "Qué incluye" */}
                                  <div className="pt-1 space-y-1.5">
                                    <div className="text-[10px] font-mono uppercase opacity-80">
                                      Puntos de &ldquo;Qué Incluye&rdquo;
                                      (Checklist):
                                    </div>
                                    {(item.includesList || []).map(
                                      (inc, iIdx) => (
                                        <div
                                          key={iIdx}
                                          className="flex items-center gap-1.5"
                                        >
                                          <input
                                            type="text"
                                            value={inc}
                                            onChange={(e) => {
                                              const nextList = [
                                                ...(item.includesList || []),
                                              ];
                                              nextList[iIdx] = e.target.value;
                                              handleUpdateCatalogItemField(
                                                item.id,
                                                {
                                                  includesList: nextList,
                                                }
                                              );
                                            }}
                                            className="flex-1 rounded border border-slate-400 bg-white px-2 py-1 text-xs text-[#090C12]"
                                          />
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const nextList = (
                                                item.includesList || []
                                              ).filter(
                                                (_, idx2) => idx2 !== iIdx
                                              );
                                              handleUpdateCatalogItemField(
                                                item.id,
                                                {
                                                  includesList: nextList,
                                                }
                                              );
                                            }}
                                            className="text-rose-500 text-xs px-1.5"
                                          >
                                            ×
                                          </button>
                                        </div>
                                      )
                                    )}
                                    <div className="flex items-center gap-1.5">
                                      <input
                                        type="text"
                                        value={
                                          newIncludeInputByItem[item.id] || ''
                                        }
                                        onChange={(e) =>
                                          setNewIncludeInputByItem((prev) => ({
                                            ...prev,
                                            [item.id]: e.target.value,
                                          }))
                                        }
                                        placeholder="Agregar beneficio o punto incluido..."
                                        className="flex-1 rounded border border-slate-400 bg-white px-2 py-1 text-xs text-[#090C12]"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const val = (
                                            newIncludeInputByItem[item.id] || ''
                                          ).trim();
                                          if (!val) return;
                                          handleUpdateCatalogItemField(
                                            item.id,
                                            {
                                              includesList: [
                                                ...(item.includesList || []),
                                                val,
                                              ],
                                            }
                                          );
                                          setNewIncludeInputByItem((prev) => ({
                                            ...prev,
                                            [item.id]: '',
                                          }));
                                        }}
                                        style={{
                                          backgroundColor:
                                            activePalette.primaryHex,
                                          color: activePalette.buttonTextHex,
                                        }}
                                        className="px-2.5 py-1 rounded text-xs font-bold cursor-pointer"
                                      >
                                        + Punto
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                /* VISTA LIMPIA Y ORDENADA DEL CATÁLOGO */
                                <div className="space-y-2.5">
                                  <div className="flex items-start justify-between gap-3">
                                    <h3
                                      className={`font-display text-base sm:text-lg font-bold leading-snug ${
                                        isDarkCard
                                          ? 'text-white'
                                          : 'text-[#090C12]'
                                      }`}
                                    >
                                      {item.name}
                                    </h3>
                                    {activeLayoutDensity === 'compact-menu' && (
                                      <span
                                        className="px-2.5 py-1 rounded-lg text-xs font-mono font-extrabold tabular-nums shrink-0"
                                        style={{
                                          backgroundColor:
                                            activePalette.primaryHex,
                                          color: activePalette.buttonTextHex,
                                        }}
                                      >
                                        {item.examplePrice}
                                      </span>
                                    )}
                                  </div>

                                  <p
                                    className={`text-xs sm:text-sm leading-relaxed ${
                                      isDarkCard
                                        ? 'text-slate-300'
                                        : 'text-slate-600'
                                    }`}
                                  >
                                    {item.description}
                                  </p>

                                  {currentMasterStyle.showIncludesChecklist &&
                                    item.includesList &&
                                    item.includesList.length > 0 && (
                                      <div className="pt-1 space-y-1">
                                        <div
                                          className="text-[10px] font-mono font-bold uppercase tracking-wider"
                                          style={{
                                            color: isDarkCard
                                              ? activePalette.lightAccentHex
                                              : activePalette.primaryHex,
                                          }}
                                        >
                                          QUÉ INCLUYE:
                                        </div>
                                        {item.includesList.map((inc, iIdx) => (
                                          <div
                                            key={iIdx}
                                            className={`flex items-start gap-2 text-xs ${
                                              isDarkCard
                                                ? 'text-slate-200'
                                                : 'text-slate-700'
                                            }`}
                                          >
                                            <CheckCircle2
                                              className="h-3.5 w-3.5 shrink-0 mt-0.5"
                                              style={{
                                                color: activePalette.primaryHex,
                                              }}
                                            />
                                            <span>{inc}</span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                </div>
                              )}

                              {/* Pie de tarjeta con selector o control de cantidad directo */}
                              <div
                                className={`pt-3 border-t flex flex-wrap items-center justify-between gap-3 ${
                                  isDarkCard
                                    ? 'border-slate-800'
                                    : 'border-slate-100'
                                }`}
                              >
                                <span
                                  className={`text-xs font-mono ${
                                    isDarkCard
                                      ? 'text-slate-400'
                                      : 'text-slate-500'
                                  }`}
                                >
                                  {item.tag}
                                </span>

                                <div className="flex items-center gap-2">
                                  {cartEntry && (
                                    <div
                                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 text-white px-2 py-1 border"
                                      style={{
                                        borderColor: activePalette.primaryHex,
                                      }}
                                    >
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateCartQuantity(item.id, -1)
                                        }
                                        className="p-1 hover:opacity-80 cursor-pointer"
                                      >
                                        <Minus className="h-3 w-3" />
                                      </button>
                                      <span className="text-xs font-mono font-bold px-1 tabular-nums">
                                        {cartEntry.quantity}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleUpdateCartQuantity(item.id, 1)
                                        }
                                        className="p-1 hover:opacity-80 cursor-pointer"
                                      >
                                        <Plus className="h-3 w-3" />
                                      </button>
                                    </div>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSelectCatalogItem(item)
                                    }
                                    style={{
                                      backgroundColor: activePalette.primaryHex,
                                      color: activePalette.buttonTextHex,
                                    }}
                                    className="px-4 py-2 rounded-xl text-xs font-extrabold transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-xs hover:brightness-110"
                                  >
                                    {cartEntry ? (
                                      <>
                                        <Check className="h-3.5 w-3.5" />
                                        <span>
                                          En bandeja ({cartEntry.quantity})
                                        </span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="h-3.5 w-3.5" />
                                        <span>Agregar a solicitud</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      </CatalogItemTooltip>
                    );
                  })}
                </div>
              </div>

              {/* PASO 03 y 04: Columna derecha (5 cols) — Bandeja Multi-Ítem y Campos Universales 100% Editables */}
              <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
                <div
                  className="rounded-3xl bg-white p-6 border-2 shadow-md space-y-5"
                  style={{ borderColor: activePalette.primaryHex }}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="px-2 py-0.5 rounded font-mono text-[10px] font-extrabold"
                          style={{
                            backgroundColor: activePalette.primaryHex,
                            color: activePalette.buttonTextHex,
                          }}
                        >
                          PASO 03 & 04
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#090C12]">
                          BANDEJA UNIVERSAL & WHATSAPP
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-extrabold text-[#090C12] mt-1">
                        {liveDemo.primaryActionLabel}
                      </h3>
                    </div>
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: activePalette.primaryHex,
                        color: activePalette.buttonTextHex,
                      }}
                    >
                      <MessageCircle className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Lista Multi-Ítem seleccionada del catálogo con control de cantidades y subtotal */}
                  <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200/90 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-[#090C12]">
                        SELECCIÓN DEL CATÁLOGO ({cartItems.length}{' '}
                        {cartItems.length === 1 ? 'OPCIÓN' : 'OPCIONES'}):
                      </span>
                      {estimatedNumericTotal > 0 && (
                        <span
                          className="font-extrabold px-2 py-0.5 rounded tabular-nums"
                          style={{
                            backgroundColor: activePalette.primaryHex,
                            color: activePalette.buttonTextHex,
                          }}
                        >
                          Subtotal: $
                          {estimatedNumericTotal.toLocaleString('es-MX')} MXN
                        </span>
                      )}
                    </div>

                    {cartItems.length === 0 ? (
                      <div className="text-xs text-slate-500 py-2">
                        Toca &ldquo;Agregar a solicitud&rdquo; en cualquier
                        tarjeta del catálogo para armar tu pedido o cita.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {cartItems.map((entry) => (
                          <div
                            key={entry.item.id}
                            className="rounded-xl bg-white p-2.5 border border-slate-200 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-900 shrink-0">
                                <OptimizedImage
                                  src={
                                    entry.item.imageUrl || liveDemo.heroImage
                                  }
                                  alt={entry.item.name}
                                  width={80}
                                  height={80}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#090C12] truncate">
                                  {entry.item.name}
                                </div>
                                <div className="text-[11px] font-mono text-slate-600 tabular-nums">
                                  {entry.item.examplePrice}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateCartQuantity(entry.item.id, -1)
                                }
                                className="h-6 w-6 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <span className="text-xs font-mono font-bold w-6 text-center tabular-nums">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateCartQuantity(entry.item.id, 1)
                                }
                                className="h-6 w-6 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-xs font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Formulario Universal 100% Adaptable a Cualquier Giro */}
                  <form onSubmit={handleDemoSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Nombre del cliente *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Ej. Carlos Mendoza"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#090C12] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          WhatsApp del cliente
                        </label>
                        <input
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="Ej. 686 123 4567"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:border-[#090C12] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Campo Universal 1 (100% Editable para cualquier negocio) */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        {isDirectEditMode ? (
                          <input
                            type="text"
                            value={
                              liveDemo.customField1Label || field1Config.label
                            }
                            onChange={(e) => {
                              setLiveDemo({
                                ...liveDemo,
                                customField1Label: e.target.value,
                              });
                              setIsCustomModified(true);
                            }}
                            className="w-full rounded border border-sky-400 bg-sky-50 px-2 py-0.5 text-xs font-bold text-[#090C12]"
                          />
                        ) : (
                          <label className="block text-xs font-bold text-slate-800">
                            {liveDemo.customField1Label || field1Config.label}
                          </label>
                        )}
                      </div>
                      <select
                        value={selectedZoneOrVehicle}
                        onChange={(e) =>
                          setSelectedZoneOrVehicle(e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-[#090C12] focus:outline-none"
                      >
                        {(
                          liveDemo.customField1Options || field1Config.options
                        ).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {isDirectEditMode && (
                        <input
                          type="text"
                          value={(
                            liveDemo.customField1Options || field1Config.options
                          ).join(' | ')}
                          onChange={(e) => {
                            const nextOpts = e.target.value
                              .split('|')
                              .map((s) => s.trim())
                              .filter(Boolean);
                            setLiveDemo({
                              ...liveDemo,
                              customField1Options: nextOpts,
                            });
                            if (nextOpts[0]) {
                              setSelectedZoneOrVehicle(nextOpts[0]);
                            }
                            setIsCustomModified(true);
                          }}
                          placeholder="Opciones separadas por | (Ej. Sucursal | A domicilio)"
                          className="mt-1 w-full rounded border border-sky-300 bg-sky-50/60 px-2 py-1 text-[11px] font-mono text-slate-700"
                        />
                      )}
                    </div>

                    {/* Campo Universal 2 (100% Editable para cualquier negocio) */}
                    <div>
                      <div className="mb-1">
                        {isDirectEditMode ? (
                          <input
                            type="text"
                            value={
                              liveDemo.customField2Label || field2Config.label
                            }
                            onChange={(e) => {
                              setLiveDemo({
                                ...liveDemo,
                                customField2Label: e.target.value,
                              });
                              setIsCustomModified(true);
                            }}
                            className="w-full rounded border border-sky-400 bg-sky-50 px-2 py-0.5 text-xs font-bold text-[#090C12]"
                          />
                        ) : (
                          <label className="block text-xs font-bold text-slate-800">
                            {liveDemo.customField2Label || field2Config.label}
                          </label>
                        )}
                      </div>
                      <input
                        type="text"
                        value={specialOption}
                        onChange={(e) => setSpecialOption(e.target.value)}
                        placeholder={
                          liveDemo.customField2Placeholder ||
                          field2Config.placeholder
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#090C12] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Fecha deseada
                        </label>
                        <input
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#090C12] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Notas adicionales
                        </label>
                        <input
                          type="text"
                          value={customDetails}
                          onChange={(e) => setCustomDetails(e.target.value)}
                          placeholder="Detalles adicionales..."
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#090C12] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Vista previa en vivo del mensaje estructurado de WhatsApp */}
                    <div className="rounded-2xl bg-[#ECFDF5] border border-emerald-300 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-emerald-900">
                        <span className="font-bold">
                          MENSAJE ESTRUCTURADO QUE RECIBE EL NEGOCIO:
                        </span>
                        <span>Tiempo Real</span>
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-[11px] text-slate-800 bg-white p-3 rounded-xl border border-emerald-200 leading-relaxed">
                        {buildStructuredMessage()}
                      </pre>
                    </div>

                    <div className="pt-1 flex flex-col gap-2">
                      <button
                        type="submit"
                        style={{
                          backgroundColor: activePalette.primaryHex,
                          color: activePalette.buttonTextHex,
                        }}
                        className="w-full py-3 px-4 rounded-xl text-xs font-extrabold transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shadow-sm hover:brightness-110"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Simular envío instantáneo en la Mini App</span>
                      </button>

                      {cleanActiveWhatsapp && (
                        <a
                          href={`https://wa.me/${cleanActiveWhatsapp}?text=${encodeURIComponent(
                            buildStructuredMessage()
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>
                            Abrir en WhatsApp real ({activeWhatsapp})
                          </span>
                        </a>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {activeNav === 'bitacora' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div
                      className="text-xs font-mono font-bold"
                      style={{ color: activePalette.primaryHex }}
                    >
                      BITÁCORA FOTOGRÁFICA DE TRABAJOS EN MEXICALI (DEMOSTRACIÓN)
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#090C12] mt-1">
                      Así muestra {liveDemo.name} su trabajo real para generar
                      confianza
                    </h3>
                  </div>
                  <span className="text-xs text-slate-500">
                    Fotografías con carga optimizada WebP
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {(liveDemo.gallery || []).map((work) => (
                    <div
                      key={work.id}
                      className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between shadow-xs"
                    >
                      <div>
                        <div className="relative h-52 w-full bg-slate-900">
                          <OptimizedImage
                            src={work.imageUrl}
                            alt={work.title}
                            width={600}
                            height={400}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-xs text-[11px] font-mono text-cyan-300">
                              {work.timeAgo}
                            </span>
                            {work.highlightSpec && (
                              <span
                                className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold"
                                style={{
                                  backgroundColor: activePalette.primaryHex,
                                  color: activePalette.buttonTextHex,
                                }}
                              >
                                {work.highlightSpec}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="p-5 space-y-2">
                          <div
                            className="text-xs font-mono flex items-center gap-1.5 font-semibold"
                            style={{ color: activePalette.primaryHex }}
                          >
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span>{work.colonia}</span>
                          </div>
                          <h4 className="font-display text-base font-bold text-[#090C12] leading-snug">
                            {work.title}
                          </h4>
                          {work.description && (
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {work.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {liveDemo.reviews && liveDemo.reviews.length > 0 && (
                <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-200 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div
                        className="text-xs font-mono font-bold"
                        style={{ color: activePalette.primaryHex }}
                      >
                        EXPERIENCIA DE CLIENTES EN MEXICALI (EJEMPLO DEMOSTRATIVO)
                      </div>
                      <h4 className="font-display text-lg font-bold text-[#090C12] mt-0.5">
                        Por qué los clientes prefieren pedir desde la Mini App
                      </h4>
                    </div>
                    <ShieldCheck
                      className="h-6 w-6"
                      style={{ color: activePalette.primaryHex }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {liveDemo.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl bg-slate-50 p-5 border border-slate-200/80 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-display text-sm font-bold text-[#090C12]">
                            {rev.clientName}
                          </div>
                          <span
                            className="text-xs font-mono font-semibold"
                            style={{ color: activePalette.primaryHex }}
                          >
                            {rev.colonia} · Mexicali
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                        <div className="text-[11px] font-mono text-slate-500 pt-1">
                          Servicio solicitado: {rev.serviceName}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeNav === 'ubicacion' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-5">
                <h3 className="font-display text-lg font-bold text-[#090C12]">
                  Ubicación, Horarios y Zonas de Cobertura en Mexicali
                </h3>
                <div className="space-y-4 text-sm text-slate-600">
                  <div className="flex items-start gap-3">
                    <Clock
                      className="h-4 w-4 shrink-0 mt-1"
                      style={{ color: activePalette.primaryHex }}
                    />
                    <div>
                      <div className="font-semibold text-[#090C12]">
                        Horario de atención
                      </div>
                      <div>{liveDemo.schedule}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="h-4 w-4 shrink-0 mt-1"
                      style={{ color: activePalette.primaryHex }}
                    />
                    <div>
                      <div className="font-semibold text-[#090C12]">
                        Dirección en Mexicali
                      </div>
                      <div>{liveDemo.fictionalLocation}</div>
                    </div>
                  </div>
                  {liveDemo.coverageZones && (
                    <div className="flex items-start gap-3">
                      <Truck
                        className="h-4 w-4 shrink-0 mt-1"
                        style={{ color: activePalette.primaryHex }}
                      />
                      <div>
                        <div className="font-semibold text-[#090C12]">
                          Colonias y zonas frecuentes en Mexicali
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {liveDemo.coverageZones.map((z) => (
                            <span
                              key={z}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-medium text-slate-700 border border-slate-200"
                            >
                              {z}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Wrench
                      className="h-4 w-4 shrink-0 mt-1"
                      style={{ color: activePalette.primaryHex }}
                    />
                    <div>
                      <div className="font-semibold text-[#090C12]">
                        Conexión con Google Business Profile
                      </div>
                      <div className="text-xs leading-relaxed mt-0.5">
                        En la implementación real de tu negocio, integramos el
                        botón de ruta directa en Google Maps y enlace a tu ficha
                        comercial verificada.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white p-6 border border-slate-200 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div
                      className="h-20 w-20 rounded-2xl bg-[#090C12] text-white flex items-center justify-center shrink-0 border-2"
                      style={{ borderColor: activePalette.primaryHex }}
                    >
                      <QrCode
                        className="h-11 w-11"
                        style={{ color: activePalette.lightAccentHex }}
                      />
                    </div>
                    <div className="space-y-1">
                      <div
                        className="text-xs font-mono font-bold"
                        style={{ color: activePalette.primaryHex }}
                      >
                        NEXO CONNECT · QR + NFC EN MOSTRADOR
                      </div>
                      <h4 className="font-display text-base font-bold text-[#090C12]">
                        Cómo abren tus clientes la Mini App de {liveDemo.name}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Al escanear el acrílico QR en recepción o acercar su
                        celular a la tarjeta inteligente NFC, esta Mini App se
                        abre en menos de 1 segundo sin instalar nada.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 text-xs space-y-1.5">
                    <div className="font-semibold text-[#090C12] flex items-center gap-1.5">
                      <Sparkles
                        className="h-3.5 w-3.5"
                        style={{ color: activePalette.primaryHex }}
                      />
                      <span>
                        Especialidades configuradas en esta Mini App:
                      </span>
                    </div>
                    <ul className="space-y-1 text-slate-600 pl-1">
                      {liveDemo.specialties.map((sp, idx) => (
                        <li key={idx}>• {sp}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    ¿Quieres proyectar tu propio giro comercial?
                  </span>
                  <button
                    type="button"
                    onClick={() => onRequestDemoForMyBusiness(liveDemo.name)}
                    style={{
                      backgroundColor: activePalette.primaryHex,
                      color: activePalette.buttonTextHex,
                    }}
                    className="px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Solicitar para mi comercio
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeNav === 'personalizar' && (
            <div className="space-y-6">
              {/* Encabezado del Estudio Maestro 100% Editable y Guardable */}
              <div
                className="rounded-2xl bg-[#090C12] text-white p-6 border-2 flex flex-wrap items-center justify-between gap-4"
                style={{ borderColor: activePalette.primaryHex }}
              >
                <div className="space-y-1 max-w-2xl">
                  <div
                    className="text-xs font-mono font-bold"
                    style={{ color: activePalette.lightAccentHex }}
                  >
                    ARQUITECTURA MAESTRA NEXO SIGNATURE · ESTILO ÚNICO 100% EDITABLE
                  </div>
                  <h3 className="font-display text-lg font-bold">
                    Cambia colores por temporada (Navidad, Mes Patrio, Buen Fin) o pon el color exacto de tu negocio
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Elige con un clic una paleta festiva o usa el selector de color libre, ordena el catálogo y guarda todo permanentemente en la plataforma.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLiveDemo(demo);
                      setIsCustomModified(false);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restaurar original</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSavingMaster}
                    onClick={() => handleSaveMasterStyleAndDemo()}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Guardar Color y Estilo en Plataforma</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveNav('catalogo')}
                    style={{
                      backgroundColor: activePalette.primaryHex,
                      color: activePalette.buttonTextHex,
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
                  >
                    Ver Mini App
                  </button>
                </div>
              </div>

              {/* Bloque Visual Explicado Paso a Paso para Cambiar Colores por Temporada */}
              <div className="rounded-2xl bg-white p-6 border-2 border-slate-200 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-extrabold text-[#090C12]">
                      0. Cambio Rápido de Colores por Temporada o Marca (1 Clic)
                    </h4>
                    <p className="text-xs text-slate-600">
                      Toca cualquiera de estas tarjetas para vestir la Mini App de{' '}
                      <strong>Navidad (Rojo & Oro)</strong>,{' '}
                      <strong>Fiestas Patrias (Verde, Blanco y Rojo)</strong>,{' '}
                      <strong>Buen Fin</strong> o elige tu propio color libre:
                    </p>
                  </div>
                  <ListFilter
                    className="h-5 w-5"
                    style={{ color: activePalette.primaryHex }}
                  />
                </div>

                {/* Tarjetas grandes de selección de temporada para que sea 100% claro */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SEASONAL_PALETTES.map((palette) => {
                    const isSelected = activeSeasonalPaletteId === palette.id;
                    return (
                      <button
                        key={palette.id}
                        type="button"
                        onClick={() => handleSelectSeasonalPalette(palette.id)}
                        style={
                          isSelected
                            ? {
                                borderColor: palette.primaryHex,
                                backgroundColor: '#FFFFFF',
                              }
                            : undefined
                        }
                        className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'shadow-md ring-2 ring-black/5'
                            : 'border-slate-200 hover:border-slate-400 bg-white'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold"
                              style={{
                                backgroundColor: palette.primaryHex,
                                color: palette.buttonTextHex,
                              }}
                            >
                              {palette.seasonTag}
                            </span>
                            <div className="flex items-center gap-1">
                              {palette.swatchColors.map((hex, i) => (
                                <span
                                  key={i}
                                  className="h-4 w-4 rounded-full border border-slate-300"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="font-display text-sm font-extrabold text-[#090C12]">
                            {palette.shortLabel}
                          </div>
                          <p className="text-[11px] text-slate-600 leading-snug">
                            {palette.defaultBannerText}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold">
                          <span style={{ color: palette.primaryHex }}>
                            {isSelected ? '✓ Tema Activo Ahora' : 'Aplicar con 1 clic →'}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {palette.primaryHex}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Controles de Color Libre y Mensaje de Cinta de Temporada */}
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Color Principal Libre (Botones, Precios y Bordes)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={activePalette.primaryHex}
                        onChange={(e) =>
                          handleCustomColorChange('primary', e.target.value)
                        }
                        className="h-10 w-14 rounded-lg cursor-pointer border border-slate-300 bg-white p-0.5"
                      />
                      <input
                        type="text"
                        value={activePalette.primaryHex}
                        onChange={(e) =>
                          handleCustomColorChange('primary', e.target.value)
                        }
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Segundo Color (Para degradado Navideño o Patrio)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={activePalette.secondaryHex}
                        onChange={(e) =>
                          handleCustomColorChange('secondary', e.target.value)
                        }
                        className="h-10 w-14 rounded-lg cursor-pointer border border-slate-300 bg-white p-0.5"
                      />
                      <input
                        type="text"
                        value={activePalette.secondaryHex}
                        onChange={(e) =>
                          handleCustomColorChange('secondary', e.target.value)
                        }
                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Mensaje de la Cinta Superior de Temporada
                    </label>
                    <input
                      type="text"
                      value={activeSeasonalBannerText}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCurrentMasterStyle((prev) => ({
                          ...prev,
                          seasonalBannerText: val,
                        }));
                        setLiveDemo((prev) => ({
                          ...prev,
                          seasonalBannerText: val,
                        }));
                        setIsCustomModified(true);
                      }}
                      placeholder="Ej. Promoción Especial de Navidad en Mexicali..."
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Datos generales y Campos Universales de la Mini App en vivo */}
                <div className="lg:col-span-5 rounded-2xl bg-white p-6 border border-slate-200 space-y-3.5">
                  <h4 className="font-display text-sm font-bold text-[#090C12]">
                    1. Identidad del Negocio y Campos Universales de Solicitud
                  </h4>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nombre del comercio
                    </label>
                    <input
                      type="text"
                      value={liveDemo.name}
                      onChange={(e) => {
                        setLiveDemo({ ...liveDemo, name: e.target.value });
                        setIsCustomModified(true);
                      }}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Colonia / Zona en Mexicali
                      </label>
                      <input
                        type="text"
                        value={liveDemo.neighborhood || ''}
                        onChange={(e) => {
                          setLiveDemo({
                            ...liveDemo,
                            neighborhood: e.target.value,
                          });
                          setIsCustomModified(true);
                        }}
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Estado en vivo (Cinta operativa)
                      </label>
                      <input
                        type="text"
                        value={liveDemo.liveStatusText || ''}
                        onChange={(e) => {
                          setLiveDemo({
                            ...liveDemo,
                            liveStatusText: e.target.value,
                          });
                          setIsCustomModified(true);
                        }}
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Giro o subtítulo comercial
                    </label>
                    <input
                      type="text"
                      value={liveDemo.categoryLabel}
                      onChange={(e) => {
                        setLiveDemo({
                          ...liveDemo,
                          categoryLabel: e.target.value,
                        });
                        setIsCustomModified(true);
                      }}
                      className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Título de la Bandeja de Pedido / Cita
                    </label>
                    <input
                      type="text"
                      value={liveDemo.primaryActionLabel}
                      onChange={(e) => {
                        setLiveDemo({
                          ...liveDemo,
                          primaryActionLabel: e.target.value,
                        });
                        setIsCustomModified(true);
                      }}
                      className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-200 space-y-2.5">
                    <div
                      className="text-xs font-mono font-bold"
                      style={{ color: activePalette.primaryHex }}
                    >
                      CAMPOS UNIVERSALES DEL FORMULARIO (PARA CUALQUIER GIRO)
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Pregunta 1 del Formulario (Desplegable)
                      </label>
                      <input
                        type="text"
                        value={
                          liveDemo.customField1Label || field1Config.label
                        }
                        onChange={(e) => {
                          setLiveDemo({
                            ...liveDemo,
                            customField1Label: e.target.value,
                          });
                          setIsCustomModified(true);
                        }}
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Opciones de la Pregunta 1 (Separadas por coma o |)
                      </label>
                      <textarea
                        rows={2}
                        value={(
                          liveDemo.customField1Options || field1Config.options
                        ).join(' | ')}
                        onChange={(e) => {
                          const opts = e.target.value
                            .split(/[|,]/)
                            .map((s) => s.trim())
                            .filter(Boolean);
                          setLiveDemo({
                            ...liveDemo,
                            customField1Options: opts,
                          });
                          if (opts[0]) setSelectedZoneOrVehicle(opts[0]);
                          setIsCustomModified(true);
                        }}
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Pregunta 2 del Formulario (Texto libre / Especificación)
                      </label>
                      <input
                        type="text"
                        value={
                          liveDemo.customField2Label || field2Config.label
                        }
                        onChange={(e) => {
                          setLiveDemo({
                            ...liveDemo,
                            customField2Label: e.target.value,
                          });
                          setIsCustomModified(true);
                        }}
                        className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* Editor del catálogo en vivo */}
                <div className="lg:col-span-7 rounded-2xl bg-white p-6 border border-slate-200 space-y-5">
                  <h4 className="font-display text-sm font-bold text-[#090C12]">
                    2. Catálogo 100% Editable y Ordenable (
                    {liveDemo.catalog.length} ítems)
                  </h4>

                  <form
                    onSubmit={handleAddLiveCatalogItem}
                    className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-3"
                  >
                    <div
                      className="text-xs font-semibold"
                      style={{ color: activePalette.primaryHex }}
                    >
                      Agregar nuevo producto o servicio a esta Mini App
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        required
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        placeholder="Nombre del producto/servicio *"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={newItemCategory}
                        onChange={(e) => setNewItemCategory(e.target.value)}
                        placeholder="Categoría (ej. Especiales)"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={newItemPrice}
                        onChange={(e) => setNewItemPrice(e.target.value)}
                        placeholder="Precio (ej. $650 MXN)"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={newItemSpec}
                        onChange={(e) => setNewItemSpec(e.target.value)}
                        placeholder="Tiempo o porciones (ej. Entrega en 45 min)"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={newItemImage}
                        onChange={(e) => setNewItemImage(e.target.value)}
                        placeholder="URL de foto (opcional)"
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newItemDesc}
                        onChange={(e) => setNewItemDesc(e.target.value)}
                        placeholder="Descripción detallada del servicio o producto..."
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        style={{
                          backgroundColor: activePalette.primaryHex,
                          color: activePalette.buttonTextHex,
                        }}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                    {liveDemo.catalog.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 p-3.5 space-y-2 bg-slate-50/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-bold text-slate-500">
                            #{idx + 1}
                          </span>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              handleUpdateCatalogItemField(item.id, {
                                name: e.target.value,
                              })
                            }
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold"
                          />
                          <input
                            type="text"
                            value={item.examplePrice}
                            onChange={(e) =>
                              handleUpdateCatalogItemField(item.id, {
                                examplePrice: e.target.value,
                              })
                            }
                            className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-mono font-bold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              handleMoveCatalogItem(item.id, 'up')
                            }
                            className="p-1 text-slate-500 hover:text-[#090C12]"
                            title="Subir"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleMoveCatalogItem(item.id, 'down')
                            }
                            className="p-1 text-slate-500 hover:text-[#090C12]"
                            title="Bajar"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCatalogItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                            title="Eliminar ítem"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={item.category}
                            onChange={(e) =>
                              handleUpdateCatalogItemField(item.id, {
                                category: e.target.value,
                              })
                            }
                            placeholder="Categoría"
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                          />
                          <input
                            type="text"
                            value={item.durationOrSpec || ''}
                            onChange={(e) =>
                              handleUpdateCatalogItemField(item.id, {
                                durationOrSpec: e.target.value,
                              })
                            }
                            placeholder="Tiempo / Especificación"
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                          />
                          <input
                            type="text"
                            value={item.imageUrl || ''}
                            onChange={(e) =>
                              handleUpdateCatalogItemField(item.id, {
                                imageUrl: e.target.value,
                              })
                            }
                            placeholder="URL de foto"
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono"
                          />
                        </div>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) =>
                            handleUpdateCatalogItemField(item.id, {
                              description: e.target.value,
                            })
                          }
                          placeholder="Descripción del artículo..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeNav === 'asistente-ia' && (
            <DemoBusinessAiWidget
              demo={liveDemo}
              variant="modal"
              onSelectRecommendedItem={(item, lastQuestion) => {
                handleSelectCatalogItem(item);
                if (lastQuestion) {
                  setCustomDetails(
                    `Recomendado por Asistente IA (${item.name}). Consulta del cliente: "${lastQuestion}"`
                  );
                }
                setActiveNav('catalogo');
                onShowToast({
                  id: `ai-pick-${Date.now()}`,
                  title: 'Servicio cargado desde el Asistente IA',
                  message: `Se agregó "${item.name}" a la bandeja de solicitud de ${liveDemo.name}.`,
                  variant: 'success',
                });
              }}
              onRequestAiForMyBusiness={(demoName) =>
                onRequestDemoForMyBusiness(`${demoName} + Asistente IA 24/7`)
              }
            />
          )}

          {activeNav === 'mini-crm' && (
            <DemoMiniCrmWidget
              demo={liveDemo}
              officialWhatsapp={officialWhatsapp}
              onRequestDemoForMyBusiness={(demoName) =>
                onRequestDemoForMyBusiness(
                  `${demoName} + Mini-CRM de Recompra por WhatsApp`
                )
              }
              onShowToast={onShowToast}
            />
          )}

          {/* Barra inferior de Cotización Rápida */}
          <div
            className="mt-8 rounded-2xl bg-[#090C12] text-white p-5 border-2 space-y-4"
            style={{ borderColor: activePalette.primaryHex }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div
                  className="text-[11px] font-mono font-bold"
                  style={{ color: activePalette.lightAccentHex }}
                >
                  TEMA ACTIVO: {activePalette.fullName.toUpperCase()}
                </div>
                <div className="font-display text-sm sm:text-base font-bold text-white">
                  ¿Quieres una Mini App con este estilo para {liveDemo.name} o
                  enviársela a un cliente?
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {cleanOfficialNexoWa && (
                  <a
                    href={`https://wa.me/${cleanOfficialNexoWa}?text=${encodeURIComponent(
                      `Hola NEXO DIGITAL MEXICALI, configuré la Mini App "${liveDemo.name}" con el tema de color "${activePalette.shortLabel}" y me interesa activarla.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>
                      Cotizar por WhatsApp (
                      {officialWhatsapp?.trim() || '686 281 3710'})
                    </span>
                  </a>
                )}

                {isOwnerStudioOpen && (
                  <button
                    type="button"
                    onClick={() => setShowDemoQuotePanel((prev) => !prev)}
                    style={{
                      borderColor: activePalette.primaryHex,
                      color: activePalette.lightAccentHex,
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border text-xs font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {showDemoQuotePanel
                        ? 'Ocultar Envío a Cliente'
                        : 'Modo Asesor (Nuestro): Enviar a WhatsApp de Cliente'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onRequestDemoForMyBusiness(liveDemo.name)}
                  style={{
                    backgroundColor: activePalette.primaryHex,
                    color: activePalette.buttonTextHex,
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer"
                >
                  Solicitar en Formulario
                </button>
              </div>
            </div>

            {showDemoQuotePanel && (
              <div className="pt-4 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-4 space-y-2">
                  <label className="block text-xs font-semibold text-slate-300">
                    WhatsApp del dueño del comercio (686...):
                  </label>
                  <input
                    type="tel"
                    value={demoProspectPhone}
                    onChange={(e) => setDemoProspectPhone(e.target.value)}
                    placeholder="Ej. 686 123 4567"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    El mensaje de la derecha es 100% editable para que ajustes
                    precios o alcances en el momento.
                  </p>
                </div>

                <div className="lg:col-span-8 space-y-2.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Propuesta editable para enviar por WhatsApp:
                  </label>
                  <textarea
                    rows={5}
                    value={demoQuoteText}
                    onChange={(e) => setDemoQuoteText(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs font-mono text-slate-100 leading-relaxed focus:outline-none"
                  />
                  <div className="flex flex-wrap justify-end gap-2">
                    <a
                      href={`https://wa.me/${formatWaDigits(
                        demoProspectPhone
                      )}?text=${encodeURIComponent(demoQuoteText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {demoProspectPhone.trim()
                          ? `Enviar propuesta al ${demoProspectPhone.trim()}`
                          : 'Elegir contacto en WhatsApp y enviar'}
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
