import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { VirtualStoreConfig } from '../../types/virtualStore.ts';
import { VirtualStoreImage } from './VirtualStoreImage.tsx';

interface VirtualStoreHeroProps {
  config: VirtualStoreConfig;
  productCount: number;
  categoryCount: number;
  onExplore: () => void;
  onReadStory: () => void;
}

export const VirtualStoreHero: React.FC<VirtualStoreHeroProps> = ({
  config,
  productCount,
  categoryCount,
  onExplore,
  onReadStory,
}) => {
  return (
    <section id="vs-inicio" className="border-b border-[#DCE0DC] bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
        {/* Copy Column */}
        <div className="flex flex-col justify-between gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:col-span-5 lg:py-20 lg:pr-12 lg:pl-8">
          <div className="space-y-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#1C4532] uppercase">
              {config.cityLabel} · {config.tagline}
            </p>
            <h1
              className="text-balance text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-[#14171A]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {config.heroTitle}
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed text-[#4F575F]">
              {config.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#1C4532] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143324]"
            >
              <span>{config.heroCtaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onReadStory}
              className="cursor-pointer whitespace-nowrap border-b border-[#14171A] pb-0.5 text-sm font-medium text-[#14171A] transition-opacity hover:opacity-70"
            >
              Cómo funciona esta demo
            </button>
          </div>
        </div>

        {/* Visual Column */}
        <div className="relative min-h-[260px] bg-[#ECEEEB] sm:min-h-[380px] lg:col-span-7 lg:min-h-[500px]">
          <VirtualStoreImage
            src={config.heroImage}
            alt={`${config.brandName} — colección principal`}
            loading="eager"
            className="h-full w-full object-cover object-center lg:absolute lg:inset-0"
            fallbackLabel={config.brandName}
          />
        </div>
      </div>

      {/* Full-width quiet architectural trust strip */}
      <div className="border-t border-[#DCE0DC] bg-[#F5F6F4]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-[#DCE0DC] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium tracking-[0.12em] text-[#5A626A] uppercase">
              Catálogo activo
            </p>
            <p className="mt-1 text-sm font-semibold text-[#14171A] tabular-nums">
              {productCount} piezas · {categoryCount} categorías
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium tracking-[0.12em] text-[#5A626A] uppercase">
              Entrega flexible
            </p>
            <p className="mt-1 text-sm font-semibold text-[#14171A]">
              Local, nacional y recolección
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium tracking-[0.12em] text-[#5A626A] uppercase">
              Cálculo seguro
            </p>
            <p className="mt-1 text-sm font-semibold text-[#14171A]">
              Totales validados en servidor
            </p>
          </div>
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-[11px] font-medium tracking-[0.12em] text-[#5A626A] uppercase">
              Sin cobros reales
            </p>
            <p className="mt-1 text-sm font-semibold text-[#14171A]">
              Folio real y envío por WhatsApp
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
