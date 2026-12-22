import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type {
  CommerceAlertType,
  CommerceProduct,
  CommerceStockPriceAlert,
} from '../types/commerceCatalog.ts';

interface CommerceAlertModalProps {
  isOpen: boolean;
  storeSlug: string;
  accentColorHex: string;
  targetProduct: CommerceProduct | null;
  alerts: CommerceStockPriceAlert[];
  onClose: () => void;
  onCreateAlert: (alert: Omit<CommerceStockPriceAlert, 'id' | 'createdAt'>) => void;
  onDeleteAlert: (alertId: string) => void;
}

export const CommerceAlertModal: React.FC<CommerceAlertModalProps> = ({
  isOpen,
  storeSlug,
  accentColorHex,
  targetProduct,
  alerts,
  onClose,
  onCreateAlert,
  onDeleteAlert,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [alertType, setAlertType] = useState<CommerceAlertType>('price_drop');
  const [contact, setContact] = useState('');
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (targetProduct?.availabilityStatus === 'out_of_stock') {
      setAlertType('restock');
    } else {
      setAlertType('price_drop');
    }
    setSavedFeedback(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, targetProduct, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProduct || !contact.trim()) return;
    onCreateAlert({
      storeSlug,
      productId: targetProduct.id,
      productName: targetProduct.name,
      alertType,
      contact: contact.trim(),
    });
    setContact('');
    setSavedFeedback(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Alertas de oferta y regreso de stock"
          className="fixed inset-0 z-[76] flex items-center justify-center p-4"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#060B16]/72 backdrop-blur-sm"
          />

          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-md rounded-3xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="h-5 w-5" style={{ color: accentColorHex }} />
                <div>
                  <h3 className="font-display text-base font-bold text-slate-950">
                    Alertas de precio y stock
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Retención automática para recuperar ventas
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar alertas"
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
              {targetProduct && (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <img
                      src={targetProduct.images[0]}
                      alt={targetProduct.name}
                      className="h-12 w-12 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-950 truncate">
                        {targetProduct.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Configura cuándo quieres recibir aviso.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAlertType('price_drop')}
                      className={`h-10 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        alertType === 'price_drop'
                          ? 'bg-slate-950 border-slate-950 text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:border-slate-500'
                      }`}
                    >
                      Si baja de precio
                    </button>
                    <button
                      type="button"
                      onClick={() => setAlertType('restock')}
                      className={`h-10 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        alertType === 'restock'
                          ? 'bg-slate-950 border-slate-950 text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:border-slate-500'
                      }`}
                    >
                      Cuando haya stock
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Tu WhatsApp (10 dígitos) o correo"
                    className="w-full h-11 rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                  />

                  <button
                    type="submit"
                    style={{ backgroundColor: accentColorHex }}
                    className="w-full h-11 rounded-xl text-white text-xs font-bold cursor-pointer hover:opacity-95"
                  >
                    Activar alerta
                  </button>

                  {savedFeedback && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        Alerta guardada localmente en este dispositivo. Así es como tu negocio capta clientes interesados antes de perder la venta.
                      </span>
                    </div>
                  )}
                </form>
              )}

              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-700">
                  Alertas activas en este dispositivo ({alerts.length})
                </p>
                {alerts.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">
                    Aún no tienes alertas guardadas. Toca el ícono de campana en cualquier producto para probar el flujo.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {alerts.map((al) => (
                      <div
                        key={al.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {al.productName}
                          </p>
                          <p className="text-[11px] text-slate-600">
                            {al.alertType === 'restock'
                              ? 'Aviso de stock'
                              : 'Aviso de oferta'}{' '}
                            · {al.contact}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteAlert(al.id)}
                          aria-label="Eliminar alerta"
                          className="h-7 w-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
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
