import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  CreditCard,
  Download,
  Info,
  Layers,
  MapPin,
  Phone,
  QrCode,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TabletSmartphone,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface NfcScanGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLiveDemo: () => void;
  onRequestNexoConnect: () => void;
}

type PhonePlatform = 'iphone' | 'android';
type AndroidSubModel = 'center' | 'upper_center';
type HardwareType = 'counter_stand' | 'table_talker' | 'business_card';

interface OfflineNfcBusinessPayload {
  id: string;
  shortLabel: string;
  businessName: string;
  category: string;
  address: string;
  neighborhoodAndRef: string;
  gpsCoordinates: string;
  phoneDisplay: string;
  phoneTelUri: string;
  hoursPrimary: string;
  hoursSecondary: string;
  offlinePromoCode: string;
  chipMemoryUsedBytes: number;
  chipTotalBytes: number;
  pwaCachedUrl: string;
}

const OFFLINE_NFC_PRESETS: OfflineNfcBusinessPayload[] = [
  {
    id: 'taller-ac',
    shortLabel: 'Taller A/C & Mecánica',
    businessName: 'Master Auto & A/C Mexicali',
    category: 'Refrigeración Automotriz & Mecánica Preventiva',
    address: 'Blvd. Lázaro Cárdenas #2480, Col. Las Flores, Mexicali, B.C.',
    neighborhoodAndRef: 'A 2 cuadras de Calz. Independencia · Bahía Refrigerada',
    gpsCoordinates: '32.6278, -115.4412',
    phoneDisplay: '+52 (686) 281-3710',
    phoneTelUri: 'tel:+526862813710',
    hoursPrimary: 'Lun a Vie: 8:00 AM – 6:30 PM | Sáb: 8:00 AM – 3:00 PM',
    hoursSecondary: 'Guardia de Verano (50°C): Recepción Express desde 7:30 AM',
    offlinePromoCode: 'NEXO-AC15 (Escaneo diagnóstico sin costo en mostrador)',
    chipMemoryUsedBytes: 384,
    chipTotalBytes: 504,
    pwaCachedUrl: 'https://nexo.mxl/master-auto',
  },
  {
    id: 'restaurante-pickup',
    shortLabel: 'Restaurante Pick-Up',
    businessName: 'Asadero & Taquería El Cachora VIP',
    category: 'Gastronomía Local · Pick-Up 0% Comisión',
    address: 'Calz. Cetys #1820, Zona Dorada, Mexicali, B.C.',
    neighborhoodAndRef: 'Frente a Plaza Comercial · Carril Drive-Thru / Pick-Up',
    gpsCoordinates: '32.6394, -115.4089',
    phoneDisplay: '+52 (686) 281-3710',
    phoneTelUri: 'tel:+526862813710',
    hoursPrimary: 'Mar a Dom: 12:00 PM – 11:30 PM | Lun: 1:00 PM – 10:00 PM',
    hoursSecondary: 'Ventanilla Pick-Up Express sin bajarte del auto',
    offlinePromoCode: 'NEXO-BEBIDA (Bebida grande gratis al ordenar directo)',
    chipMemoryUsedBytes: 392,
    chipTotalBytes: 504,
    pwaCachedUrl: 'https://nexo.mxl/asadero-vip',
  },
  {
    id: 'clinica-frontera',
    shortLabel: 'Clínica / Consultorio',
    businessName: 'Baja Smile Dental & Medical Center',
    category: 'Odontología Especializada · Border Medical Zone',
    address: 'Av. Reforma #945, Col. Nueva (Zona Médica), Mexicali, B.C.',
    neighborhoodAndRef: '5 min from Calexico West Port of Entry · Estacionamiento Privado',
    gpsCoordinates: '32.6632, -115.4871',
    phoneDisplay: '+52 (686) 281-3710',
    phoneTelUri: 'tel:+526862813710',
    hoursPrimary: 'Mon–Fri / Lun–Vie: 8:30 AM – 7:00 PM | Sat / Sáb: 9:00 AM – 4:00 PM',
    hoursSecondary: 'Atención Bilingüe ES/EN · Aceptamos MXN / USD',
    offlinePromoCode: 'NEXO-BORDER (Valoración 3D Preferencial MXN/USD)',
    chipMemoryUsedBytes: 418,
    chipTotalBytes: 504,
    pwaCachedUrl: 'https://nexo.mxl/baja-smile',
  },
  {
    id: 'tienda-comercio',
    shortLabel: 'Tienda / Boutique Local',
    businessName: 'Minisúper & Boutique San Pedro MXL',
    category: 'Comercio Local, Combos Familiares & Regalos',
    address: 'Av. San Pedro Mezquital #610, Residencial San Pedro, Mexicali, B.C.',
    neighborhoodAndRef: 'Esquina con Calle Novena · Entrega Local y Pick-Up en Caja',
    gpsCoordinates: '32.6195, -115.3945',
    phoneDisplay: '+52 (686) 281-3710',
    phoneTelUri: 'tel:+526862813710',
    hoursPrimary: 'Lun a Dom: 7:00 AM – 10:00 PM (365 días)',
    hoursSecondary: 'Apartados y Pedidos Vecinales Express',
    offlinePromoCode: 'NEXO-VECINO ($20 MXN de regalo en tu primer Combo VIP)',
    chipMemoryUsedBytes: 376,
    chipTotalBytes: 504,
    pwaCachedUrl: 'https://nexo.mxl/san-pedro',
  },
];

interface StepItem {
  stepNumber: number;
  title: string;
  shortLabel: string;
  iosInstruction: string;
  androidInstruction: string;
  tip: string;
}

const GUIDE_STEPS: StepItem[] = [
  {
    stepNumber: 1,
    shortLabel: '1. Pantalla activa',
    title: 'Paso 1: Enciende o desbloquea la pantalla de tu teléfono',
    iosInstruction:
      'En iPhone (XR, 11, 12, 13, 14, 15 y 16) el lector NFC está activo de fábrica siempre que la pantalla esté encendida. No necesitas abrir ninguna app ni la cámara.',
    androidInstruction:
      'En Android (Samsung, Motorola, Xiaomi, Pixel) desbloquea tu teléfono y verifica en la barra superior de ajustes rápidos que el ícono "NFC" esté encendido.',
    tip: 'No necesitas instalar ninguna aplicación en iOS ni en Android.',
  },
  {
    stepNumber: 2,
    shortLabel: '2. Ubica tu antena',
    title: 'Paso 2: Identifica dónde está la antena NFC de tu celular',
    iosInstruction:
      'En todos los iPhone compatibles, la antena NFC se encuentra exactamente en el BORDE SUPERIOR TRASERO (al lado del módulo de cámaras).',
    androidInstruction:
      'En el 90% de equipos Android la antena está en la PARTE CENTRAL TRASERA del teléfono (en modelos Google Pixel o plegables se ubica ligeramente arriba del centro).',
    tip: 'Fundas de plástico, silicón o piel permiten la lectura sin problema.',
  },
  {
    stepNumber: 3,
    shortLabel: '3. Acerca a 1–2 cm',
    title: 'Paso 3: Acerca esa zona al ícono de ondas del soporte NEXO CONNECT',
    iosInstruction:
      'Inclina ligeramente tu iPhone y acerca la punta superior a 1 o 2 centímetros del símbolo sin contacto en el acrílico de mostrador, menú o tarjeta.',
    androidInstruction:
      'Coloca el reverso central de tu Android a 1 o 2 centímetros del símbolo sin contacto de NEXO CONNECT y mantenlo ahí durante medio segundo.',
    tip: 'No es necesario golpear el soporte; basta con sostenerlo a 1–2 cm por 0.3 segundos.',
  },
  {
    stepNumber: 4,
    shortLabel: '4. Toca notificación',
    title: 'Paso 4: Toca la notificación en pantalla para abrir la Mini App',
    iosInstruction:
      'Aparecerá un banner emergente de Safari en la parte superior de tu iPhone ("Etiqueta NFC de sitio web"). Tócalo para abrir el catálogo y WhatsApp del negocio.',
    androidInstruction:
      'Tu Android vibrará suavemente y abrirá de forma directa en Chrome el enlace web de la Mini App Comercial con precios, ubicación y botón de WhatsApp.',
    tip: 'Si un teléfono antiguo no tiene NFC, el mismo soporte incluye Código QR impreso.',
  },
];

const HARDWARE_OPTIONS: Array<{
  id: HardwareType;
  label: string;
  locationLabel: string;
  hotspotDescription: string;
}> = [
  {
    id: 'counter_stand',
    label: 'Acrílico de Mostrador',
    locationLabel: 'Recepción / Caja / Consultorio',
    hotspotDescription: 'Centro del círculo luminoso NFC (mitad superior del acrílico)',
  },
  {
    id: 'table_talker',
    label: 'Soporte de Mesa / Pick-Up',
    locationLabel: 'Restaurantes / Cafeterías / Barras',
    hotspotDescription: 'Insignia NFC frontal junto al código QR de pedido rápido',
  },
  {
    id: 'business_card',
    label: 'Tarjeta Inteligente NFC',
    locationLabel: 'Ventas B2B / Dueños de Negocio',
    hotspotDescription: 'Centro de la tarjeta PVC con chip integrado NEXO',
  },
];

export const NfcScanGuideModal: React.FC<NfcScanGuideModalProps> = ({
  isOpen,
  onClose,
  onOpenLiveDemo,
  onRequestNexoConnect,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [platform, setPlatform] = useState<PhonePlatform>('iphone');
  const [androidZone, setAndroidZone] = useState<AndroidSubModel>('center');
  const [hardware, setHardware] = useState<HardwareType>('counter_stand');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [scanStage, setScanStage] = useState<'idle' | 'approaching' | 'detected'>(
    'detected'
  );
  const [autoDetectedLabel, setAutoDetectedLabel] = useState<string>('');
  const [selectedOfflinePresetId, setSelectedOfflinePresetId] =
    useState<string>('taller-ac');
  const [offlineViewMode, setOfflineViewMode] = useState<'visual_card' | 'raw_ndef'>(
    'visual_card'
  );
  const [vcardSavedFeedback, setVcardSavedFeedback] = useState<boolean>(false);

  const activeOfflinePayload =
    OFFLINE_NFC_PRESETS.find((item) => item.id === selectedOfflinePresetId) ||
    OFFLINE_NFC_PRESETS[0];

  const buildRawNdefVcardPayload = (payload: OfflineNfcBusinessPayload): string => {
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${payload.businessName}`,
      `ORG:${payload.businessName};${payload.category}`,
      `TEL;TYPE=CELL,VOICE,PREF:${payload.phoneDisplay}`,
      `ADR;TYPE=WORK:;;${payload.address};Mexicali;B.C.;21000;MX`,
      `GEO:${payload.gpsCoordinates.replace(', ', ';')}`,
      `NOTE:Horario: ${payload.hoursPrimary} (${payload.hoursSecondary}) | Ref: ${payload.neighborhoodAndRef} | Beneficio NFC: ${payload.offlinePromoCode}`,
      `URL:${payload.pwaCachedUrl}`,
      'END:VCARD',
    ].join('\n');
  };

  const handleDownloadOfflineVcard = () => {
    if (typeof window === 'undefined') return;
    const vcardContent = buildRawNdefVcardPayload(activeOfflinePayload);
    const blob = new Blob([vcardContent], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeOfflinePayload.id}-nexo-nfc-offline.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setVcardSavedFeedback(true);
    window.setTimeout(() => setVcardSavedFeedback(false), 3000);
  };

  // Detectar automáticamente iOS vs Android al abrir el overlay
  useEffect(() => {
    if (!isOpen) return;

    if (typeof navigator !== 'undefined') {
      const ua = navigator.userAgent.toLowerCase();
      if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
        setPlatform('iphone');
        setAutoDetectedLabel('Detectamos que nos visitas desde iOS (iPhone)');
      } else if (ua.includes('android')) {
        setPlatform('android');
        setAutoDetectedLabel('Detectamos que nos visitas desde Android');
      } else {
        setAutoDetectedLabel('Guía optimizada para iOS (iPhone) y Android');
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSimulateTap = () => {
    setScanStage('approaching');
    setTimeout(() => {
      setScanStage('detected');
    }, 850);
  };

  const currentStep = GUIDE_STEPS[activeStepIdx] || GUIDE_STEPS[0];
  const currentHardware =
    HARDWARE_OPTIONS.find((h) => h.id === hardware) || HARDWARE_OPTIONS[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nfc-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        >
          {/* Fondo oscuro con desenfoque */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[#0A0F1D]/80 backdrop-blur-sm"
          />

          {/* Contenedor principal del Overlay Interactivo NFC */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 16 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 16 }
            }
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-5xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[93vh] flex flex-col"
          >
            {/* Cabecera del Overlay con selector rápido de sistema operativo */}
            <div className="px-6 py-4 sm:px-8 sm:py-5 bg-[#0A0F1D] text-white flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 shrink-0">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
                  <Wifi className="h-3.5 w-3.5" />
                  <span>NEXO CONNECT · ASISTENTE VISUAL DE POSICIONAMIENTO NFC</span>
                  {autoDetectedLabel && (
                    <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-400/30 text-[10px]">
                      {autoDetectedLabel}
                    </span>
                  )}
                </div>
                <h2
                  id="nfc-guide-title"
                  className="font-display text-lg sm:text-xl font-bold tracking-tight text-white"
                >
                  Guía paso a paso: ¿Dónde colocar tu iPhone o Android frente al hardware NEXO CONNECT?
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar guía de escaneo NFC"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400 shrink-0 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Barra de progreso interactiva de los 4 pasos */}
            <div className="bg-slate-100 border-b border-slate-200 px-6 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
                {GUIDE_STEPS.map((st, idx) => {
                  const isActive = idx === activeStepIdx;
                  const isCompleted = idx < activeStepIdx;
                  return (
                    <button
                      key={st.stepNumber}
                      type="button"
                      onClick={() => {
                        setActiveStepIdx(idx);
                        handleSimulateTap();
                      }}
                      className={`px-3 py-2 rounded-xl text-left transition-all flex items-center gap-2 cursor-pointer border ${
                        isActive
                          ? 'bg-[#0A0F1D] text-white border-[#0A0F1D] shadow-xs'
                          : isCompleted
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-cyan-400 text-slate-950'
                            : isCompleted
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isCompleted ? '✓' : st.stepNumber}
                      </span>
                      <span className="text-xs font-semibold truncate">
                        {st.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cuerpo desplazable */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Columna Izquierda (6 cols): Simulador Visual Interactivo (Teléfono + Hardware NEXO CONNECT) */}
                <div className="lg:col-span-6 rounded-2xl bg-[#070B14] text-white p-5 sm:p-6 border border-slate-800 flex flex-col justify-between space-y-5">
                  {/* Controles de Sistema Operativo y Hardware NEXO CONNECT */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-slate-400 uppercase tracking-wider">
                        1. Elige tu sistema operativo:
                      </span>
                      <span className="font-mono text-cyan-400 font-semibold">
                        {platform === 'iphone'
                          ? 'Antena en Borde Superior'
                          : androidZone === 'center'
                            ? 'Antena en Reverso Central'
                            : 'Antena Centro-Superior'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-900 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setPlatform('iphone');
                          handleSimulateTap();
                        }}
                        className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          platform === 'iphone'
                            ? 'bg-[#0284C7] text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Smartphone className="h-4 w-4" />
                        <span>iPhone (iOS)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPlatform('android');
                          handleSimulateTap();
                        }}
                        className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          platform === 'android'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <TabletSmartphone className="h-4 w-4" />
                        <span>Android</span>
                      </button>
                    </div>

                    {/* Sub-selector para Android (Estándar Central vs Pixel / Flip) */}
                    {platform === 'android' && (
                      <div className="flex items-center justify-between gap-2 bg-slate-900/90 px-3 py-2 rounded-xl border border-slate-800 text-[11px]">
                        <span className="text-slate-400">Variante Android:</span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setAndroidZone('center')}
                            className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                              androidZone === 'center'
                                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Samsung / Motorola / Xiaomi (Centro)
                          </button>
                          <button
                            type="button"
                            onClick={() => setAndroidZone('upper_center')}
                            className={`px-2 py-1 rounded-md font-medium cursor-pointer ${
                              androidZone === 'upper_center'
                                ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            Pixel / Flip (Centro-Arriba)
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Selector de formato de Hardware NEXO CONNECT */}
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] font-mono text-slate-400 uppercase">
                        2. Formato de Hardware NEXO CONNECT en el negocio:
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {HARDWARE_OPTIONS.map((hw) => (
                          <button
                            key={hw.id}
                            type="button"
                            onClick={() => {
                              setHardware(hw.id);
                              handleSimulateTap();
                            }}
                            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              hardware === hw.id
                                ? 'bg-cyan-500/15 border-cyan-400 text-white'
                                : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            <div className="text-[11px] font-bold truncate">
                              {hw.label}
                            </div>
                            <div className="text-[9px] text-slate-400 truncate">
                              {hw.locationLabel}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Escenario visual animado: Smartphone acercándose al Hardware NEXO CONNECT */}
                  <div className="relative py-5 flex flex-col items-center justify-center min-h-[285px] rounded-2xl bg-gradient-to-b from-slate-900/90 to-black border border-slate-800/90 overflow-hidden px-4">
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Distancia óptima: 1 a 2 cm</span>
                      <span className="text-emerald-400 font-semibold">
                        Tiempo de lectura: 0.3 seg
                      </span>
                    </div>

                    <div className="mt-5 relative flex items-center justify-center gap-5 sm:gap-8">
                      {/* Silueta trasera del Smartphone con animación de acercamiento */}
                      <motion.div
                        animate={
                          prefersReducedMotion
                            ? {}
                            : scanStage === 'approaching'
                              ? { x: [0, 18, 8] }
                              : { x: 0 }
                        }
                        transition={{ duration: 0.7, ease: 'easeInOut' }}
                        className="relative w-32 h-56 rounded-[26px] bg-slate-900 border-2 border-slate-600 shadow-2xl p-2.5 flex flex-col justify-between"
                      >
                        {/* Módulo de cámaras traseras */}
                        <div className="flex items-start justify-between">
                          <div className="w-11 h-11 rounded-xl bg-slate-950 border border-slate-700 p-1.5 grid grid-cols-2 gap-1">
                            <span className="rounded-full bg-slate-800 border border-slate-600" />
                            <span className="rounded-full bg-slate-800 border border-slate-600" />
                            <span className="rounded-full bg-slate-800 border border-slate-600" />
                            <span className="rounded-full bg-cyan-400/40" />
                          </div>
                          <span className="text-[9px] font-mono text-slate-400 uppercase">
                            Reverso
                          </span>
                        </div>

                        {/* ZONA DE ANTENA NFC EN IPHONE (BORDE SUPERIOR) */}
                        {platform === 'iphone' && (
                          <motion.div
                            initial={{ scale: 0.95 }}
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 1.8, repeat: Infinity }}
                            className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 py-1 rounded-full bg-cyan-500/35 border-2 border-cyan-300 shadow-lg shadow-cyan-500/40 flex items-center justify-center"
                          >
                            <span className="h-2 w-2 rounded-full bg-cyan-200 animate-ping mr-1.5" />
                            <span className="text-[9px] font-mono font-bold text-white tracking-wider">
                              PUNTA SUPERIOR
                            </span>
                          </motion.div>
                        )}

                        {/* ZONA DE ANTENA NFC EN ANDROID (PARTE CENTRAL O CENTRO-SUPERIOR) */}
                        {platform === 'android' && (
                          <motion.div
                            initial={{ scale: 0.95 }}
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 1.8, repeat: Infinity }}
                            className={`mx-auto w-24 py-2 rounded-xl bg-emerald-500/30 border-2 border-emerald-400 shadow-lg shadow-emerald-500/30 flex flex-col items-center justify-center text-center ${
                              androidZone === 'upper_center' ? 'mt-1 mb-auto' : 'my-auto'
                            }`}
                          >
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-300 animate-ping mb-1" />
                            <span className="text-[9px] font-mono font-bold text-emerald-100 tracking-wider leading-tight">
                              {androidZone === 'center'
                                ? 'ZONA CENTRAL'
                                : 'CENTRO-ARRIBA'}
                              <br />
                              (TOCA AQUÍ)
                            </span>
                          </motion.div>
                        )}

                        {/* Indicador inferior del modelo */}
                        <div className="text-center">
                          <span className="text-[9px] font-mono text-slate-400">
                            {platform === 'iphone'
                              ? 'iOS · iPhone XR a 16 Pro'
                              : 'Android · NFC Activo'}
                          </span>
                        </div>
                      </motion.div>

                      {/* Ondas de conexión electromagnética NFC */}
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <div className="relative flex items-center justify-center h-12 w-12 rounded-full bg-cyan-500/15 border border-cyan-400/50">
                          <Radio
                            className={`h-6 w-6 text-cyan-300 ${
                              scanStage === 'approaching'
                                ? 'animate-spin'
                                : 'animate-pulse'
                            }`}
                          />
                        </div>
                        <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-wider">
                          {scanStage === 'approaching' ? 'Conectando...' : '1–2 cm'}
                        </span>
                      </div>

                      {/* Representación visual del Hardware NEXO CONNECT seleccionado */}
                      {hardware === 'counter_stand' && (
                        <div className="w-28 h-44 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 border-2 border-cyan-500/50 p-3 flex flex-col items-center justify-between text-center shadow-xl relative">
                          <span className="text-[8px] font-mono text-cyan-300 font-bold tracking-wider">
                            ACRÍLICO MOSTRADOR
                          </span>
                          <div className="relative h-14 w-14 rounded-full bg-cyan-500/20 border-2 border-cyan-400 flex flex-col items-center justify-center">
                            <span className="absolute inset-0 rounded-full border border-cyan-300 animate-ping opacity-40" />
                            <Wifi className="h-5 w-5 text-cyan-300 rotate-90" />
                            <span className="text-[8px] font-mono text-white font-bold mt-0.5">
                              AQUÍ
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[9px] font-mono text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                            <QrCode className="h-3 w-3 text-cyan-400" />
                            <span>QR Respaldo</span>
                          </div>
                        </div>
                      )}

                      {hardware === 'table_talker' && (
                        <div className="w-28 h-40 rounded-t-2xl rounded-b-lg bg-gradient-to-b from-sky-950/90 to-slate-950 border-2 border-cyan-400/50 p-3 flex flex-col items-center justify-between text-center shadow-xl">
                          <span className="text-[8px] font-mono text-cyan-300 font-bold">
                            MENÚ / PICK-UP MESA
                          </span>
                          <div className="h-12 w-12 rounded-xl bg-cyan-500/20 border-2 border-cyan-400 flex flex-col items-center justify-center">
                            <Layers className="h-5 w-5 text-cyan-300" />
                            <span className="text-[8px] font-mono text-white font-bold">
                              TOCA AQUÍ
                            </span>
                          </div>
                          <span className="text-[9px] font-mono text-slate-300">
                            Ordena sin fila
                          </span>
                        </div>
                      )}

                      {hardware === 'business_card' && (
                        <div className="w-32 h-24 rounded-xl bg-gradient-to-r from-slate-900 via-[#0A0F1D] to-slate-900 border-2 border-cyan-400/60 p-2.5 flex flex-col justify-between shadow-xl">
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-mono text-cyan-300 font-bold">
                              NEXO SMART CARD
                            </span>
                            <CreditCard className="h-3.5 w-3.5 text-cyan-400" />
                          </div>
                          <div className="mx-auto px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400 text-[8px] font-mono text-white font-bold">
                            CHIP NFC CENTRAL
                          </div>
                          <span className="text-[8px] font-mono text-slate-400 text-right">
                            QR al reverso
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Simulación de la notificación emergente iOS vs Android */}
                    <div className="mt-4 w-full max-w-md rounded-xl bg-white/95 text-[#0A0F1D] p-2.5 border border-cyan-400/50 shadow-lg flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`h-8 w-8 rounded-lg text-white flex items-center justify-center shrink-0 ${
                            platform === 'iphone' ? 'bg-[#0284C7]' : 'bg-emerald-600'
                          }`}
                        >
                          <Wifi className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-[#0A0F1D] truncate">
                            {scanStage === 'approaching'
                              ? 'Acercando teléfono al punto NEXO CONNECT...'
                              : platform === 'iphone'
                                ? 'Notificación iOS Safari · Abrir Mini App NEXO'
                                : 'Android Chrome · Abriendo Mini App al instante'}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 truncate">
                            Punto de contacto: {currentHardware.hotspotDescription}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSimulateTap}
                        className="px-3 py-1.5 rounded-lg bg-[#0A0F1D] hover:bg-slate-800 text-cyan-300 font-mono text-[10px] font-semibold shrink-0 transition-colors cursor-pointer"
                      >
                        Probar toque
                      </button>
                    </div>
                  </div>
                </div>

                {/* Columna Derecha (6 cols): Detalle paso a paso interactivo y comparativa iOS / Android */}
                <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    {/* Tarjeta activa del paso seleccionado */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentStep.stepNumber}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded-md bg-[#0284C7] text-white font-mono text-xs font-bold">
                            PASO {currentStep.stepNumber} DE 4
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={activeStepIdx === 0}
                              onClick={() =>
                                setActiveStepIdx((prev) => Math.max(0, prev - 1))
                              }
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                              aria-label="Paso anterior"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={activeStepIdx === GUIDE_STEPS.length - 1}
                              onClick={() =>
                                setActiveStepIdx((prev) =>
                                  Math.min(GUIDE_STEPS.length - 1, prev + 1)
                                )
                              }
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                              aria-label="Siguiente paso"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <h3 className="font-display text-base sm:text-lg font-bold text-[#0A0F1D]">
                          {currentStep.title}
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div
                            onClick={() => setPlatform('iphone')}
                            className={`rounded-xl p-3.5 border transition-all cursor-pointer ${
                              platform === 'iphone'
                                ? 'bg-white border-[#0284C7] ring-2 ring-[#0284C7]/15'
                                : 'bg-white/70 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A0F1D] mb-1">
                              <Smartphone className="h-3.5 w-3.5 text-[#0284C7]" />
                              <span>Cómo hacerlo en iPhone (iOS)</span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {currentStep.iosInstruction}
                            </p>
                          </div>

                          <div
                            onClick={() => setPlatform('android')}
                            className={`rounded-xl p-3.5 border transition-all cursor-pointer ${
                              platform === 'android'
                                ? 'bg-white border-emerald-600 ring-2 ring-emerald-600/15'
                                : 'bg-white/70 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A0F1D] mb-1">
                              <TabletSmartphone className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Cómo hacerlo en Android</span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {currentStep.androidInstruction}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl bg-sky-50/90 border border-sky-200/80 px-3.5 py-2.5 text-xs text-slate-800 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#0284C7] shrink-0" />
                          <span>
                            <strong>Consejo práctico:</strong> {currentStep.tip}
                          </span>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Resumen rápido de los 4 pasos clicables */}
                    <div className="space-y-2">
                      <div className="text-xs font-mono text-slate-500 uppercase">
                        Mapa rápido de posicionamiento por equipo:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                          <div className="font-bold text-[#0A0F1D]">
                            🍎 iPhone (XR / 11 al 16 Pro Max)
                          </div>
                          <div className="text-slate-600 mt-0.5">
                            Borde superior junto a la cámara trasera. Lectura automática con pantalla encendida.
                          </div>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                          <div className="font-bold text-[#0A0F1D]">
                            🤖 Android (Samsung, Moto, Xiaomi, Pixel)
                          </div>
                          <div className="text-slate-600 mt-0.5">
                            Reverso central del equipo con pantalla desbloqueada y función NFC encendida.
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Aclaración técnica honesta: Modo Híbrido Online + Memoria Física Offline */}
                    <div className="rounded-2xl bg-sky-50/80 border border-sky-200 p-3.5 flex items-start gap-3">
                      <Info className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
                      <p className="text-xs text-slate-700 leading-relaxed">
                        <strong className="text-[#0A0F1D]">
                          Arquitectura Híbrida NEXO (Online + Chip NDEF Offline):
                        </strong>{' '}
                        Con internet abre tu Mini App completa en tiempo real; y si el cliente no trae datos móviles, el chip físico NTAG215 entrega al instante la dirección, teléfono y horarios grabados en su memoria EEPROM.
                      </p>
                    </div>
                  </div>

                  {/* Acciones directas desde el modal */}
                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenLiveDemo();
                      }}
                      className="flex-1 py-3 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Ver Mini App que se abre al acercar el celular</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onRequestNexoConnect();
                      }}
                      className="py-3 px-4 rounded-xl bg-[#0A0F1D] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Solicitar Kit NEXO CONNECT</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* NUEVA SECCIÓN: PREVIEW OFFLINE CAPABILITY (MEMORIA FÍSICA DEL CHIP NFC SIN INTERNET) */}
              <div className="rounded-3xl bg-[#070B14] text-white border border-cyan-500/40 p-5 sm:p-7 space-y-5 shadow-[0_20px_50px_rgba(2,132,199,0.18)]">
                {/* Encabezado de la sección Preview Offline Capability */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="inline-flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
                        <WifiOff className="h-3 w-3 text-amber-300" />
                        <span>PREVIEW OFFLINE CAPABILITY · MODO SIN INTERNET (0 DATOS)</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-mono font-semibold text-cyan-300">
                        <Cpu className="h-3 w-3 text-cyan-400" />
                        <span>CHIP NTAG215 EEPROM · {activeOfflinePayload.chipMemoryUsedBytes} / {activeOfflinePayload.chipTotalBytes} BYTES</span>
                      </span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                      ¿Qué información del negocio se lee directo del chip NFC cuando NO hay internet?
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Cada soporte NEXO CONNECT codifica en su memoria física local un registro multi-NDEF (<code className="text-cyan-300 font-mono">vCard 3.0 + URI</code>). Incluso en modo avión o sin cobertura celular en Mexicali, el teléfono decodifica al instante la <strong>Dirección</strong>, el <strong>Teléfono</strong> y el <strong>Horario de Atención</strong> sin depender de la nube.
                    </p>
                  </div>

                  {/* Selector de Vista: Tarjeta Nativa Offline vs. Inspector NDEF Raw */}
                  <div className="flex items-center gap-1.5 bg-slate-900 p-1.5 rounded-xl border border-slate-800 self-start lg:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => setOfflineViewMode('visual_card')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        offlineViewMode === 'visual_card'
                          ? 'bg-[#0284C7] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Vista en Celular (Sin Señal)
                    </button>
                    <button
                      type="button"
                      onClick={() => setOfflineViewMode('raw_ndef')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        offlineViewMode === 'raw_ndef'
                          ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Registros NDEF del Chip
                    </button>
                  </div>
                </div>

                {/* Selector de Giro Local para previsualizar los datos grabados en el chip */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-slate-400 uppercase">
                      SIMULAR CHIP GRABADO PARA:
                    </span>
                    {OFFLINE_NFC_PRESETS.map((preset) => {
                      const isSelected = preset.id === activeOfflinePayload.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setSelectedOfflinePresetId(preset.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                              : 'bg-slate-900/90 hover:bg-slate-800 border-slate-800 text-slate-300'
                          }`}
                        >
                          {preset.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadOfflineVcard}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/35 border border-emerald-400/40 text-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-emerald-400" />
                    <span>
                      {vcardSavedFeedback
                        ? '¡Ficha vCard Offline descargada (.vcf)!'
                        : 'Descargar vCard Offline del Chip (.vcf)'}
                    </span>
                  </button>
                </div>

                {/* Contenido Dinámico: 3 Bloques Críticos Codificados en el Chip (Address, Phone, Hours) */}
                {offlineViewMode === 'visual_card' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    {/* Tarjeta principal con los 3 campos críticos codificados en el chip NFC */}
                    <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* 1. ADDRESS (Dirección y Coordenadas GPS Locales) */}
                      <div className="rounded-2xl bg-slate-900/95 border border-cyan-500/35 p-4 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-cyan-400">
                              <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                              <span>1. DIRECCIÓN (ADR / GEO)</span>
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-mono text-emerald-300">
                              100% OFFLINE
                            </span>
                          </div>
                          <div className="font-display text-sm font-bold text-white leading-snug">
                            {activeOfflinePayload.address}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {activeOfflinePayload.neighborhoodAndRef}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-800 space-y-1">
                          <div className="text-[10px] font-mono text-slate-400">
                            Coordenadas en chip:{' '}
                            <span className="text-cyan-300 font-semibold">
                              {activeOfflinePayload.gpsCoordinates}
                            </span>
                          </div>
                          <div className="text-[10px] text-emerald-300/90">
                            ✓ Abre pin exacto en Mapas nativos sin datos
                          </div>
                        </div>
                      </div>

                      {/* 2. PHONE (Teléfono Directo y Contacto vCard) */}
                      <div className="rounded-2xl bg-slate-900/95 border border-emerald-500/35 p-4 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-emerald-400">
                              <Phone className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                              <span>2. TELÉFONO (TEL / VCARD)</span>
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-mono text-emerald-300">
                              100% OFFLINE
                            </span>
                          </div>
                          <div className="font-display text-base font-bold text-white tracking-tight">
                            {activeOfflinePayload.phoneDisplay}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Grabado como registro <code className="text-emerald-300 font-mono">TEL;PREF</code> y contacto completo de <strong>{activeOfflinePayload.businessName}</strong>.
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-800 space-y-1">
                          <div className="text-[10px] font-mono text-slate-400">
                            Protocolo:{' '}
                            <span className="text-emerald-300 font-semibold">
                              {activeOfflinePayload.phoneTelUri}
                            </span>
                          </div>
                          <div className="text-[10px] text-emerald-300/90">
                            ✓ Llamada celular directa o guardado en 1 toque
                          </div>
                        </div>
                      </div>

                      {/* 3. HOURS (Horarios de Atención y Beneficio Local) */}
                      <div className="rounded-2xl bg-slate-900/95 border border-amber-500/35 p-4 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-amber-300">
                              <Clock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                              <span>3. HORARIOS (HOURS)</span>
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-mono text-emerald-300">
                              100% OFFLINE
                            </span>
                          </div>
                          <div className="font-display text-sm font-bold text-white leading-snug">
                            {activeOfflinePayload.hoursPrimary}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {activeOfflinePayload.hoursSecondary}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-slate-800 space-y-1">
                          <div className="text-[10px] font-mono text-amber-300 truncate">
                            Cupón en chip: {activeOfflinePayload.offlinePromoCode}
                          </div>
                          <div className="text-[10px] text-emerald-300/90">
                            ✓ Visible aunque el local esté cerrado o sin Wi-Fi
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Simulación de Pantalla del Smartphone en Modo Sin Conexión */}
                    <div className="lg:col-span-4 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-4 flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pb-2 border-b border-slate-800">
                        <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                          <WifiOff className="h-3 w-3" />
                          <span>SIN SEÑAL / MODO AVIÓN</span>
                        </span>
                        <span className="text-cyan-300">LECTURA RF 13.56 MHz</span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[10px] font-mono text-cyan-400 uppercase">
                          FICHA NATIVA CARGADA DESDE EL CHIP:
                        </div>
                        <div className="font-display text-sm font-bold text-white">
                          {activeOfflinePayload.businessName}
                        </div>
                        <div className="text-[11px] text-slate-300">
                          {activeOfflinePayload.category}
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-2.5 space-y-1 text-[11px] text-slate-300">
                        <div className="truncate">
                          📍 <strong className="text-white">Dirección:</strong> {activeOfflinePayload.address}
                        </div>
                        <div>
                          📞 <strong className="text-white">Tel:</strong> {activeOfflinePayload.phoneDisplay}
                        </div>
                        <div>
                          🕒 <strong className="text-white">Horario:</strong> {activeOfflinePayload.hoursPrimary}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                        <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>
                          Además, si el cliente ya visitó tu Mini App antes, el <strong>Service Worker PWA</strong> abre el catálogo completo offline.
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Vista de Inspector Técnico de Registros NDEF grabados en la EEPROM del Chip */
                  <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-cyan-400 font-bold">
                        MEMORIA EEPROM NTAG215 · PAYLOAD MULTI-RECORD NDEF (ISO/IEC 14443-A)
                      </span>
                      <span className="text-slate-400">
                        MIME: <code className="text-emerald-300">text/vcard</code> + <code className="text-cyan-300">urn:nfc:wkt:U</code>
                      </span>
                    </div>
                    <pre className="text-xs font-mono text-cyan-200 bg-slate-900/90 border border-slate-800 rounded-xl p-4 overflow-x-auto leading-relaxed">
                      {buildRawNdefVcardPayload(activeOfflinePayload)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
