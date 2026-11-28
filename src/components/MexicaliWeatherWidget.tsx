import React, { useEffect, useRef, useState } from 'react';
import {
  Cloud,
  CloudSun,
  Droplets,
  Flame,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface MexicaliWeatherData {
  temperatureC: number;
  humidity: number;
  apparentTemperatureC: number;
  windSpeedKmh: number;
  weatherCode: number;
  isDay: boolean;
  updatedAt: string;
  isLive: boolean;
}

const WEATHER_CACHE_KEY = 'nexo_mxl_weather_v1';
const MEXICALI_LAT = 32.6245;
const MEXICALI_LON = -115.4523;

function getRealisticMexicaliFallback(): MexicaliWeatherData {
  const now = new Date();
  const hour = now.getHours();
  const month = now.getMonth(); // 0-11
  const isDay = hour >= 6 && hour < 19;

  // Clima realista de Mexicali según mes y hora del día
  const isSummer = month >= 4 && month <= 8;
  const baseTemp = isSummer ? (isDay ? 42 : 31) : isDay ? 27 : 18;

  return {
    temperatureC: baseTemp,
    humidity: isSummer ? 22 : 28,
    apparentTemperatureC: isSummer ? baseTemp + 2 : baseTemp,
    windSpeedKmh: 11,
    weatherCode: 0,
    isDay,
    updatedAt: now.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    isLive: false,
  };
}

function getWeatherDescription(code: number, isDay: boolean): string {
  if (code === 0) return isDay ? 'Despejado · Sol Cachanilla' : 'Noche Despejada';
  if (code === 1 || code === 2) return 'Parcialmente Despejado';
  if (code === 3) return 'Nublado';
  if (code >= 51 && code <= 67) return 'Lluvia Ligera';
  if (code >= 80 && code <= 99) return 'Tormenta Local';
  return isDay ? 'Soleado' : 'Despejado';
}

function getBusinessWeatherTip(tempC: number): string {
  if (tempC >= 36) {
    return 'Calor intenso en Mexicali: tus clientes prefieren pedir Pick-Up por WhatsApp desde el A/C de su auto sin hacer fila bajo el sol.';
  }
  if (tempC >= 25) {
    return 'Clima activo en Mexicali: momento ideal para captar tráfico en mostrador con tu Placa Inteligente NFC + Código QR.';
  }
  return 'Clima fresco en Mexicali: excelente flujo peatonal y vehicular para activar combos gancho en tu Mini App Comercial.';
}

interface MexicaliWeatherWidgetProps {
  themeMode?: 'light' | 'amoled';
}

export const MexicaliWeatherWidget: React.FC<MexicaliWeatherWidgetProps> = React.memo(({
  themeMode = 'light',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isAmoled = themeMode === 'amoled';
  const [weather, setWeather] = useState<MexicaliWeatherData>(() => {
    try {
      const cached = sessionStorage.getItem(WEATHER_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as {
          data: MexicaliWeatherData;
          timestamp: number;
        };
        if (Date.now() - parsed.timestamp < 10 * 60 * 1000) {
          return parsed.data;
        }
      }
    } catch {
      // Ignorar errores de sessionStorage
    }
    return getRealisticMexicaliFallback();
  });

  const [isFetching, setIsFetching] = useState(false);
  const [isInitialLoaded, setIsInitialLoaded] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setIsInitialLoaded(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const fetchMexicaliWeather = async () => {
    setIsFetching(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${MEXICALI_LAT}&longitude=${MEXICALI_LON}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&timezone=America%2FTijuana`;
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error('Weather API response not ok');

      const json = (await response.json()) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          apparent_temperature?: number;
          weather_code?: number;
          wind_speed_10m?: number;
          is_day?: number;
        };
      };

      if (json.current && typeof json.current.temperature_2m === 'number') {
        const liveData: MexicaliWeatherData = {
          temperatureC: Math.round(json.current.temperature_2m),
          humidity: Math.round(json.current.relative_humidity_2m ?? 26),
          apparentTemperatureC: Math.round(
            json.current.apparent_temperature ?? json.current.temperature_2m
          ),
          windSpeedKmh: Math.round(json.current.wind_speed_10m ?? 10),
          weatherCode: json.current.weather_code ?? 0,
          isDay: (json.current.is_day ?? 1) === 1,
          updatedAt: new Date().toLocaleTimeString('es-MX', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          isLive: true,
        };
        setWeather(liveData);
        try {
          sessionStorage.setItem(
            WEATHER_CACHE_KEY,
            JSON.stringify({ data: liveData, timestamp: Date.now() })
          );
        } catch {
          // Ignorar errores de sessionStorage
        }
      }
    } catch {
      // Mantener el estado actual o fallback realista sin interrumpir la UI
    } finally {
      window.clearTimeout(timeoutId);
      setIsFetching(false);
    }
  };

  useEffect(() => {
    void fetchMexicaliWeather();
    const intervalId = window.setInterval(() => {
      void fetchMexicaliWeather();
    }, 10 * 60 * 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const formatTemp = (tempC: number): string => {
    if (unit === 'F') {
      return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    }
    return `${tempC}°C`;
  };

  const renderWeatherIcon = (className = 'h-3.5 w-3.5') => {
    if (weather.temperatureC >= 38) {
      return <Flame className={`${className} text-amber-500 shrink-0`} />;
    }
    if (!weather.isDay) {
      return <Moon className={`${className} text-sky-400 shrink-0`} />;
    }
    if (weather.weatherCode >= 3) {
      return <Cloud className={`${className} text-sky-500 shrink-0`} />;
    }
    if (weather.weatherCode >= 1) {
      return <CloudSun className={`${className} text-amber-500 shrink-0`} />;
    }
    return <Sun className={`${className} text-amber-500 shrink-0`} />;
  };

  return (
    <div id="nexo-weather-widget" ref={containerRef} className="relative shrink-0">
      {/* Cápsula iOS 27 Liquid Glass en el Header (100% legible tanto en Modo Claro como en Modo Oscuro AMOLED) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title={`Clima en Mexicali: ${formatTemp(weather.temperatureC)} · Humedad ${weather.humidity}% (Toca para ver detalles)`}
        aria-expanded={isOpen}
        aria-label={`Clima actual en Mexicali: ${formatTemp(weather.temperatureC)} y ${weather.humidity}% de humedad`}
        className={`group relative inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-2xl backdrop-blur-2xl saturate-180 border transition-colors duration-200 cursor-pointer select-none ${
          isAmoled
            ? 'bg-[#090F1E]/95 hover:bg-[#0F172A] border-sky-400/35 hover:border-sky-400/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.18),0_4px_14px_-4px_rgba(56,189,248,0.28)]'
            : 'bg-white/90 hover:bg-white border-slate-200/90 hover:border-sky-300/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_14px_-4px_rgba(2,132,199,0.16)]'
        }`}
      >
        {/* Reflejo especular superior estilo iOS 27 */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-300/70 to-transparent"
        />

        {/* Icono climático con halo sutil */}
        <span
          className={`relative flex items-center justify-center h-5 w-5 rounded-full border shadow-2xs ${
            isAmoled
              ? 'bg-slate-900 border-sky-400/30'
              : 'bg-gradient-to-br from-amber-50 to-sky-50 border-slate-200/80'
          }`}
        >
          {renderWeatherIcon('h-3.5 w-3.5')}
        </span>

        {/* Etiqueta MXL + Temperatura + Humedad con transición de opacidad sutil al cargar e visibilidad inmediata al cambiar de tema */}
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-mono leading-none">
          <span
            className={`hidden xl:inline-block font-bold tracking-tight ${
              isAmoled ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            MXL
          </span>
          <span
            className={`font-extrabold tabular-nums transition-opacity duration-300 ease-out ${
              isInitialLoaded ? 'opacity-100' : 'opacity-0'
            } ${isAmoled ? 'text-white' : 'text-[#090C12]'}`}
          >
            {formatTemp(weather.temperatureC)}
          </span>
          <span
            aria-hidden="true"
            className={isAmoled ? 'text-slate-600' : 'text-slate-300'}
          >
            ·
          </span>
          <span
            className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${
              isAmoled ? 'text-cyan-300' : 'text-[#0284C7]'
            }`}
          >
            <Droplets
              className={`h-3 w-3 shrink-0 ${
                isAmoled ? 'text-cyan-300' : 'text-[#0284C7]'
              }`}
            />
            <span>{weather.humidity}%</span>
          </span>
        </div>
      </button>

      {/* Popover Desplegable iOS 27 Liquid Glass con Telemetría Local de Mexicali */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 8, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.96 }
            }
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 mt-2.5 w-72 sm:w-80 rounded-3xl bg-[#070C18]/92 text-white backdrop-blur-2xl saturate-180 border border-sky-400/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),0_24px_48px_-12px_rgba(2,8,23,0.65)] p-4 z-50 space-y-3.5"
          >
            {/* Cabecera del widget iOS 27 */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-300">
                <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                <span className="font-bold tracking-wide">
                  MEXICALI, B.C. · CLIMA LOCAL
                </span>
              </div>

              <div className="flex items-center gap-1">
                {/* Switch °C / °F para Mexicali & Calexico */}
                <button
                  type="button"
                  onClick={() => setUnit((prev) => (prev === 'C' ? 'F' : 'C'))}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-mono font-bold text-cyan-200 border border-white/15 transition-colors cursor-pointer"
                  title="Cambiar entre °C (Mexicali) y °F (Calexico/EE.UU.)"
                >
                  °{unit === 'C' ? 'C → °F' : 'F → °C'}
                </button>
                <button
                  type="button"
                  onClick={() => void fetchMexicaliWeather()}
                  disabled={isFetching}
                  title="Actualizar clima en tiempo real"
                  className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${isFetching ? 'animate-spin text-cyan-300' : ''}`}
                  />
                </button>
              </div>
            </div>

            {/* Temperatura Principal + Estado */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/6 border border-white/12 p-3">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-sky-500/25 to-amber-500/20 border border-white/15 flex items-center justify-center shadow-inner">
                  {renderWeatherIcon('h-6 w-6')}
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold tracking-tight text-white tabular-nums">
                    {formatTemp(weather.temperatureC)}
                  </div>
                  <div className="text-[11px] text-slate-300 font-medium">
                    {getWeatherDescription(weather.weatherCode, weather.isDay)}
                  </div>
                </div>
              </div>

              <div className="text-right font-mono">
                <div className="text-[10px] text-slate-400">HUMEDAD</div>
                <div className="text-base font-bold text-cyan-300 tabular-nums inline-flex items-center gap-1">
                  <Droplets className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{weather.humidity}%</span>
                </div>
              </div>
            </div>

            {/* Métricas secundarias: Sensación térmica y Viento */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 flex items-center gap-2">
                <Thermometer className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <div>
                  <div className="text-[10px] text-slate-400">SENSACIÓN</div>
                  <div className="font-bold text-white tabular-nums">
                    {formatTemp(weather.apparentTemperatureC)}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 flex items-center gap-2">
                <Wind className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <div>
                  <div className="text-[10px] text-slate-400">VIENTO</div>
                  <div className="font-bold text-white tabular-nums">
                    {weather.windSpeedKmh} km/h
                  </div>
                </div>
              </div>
            </div>

            {/* Insight Comercial Cachanilla */}
            <div className="rounded-xl bg-sky-500/15 border border-sky-400/30 p-2.5 text-[11px] text-sky-100 leading-relaxed">
              <strong className="text-cyan-300 font-mono">
                PULSO COMERCIAL MXL:{' '}
              </strong>
              {getBusinessWeatherTip(weather.temperatureC)}
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-0.5">
              <span>
                {weather.isLive
                  ? '● API Meteo en vivo (32.62°N, 115.45°W)'
                  : '● Estimación estacional Mexicali'}
              </span>
              <span>{weather.updatedAt}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
