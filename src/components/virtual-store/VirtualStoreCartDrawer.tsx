import React, { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { VirtualStoreCartItem, VirtualStoreCurrency } from '../../types/virtualStore.ts';
import { VirtualStoreImage } from './VirtualStoreImage.tsx';

interface VirtualStoreCartDrawerProps {
  open: boolean;
  items: VirtualStoreCartItem[];
  currency: VirtualStoreCurrency;
  freeShippingThreshold?: number;
  onClose: () => void;
  onUpdateQuantity: (lineId: string, delta: number) => void;
  onRemoveItem: (lineId: string) => void;
  onCheckout: () => void;
}

function formatPrice(amount: number, currency: VirtualStoreCurrency): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export const VirtualStoreCartDrawer: React.FC<VirtualStoreCartDrawerProps> = ({
  open,
  items,
  currency,
  freeShippingThreshold,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = Math.round((items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) + Number.EPSILON) * 100) / 100;
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const threshold = freeShippingThreshold || 0;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = threshold > 0 ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de compras"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#DCE0DC] px-5">
          <div className="flex items-baseline gap-2">
            <h2
              className="text-base font-semibold text-[#14171A]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Tu bolsa
            </h2>
            <span className="text-xs text-[#5A626A] tabular-nums">
              {totalUnits} {totalUnits === 1 ? 'artículo' : 'artículos'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar bolsa"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#14171A] hover:bg-[#ECEEEB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {threshold > 0 && items.length > 0 && (
          <div className="border-b border-[#ECEEEB] bg-[#F5F6F4] px-5 py-3">
            <p className="text-xs text-[#4F575F]">
              {remaining === 0 ? (
                <span className="font-semibold text-[#1C4532]">
                  Tu pedido califica para envío sin costo.
                </span>
              ) : (
                <>
                  Te faltan{' '}
                  <span className="font-semibold text-[#14171A] tabular-nums">
                    {formatPrice(remaining, currency)}
                  </span>{' '}
                  para envío sin costo.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#DCE0DC]">
              <div
                className="h-full bg-[#1C4532] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-10 w-10 stroke-[1.3] text-[#9AA2A8]" />
              <p className="mt-4 text-sm font-semibold text-[#14171A]">Tu bolsa está vacía</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#5A626A]">
                Explora la colección para agregar piezas, seleccionar variantes y probar el flujo de compra completo.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 cursor-pointer rounded-md border border-[#14171A] px-5 py-2.5 text-xs font-semibold text-[#14171A] transition-colors hover:bg-[#14171A] hover:text-white"
              >
                Explorar colección
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#ECEEEB]">
              {items.map((item) => (
                <li key={item.lineId} className="flex gap-4 py-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden border border-[#E2E5E2] bg-[#ECEEEB]">
                    <VirtualStoreImage
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#14171A]">{item.name}</p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.lineId)}
                        aria-label={`Eliminar ${item.name}`}
                        className="shrink-0 cursor-pointer p-0.5 text-[#7A828A] hover:text-[#9F1239]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {item.variantSummary && (
                      <p className="mt-0.5 truncate text-xs text-[#5A626A]">{item.variantSummary}</p>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex h-8 items-center rounded-md border border-[#DCE0DC]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.lineId, -1)}
                          aria-label={`Quitar uno de ${item.name}`}
                          className="inline-flex h-full w-7 cursor-pointer items-center justify-center text-[#14171A] hover:bg-[#F5F6F4]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#14171A]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.lineId, 1)}
                          disabled={item.quantity >= item.maxStock}
                          aria-label={`Agregar uno de ${item.name}`}
                          className="inline-flex h-full w-7 cursor-pointer items-center justify-center text-[#14171A] hover:bg-[#F5F6F4] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-[#14171A] tabular-nums">
                        {formatPrice(item.unitPrice * item.quantity, currency)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="shrink-0 space-y-3 border-t border-[#DCE0DC] bg-white px-5 py-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-[#4F575F]">Subtotal</span>
              <span className="text-lg font-semibold text-[#14171A] tabular-nums">
                {formatPrice(subtotal, currency)}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#5A626A]">
              El costo de entrega se calcula en el siguiente paso según el método que elijas. Sin cobros reales.
            </p>
            <button
              type="button"
              onClick={onCheckout}
              data-testid="vs-start-checkout"
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#1C4532] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#143324]"
            >
              <span>Continuar con mi pedido</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
