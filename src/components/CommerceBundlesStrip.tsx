import React from 'react';
import { PackagePlus, ShoppingBag } from 'lucide-react';
import type {
  CommerceBundle,
  CommerceCatalogSettings,
  CommerceProduct,
} from '../types/commerceCatalog.ts';

interface CommerceBundlesStripProps {
  bundles: CommerceBundle[];
  products: CommerceProduct[];
  settings: CommerceCatalogSettings;
  onAddBundle: (bundle: CommerceBundle, bundleProducts: CommerceProduct[]) => void;
}

function formatMoney(amount: number, currency = 'MXN'): string {
  try {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: currency === 'USD' ? 'USD' : 'MXN',
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount.toLocaleString('es-MX')} ${currency}`;
  }
}

export const CommerceBundlesStrip: React.FC<CommerceBundlesStripProps> = ({
  bundles,
  products,
  settings,
  onAddBundle,
}) => {
  const resolvedBundles = bundles
    .map((bundle) => {
      const bundleProducts = bundle.productIds
        .map((id) => products.find((p) => p.id === id && p.isVisible))
        .filter((p): p is CommerceProduct => Boolean(p));
      if (bundleProducts.length < 2) return null;
      const regularTotal = bundleProducts.reduce((sum, p) => sum + p.price, 0);
      const bundleTotal = Math.round(regularTotal * (1 - bundle.discountPct / 100));
      return { bundle, bundleProducts, regularTotal, bundleTotal };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  if (resolvedBundles.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PackagePlus className="h-4 w-4" style={{ color: settings.accentColorHex }} />
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-950">
            Combos y paquetes con ahorro automático
          </h3>
        </div>
        <span className="text-[11px] text-slate-500 hidden sm:inline">
          Sube el ticket promedio en 1 toque
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {resolvedBundles.map(({ bundle, bundleProducts, regularTotal, bundleTotal }) => {
          const anyOut = bundleProducts.some((p) => p.availabilityStatus === 'out_of_stock');
          return (
            <div
              key={bundle.id}
              className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex -space-x-3 shrink-0">
                  {bundleProducts.slice(0, 2).map((p) => (
                    <img
                      key={p.id}
                      src={p.images[0]}
                      alt={p.name}
                      className="h-14 w-14 rounded-xl object-cover border-2 border-white shadow-xs"
                    />
                  ))}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="font-display text-sm font-bold text-slate-950 truncate">
                      {bundle.title}
                    </p>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-600/10 text-emerald-700 text-[10px] font-bold">
                      {bundle.badgeLabel || `-${bundle.discountPct}%`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                    {bundle.subtitle}
                  </p>
                  <div className="flex items-baseline gap-2 pt-0.5">
                    <span className="font-display text-base font-extrabold text-slate-950 tabular-nums">
                      {formatMoney(bundleTotal, settings.currency)}
                    </span>
                    <span className="text-[11px] text-slate-400 line-through tabular-nums">
                      {formatMoney(regularTotal, settings.currency)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={anyOut}
                onClick={() => onAddBundle(bundle, bundleProducts)}
                style={{ backgroundColor: settings.accentColorHex }}
                className="h-10 px-3.5 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer hover:opacity-95 disabled:opacity-45"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{anyOut ? 'Agotado' : 'Agregar combo'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
