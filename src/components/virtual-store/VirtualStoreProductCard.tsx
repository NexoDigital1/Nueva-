import React from 'react';
import { Plus } from 'lucide-react';
import type { VirtualStoreCurrency, VirtualStoreProduct } from '../../types/virtualStore.ts';
import { VirtualStoreImage } from './VirtualStoreImage.tsx';

interface VirtualStoreProductCardProps {
  product: VirtualStoreProduct;
  categoryName: string;
  currency: VirtualStoreCurrency;
  onSelect: (product: VirtualStoreProduct) => void;
  onQuickAdd: (product: VirtualStoreProduct) => void;
}

function formatPrice(amount: number, currency: VirtualStoreCurrency): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export const VirtualStoreProductCard: React.FC<VirtualStoreProductCardProps> = ({
  product,
  categoryName,
  currency,
  onSelect,
  onQuickAdd,
}) => {
  const outOfStock = product.stock <= 0;
  const statusNote = outOfStock
    ? 'Agotado'
    : product.badge
      ? product.badge
      : product.stock <= 5
        ? `Quedan ${product.stock}`
        : '';

  return (
    <article
      className="group flex h-full flex-col bg-transparent transition-transform duration-200 hover:-translate-y-0.5"
      style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(product);
          }
        }}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden border border-[#E2E5E2] bg-[#ECEEEB]"
      >
        <VirtualStoreImage
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          fallbackLabel={product.name}
        />
        {!outOfStock && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdd(product);
            }}
            aria-label={`Agregar ${product.name} a la bolsa`}
            className="absolute right-3 bottom-3 inline-flex cursor-pointer items-center gap-1 rounded-md bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#14171A] shadow-sm transition-colors hover:bg-[#1C4532] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Agregar</span>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-[0.08em] text-[#5A626A] uppercase">
          <span className="truncate">{categoryName}</span>
          {statusNote && (
            <span
              className={`shrink-0 whitespace-nowrap ${
                outOfStock ? 'text-[#9F1239]' : 'text-[#1C4532]'
              }`}
            >
              {statusNote}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1 cursor-pointer text-left text-[15px] font-semibold leading-snug text-[#14171A] transition-colors group-hover:text-[#1C4532]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {product.name}
        </button>

        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#5A626A]">
          {product.shortDescription}
        </p>

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold text-[#14171A] tabular-nums">
              {formatPrice(product.price, currency)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-xs text-[#7A828A] line-through tabular-nums">
                {formatPrice(product.compareAtPrice, currency)}
              </span>
            )}
          </div>
          <span className="text-[11px] text-[#5A626A] tabular-nums">
            {outOfStock ? 'Sin stock' : `${product.stock} disp.`}
          </span>
        </div>
      </div>
    </article>
  );
};
