import React from 'react';

export const OFFICIAL_NEXO_EMBLEM_SRC =
  '/assets/aistudio/file_000000008a1481fda1c157ea237d5eeb_31ad1d4c.png';

interface NexoLogoProps {
  variant?: 'header' | 'hero' | 'footer' | 'medallion';
  brandName?: string;
  href?: string;
  asLink?: boolean;
  onNavigateHome?: () => void;
}

export const NexoLogo: React.FC<NexoLogoProps> = ({
  variant = 'header',
  brandName = 'NEXO DIGITAL MEXICALI',
  href = '#inicio',
  asLink,
  onNavigateHome,
}) => {
  const shouldRenderAsLink =
    typeof asLink === 'boolean'
      ? asLink
      : variant === 'header' || variant === 'footer';

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigateHome) {
      e.preventDefault();
      onNavigateHome();
      return;
    }
    if (href.startsWith('#')) {
      e.preventDefault();
      const targetId = href.slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleImgFallback = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (!img.src.endsWith('/nexo-logo-official.webp')) {
      img.src = '/nexo-logo-official.webp';
    }
  };

  if (variant === 'medallion') {
    return (
      <div className="relative inline-flex items-center justify-center shrink-0 group">
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle, var(--nexo-accent-glow, rgba(14,165,233,0.45)) 0%, transparent 72%)',
          }}
          className="nexo-logo-pulse-halo absolute -inset-2 rounded-full blur-md opacity-90 group-hover:opacity-100 transition-opacity"
        />
        <div className="nexo-logo-chrome-frame h-18 w-18 sm:h-22 sm:w-22 md:h-24 md:w-24 p-[1.5px]">
          <img
            src={OFFICIAL_NEXO_EMBLEM_SRC}
            onError={handleImgFallback}
            alt={`${brandName} — Logotipo Oficial NFC`}
            width={96}
            height={96}
            referrerPolicy="no-referrer"
            decoding="async"
            className="nexo-logo-chrome-img h-full w-full rounded-full object-cover bg-[#050811]"
          />
        </div>
      </div>
    );
  }

  if (variant === 'header') {
    const headerContent = (
      <>
        <span className="relative inline-flex items-center justify-center shrink-0">
          <span
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(circle, var(--nexo-accent-glow, rgba(14,165,233,0.45)) 0%, transparent 70%)',
            }}
            className="nexo-logo-pulse-halo absolute -inset-1 rounded-full blur-[3px] opacity-85 group-hover:opacity-100 transition-opacity"
          />
          <span className="nexo-logo-chrome-frame block h-9 w-9 sm:h-10 sm:w-10 md:h-11 md:w-11 p-[1.5px]">
            <img
              src={OFFICIAL_NEXO_EMBLEM_SRC}
              onError={handleImgFallback}
              alt={`${brandName} — Logotipo Oficial`}
              width={44}
              height={44}
              referrerPolicy="no-referrer"
              fetchPriority="high"
              decoding="async"
              className="nexo-logo-chrome-img h-full w-full rounded-full object-cover bg-[#050811]"
            />
          </span>
        </span>
        <span className="flex flex-col leading-none min-w-0">
          <span className="font-display text-sm sm:text-base md:text-lg font-extrabold tracking-tight text-[#0A0F1D] transition-colors truncate">
            NEXO{' '}
            <span style={{ color: 'var(--nexo-accent-primary, #0284C7)' }}>
              DIGITAL
            </span>
          </span>
          <span className="text-[9px] sm:text-[10px] font-mono font-bold tracking-[0.16em] text-slate-500 uppercase mt-0.5 transition-colors">
            MEXICALI · NFC
          </span>
        </span>
      </>
    );

    if (shouldRenderAsLink) {
      return (
        <a
          href={href}
          onClick={handleLinkClick}
          title="Ir al inicio — NEXO DIGITAL MEXICALI"
          aria-label={`${brandName} — Ir al inicio`}
          className="nexo-logo-nav-link group gap-2 sm:gap-2.5 md:gap-3 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {headerContent}
        </a>
      );
    }

    return (
      <span className="inline-flex items-center gap-2 sm:gap-2.5 md:gap-3 whitespace-nowrap shrink-0 group">
        {headerContent}
      </span>
    );
  }

  if (variant === 'hero') {
    return (
      <div className="inline-flex items-center gap-3.5 sm:gap-4 group max-w-full">
        <div className="relative inline-flex items-center justify-center shrink-0">
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(circle, var(--nexo-accent-glow, rgba(14,165,233,0.62)) 0%, transparent 72%)',
            }}
            className="nexo-logo-pulse-halo absolute -inset-2.5 rounded-full blur-md opacity-95 group-hover:opacity-100 transition-opacity"
          />
          <div className="nexo-logo-chrome-frame h-16 w-16 sm:h-20 sm:w-20 md:h-[86px] md:w-[86px] p-[2px] shadow-[0_12px_34px_-6px_rgba(2,132,199,0.45)]">
            <img
              src={OFFICIAL_NEXO_EMBLEM_SRC}
              onError={handleImgFallback}
              alt={`${brandName} — Logotipo Oficial`}
              width={86}
              height={86}
              referrerPolicy="no-referrer"
              fetchPriority="high"
              decoding="async"
              className="nexo-logo-chrome-img h-full w-full rounded-full object-cover bg-[#050811]"
            />
          </div>
        </div>

        <div className="flex flex-col min-w-0 space-y-1">
          <div className="inline-flex items-center gap-2 flex-wrap">
            <span className="font-display text-base sm:text-xl md:text-2xl font-extrabold tracking-tight text-[#090C12] truncate">
              {brandName}
            </span>
            <span
              style={{
                borderColor: 'var(--nexo-accent-border, rgba(56,189,248,0.55))',
                color: 'var(--nexo-accent-light, #BAE6FD)',
              }}
              className="px-2.5 py-0.5 rounded-md bg-[#060B16] border font-mono text-[10px] font-extrabold tracking-wider uppercase shadow-sm shrink-0"
            >
              ENTERPRISE NFC · iOS 27
            </span>
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-700 tracking-wide truncate">
            Conectando a Mexicali al mundo · Ingeniería Comercial de Clase Mundial
          </span>
        </div>
      </div>
    );
  }

  // variant === 'footer'
  const footerContent = (
    <>
      <div className="relative inline-flex items-center justify-center shrink-0">
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle, var(--nexo-accent-glow, rgba(14,165,233,0.5)) 0%, transparent 72%)',
          }}
          className="nexo-logo-pulse-halo absolute -inset-1.5 rounded-full blur-sm opacity-85 group-hover:opacity-100 transition-opacity"
        />
        <div className="nexo-logo-chrome-frame h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 p-[1.5px]">
          <img
            src={OFFICIAL_NEXO_EMBLEM_SRC}
            onError={handleImgFallback}
            alt={`${brandName} — Logotipo Oficial`}
            width={64}
            height={64}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="nexo-logo-chrome-img h-full w-full rounded-full object-cover bg-[#050811]"
          />
        </div>
      </div>
      <div className="flex flex-col min-w-0">
        <span className="font-display text-sm sm:text-base md:text-lg font-extrabold tracking-tight text-white transition-colors truncate">
          {brandName}
        </span>
        <span
          style={{ color: 'var(--nexo-accent-light, #BAE6FD)' }}
          className="text-[11px] sm:text-xs font-medium transition-colors truncate"
        >
          Conectando a Mexicali al mundo · Tecnología NFC &amp; Mini Apps
        </span>
      </div>
    </>
  );

  if (shouldRenderAsLink) {
    return (
      <a
        href={href}
        onClick={handleLinkClick}
        title="Volver al inicio — NEXO DIGITAL MEXICALI"
        aria-label={`${brandName} — Volver al inicio`}
        className="nexo-logo-nav-link group gap-3 sm:gap-4 max-w-full cursor-pointer"
      >
        {footerContent}
      </a>
    );
  }

  return (
    <div className="inline-flex items-center gap-3 sm:gap-4 group max-w-full">
      {footerContent}
    </div>
  );
};

