import React, { useEffect } from 'react';
import { ArrowUpRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type {
  CommerceCatalogSettings,
  CommerceProduct,
} from '../types/commerceCatalog.ts';

interface CommerceCompareModalProps {
  isOpen: boolean;
  products: CommerceProduct[];
  settings: CommerceCatalogSettings;
  onClose: () => void;
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
  onOpenDetail: (product: CommerceProduct) => void;
  onQuickAdd: (product: CommerceProduct) => void;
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

export const CommerceCompareModal: React.FC<CommerceCompareModalProps> = ({
  isOpen,
  products,
  settings,
  onClose,
  onRemoveProduct,
  onClearAll,
  onOpenDetail,
  onQuickAdd,
}) => {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const rows: Array<{
    label: string;
    render: (p: CommerceProduct) => React.ReactNode;
  }> = [
    {
      label: 'Precio',
      render: (p) => (
        <div className="space-y-0.5">
          <div className="font-display text-lg font-extrabold text-slate-950 tabular-nums">
            {formatMoney(p.price, p.currency)}
          </div>
          {p.compareAtPrice && p.compareAtPrice > p.price && (
            <div className="text-[11px] text-rose-600 font-semibold">
              Antes {formatMoney(p.compareAtPrice, p.currency)}
            </div>
          )}
        </div>
      ),
    },
    {
      label: 'Disponibilidad',
      render: (p) => (
        <span
          className={`text-xs font-bold ${
            p.availabilityStatus === 'out_of_stock'
              ? 'text-rose-600'
              : p.availabilityStatus === 'low_stock'
                ? 'text-amber-700'
                : 'text-emerald-700'
          }`}
        >
          {p.availabilityStatus === 'out_of_stock'
            ? 'Agotado'
            : p.availabilityStatus === 'low_stock'
              ? `Últimas ${p.stock} piezas`
              : `${p.stock} disponibles`}
        </span>
      ),
    },
    {
      label: 'Variantes',
      render: (p) =>
        p.variantGroups.length > 0 ? (
          <div className="space-y-1">
            {p.variantGroups.map((vg) => (
              <div key={vg.id} className="text-xs text-slate-700">
                <strong className="text-slate-900">{vg.name}:</strong>{' '}
                {vg.options.map((o) => o.label).join(', ')}
              </div>
            ))}
          </div>
        ) : (
          <span className="text-xs text-slate-400">Presentación única</span>
        ),
    },
    {
      label: 'Características',
      render: (p) =>
        p.highlights.length > 0 ? (
          <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
            {p.highlights.slice(0, 3).map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      label: 'Materiales / Composición',
      render: (p) => (
        <span className="text-xs text-slate-700 leading-relaxed">
          {p.materialsOrComposition || '—'}
        </span>
      ),
    },
    {
      label: 'Dimensiones / Peso',
      render: (p) => (
        <span className="text-xs text-slate-700 leading-relaxed">
          {p.dimensionsOrWeight || '—'}
        </span>
      ),
    },
    {
      label: 'SKU',
      render: (p) => (
        <span className="text-xs font-mono text-slate-500">{p.sku}</span>
      ),
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Comparador de productos"
          className="fixed inset-0 z-[76] flex items-center justify-center p-0 sm:p-5"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#060B16]/72 backdrop-blur-sm"
          />

          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
            className="relative z-10 w-full max-w-5xl h-[100dvh] sm:h-auto sm:max-h-[90vh] sm:rounded-3xl bg-white text-slate-900 shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-950">
                  Comparador rápido ({products.length}/3)
                </h3>
                <p className="text-xs text-slate-500">
                  Compara precio, disponibilidad, variantes y materiales lado a lado.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {products.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAll}
                    className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:text-rose-700 hover:border-rose-300 cursor-pointer"
                  >
                    Limpiar
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar comparador"
                  className="h-9 w-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5">
              {products.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Selecciona hasta 3 productos desde el catálogo para compararlos aquí.
                </div>
              ) : (
                <div className="min-w-[560px]">
                  <table className="w-full border-collapse table-fixed">
                    <thead>
                      <tr>
                        <th className="w-36 p-2 text-left text-[11px] font-mono uppercase tracking-wider text-slate-400 align-top">
                          Atributo
                        </th>
                        {products.map((p) => (
                          <th key={p.id} className="p-2.5 text-left align-top">
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2.5 relative">
                              <button
                                type="button"
                                onClick={() => onRemoveProduct(p.id)}
                                aria-label={`Quitar ${p.name}`}
                                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-white">
                                <img
                                  src={p.images[0]}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <p className="font-display text-sm font-bold text-slate-950 line-clamp-2 pr-5">
                                {p.name}
                              </p>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onOpenDetail(p);
                                  }}
                                  className="flex-1 h-8 rounded-lg bg-white border border-slate-300 text-[11px] font-bold text-slate-800 inline-flex items-center justify-center gap-1 cursor-pointer hover:bg-slate-100"
                                >
                                  <span>Ver ficha</span>
                                  <ArrowUpRight className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={p.availabilityStatus === 'out_of_stock'}
                                  onClick={() => onQuickAdd(p)}
                                  style={{ backgroundColor: settings.accentColorHex }}
                                  className="h-8 px-2.5 rounded-lg text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-45"
                                >
                                  <ShoppingBag className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.label} className="border-t border-slate-100">
                          <td className="p-3 text-xs font-bold text-slate-600 align-top">
                            {row.label}
                          </td>
                          {products.map((p) => (
                            <td key={p.id} className="p-3 align-top">
                              {row.render(p)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
