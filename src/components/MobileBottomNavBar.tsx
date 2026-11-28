import React, { useEffect, useState } from 'react';
import { Home, Layers, MessageCircle, Smartphone } from 'lucide-react';

export type MobilePrimaryNavKey = 'inicio' | 'soluciones' | 'demostraciones';

interface MobileBottomNavBarProps {
  brandName: string;
  officialWhatsapp: string;
  onNavigate: (sectionId: MobilePrimaryNavKey) => void;
}

function formatWaPhone(raw: string): string {
  const digits = (raw || '686 281 3710').replace(/\D/g, '');
  if (!digits) return '526862813710';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

export const MobileBottomNavBar: React.FC<MobileBottomNavBarProps> = React.memo(({
  brandName,
  officialWhatsapp,
  onNavigate,
}) => {
  const [activeKey, setActiveKey] = useState<MobilePrimaryNavKey>('inicio');

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const demosEl = document.getElementById('demostraciones');
        const servicesEl = document.getElementById('soluciones');

        const viewportOffset = window.innerHeight * 0.35;
        let nextKey: MobilePrimaryNavKey = 'inicio';

        if (demosEl && scrollY + viewportOffset >= demosEl.offsetTop) {
          nextKey = 'demostraciones';
        } else if (
          servicesEl &&
          scrollY + viewportOffset >= servicesEl.offsetTop
        ) {
          nextKey = 'soluciones';
        }

        setActiveKey((prev) => (prev === nextKey ? prev : nextKey));
        ticking = false;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSelect = (key: MobilePrimaryNavKey) => {
    setActiveKey(key);
    onNavigate(key);
  };

  const cleanWaDigits = formatWaPhone(officialWhatsapp);
  const waUrl = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(
    `Hola ${brandName}, vengo de su plataforma móvil en Mexicali y me gustaría recibir información sobre sus Mini Apps y soluciones digitales.`
  )}`;

  const navItems: Array<{
    key: MobilePrimaryNavKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: 'inicio',
      label: 'Inicio',
      icon: Home,
    },
    {
      key: 'soluciones',
      label: 'Servicios',
      icon: Layers,
    },
    {
      key: 'demostraciones',
      label: 'Demos',
      icon: Smartphone,
    },
  ];

  return (
    <nav
      aria-label="Barra de navegación inferior móvil minimalista"
      className="md:hidden fixed bottom-2.5 inset-x-2.5 z-40 pointer-events-none flex justify-center pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="pointer-events-auto w-full max-w-[385px] h-11 px-1.5 rounded-full bg-[#060B16]/92 backdrop-blur-xl saturate-180 border border-white/15 shadow-[0_8px_24px_rgba(2,8,23,0.4)] flex items-center justify-between gap-1">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeKey === item.key;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelect(item.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`h-8 px-2.5 rounded-full inline-flex items-center justify-center gap-1 transition-all cursor-pointer select-none shrink-0 ${
                isActive
                  ? 'bg-[#0284C7] text-white font-bold shadow-xs'
                  : 'text-slate-300 hover:text-white font-medium active:scale-95'
              }`}
            >
              <IconComponent
                className={`h-3.5 w-3.5 shrink-0 ${
                  isActive ? 'text-white' : 'text-[#38BDF8]'
                }`}
              />
              <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}

        {/* Botón minimalista fijo de WhatsApp Oficial sin recorte de texto */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Contactar por WhatsApp Oficial al ${officialWhatsapp}`}
          className="h-8 px-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center justify-center gap-1 shadow-xs active:scale-95 transition-all cursor-pointer select-none shrink-0"
        >
          <MessageCircle className="h-3.5 w-3.5 text-white shrink-0" />
          <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
            WhatsApp
          </span>
        </a>
      </div>
    </nav>
  );
});
